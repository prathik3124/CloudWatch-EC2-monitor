import React from 'react';
import {
  Cloud,
  RefreshCw,
  Bell,
  Server,
  Shield,
  UserCheck,
  Zap,
  Activity,
} from 'lucide-react';
import { UserSession } from '../types/dashboard';

interface HeaderProps {
  activeTab: 'overview' | 'alarms' | 'alerts';
  setActiveTab: (tab: 'overview' | 'alarms' | 'alerts') => void;
  user: UserSession | null;
  onOpenAuth: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  autoRefresh: boolean;
  setAutoRefresh: (val: boolean) => void;
  mode: string;
  region: string;
  activeAlarmsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  user,
  onOpenAuth,
  onRefresh,
  isRefreshing,
  autoRefresh,
  setAutoRefresh,
  mode,
  region,
  activeAlarmsCount,
}) => {
  return (
    <header className="glass-panel" style={{ padding: '1rem 1.5rem', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        
        {/* Logo & AWS Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
            }}
          >
            <Cloud size={24} color="#ffffff" />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.02em', color: '#f3f4f6' }}>
                CloudWatch EC2 Monitor
              </h1>
              <span className="badge badge-running" style={{ fontSize: '0.7rem' }}>
                <span className="dot dot-pulse-green" /> {region}
              </span>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  padding: '0.2rem 0.5rem',
                  borderRadius: '6px',
                  background: mode.includes('Mock') ? 'rgba(245, 158, 11, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                  color: mode.includes('Mock') ? '#fbbf24' : '#60a5fa',
                  border: `1px solid ${mode.includes('Mock') ? 'rgba(245, 158, 11, 0.3)' : 'rgba(59, 130, 246, 0.3)'}`,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                }}
              >
                <Zap size={11} /> {mode}
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.125rem' }}>
              Real-time AWS Infrastructure Metrics, Telemetry & Threshold Alarming
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.375rem',
            background: 'rgba(10, 13, 20, 0.6)',
            padding: '0.25rem',
            borderRadius: '10px',
            border: '1px solid var(--border-color)',
          }}
        >
          <button
            onClick={() => setActiveTab('overview')}
            style={{
              padding: '0.5rem 0.875rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 600,
              background: activeTab === 'overview' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'overview' ? '#ffffff' : '#9ca3af',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.2s',
            }}
          >
            <Server size={15} /> Instances Overview
          </button>

          <button
            onClick={() => setActiveTab('alarms')}
            style={{
              padding: '0.5rem 0.875rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 600,
              background: activeTab === 'alarms' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'alarms' ? '#ffffff' : '#9ca3af',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.2s',
            }}
          >
            <Bell size={15} /> CloudWatch Alarms
            {activeAlarmsCount > 0 && (
              <span
                style={{
                  background: '#f43f5e',
                  color: 'white',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  padding: '0.1rem 0.4rem',
                  borderRadius: '999px',
                }}
              >
                {activeAlarmsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('alerts')}
            style={{
              padding: '0.5rem 0.875rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 600,
              background: activeTab === 'alerts' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'alerts' ? '#ffffff' : '#9ca3af',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.2s',
            }}
          >
            <Activity size={15} /> Alert History
          </button>
        </div>

        {/* Actions & User */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          
          {/* Auto Refresh Toggle */}
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className="btn btn-secondary btn-sm"
            title="Toggle 30s Auto Refresh"
            style={{
              borderColor: autoRefresh ? 'rgba(52, 211, 153, 0.4)' : undefined,
              color: autoRefresh ? '#34d399' : undefined,
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: autoRefresh ? '#34d399' : '#6b7280',
              }}
            />
            Auto 30s
          </button>

          {/* Manual Refresh */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="btn btn-secondary btn-sm"
            style={{ opacity: isRefreshing ? 0.6 : 1 }}
          >
            <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
            Refresh
          </button>

          {/* User Role & Login Modal Launcher */}
          <button
            onClick={onOpenAuth}
            className="btn btn-secondary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Shield size={14} color={user?.role === 'admin' ? '#f59e0b' : '#3b82f6'} />
            <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>
              {user ? user.role : 'Guest'}
            </span>
            <UserCheck size={13} color="#9ca3af" />
          </button>
        </div>

      </div>
    </header>
  );
};
