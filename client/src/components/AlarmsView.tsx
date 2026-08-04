import React, { useState } from 'react';
import {
  Bell,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Radio,
  Server,
  Zap,
} from 'lucide-react';
import { CloudWatchAlarm, EC2Instance, UserSession } from '../types/dashboard';
import { apiService } from '../services/api';
import { CreateAlarmModal } from './CreateAlarmModal';

interface AlarmsViewProps {
  alarms: CloudWatchAlarm[];
  instances: EC2Instance[];
  user: UserSession | null;
  onRefresh: () => void;
}

export const AlarmsView: React.FC<AlarmsViewProps> = ({
  alarms,
  instances,
  user,
  onRefresh,
}) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [deletingAlarm, setDeletingAlarm] = useState<string | null>(null);

  const handleDelete = async (alarmName: string) => {
    if (!window.confirm(`Are you sure you want to delete CloudWatch Alarm '${alarmName}'?`)) {
      return;
    }
    setDeletingAlarm(alarmName);
    try {
      await apiService.deleteAlarm(alarmName);
      onRefresh();
    } catch (err) {
      alert('Failed to delete alarm');
    } finally {
      setDeletingAlarm(null);
    }
  };

  const getStateBadge = (state: string) => {
    switch (state) {
      case 'ALARM':
        return (
          <span className="badge badge-critical">
            <span className="dot dot-pulse-red" /> ALARM
          </span>
        );
      case 'OK':
        return (
          <span className="badge badge-running">
            <span className="dot dot-pulse-green" /> OK
          </span>
        );
      default:
        return (
          <span className="badge badge-warning">
            <span className="dot" /> INSUFFICIENT DATA
          </span>
        );
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div>
      {/* Top Action Bar */}
      <div
        className="glass-panel"
        style={{
          padding: '1rem 1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f3f4f6', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bell size={20} color="#3b82f6" /> Configured CloudWatch Alarms ({alarms.length})
          </h2>
          <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.125rem' }}>
            Monitors metrics across EC2 instances and fires SNS topic triggers when thresholds are breached.
          </p>
        </div>

        {isAdmin ? (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn btn-primary"
          >
            <Plus size={16} /> Create Alarm
          </button>
        ) : (
          <span style={{ fontSize: '0.8rem', color: '#f59e0b', background: 'rgba(245, 158, 11, 0.1)', padding: '0.375rem 0.75rem', borderRadius: '6px' }}>
            Read-Only (Viewer Role)
          </span>
        )}
      </div>

      {/* Alarm List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {alarms.map((alarm) => (
          <div
            key={alarm.alarmName}
            className="glass-panel glass-panel-hover"
            style={{ padding: '1.25rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
              
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f3f4f6' }}>{alarm.alarmName}</h3>
                  {getStateBadge(alarm.stateValue)}
                </div>
                <p style={{ fontSize: '0.85rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                  {alarm.alarmDescription || 'No description provided.'}
                </p>
              </div>

              {isAdmin && (
                <button
                  onClick={() => handleDelete(alarm.alarmName)}
                  disabled={deletingAlarm === alarm.alarmName}
                  className="btn btn-danger btn-sm"
                >
                  <Trash2 size={14} /> Delete
                </button>
              )}

            </div>

            {/* State Reason Box */}
            <div
              style={{
                marginTop: '0.875rem',
                padding: '0.625rem 0.875rem',
                background: alarm.stateValue === 'ALARM' ? 'rgba(244, 63, 94, 0.1)' : 'rgba(10, 13, 20, 0.5)',
                border: `1px solid ${alarm.stateValue === 'ALARM' ? 'rgba(244, 63, 94, 0.2)' : 'rgba(255,255,255,0.06)'}`,
                borderRadius: '8px',
                fontSize: '0.8rem',
                color: alarm.stateValue === 'ALARM' ? '#f87171' : '#9ca3af',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {alarm.stateReason}
            </div>

            {/* Alarm Attributes */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '0.75rem',
                marginTop: '1rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid rgba(255,255,255,0.06)',
                fontSize: '0.775rem',
                color: '#d1d5db',
              }}
            >
              <div>
                <span style={{ color: '#9ca3af' }}>Instance ID:</span>{' '}
                <strong style={{ color: '#60a5fa' }}>{alarm.instanceId}</strong>
              </div>
              <div>
                <span style={{ color: '#9ca3af' }}>Metric:</span>{' '}
                <strong>{alarm.metricName}</strong> ({alarm.namespace})
              </div>
              <div>
                <span style={{ color: '#9ca3af' }}>Threshold Rule:</span>{' '}
                <strong>{alarm.comparisonOperator.includes('Greater') ? '≥' : '≤'} {alarm.threshold}%</strong>
              </div>
              <div>
                <span style={{ color: '#9ca3af' }}>Eval Period:</span>{' '}
                <strong>{alarm.evaluationPeriods} period(s) x {alarm.period}s</strong>
              </div>
            </div>

          </div>
        ))}
      </div>

      {isCreateModalOpen && (
        <CreateAlarmModal
          instances={instances}
          onClose={() => setIsCreateModalOpen(false)}
          onAlarmCreated={(newAlarm) => {
            onRefresh();
          }}
        />
      )}
    </div>
  );
};
