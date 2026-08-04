export interface EC2InstanceInfo {
  instanceId: string;
  name: string;
  state: 'running' | 'stopped' | 'pending' | 'terminated';
  instanceType: string;
  launchTime: string;
  availabilityZone: string;
  privateIpAddress: string;
  publicIpAddress?: string;
  tags: Record<string, string>;
  currentMetrics: {
    cpuUtilization: number;
    memoryUtilization: number;
    diskSpaceUtilization: number;
    networkInKB: number;
    networkOutKB: number;
  };
}

export interface MetricDataPoint {
  timestamp: string;
  cpu: number;
  memory: number;
  disk: number;
  networkIn: number;
  networkOut: number;
}

export interface CloudWatchAlarmInfo {
  alarmName: string;
  alarmArn: string;
  alarmDescription: string;
  stateValue: 'OK' | 'ALARM' | 'INSUFFICIENT_DATA';
  stateReason: string;
  metricName: string;
  namespace: string;
  instanceId: string;
  threshold: number;
  comparisonOperator: 'GreaterThanOrEqualToThreshold' | 'GreaterThanThreshold' | 'LessThanThreshold';
  evaluationPeriods: number;
  period: number;
  statistic: 'Average' | 'Maximum' | 'Sum';
  actionsEnabled: boolean;
  alarmActions: string[];
}

class MockDataService {
  private instances: EC2InstanceInfo[] = [
    {
      instanceId: 'i-0a123456789abcdef0',
      name: 'prod-api-server-01',
      state: 'running',
      instanceType: 't3.large',
      launchTime: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
      availabilityZone: 'us-east-1a',
      privateIpAddress: '10.0.1.45',
      publicIpAddress: '54.210.12.89',
      tags: { Environment: 'production', Project: 'CloudCore', Role: 'API Gateway' },
      currentMetrics: { cpuUtilization: 68.4, memoryUtilization: 72.1, diskSpaceUtilization: 45.0, networkInKB: 1420, networkOutKB: 3200 },
    },
    {
      instanceId: 'i-0b987654321fedcba',
      name: 'prod-db-replica-02',
      state: 'running',
      instanceType: 'r6i.xlarge',
      launchTime: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString(),
      availabilityZone: 'us-east-1b',
      privateIpAddress: '10.0.2.112',
      publicIpAddress: '34.201.88.19',
      tags: { Environment: 'production', Project: 'Database', Role: 'Read Replica' },
      currentMetrics: { cpuUtilization: 88.9, memoryUtilization: 84.5, diskSpaceUtilization: 78.2, networkInKB: 5600, networkOutKB: 8900 },
    },
    {
      instanceId: 'i-0c456789012abcdef',
      name: 'staging-web-frontend',
      state: 'running',
      instanceType: 't3.medium',
      launchTime: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
      availabilityZone: 'us-east-1a',
      privateIpAddress: '10.0.1.99',
      publicIpAddress: '52.90.144.33',
      tags: { Environment: 'staging', Project: 'UI Dashboard', Role: 'Frontend' },
      currentMetrics: { cpuUtilization: 24.1, memoryUtilization: 41.0, diskSpaceUtilization: 32.5, networkInKB: 340, networkOutKB: 680 },
    },
    {
      instanceId: 'i-0d789012345bcdefa',
      name: 'analytics-worker-01',
      state: 'running',
      instanceType: 'c6i.2xlarge',
      launchTime: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString(),
      availabilityZone: 'us-east-1c',
      privateIpAddress: '10.0.3.204',
      tags: { Environment: 'production', Project: 'DataPipeline', Role: 'ETL Worker' },
      currentMetrics: { cpuUtilization: 94.2, memoryUtilization: 89.0, diskSpaceUtilization: 62.4, networkInKB: 8400, networkOutKB: 12100 },
    },
    {
      instanceId: 'i-0e112233445566778',
      name: 'dev-sandbox-test',
      state: 'stopped',
      instanceType: 't2.micro',
      launchTime: new Date(Date.now() - 90 * 24 * 3600 * 1000).toISOString(),
      availabilityZone: 'us-east-1b',
      privateIpAddress: '10.0.2.250',
      tags: { Environment: 'development', Project: 'Sandbox', Role: 'Dev Test' },
      currentMetrics: { cpuUtilization: 0.0, memoryUtilization: 0.0, diskSpaceUtilization: 18.0, networkInKB: 0, networkOutKB: 0 },
    },
  ];

  private alarms: CloudWatchAlarmInfo[] = [
    {
      alarmName: 'EC2-High-CPU-prod-db-replica-02',
      alarmArn: 'arn:aws:cloudwatch:us-east-1:123456789012:alarm:EC2-High-CPU-prod-db-replica-02',
      alarmDescription: 'Triggers when prod-db-replica CPU exceeds 80% for 5 minutes',
      stateValue: 'ALARM',
      stateReason: 'Threshold Crossed: 1 datapoint (88.9) was greater than or equal to the threshold (80.0).',
      metricName: 'CPUUtilization',
      namespace: 'AWS/EC2',
      instanceId: 'i-0b987654321fedcba',
      threshold: 80,
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      evaluationPeriods: 1,
      period: 300,
      statistic: 'Average',
      actionsEnabled: true,
      alarmActions: ['arn:aws:sns:us-east-1:123456789012:CloudWatch-EC2-Alerts'],
    },
    {
      alarmName: 'EC2-Critical-CPU-analytics-worker-01',
      alarmArn: 'arn:aws:cloudwatch:us-east-1:123456789012:alarm:EC2-Critical-CPU-analytics-worker-01',
      alarmDescription: 'Triggers when analytics worker CPU exceeds 90%',
      stateValue: 'ALARM',
      stateReason: 'Threshold Crossed: 1 datapoint (94.2) was greater than the threshold (90.0).',
      metricName: 'CPUUtilization',
      namespace: 'AWS/EC2',
      instanceId: 'i-0d789012345bcdefa',
      threshold: 90,
      comparisonOperator: 'GreaterThanThreshold',
      evaluationPeriods: 1,
      period: 300,
      statistic: 'Average',
      actionsEnabled: true,
      alarmActions: ['arn:aws:sns:us-east-1:123456789012:CloudWatch-EC2-Alerts'],
    },
    {
      alarmName: 'EC2-High-Memory-prod-api-server-01',
      alarmArn: 'arn:aws:cloudwatch:us-east-1:123456789012:alarm:EC2-High-Memory-prod-api-server-01',
      alarmDescription: 'Triggers when API Server Memory exceeds 85%',
      stateValue: 'OK',
      stateReason: 'Threshold Not Crossed: 1 datapoint (72.1) was not greater than the threshold (85.0).',
      metricName: 'mem_used_percent',
      namespace: 'CWAgent',
      instanceId: 'i-0a123456789abcdef0',
      threshold: 85,
      comparisonOperator: 'GreaterThanThreshold',
      evaluationPeriods: 2,
      period: 300,
      statistic: 'Average',
      actionsEnabled: true,
      alarmActions: ['arn:aws:sns:us-east-1:123456789012:CloudWatch-EC2-Alerts'],
    },
    {
      alarmName: 'EC2-High-Disk-staging-web-frontend',
      alarmArn: 'arn:aws:cloudwatch:us-east-1:123456789012:alarm:EC2-High-Disk-staging-web-frontend',
      alarmDescription: 'Triggers when staging disk usage exceeds 75%',
      stateValue: 'OK',
      stateReason: 'Threshold Not Crossed: 1 datapoint (32.5) was not greater than threshold (75.0).',
      metricName: 'disk_used_percent',
      namespace: 'CWAgent',
      instanceId: 'i-0c456789012abcdef',
      threshold: 75,
      comparisonOperator: 'GreaterThanThreshold',
      evaluationPeriods: 1,
      period: 300,
      statistic: 'Average',
      actionsEnabled: true,
      alarmActions: [],
    },
  ];

  public getInstances(): EC2InstanceInfo[] {
    // Add minor fluctuations to make mock metrics feel dynamic
    return this.instances.map((inst) => {
      if (inst.state !== 'running') return inst;
      const jitter = (Math.random() - 0.5) * 3;
      const newCpu = Math.min(100, Math.max(5, Number((inst.currentMetrics.cpuUtilization + jitter).toFixed(1))));
      return {
        ...inst,
        currentMetrics: {
          ...inst.currentMetrics,
          cpuUtilization: newCpu,
        },
      };
    });
  }

  public getMetricsForInstance(instanceId: string, range: '1h' | '6h' | '24h' | '7d'): MetricDataPoint[] {
    const inst = this.instances.find((i) => i.instanceId === instanceId) || this.instances[0];
    const pointsCount = range === '1h' ? 60 : range === '6h' ? 72 : range === '24h' ? 96 : 84;
    const now = Date.now();
    const rangeMs =
      range === '1h'
        ? 60 * 60 * 1000
        : range === '6h'
        ? 6 * 60 * 60 * 1000
        : range === '24h'
        ? 24 * 60 * 60 * 1000
        : 7 * 24 * 60 * 60 * 1000;

    const intervalMs = rangeMs / pointsCount;
    const baseCpu = inst.currentMetrics.cpuUtilization;
    const baseMem = inst.currentMetrics.memoryUtilization;
    const baseDisk = inst.currentMetrics.diskSpaceUtilization;

    const data: MetricDataPoint[] = [];

    for (let i = pointsCount; i >= 0; i--) {
      const timestamp = new Date(now - i * intervalMs).toISOString();
      const wave = Math.sin((pointsCount - i) / 4) * 12;
      const noise = (Math.random() - 0.5) * 8;

      const cpu = Math.min(100, Math.max(2, Number((baseCpu + wave + noise).toFixed(1))));
      const memory = Math.min(100, Math.max(10, Number((baseMem + wave * 0.4 + noise * 0.3).toFixed(1))));
      const disk = Math.min(100, Math.max(5, Number((baseDisk + (pointsCount - i) * 0.05).toFixed(1))));
      const networkIn = Math.max(50, Math.round(inst.currentMetrics.networkInKB * (0.8 + Math.random() * 0.4)));
      const networkOut = Math.max(100, Math.round(inst.currentMetrics.networkOutKB * (0.8 + Math.random() * 0.4)));

      data.push({
        timestamp,
        cpu,
        memory,
        disk,
        networkIn,
        networkOut,
      });
    }

    return data;
  }

  public getAlarms(): CloudWatchAlarmInfo[] {
    return this.alarms;
  }

  public createAlarm(alarm: Partial<CloudWatchAlarmInfo>): CloudWatchAlarmInfo {
    const newAlarm: CloudWatchAlarmInfo = {
      alarmName: alarm.alarmName || `Alarm-${Date.now()}`,
      alarmArn: `arn:aws:cloudwatch:us-east-1:123456789012:alarm:${alarm.alarmName}`,
      alarmDescription: alarm.alarmDescription || 'User-defined metric alarm',
      stateValue: 'OK',
      stateReason: 'Alarm newly initialized',
      metricName: alarm.metricName || 'CPUUtilization',
      namespace: alarm.namespace || 'AWS/EC2',
      instanceId: alarm.instanceId || 'i-0a123456789abcdef0',
      threshold: alarm.threshold || 80,
      comparisonOperator: alarm.comparisonOperator || 'GreaterThanThreshold',
      evaluationPeriods: alarm.evaluationPeriods || 1,
      period: alarm.period || 300,
      statistic: alarm.statistic || 'Average',
      actionsEnabled: true,
      alarmActions: alarm.alarmActions || ['arn:aws:sns:us-east-1:123456789012:CloudWatch-EC2-Alerts'],
    };

    this.alarms = [newAlarm, ...this.alarms.filter((a) => a.alarmName !== newAlarm.alarmName)];
    return newAlarm;
  }

  public deleteAlarm(alarmName: string): boolean {
    const initialLen = this.alarms.length;
    this.alarms = this.alarms.filter((a) => a.alarmName !== alarmName);
    return this.alarms.length < initialLen;
  }
}

export const mockDataService = new MockDataService();
