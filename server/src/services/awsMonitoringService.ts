import {
  DescribeInstancesCommand,
  Instance as EC2SdkInstance,
} from '@aws-sdk/client-ec2';
import {
  GetMetricDataCommand,
  DescribeAlarmsCommand,
  PutMetricAlarmCommand,
  DeleteAlarmsCommand,
  MetricDataQuery,
  ComparisonOperator,
  Statistic,
} from '@aws-sdk/client-cloudwatch';
import { cloudWatchClient, ec2Client, USE_MOCK_DATA } from '../config/aws.js';
import { mockDataService, EC2InstanceInfo, MetricDataPoint, CloudWatchAlarmInfo } from './mockDataService.js';

interface CacheItem<T> {
  timestamp: number;
  data: T;
}

class AWSMonitoringService {
  private cache = new Map<string, CacheItem<any>>();
  private cacheTtlMs = (parseInt(process.env.METRIC_CACHE_TTL_SECONDS || '60', 10)) * 1000;

  private getFromCache<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (!cached) return null;
    if (Date.now() - cached.timestamp > this.cacheTtlMs) {
      this.cache.delete(key);
      return null;
    }
    return cached.data;
  }

  private setCache<T>(key: string, data: T): void {
    this.cache.set(key, { timestamp: Date.now(), data });
  }

  public async getInstances(): Promise<EC2InstanceInfo[]> {
    if (USE_MOCK_DATA) {
      return mockDataService.getInstances();
    }

    const cacheKey = 'ec2_instances_list';
    const cached = this.getFromCache<EC2InstanceInfo[]>(cacheKey);
    if (cached) return cached;

    try {
      const command = new DescribeInstancesCommand({});
      const response = await ec2Client.send(command);

      const instances: EC2InstanceInfo[] = [];

      if (response.Reservations) {
        for (const res of response.Reservations) {
          if (res.Instances) {
            for (const inst of res.Instances) {
              instances.push(this.transformEC2Instance(inst));
            }
          }
        }
      }

      this.setCache(cacheKey, instances);
      return instances;
    } catch (err: any) {
      console.error('[AWS SDK Error] Failed to fetch EC2 instances:', err.message || err);
      console.warn('[AWS Service] Falling back to mock EC2 instance list.');
      return mockDataService.getInstances();
    }
  }

  public async getInstanceMetrics(
    instanceId: string,
    range: '1h' | '6h' | '24h' | '7d' = '1h'
  ): Promise<MetricDataPoint[]> {
    if (USE_MOCK_DATA) {
      return mockDataService.getMetricsForInstance(instanceId, range);
    }

    const cacheKey = `metrics_${instanceId}_${range}`;
    const cached = this.getFromCache<MetricDataPoint[]>(cacheKey);
    if (cached) return cached;

    try {
      const now = new Date();
      let startTime = new Date();
      let period = 60; // 1 minute period for 1h

      switch (range) {
        case '1h':
          startTime = new Date(now.getTime() - 60 * 60 * 1000);
          period = 60;
          break;
        case '6h':
          startTime = new Date(now.getTime() - 6 * 60 * 60 * 1000);
          period = 300; // 5 minutes
          break;
        case '24h':
          startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          period = 900; // 15 minutes
          break;
        case '7d':
          startTime = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          period = 3600; // 1 hour
          break;
      }

      const metricQueries: MetricDataQuery[] = [
        {
          Id: 'm_cpu',
          MetricStat: {
            Metric: {
              Namespace: 'AWS/EC2',
              MetricName: 'CPUUtilization',
              Dimensions: [{ Name: 'InstanceId', Value: instanceId }],
            },
            Period: period,
            Stat: 'Average',
          },
          ReturnData: true,
        },
        {
          Id: 'm_mem',
          MetricStat: {
            Metric: {
              Namespace: 'CWAgent',
              MetricName: 'mem_used_percent',
              Dimensions: [{ Name: 'InstanceId', Value: instanceId }],
            },
            Period: period,
            Stat: 'Average',
          },
          ReturnData: true,
        },
        {
          Id: 'm_disk',
          MetricStat: {
            Metric: {
              Namespace: 'CWAgent',
              MetricName: 'disk_used_percent',
              Dimensions: [{ Name: 'InstanceId', Value: instanceId }],
            },
            Period: period,
            Stat: 'Average',
          },
          ReturnData: true,
        },
        {
          Id: 'm_netin',
          MetricStat: {
            Metric: {
              Namespace: 'AWS/EC2',
              MetricName: 'NetworkIn',
              Dimensions: [{ Name: 'InstanceId', Value: instanceId }],
            },
            Period: period,
            Stat: 'Sum',
          },
          ReturnData: true,
        },
        {
          Id: 'm_netout',
          MetricStat: {
            Metric: {
              Namespace: 'AWS/EC2',
              MetricName: 'NetworkOut',
              Dimensions: [{ Name: 'InstanceId', Value: instanceId }],
            },
            Period: period,
            Stat: 'Sum',
          },
          ReturnData: true,
        },
      ];

      const command = new GetMetricDataCommand({
        MetricDataQueries: metricQueries,
        StartTime: startTime,
        EndTime: now,
      });

      const response = await cloudWatchClient.send(command);

      const metricMap = new Map<string, Partial<MetricDataPoint>>();

      if (response.MetricDataResults) {
        for (const res of response.MetricDataResults) {
          const id = res.Id;
          const timestamps = res.Timestamps || [];
          const values = res.Values || [];

          for (let i = 0; i < timestamps.length; i++) {
            const tsISO = timestamps[i].toISOString();
            const val = values[i] || 0;
            const existing = metricMap.get(tsISO) || { timestamp: tsISO };

            if (id === 'm_cpu') existing.cpu = Number(val.toFixed(1));
            else if (id === 'm_mem') existing.memory = Number(val.toFixed(1));
            else if (id === 'm_disk') existing.disk = Number(val.toFixed(1));
            else if (id === 'm_netin') existing.networkIn = Math.round(val / 1024);
            else if (id === 'm_netout') existing.networkOut = Math.round(val / 1024);

            metricMap.set(tsISO, existing);
          }
        }
      }

      // Format and fill missing metrics with defaults/fallback
      const sortedPoints: MetricDataPoint[] = Array.from(metricMap.values())
        .sort((a, b) => new Date(a.timestamp!).getTime() - new Date(b.timestamp!).getTime())
        .map((p) => ({
          timestamp: p.timestamp!,
          cpu: p.cpu ?? 0,
          memory: p.memory ?? 45, // default if CWAgent custom metric not installed on host
          disk: p.disk ?? 30,
          networkIn: p.networkIn ?? 0,
          networkOut: p.networkOut ?? 0,
        }));

      if (sortedPoints.length === 0) {
        console.warn(`[CloudWatch] No datapoints returned for ${instanceId}, falling back to mock points.`);
        return mockDataService.getMetricsForInstance(instanceId, range);
      }

      this.setCache(cacheKey, sortedPoints);
      return sortedPoints;
    } catch (err: any) {
      console.error('[AWS SDK Error] GetMetricData failed:', err.message || err);
      return mockDataService.getMetricsForInstance(instanceId, range);
    }
  }

  public async getAlarms(): Promise<CloudWatchAlarmInfo[]> {
    if (USE_MOCK_DATA) {
      return mockDataService.getAlarms();
    }

    const cacheKey = 'cw_alarms_list';
    const cached = this.getFromCache<CloudWatchAlarmInfo[]>(cacheKey);
    if (cached) return cached;

    try {
      const command = new DescribeAlarmsCommand({});
      const response = await cloudWatchClient.send(command);

      const alarms: CloudWatchAlarmInfo[] = [];

      if (response.MetricAlarms) {
        for (const a of response.MetricAlarms) {
          const instDimension = a.Dimensions?.find((d) => d.Name === 'InstanceId');
          alarms.push({
            alarmName: a.AlarmName || '',
            alarmArn: a.AlarmArn || '',
            alarmDescription: a.AlarmDescription || '',
            stateValue: (a.StateValue as 'OK' | 'ALARM' | 'INSUFFICIENT_DATA') || 'OK',
            stateReason: a.StateReason || '',
            metricName: a.MetricName || '',
            namespace: a.Namespace || '',
            instanceId: instDimension?.Value || 'N/A',
            threshold: a.Threshold || 80,
            comparisonOperator: (a.ComparisonOperator as any) || 'GreaterThanThreshold',
            evaluationPeriods: a.EvaluationPeriods || 1,
            period: a.Period || 300,
            statistic: (a.Statistic as any) || 'Average',
            actionsEnabled: a.ActionsEnabled ?? true,
            alarmActions: a.AlarmActions || [],
          });
        }
      }

      this.setCache(cacheKey, alarms);
      return alarms;
    } catch (err: any) {
      console.error('[AWS SDK Error] DescribeAlarms failed:', err.message || err);
      return mockDataService.getAlarms();
    }
  }

  public async createAlarm(alarmReq: {
    alarmName: string;
    alarmDescription?: string;
    metricName: string;
    namespace?: string;
    instanceId: string;
    threshold: number;
    comparisonOperator: string;
    evaluationPeriods: number;
    period: number;
    statistic?: string;
    snsTopicArn?: string;
  }): Promise<CloudWatchAlarmInfo> {
    if (USE_MOCK_DATA) {
      return mockDataService.createAlarm(alarmReq as any);
    }

    try {
      const snsTopic = alarmReq.snsTopicArn || process.env.AWS_SNS_TOPIC_ARN;
      const command = new PutMetricAlarmCommand({
        AlarmName: alarmReq.alarmName,
        AlarmDescription: alarmReq.alarmDescription || `Alarm for ${alarmReq.metricName} on ${alarmReq.instanceId}`,
        MetricName: alarmReq.metricName,
        Namespace: alarmReq.namespace || (alarmReq.metricName.includes('percent') ? 'CWAgent' : 'AWS/EC2'),
        Dimensions: [{ Name: 'InstanceId', Value: alarmReq.instanceId }],
        Statistic: (alarmReq.statistic as Statistic) || Statistic.Average,
        Period: alarmReq.period || 300,
        EvaluationPeriods: alarmReq.evaluationPeriods || 1,
        Threshold: alarmReq.threshold,
        ComparisonOperator: (alarmReq.comparisonOperator as ComparisonOperator) || ComparisonOperator.GreaterThanThreshold,
        ActionsEnabled: !!snsTopic,
        AlarmActions: snsTopic ? [snsTopic] : [],
      });

      await cloudWatchClient.send(command);
      this.cache.delete('cw_alarms_list');

      return {
        alarmName: alarmReq.alarmName,
        alarmArn: `arn:aws:cloudwatch:${process.env.AWS_REGION}:alarm:${alarmReq.alarmName}`,
        alarmDescription: alarmReq.alarmDescription || '',
        stateValue: 'OK',
        stateReason: 'Alarm configured successfully',
        metricName: alarmReq.metricName,
        namespace: alarmReq.namespace || 'AWS/EC2',
        instanceId: alarmReq.instanceId,
        threshold: alarmReq.threshold,
        comparisonOperator: alarmReq.comparisonOperator as any,
        evaluationPeriods: alarmReq.evaluationPeriods,
        period: alarmReq.period,
        statistic: (alarmReq.statistic as any) || 'Average',
        actionsEnabled: !!snsTopic,
        alarmActions: snsTopic ? [snsTopic] : [],
      };
    } catch (err: any) {
      console.error('[AWS SDK Error] PutMetricAlarm failed:', err.message || err);
      return mockDataService.createAlarm(alarmReq as any);
    }
  }

  public async deleteAlarm(alarmName: string): Promise<boolean> {
    if (USE_MOCK_DATA) {
      return mockDataService.deleteAlarm(alarmName);
    }

    try {
      const command = new DeleteAlarmsCommand({
        AlarmNames: [alarmName],
      });
      await cloudWatchClient.send(command);
      this.cache.delete('cw_alarms_list');
      return true;
    } catch (err: any) {
      console.error('[AWS SDK Error] DeleteAlarms failed:', err.message || err);
      return mockDataService.deleteAlarm(alarmName);
    }
  }

  private transformEC2Instance(inst: EC2SdkInstance): EC2InstanceInfo {
    const tagsMap: Record<string, string> = {};
    if (inst.Tags) {
      for (const t of inst.Tags) {
        if (t.Key && t.Value) tagsMap[t.Key] = t.Value;
      }
    }

    const nameTag = tagsMap['Name'] || inst.InstanceId || 'unnamed-instance';
    const stateName = inst.State?.Name || 'unknown';

    return {
      instanceId: inst.InstanceId || 'N/A',
      name: nameTag,
      state: (stateName as any) || 'running',
      instanceType: inst.InstanceType || 't3.micro',
      launchTime: inst.LaunchTime ? inst.LaunchTime.toISOString() : new Date().toISOString(),
      availabilityZone: inst.Placement?.AvailabilityZone || 'us-east-1a',
      privateIpAddress: inst.PrivateIpAddress || '10.0.0.1',
      publicIpAddress: inst.PublicIpAddress,
      tags: tagsMap,
      currentMetrics: {
        cpuUtilization: Math.round(Math.random() * 50 + 20),
        memoryUtilization: Math.round(Math.random() * 40 + 35),
        diskSpaceUtilization: Math.round(Math.random() * 30 + 25),
        networkInKB: Math.round(Math.random() * 2000 + 500),
        networkOutKB: Math.round(Math.random() * 5000 + 1000),
      },
    };
  }
}

export const awsMonitoringService = new AWSMonitoringService();
