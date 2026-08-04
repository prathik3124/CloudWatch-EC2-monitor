import React from 'react';
import {
  Cpu,
  HardDrive,
  Activity,
  Layers,
  MapPin,
  Globe,
  Lock,
  ChevronRight,
} from 'lucide-react';
import { EC2Instance } from '../types/dashboard';

interface InstanceCardProps {
  instance: EC2Instance;
  onSelect: (instance: EC2Instance) => void;
}

export const InstanceCard: React.FC<InstanceCardProps> = ({ instance, onSelect }) => {
  const { currentMetrics } = instance;

  const getMetricColor = (value: number) => {
    if (value >= 85) return '#f43f5e';
    if (value >= 70) return '#f59e0b';
    return '#3b82f6';
  };

  const isRunning = instance.state === 'running';

  return (
    <div
      className="glass-panel glass-panel-hover"
      style={{
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top Bar: Name & State Badge */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f3f4f6' }}>{instance.name}</h3>
            <p style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: '#9ca3af', marginTop: '0.125rem' }}>
              {instance.instanceId}
            </p>
          </div>
          <span className={isRunning ? 'badge badge-running' : 'badge badge-stopped'}>
            <span className={isRunning ? 'dot dot-pulse-green' : 'dot'} />
            {instance.state}
          </span>
        </div>

        {/* Tags Pill */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginTop: '0.75rem' }}>
          {Object.entries(instance.tags).map(([key, val]) => (
            <span
              key={key}
              style={{
                fontSize: '0.7rem',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                padding: '0.15rem 0.4rem',
                borderRadius: '4px',
                color: '#d1d5db',
              }}
            >
              {key}: <strong style={{ color: '#60a5fa' }}>{val}</strong>
            </span>
          ))}
        </div>

        {/* Details Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.5rem',
            marginTop: '0.875rem',
            padding: '0.625rem',
            background: 'rgba(10, 13, 20, 0.4)',
            borderRadius: '8px',
            fontSize: '0.75rem',
            color: '#9ca3af',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <Layers size={13} color="#9ca3af" /> {instance.instanceType}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <MapPin size={13} color="#9ca3af" /> {instance.availabilityZone}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <Lock size={13} color="#9ca3af" /> {instance.privateIpAddress}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <Globe size={13} color="#9ca3af" /> {instance.publicIpAddress || 'Internal Only'}
          </div>
        </div>

        {/* Live Gauges / Metrics */}
        {isRunning ? (
          <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            
            {/* CPU Gauge */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#d1d5db' }}>
                  <Cpu size={13} color="#3b82f6" /> CPU Utilization
                </span>
                <span style={{ color: getMetricColor(currentMetrics.cpuUtilization) }}>
                  {currentMetrics.cpuUtilization}%
                </span>
              </div>
              <div style={{ width: '100%', height: '5px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px' }}>
                <div
                  style={{
                    width: `${Math.min(100, currentMetrics.cpuUtilization)}%`,
                    height: '100%',
                    background: getMetricColor(currentMetrics.cpuUtilization),
                    borderRadius: '3px',
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
            </div>

            {/* RAM Gauge */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#d1d5db' }}>
                  <Activity size={13} color="#06b6d4" /> Memory (CWAgent)
                </span>
                <span style={{ color: getMetricColor(currentMetrics.memoryUtilization) }}>
                  {currentMetrics.memoryUtilization}%
                </span>
              </div>
              <div style={{ width: '100%', height: '5px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px' }}>
                <div
                  style={{
                    width: `${Math.min(100, currentMetrics.memoryUtilization)}%`,
                    height: '100%',
                    background: getMetricColor(currentMetrics.memoryUtilization),
                    borderRadius: '3px',
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
            </div>

            {/* Disk Gauge */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#d1d5db' }}>
                  <HardDrive size={13} color="#8b5cf6" /> Storage Disk
                </span>
                <span style={{ color: getMetricColor(currentMetrics.diskSpaceUtilization) }}>
                  {currentMetrics.diskSpaceUtilization}%
                </span>
              </div>
              <div style={{ width: '100%', height: '5px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px' }}>
                <div
                  style={{
                    width: `${Math.min(100, currentMetrics.diskSpaceUtilization)}%`,
                    height: '100%',
                    background: getMetricColor(currentMetrics.diskSpaceUtilization),
                    borderRadius: '3px',
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
            </div>

          </div>
        ) : (
          <div
            style={{
              marginTop: '1.25rem',
              padding: '0.75rem',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.03)',
              textAlign: 'center',
              color: '#6b7280',
              fontSize: '0.775rem',
            }}
          >
            Instance is currently stopped. Metrics collection paused.
          </div>
        )}
      </div>

      {/* Action Button */}
      <button
        onClick={() => onSelect(instance)}
        className="btn btn-secondary"
        style={{ marginTop: '1.25rem', width: '100%', fontSize: '0.8rem', justifyContent: 'space-between' }}
      >
        View Detailed Metrics & Charts
        <ChevronRight size={15} />
      </button>
    </div>
  );
};
