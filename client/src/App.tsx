import React, { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { SummaryCards } from './components/SummaryCards';
import { InstanceGrid } from './components/InstanceGrid';
import { AlarmsView } from './components/AlarmsView';
import { AlertHistoryView } from './components/AlertHistoryView';
import { InstanceDetailModal } from './components/InstanceDetailModal';
import { AuthModal } from './components/AuthModal';
import {
  EC2Instance,
  CloudWatchAlarm,
  ClusterSummary,
  AlertLogEntry,
  UserSession,
} from './types/dashboard';
import { apiService } from './services/api';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'alarms' | 'alerts'>('overview');
  const [summary, setSummary] = useState<ClusterSummary | null>(null);
  const [instances, setInstances] = useState<EC2Instance[]>([]);
  const [alarms, setAlarms] = useState<CloudWatchAlarm[]>([]);
  const [alertLogs, setAlertLogs] = useState<AlertLogEntry[]>([]);
  const [selectedInstance, setSelectedInstance] = useState<EC2Instance | null>(null);

  const [user, setUser] = useState<UserSession | null>({
    userId: 'usr-admin-01',
    email: 'admin@cloudwatch.io',
    role: 'admin',
    token: '',
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchAllData(true);
    }, 30000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const fetchAllData = async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      const [sumData, instData, alarmData, logData] = await Promise.all([
        apiService.getSummary(),
        apiService.getInstances(),
        apiService.getAlarms(),
        apiService.getAlertHistory(),
      ]);

      setSummary(sumData);
      setInstances(instData);
      setAlarms(alarmData);
      setAlertLogs(logData);
    } catch (err) {
      console.error('Failed to load CloudWatch dashboard telemetry:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="app-container">
      {/* Top Bar Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onRefresh={() => fetchAllData()}
        isRefreshing={isRefreshing}
        autoRefresh={autoRefresh}
        setAutoRefresh={setAutoRefresh}
        mode={summary?.mode || 'Loading...'}
        region={summary?.awsRegion || 'us-east-1'}
        activeAlarmsCount={summary?.activeAlarmsCount || 0}
      />

      {/* Metric Cards Summary */}
      <SummaryCards summary={summary} />

      {/* Main Tab Content */}
      <main>
        {activeTab === 'overview' && (
          <InstanceGrid
            instances={instances}
            onSelectInstance={(inst) => setSelectedInstance(inst)}
          />
        )}

        {activeTab === 'alarms' && (
          <AlarmsView
            alarms={alarms}
            instances={instances}
            user={user}
            onRefresh={() => fetchAllData()}
          />
        )}

        {activeTab === 'alerts' && (
          <AlertHistoryView
            alertLogs={alertLogs}
            onRefresh={() => fetchAllData()}
          />
        )}
      </main>

      {/* Instance Metric Charts Modal */}
      {selectedInstance && (
        <InstanceDetailModal
          instance={selectedInstance}
          onClose={() => setSelectedInstance(null)}
        />
      )}

      {/* Auth / Role Switcher Modal */}
      {isAuthModalOpen && (
        <AuthModal
          currentUser={user}
          onClose={() => setIsAuthModalOpen(false)}
          onLoginSuccess={(session) => setUser(session)}
        />
      )}
    </div>
  );
};

export default App;
