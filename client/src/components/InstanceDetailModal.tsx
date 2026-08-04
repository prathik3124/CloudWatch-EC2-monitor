import React, { useEffect, useState } from 'react';
import {
  X,
  Cpu,
  HardDrive,
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  RefreshCw,
  Server,
  Layers,
  MapPin,
  Lock,
  Globe,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { EC2Instance, MetricDataPoint } from '../types/dashboard';
import { apiService } from '../services/api';

interface InstanceDetailModalProps {
  instance: EC2Instance | null;
  onClose: () => void;
}

export const InstanceDetailModal: React.FC<InstanceDetailModalProps> = ({ instance, onClose }) => {
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('1h');
  const [metrics, setMetrics] = useState<MetricDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeMetricTab, setActiveMetricTab] = useState<'cpu' | 'memory' | 'disk' | 'network'>('cpu');

  useEffect(() => {
    if (instance) {
      loadMetrics();
    }
  }, [instance, timeRange]);

  const loadMetrics = async () => {
    if (!instance) return;
    setIsLoading(true);
    try {
      const data = await apiService.getInstanceMetrics(instance.instanceId, timeRange);
      setMetrics(data.metrics);
    } catch (err) {
      console.error('Failed to load metrics', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!instance) return null;

  const formatTimestamp = (iso: string) => {
    const d = new Date(iso);
    if (timeRange === '1h' || timeRange === '6h') {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:00`;
  };

  const formattedChartData = metrics.map((m) => ({
    ...m,
    formattedTime: formatTimestamp(m.timestamp),
  }));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '1000px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '1.75rem',
          position: 'relative',
          background: 'rgba(12, 16, 26, 0.95)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#f3f4f6' }}>{instance.name}</h2>
              <span className={instance.state === 'running' ? 'badge badge-running' : 'badge badge-stopped'}>
                <span className={instance.state === 'running' ? 'dot dot-pulse-green' : 'dot'} />
                {instance.state}
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', fontFamily: 'var(--font-mono)', color: '#9ca3af', marginTop: '0.25rem' }}>
              ID: {instance.instanceId} | Region: {instance.availabilityZone}
            </p>
          </div>

          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', padding: '0.25rem' }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Top Controls: Time Range Selector */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          
          {/* Metric Selector Tabs */}
          <div style={{ display: 'flex', gap: '0.375rem', background: 'rgba(10, 13, 20, 0.6)', padding: '0.25rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <button
              onClick={() => setActiveMetricTab('cpu')}
              className="btn btn-sm"
              style={{
                background: activeMetricTab === 'cpu' ? 'var(--primary)' : 'transparent',
                color: activeMetricTab === 'cpu' ? '#ffffff' : '#9ca3af',
              }}
            >
              <Cpu size={14} /> CPU %
            </button>
            <button
              onClick={() => setActiveMetricTab('memory')}
              className="btn btn-sm"
              style={{
                background: activeMetricTab === 'memory' ? '#06b6d4' : 'transparent',
                color: activeMetricTab === 'memory' ? '#ffffff' : '#9ca3af',
              }}
            >
              <Activity size={14} /> RAM (CWAgent)
            </button>
            <button
              onClick={() => setActiveMetricTab('disk')}
              className="btn btn-sm"
              style={{
                background: activeMetricTab === 'disk' ? '#8b5cf6' : 'transparent',
                color: activeMetricTab === 'disk' ? '#ffffff' : '#9ca3af',
              }}
            >
              <HardDrive size={14} /> Storage %
            </button>
            <button
              onClick={() => setActiveMetricTab('network')}
              className="btn btn-sm"
              style={{
                background: activeMetricTab === 'network' ? '#10b981' : 'transparent',
                color: activeMetricTab === 'network' ? '#ffffff' : '#9ca3af',
              }}
            >
              <ArrowUpRight size={14} /> Network I/O
            </button>
          </div>

          {/* Time Range Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={15} color="#9ca3af" />
            <div style={{ display: 'flex', gap: '0.25rem', background: 'rgba(10, 13, 20, 0.6)', padding: '0.2rem', borderRadius: '8px' }}>
              {(['1h', '6h', '24h', '7d'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setTimeRange(r)}
                  className="btn btn-sm"
                  style={{
                    background: timeRange === r ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
                    color: timeRange === r ? '#ffffff' : '#9ca3af',
                  }}
                >
                  {r}
                </button>
              ))}
            </div>

            <button onClick={loadMetrics} className="btn btn-secondary btn-sm" disabled={isLoading}>
              <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
            </button>
          </div>

        </div>

        {/* Chart View */}
        <div style={{ background: 'rgba(10, 13, 20, 0.6)', borderRadius: '12px', padding: '1.25rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#e5e7eb', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {activeMetricTab === 'cpu' && <><Cpu size={18} color="#3b82f6" /> CPU Utilization Time Series (%)</>}
              {activeMetricTab === 'memory' && <><Activity size={18} color="#06b6d4" /> Memory Utilization Time Series (%)</>}
              {activeMetricTab === 'disk' && <><HardDrive size={18} color="#8b5cf6" /> Storage Disk Utilization Time Series (%)</>}
              {activeMetricTab === 'network' && <><ArrowUpRight size={18} color="#10b981" /> Network Throughput (KB)</>}
            </h4>

            {metrics.length > 0 && (
              <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontFamily: 'var(--font-mono)' }}>
                {metrics.length} Datapoints | Granularity: {timeRange === '1h' ? '1 min' : timeRange === '6h' ? '5 min' : timeRange === '24h' ? '15 min' : '1 hour'}
              </span>
            )}
          </div>

          <div style={{ width: '100%', height: '320px' }}>
            <ResponsiveContainer width="100%" height="100%">
              {activeMetricTab === 'cpu' ? (
                <AreaChart data={formattedChartData}>
                  <defs>
                    <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="formattedTime" stroke="#6b7280" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#6b7280" fontSize={11} unit="%" />
                  <Tooltip
                    contentStyle={{ background: '#121826', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', color: '#f3f4f6' }}
                  />
                  <Area type="monotone" dataKey="cpu" name="CPU %" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorCpu)" />
                </AreaChart>
              ) : activeMetricTab === 'memory' ? (
                <AreaChart data={formattedChartData}>
                  <defs>
                    <linearGradient id="colorMem" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="formattedTime" stroke="#6b7280" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#6b7280" fontSize={11} unit="%" />
                  <Tooltip
                    contentStyle={{ background: '#121826', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', color: '#f3f4f6' }}
                  />
                  <Area type="monotone" dataKey="memory" name="Memory %" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorMem)" />
                </AreaChart>
              ) : activeMetricTab === 'disk' ? (
                <LineChart data={formattedChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="formattedTime" stroke="#6b7280" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#6b7280" fontSize={11} unit="%" />
                  <Tooltip
                    contentStyle={{ background: '#121826', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', color: '#f3f4f6' }}
                  />
                  <Line type="monotone" dataKey="disk" name="Disk %" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                </LineChart>
              ) : (
                <LineChart data={formattedChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="formattedTime" stroke="#6b7280" fontSize={11} />
                  <YAxis stroke="#6b7280" fontSize={11} unit=" KB" />
                  <Tooltip
                    contentStyle={{ background: '#121826', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', color: '#f3f4f6' }}
                  />
                  <Line type="monotone" dataKey="networkIn" name="Network In (KB)" stroke="#10b981" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="networkOut" name="Network Out (KB)" stroke="#3b82f6" strokeWidth={2} dot={false} />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Metadata Footer */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', background: 'rgba(10, 13, 20, 0.4)', padding: '1rem', borderRadius: '10px', fontSize: '0.8rem', color: '#9ca3af' }}>
          <div><strong style={{ color: '#d1d5db' }}>Type:</strong> {instance.instanceType}</div>
          <div><strong style={{ color: '#d1d5db' }}>Launch Time:</strong> {new Date(instance.launchTime).toLocaleString()}</div>
          <div><strong style={{ color: '#d1d5db' }}>Private IP:</strong> {instance.privateIpAddress}</div>
          <div><strong style={{ color: '#d1d5db' }}>Public IP:</strong> {instance.publicIpAddress || 'None'}</div>
        </div>

      </div>
    </div>
  );
};
