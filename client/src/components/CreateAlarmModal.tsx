import React, { useState } from 'react';
import { X, BellPlus, AlertTriangle } from 'lucide-react';
import { EC2Instance, CloudWatchAlarm } from '../types/dashboard';
import { apiService } from '../services/api';

interface CreateAlarmModalProps {
  instances: EC2Instance[];
  onClose: () => void;
  onAlarmCreated: (newAlarm: CloudWatchAlarm) => void;
}

export const CreateAlarmModal: React.FC<CreateAlarmModalProps> = ({
  instances,
  onClose,
  onAlarmCreated,
}) => {
  const [alarmName, setAlarmName] = useState('');
  const [alarmDescription, setAlarmDescription] = useState('');
  const [instanceId, setInstanceId] = useState(instances[0]?.instanceId || '');
  const [metricName, setMetricName] = useState<'CPUUtilization' | 'mem_used_percent' | 'disk_used_percent' | 'NetworkIn' | 'NetworkOut'>('CPUUtilization');
  const [comparisonOperator, setComparisonOperator] = useState<'GreaterThanOrEqualToThreshold' | 'GreaterThanThreshold' | 'LessThanThreshold'>('GreaterThanOrEqualToThreshold');
  const [threshold, setThreshold] = useState(80);
  const [evaluationPeriods, setEvaluationPeriods] = useState(1);
  const [period, setPeriod] = useState(300);
  const [snsTopicArn, setSnsTopicArn] = useState('arn:aws:sns:us-east-1:123456789012:CloudWatch-EC2-Alerts');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alarmName.trim()) {
      setErrorMsg('Alarm name is required');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const created = await apiService.createAlarm({
        alarmName,
        alarmDescription,
        instanceId,
        metricName,
        comparisonOperator,
        threshold,
        evaluationPeriods,
        period,
        alarmActions: snsTopicArn ? [snsTopicArn] : [],
      });
      onAlarmCreated(created);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create alarm');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '560px',
          padding: '1.75rem',
          background: 'rgba(12, 16, 26, 0.95)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f3f4f6', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BellPlus size={20} color="#3b82f6" /> Configure CloudWatch Alarm
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {errorMsg && (
          <div style={{ background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.3)', color: '#f87171', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={16} /> {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#9ca3af', marginBottom: '0.375rem' }}>
              Alarm Name *
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., EC2-High-CPU-Prod-API"
              value={alarmName}
              onChange={(e) => setAlarmName(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#9ca3af', marginBottom: '0.375rem' }}>
              Target EC2 Instance *
            </label>
            <select
              className="form-select"
              value={instanceId}
              onChange={(e) => setInstanceId(e.target.value)}
            >
              {instances.map((i) => (
                <option key={i.instanceId} value={i.instanceId}>
                  {i.name} ({i.instanceId})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#9ca3af', marginBottom: '0.375rem' }}>
                Metric Name *
              </label>
              <select
                className="form-select"
                value={metricName}
                onChange={(e) => setMetricName(e.target.value as any)}
              >
                <option value="CPUUtilization">CPUUtilization (AWS/EC2)</option>
                <option value="mem_used_percent">mem_used_percent (CWAgent)</option>
                <option value="disk_used_percent">disk_used_percent (CWAgent)</option>
                <option value="NetworkIn">NetworkIn (AWS/EC2)</option>
                <option value="NetworkOut">NetworkOut (AWS/EC2)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#9ca3af', marginBottom: '0.375rem' }}>
                Comparison *
              </label>
              <select
                className="form-select"
                value={comparisonOperator}
                onChange={(e) => setComparisonOperator(e.target.value as any)}
              >
                <option value="GreaterThanOrEqualToThreshold">&ge; Greater or Equal</option>
                <option value="GreaterThanThreshold">&gt; Greater Than</option>
                <option value="LessThanThreshold">&lt; Less Than</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#9ca3af', marginBottom: '0.375rem' }}>
                Threshold (%) *
              </label>
              <input
                type="number"
                className="form-input"
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                min={0}
                max={100}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#9ca3af', marginBottom: '0.375rem' }}>
                Eval Periods *
              </label>
              <input
                type="number"
                className="form-input"
                value={evaluationPeriods}
                onChange={(e) => setEvaluationPeriods(Number(e.target.value))}
                min={1}
                max={24}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#9ca3af', marginBottom: '0.375rem' }}>
                Period (sec) *
              </label>
              <select
                className="form-select"
                value={period}
                onChange={(e) => setPeriod(Number(e.target.value))}
              >
                <option value={60}>60s (1 min)</option>
                <option value={300}>300s (5 min)</option>
                <option value={900}>900s (15 min)</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#9ca3af', marginBottom: '0.375rem' }}>
              AWS SNS Topic ARN (Notifications)
            </label>
            <input
              type="text"
              className="form-input"
              value={snsTopicArn}
              onChange={(e) => setSnsTopicArn(e.target.value)}
              placeholder="arn:aws:sns:region:account:topic-name"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Configuring Alarm...' : 'Save & Deploy Alarm'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
