export interface EC2Instance {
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

export interface CloudWatchAlarm {
  alarmName: string;
  alarmArn: string;
  alarmDescription: string;
  stateValue: 'OK' | 'ALARM' | 'INSUFFICIENT_DATA';
  stateReason: string;
  metricName: string;
  namespace: string;
  instanceId: string;
  threshold: number;
  comparisonOperator: 'GreaterThanOrEqualToThreshold' | 'GreaterThanThreshold' | 'LessThanThreshold' | 'LessThanOrEqualToThreshold';
  evaluationPeriods: number;
  period: number;
  statistic: 'Average' | 'Maximum' | 'Sum' | 'Minimum';
  actionsEnabled: boolean;
  alarmActions: string[];
}

export interface ClusterSummary {
  totalInstances: number;
  runningInstances: number;
  stoppedInstances: number;
  clusterAverageCpu: number;
  clusterAverageMemory: number;
  alarmsCount: number;
  activeAlarmsCount: number;
  unacknowledgedAlertsCount: number;
  alarmStates: {
    ok: number;
    alarm: number;
    insufficient: number;
  };
  awsRegion: string;
  mode: string;
}

export interface AlertLogEntry {
  id: string;
  alarmName: string;
  instanceId: string;
  instanceName?: string;
  metricName: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  message: string;
  timestamp: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
}

export interface UserSession {
  userId: string;
  email: string;
  role: 'admin' | 'viewer';
  token: string;
}
