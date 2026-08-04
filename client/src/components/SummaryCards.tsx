import React from 'react';
import {
  Server,
  Cpu,
  HardDrive,
  AlertTriangle,
  CheckCircle2,
  Activity,
  ArrowUpRight,
} from 'lucide-react';
import { ClusterSummary } from '../types/dashboard';

interface SummaryCardsProps {
  summary: ClusterSummary | null;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ summary }) => {
  if (!summary) return null;

  const getCpuColor = (cpu: number) => {
    if (cpu >= 85) return '#f43f5e';
    if (cpu >= 70) return '#f59e0b';
    return '#10b981';
  };

  const getMemoryColor = (mem: number) => {
    if (mem >= 85) return '#f43f5e';
    if (mem >= 70) return '#f59e0b';
    return '#06b6d4';
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '1.25rem',
        marginBottom: '1.75rem',
      }}
    >
      {/* 1. Total EC2 Fleet */}
      <div className="glass-panel glass-panel-hover" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' }}>
              EC2 Fleet Count
            </p>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.25rem', color: '#f3f4f6' }}>
              {summary.totalInstances}
            </h2>
          </div>
          <div
            style={{
              padding: '0.625rem',
              borderRadius: '12px',
              background: 'rgba(59, 130, 246, 0.15)',
              color: '#3b82f6',
            }}
          >
            <Server size={22} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize: '0.775rem' }}>
            <span style={{ color: '#34d399', fontWeight: 700 }}>● {summary.runningInstances}</span> Running
          </div>
          <div style={{ fontSize: '0.775rem' }}>
            <span style={{ color: '#9ca3af', fontWeight: 700 }}>● {summary.stoppedInstances}</span> Stopped
          </div>
        </div>
      </div>

      {/* 2. Cluster Average CPU Utilization */}
      <div className="glass-panel glass-panel-hover" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' }}>
              Cluster Avg CPU
            </p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.25rem' }}>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, color: getCpuColor(summary.clusterAverageCpu) }}>
                {summary.clusterAverageCpu}%
              </h2>
              <span style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'flex', alignItems: 'center' }}>
                <ArrowUpRight size={14} color={getCpuColor(summary.clusterAverageCpu)} /> CloudWatch API
              </span>
            </div>
          </div>
          <div
            style={{
              padding: '0.625rem',
              borderRadius: '12px',
              background: `${getCpuColor(summary.clusterAverageCpu)}20`,
              color: getCpuColor(summary.clusterAverageCpu),
            }}
          >
            <Cpu size={22} />
          </div>
        </div>

        {/* Progress Bar */}
        <div style={{ marginTop: '1rem' }}>
          <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.min(100, summary.clusterAverageCpu)}%`,
                height: '100%',
                background: getCpuColor(summary.clusterAverageCpu),
                borderRadius: '3px',
                transition: 'width 0.5s ease',
              }}
            />
          </div>
        </div>
      </div>

      {/* 3. Cluster Memory Usage */}
      <div className="glass-panel glass-panel-hover" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' }}>
              Cluster Avg Memory
            </p>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.25rem', color: getMemoryColor(summary.clusterAverageMemory) }}>
              {summary.clusterAverageMemory}%
            </h2>
          </div>
          <div
            style={{
              padding: '0.625rem',
              borderRadius: '12px',
              background: 'rgba(6, 182, 212, 0.15)',
              color: '#06b6d4',
            }}
          >
            <HardDrive size={22} />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginTop: '1rem', fontSize: '0.75rem', color: '#9ca3af' }}>
          <Activity size={13} color="#06b6d4" />
          Collected via CloudWatch Agent (CWAgent)
        </div>
      </div>

      {/* 4. Active Alarms & Alerts */}
      <div className="glass-panel glass-panel-hover" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' }}>
              CloudWatch Alarms
            </p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.625rem', marginTop: '0.25rem' }}>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, color: summary.activeAlarmsCount > 0 ? '#f87171' : '#34d399' }}>
                {summary.activeAlarmsCount}
              </h2>
              <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
                Active / {summary.alarmsCount} total
              </span>
            </div>
          </div>
          <div
            style={{
              padding: '0.625rem',
              borderRadius: '12px',
              background: summary.activeAlarmsCount > 0 ? 'rgba(244, 63, 94, 0.15)' : 'rgba(16, 185, 129, 0.15)',
              color: summary.activeAlarmsCount > 0 ? '#f87171' : '#34d399',
            }}
          >
            {summary.activeAlarmsCount > 0 ? <AlertTriangle size={22} /> : <CheckCircle2 size={22} />}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize: '0.775rem' }}>
            <span style={{ color: '#34d399', fontWeight: 700 }}>● {summary.alarmStates?.ok || 0}</span> OK
          </div>
          <div style={{ fontSize: '0.775rem' }}>
            <span style={{ color: '#f87171', fontWeight: 700 }}>● {summary.alarmStates?.alarm || 0}</span> Alarm
          </div>
          <div style={{ fontSize: '0.775rem' }}>
            <span style={{ color: '#fbbf24', fontWeight: 700 }}>● {summary.unacknowledgedAlertsCount || 0}</span> Unack Logs
          </div>
        </div>
      </div>

    </div>
  );
};
