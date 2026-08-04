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

class AlertHistoryService {
  private logs: AlertLogEntry[] = [
    {
      id: 'alert-001',
      alarmName: 'EC2-Critical-CPU-analytics-worker-01',
      instanceId: 'i-0d789012345bcdefa',
      instanceName: 'analytics-worker-01',
      metricName: 'CPUUtilization',
      severity: 'CRITICAL',
      message: 'CPU Utilization crossed threshold (94.2% >= 90.0%)',
      timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
      acknowledged: false,
    },
    {
      id: 'alert-002',
      alarmName: 'EC2-High-CPU-prod-db-replica-02',
      instanceId: 'i-0b987654321fedcba',
      instanceName: 'prod-db-replica-02',
      metricName: 'CPUUtilization',
      severity: 'WARNING',
      message: 'CPU Utilization crossed threshold (88.9% >= 80.0%)',
      timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
      acknowledged: false,
    },
    {
      id: 'alert-003',
      alarmName: 'EC2-High-Memory-prod-api-server-01',
      instanceId: 'i-0a123456789abcdef0',
      instanceName: 'prod-api-server-01',
      metricName: 'mem_used_percent',
      severity: 'WARNING',
      message: 'Memory utilization spike detected (82.1% >= 80.0%)',
      timestamp: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
      acknowledged: true,
      acknowledgedBy: 'admin@cloudwatch.io',
      acknowledgedAt: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
    },
  ];

  public getAlertLogs(): AlertLogEntry[] {
    return this.logs;
  }

  public acknowledgeAlert(id: string, userEmail: string = 'admin'): boolean {
    const alert = this.logs.find((a) => a.id === id || a.alarmName === id);
    if (alert) {
      alert.acknowledged = true;
      alert.acknowledgedBy = userEmail;
      alert.acknowledgedAt = new Date().toISOString();
      return true;
    }
    return false;
  }

  public addLog(entry: Omit<AlertLogEntry, 'id' | 'timestamp' | 'acknowledged'>): AlertLogEntry {
    const newLog: AlertLogEntry = {
      ...entry,
      id: `alert-${Date.now()}`,
      timestamp: new Date().toISOString(),
      acknowledged: false,
    };
    this.logs.unshift(newLog);
    return newLog;
  }
}

export const alertHistoryService = new AlertHistoryService();
