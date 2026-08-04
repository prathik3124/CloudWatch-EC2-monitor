import {
  EC2Instance,
  MetricDataPoint,
  CloudWatchAlarm,
  ClusterSummary,
  AlertLogEntry,
  UserSession,
} from '../types/dashboard';

const API_BASE = '/api';

class ApiService {
  private token: string | null = localStorage.getItem('cw_token');

  public setToken(token: string | null) {
    this.token = token;
    if (token) localStorage.setItem('cw_token', token);
    else localStorage.removeItem('cw_token');
  }

  private getHeaders(): HeadersInit {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  public async login(role: 'admin' | 'viewer', email?: string): Promise<UserSession> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, email }),
    });
    if (!res.ok) throw new Error('Login failed');
    const data = await res.json();
    this.setToken(data.token);
    return { ...data.user, token: data.token };
  }

  public async getSummary(): Promise<ClusterSummary> {
    const res = await fetch(`${API_BASE}/summary`, { headers: this.getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch summary');
    return res.json();
  }

  public async getInstances(): Promise<EC2Instance[]> {
    const res = await fetch(`${API_BASE}/instances`, { headers: this.getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch instances');
    return res.json();
  }

  public async getInstanceMetrics(
    instanceId: string,
    range: '1h' | '6h' | '24h' | '7d' = '1h'
  ): Promise<{ instanceId: string; timeRange: string; metrics: MetricDataPoint[] }> {
    const res = await fetch(`${API_BASE}/instances/${instanceId}/metrics?range=${range}`, {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch metrics');
    return res.json();
  }

  public async getAlarms(): Promise<CloudWatchAlarm[]> {
    const res = await fetch(`${API_BASE}/alarms`, { headers: this.getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch alarms');
    return res.json();
  }

  public async createAlarm(alarmData: Partial<CloudWatchAlarm>): Promise<CloudWatchAlarm> {
    const res = await fetch(`${API_BASE}/alarms`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(alarmData),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || err.error || 'Failed to create alarm');
    }
    const data = await res.json();
    return data.alarm;
  }

  public async deleteAlarm(alarmName: string): Promise<void> {
    const res = await fetch(`${API_BASE}/alarms/${encodeURIComponent(alarmName)}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete alarm');
  }

  public async getAlertHistory(): Promise<AlertLogEntry[]> {
    const res = await fetch(`${API_BASE}/alerts/history`, { headers: this.getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch alert history');
    return res.json();
  }

  public async acknowledgeAlert(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/alarms/${encodeURIComponent(id)}/acknowledge`, {
      method: 'POST',
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to acknowledge alert');
  }
}

export const apiService = new ApiService();
