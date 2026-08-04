import React, { useState } from 'react';
import { X, Shield, User, Key, Check } from 'lucide-react';
import { UserSession } from '../types/dashboard';
import { apiService } from '../services/api';

interface AuthModalProps {
  currentUser: UserSession | null;
  onClose: () => void;
  onLoginSuccess: (user: UserSession) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  currentUser,
  onClose,
  onLoginSuccess,
}) => {
  const [email, setEmail] = useState(currentUser?.email || '');
  const [role, setRole] = useState<'admin' | 'viewer'>(currentUser?.role || 'admin');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (selectedRole: 'admin' | 'viewer') => {
    setIsLoading(true);
    try {
      const session = await apiService.login(selectedRole, email);
      onLoginSuccess(session);
      onClose();
    } catch (err) {
      alert('Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '460px',
          padding: '1.75rem',
          background: 'rgba(12, 16, 26, 0.95)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f3f4f6', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={20} color="#3b82f6" /> Session & Role Authentication
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <p style={{ fontSize: '0.85rem', color: '#9ca3af', marginBottom: '1.25rem' }}>
          Select a pre-configured role to test Role-Based Access Control (RBAC). Admin can configure/delete alarms; Viewer is read-only.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          {/* Quick Select Admin Role */}
          <div
            onClick={() => handleLogin('admin')}
            className="glass-panel-hover"
            style={{
              padding: '1rem',
              borderRadius: '10px',
              border: role === 'admin' ? '1px solid #f59e0b' : '1px solid var(--border-color)',
              background: 'rgba(245, 158, 11, 0.05)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Shield size={22} color="#f59e0b" />
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f3f4f6' }}>Admin Role</h4>
                <p style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Full access (Create/Delete Alarms, Thresholds)</p>
              </div>
            </div>
            {currentUser?.role === 'admin' && <Check size={18} color="#f59e0b" />}
          </div>

          {/* Quick Select Viewer Role */}
          <div
            onClick={() => handleLogin('viewer')}
            className="glass-panel-hover"
            style={{
              padding: '1rem',
              borderRadius: '10px',
              border: role === 'viewer' ? '1px solid #3b82f6' : '1px solid var(--border-color)',
              background: 'rgba(59, 130, 246, 0.05)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <User size={22} color="#3b82f6" />
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f3f4f6' }}>Viewer Role</h4>
                <p style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Read-only access to metrics & alarms</p>
              </div>
            </div>
            {currentUser?.role === 'viewer' && <Check size={18} color="#3b82f6" />}
          </div>

        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
          <button onClick={onClose} className="btn btn-secondary">
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
