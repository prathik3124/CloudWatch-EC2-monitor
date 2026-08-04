import React from 'react';
import { Activity, CheckCircle, AlertTriangle, ShieldCheck, Clock } from 'lucide-react';
import { AlertLogEntry } from '../types/dashboard';
import { apiService } from '../services/api';

interface AlertHistoryViewProps {
  alertLogs: AlertLogEntry[];
  onRefresh: () => void;
}

export const AlertHistoryView: React.FC<AlertHistoryViewProps> = ({ alertLogs, onRefresh }) => {
  const handleAcknowledge = async (id: string) => {
    try {
      await apiService.acknowledgeAlert(id);
      onRefresh();
    } catch (err) {
      alert('Failed to acknowledge alert');
    }
  };

  return (
    <div>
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
            <Activity size={20} color="#8b5cf6" /> In-App Alert Notification Log ({alertLogs.length})
          </h2>
          <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.125rem' }}>
            Tracks real-time triggered alarms with acknowledgment state controls.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {alertLogs.map((log) => (
          <div
            key={log.id}
            className="glass-panel glass-panel-hover"
            style={{
              padding: '1.25rem',
              borderLeft: `4px solid ${log.severity === 'CRITICAL' ? '#f43f5e' : log.severity === 'WARNING' ? '#f59e0b' : '#3b82f6'}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '0.15rem 0.5rem',
                      borderRadius: '4px',
                      background: log.severity === 'CRITICAL' ? 'rgba(244, 63, 94, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                      color: log.severity === 'CRITICAL' ? '#f87171' : '#fbbf24',
                    }}
                  >
                    {log.severity}
                  </span>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f3f4f6' }}>{log.alarmName}</h3>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#d1d5db', marginTop: '0.375rem' }}>
                  {log.message}
                </p>
              </div>

              {log.acknowledged ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8rem', color: '#34d399', background: 'rgba(52, 211, 153, 0.1)', padding: '0.375rem 0.75rem', borderRadius: '6px' }}>
                  <ShieldCheck size={16} /> Acknowledged by {log.acknowledgedBy}
                </div>
              ) : (
                <button
                  onClick={() => handleAcknowledge(log.id)}
                  className="btn btn-secondary btn-sm"
                  style={{ borderColor: 'rgba(245, 158, 11, 0.4)', color: '#fbbf24' }}
                >
                  <CheckCircle size={14} /> Acknowledge Alert
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.75rem', fontSize: '0.75rem', color: '#9ca3af' }}>
              <div>
                Target Instance: <strong style={{ color: '#60a5fa' }}>{log.instanceName || log.instanceId}</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Clock size={12} /> {new Date(log.timestamp).toLocaleString()}
              </div>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
};
