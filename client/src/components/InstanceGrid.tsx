import React, { useState } from 'react';
import { Search, Filter, Server } from 'lucide-react';
import { EC2Instance } from '../types/dashboard';
import { InstanceCard } from './InstanceCard';

interface InstanceGridProps {
  instances: EC2Instance[];
  onSelectInstance: (instance: EC2Instance) => void;
}

export const InstanceGrid: React.FC<InstanceGridProps> = ({ instances, onSelectInstance }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState<'all' | 'running' | 'stopped'>('all');

  const filteredInstances = instances.filter((inst) => {
    const matchesSearch =
      inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.instanceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.instanceType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      Object.values(inst.tags).some((v) => v.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesState = stateFilter === 'all' || inst.state === stateFilter;

    return matchesSearch && matchesState;
  });

  return (
    <div>
      {/* Controls Bar */}
      <div
        className="glass-panel"
        style={{
          padding: '1rem',
          marginBottom: '1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: '240px' }}>
          <div style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
            <Search
              size={16}
              color="#9ca3af"
              style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              placeholder="Search by instance name, ID, type, or tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '2.35rem' }}
            />
          </div>
        </div>

        {/* State Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Filter size={15} color="#9ca3af" />
          <div style={{ display: 'flex', gap: '0.25rem', background: 'rgba(10, 13, 20, 0.6)', padding: '0.2rem', borderRadius: '8px' }}>
            <button
              onClick={() => setStateFilter('all')}
              className="btn btn-sm"
              style={{
                background: stateFilter === 'all' ? 'rgba(255,255,255,0.1)' : 'transparent',
                color: stateFilter === 'all' ? '#f3f4f6' : '#9ca3af',
              }}
            >
              All ({instances.length})
            </button>
            <button
              onClick={() => setStateFilter('running')}
              className="btn btn-sm"
              style={{
                background: stateFilter === 'running' ? 'rgba(52, 211, 153, 0.15)' : 'transparent',
                color: stateFilter === 'running' ? '#34d399' : '#9ca3af',
              }}
            >
              Running ({instances.filter((i) => i.state === 'running').length})
            </button>
            <button
              onClick={() => setStateFilter('stopped')}
              className="btn btn-sm"
              style={{
                background: stateFilter === 'stopped' ? 'rgba(107, 114, 128, 0.2)' : 'transparent',
                color: stateFilter === 'stopped' ? '#9ca3af' : '#9ca3af',
              }}
            >
              Stopped ({instances.filter((i) => i.state === 'stopped').length})
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      {filteredInstances.length > 0 ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.25rem',
          }}
        >
          {filteredInstances.map((instance) => (
            <InstanceCard key={instance.instanceId} instance={instance} onSelect={onSelectInstance} />
          ))}
        </div>
      ) : (
        <div
          className="glass-panel"
          style={{
            padding: '3rem',
            textAlign: 'center',
            color: '#9ca3af',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <Server size={48} color="#4b5563" />
          <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>No EC2 instances found matching criteria</p>
          <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>Try adjusting your search query or state filters.</p>
        </div>
      )}
    </div>
  );
};
