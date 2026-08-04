import { Router, Response } from 'express';
import { z } from 'zod';
import { awsMonitoringService } from '../services/awsMonitoringService.js';
import { alertHistoryService } from '../services/alertHistoryService.js';
import { authenticateJWT, requireRole, generateToken, AuthenticatedRequest } from '../middleware/auth.js';
import { USE_MOCK_DATA, AWS_REGION } from '../config/aws.js';

const router = Router();

// Zod Schema for Alarm Creation Validation
const createAlarmSchema = z.object({
  alarmName: z.string().min(3, 'Alarm name must be at least 3 characters'),
  alarmDescription: z.string().optional(),
  metricName: z.enum(['CPUUtilization', 'mem_used_percent', 'disk_used_percent', 'NetworkIn', 'NetworkOut']),
  namespace: z.string().optional(),
  instanceId: z.string().min(3, 'Valid EC2 Instance ID required'),
  threshold: z.number().min(0).max(1000000),
  comparisonOperator: z.enum([
    'GreaterThanOrEqualToThreshold',
    'GreaterThanThreshold',
    'LessThanThreshold',
    'LessThanOrEqualToThreshold',
  ]),
  evaluationPeriods: z.number().int().min(1).max(24).default(1),
  period: z.number().int().min(60).max(86400).default(300),
  statistic: z.enum(['Average', 'Maximum', 'Sum', 'Minimum']).default('Average'),
  snsTopicArn: z.string().optional(),
});

// 1. Auth Endpoint
router.post('/auth/login', (req, res) => {
  const { email, password, role } = req.body;
  const targetRole = role === 'admin' ? 'admin' : 'viewer';
  const targetEmail = email || (targetRole === 'admin' ? 'admin@cloudwatch.io' : 'viewer@cloudwatch.io');

  const token = generateToken({
    userId: targetRole === 'admin' ? 'usr-admin-01' : 'usr-viewer-02',
    email: targetEmail,
    role: targetRole,
  });

  res.json({
    token,
    user: {
      userId: targetRole === 'admin' ? 'usr-admin-01' : 'usr-viewer-02',
      email: targetEmail,
      role: targetRole,
    },
  });
});

// Apply JWT authentication to all monitoring routes
router.use(authenticateJWT);

// 2. Summary Endpoint
router.get('/summary', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const instances = await awsMonitoringService.getInstances();
    const alarms = await awsMonitoringService.getAlarms();
    const alertLogs = alertHistoryService.getAlertLogs();

    const runningInstances = instances.filter((i) => i.state === 'running');
    const totalCount = instances.length;
    const runningCount = runningInstances.length;
    const stoppedCount = instances.filter((i) => i.state === 'stopped').length;

    const alarmStates = {
      ok: alarms.filter((a) => a.stateValue === 'OK').length,
      alarm: alarms.filter((a) => a.stateValue === 'ALARM').length,
      insufficient: alarms.filter((a) => a.stateValue === 'INSUFFICIENT_DATA').length,
    };

    const avgCpu = runningCount
      ? Number(
          (
            runningInstances.reduce((sum, i) => sum + i.currentMetrics.cpuUtilization, 0) / runningCount
          ).toFixed(1)
        )
      : 0;

    const avgMem = runningCount
      ? Number(
          (
            runningInstances.reduce((sum, i) => sum + i.currentMetrics.memoryUtilization, 0) / runningCount
          ).toFixed(1)
        )
      : 0;

    const unacknowledgedAlerts = alertLogs.filter((a) => !a.acknowledged).length;

    res.json({
      totalInstances: totalCount,
      runningInstances: runningCount,
      stoppedInstances: stoppedCount,
      clusterAverageCpu: avgCpu,
      clusterAverageMemory: avgMem,
      alarmsCount: alarms.length,
      activeAlarmsCount: alarmStates.alarm,
      unacknowledgedAlertsCount: unacknowledgedAlerts,
      alarmStates,
      awsRegion: AWS_REGION,
      mode: USE_MOCK_DATA ? 'Mock/Demo Mode' : 'Live AWS SDK',
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate cluster summary', details: err.message });
  }
});

// 3. List EC2 Instances
router.get('/instances', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const instances = await awsMonitoringService.getInstances();
    res.json(instances);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve instances', details: err.message });
  }
});

// 4. Get Time Series Metrics for Specific Instance
router.get('/instances/:id/metrics', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const range = (req.query.range as '1h' | '6h' | '24h' | '7d') || '1h';

    const metrics = await awsMonitoringService.getInstanceMetrics(id, range);
    res.json({
      instanceId: id,
      timeRange: range,
      datapointsCount: metrics.length,
      metrics,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch instance metrics', details: err.message });
  }
});

// 5. List CloudWatch Alarms
router.get('/alarms', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const alarms = await awsMonitoringService.getAlarms();
    res.json(alarms);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to retrieve alarms', details: err.message });
  }
});

// 6. Create or Update CloudWatch Alarm (Admin only)
router.post('/alarms', requireRole('admin'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const validationResult = createAlarmSchema.safeParse(req.body);
    if (!validationResult.success) {
      res.status(400).json({
        error: 'Validation Error',
        issues: validationResult.error.flatten().fieldErrors,
      });
      return;
    }

    const alarm = await awsMonitoringService.createAlarm(validationResult.data);
    res.status(201).json({
      message: 'CloudWatch alarm created/updated successfully',
      alarm,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create CloudWatch alarm', details: err.message });
  }
});

// 7. Delete CloudWatch Alarm (Admin only)
router.delete('/alarms/:id', requireRole('admin'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const success = await awsMonitoringService.deleteAlarm(id);
    if (success) {
      res.json({ message: `Alarm '${id}' deleted successfully` });
    } else {
      res.status(404).json({ error: `Alarm '${id}' not found` });
    }
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete alarm', details: err.message });
  }
});

// 8. Get Alert Logs & History
router.get('/alerts/history', (req: AuthenticatedRequest, res: Response) => {
  const logs = alertHistoryService.getAlertLogs();
  res.json(logs);
});

// 9. Acknowledge Alert Log
router.post('/alarms/:id/acknowledge', (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const userEmail = req.user?.email || 'admin';
  const success = alertHistoryService.acknowledgeAlert(id, userEmail);

  if (success) {
    res.json({ message: `Alert '${id}' acknowledged successfully by ${userEmail}` });
  } else {
    res.status(404).json({ error: `Alert '${id}' not found in active log history` });
  }
});

export default router;
