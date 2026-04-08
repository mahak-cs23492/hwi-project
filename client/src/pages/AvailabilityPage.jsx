import { useState, useEffect } from 'react';
import { getAvailability, getConflicts } from '../services/api';

export default function AvailabilityPage() {
  const [data, setData] = useState(null);
  const [conflicts, setConflicts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStation, setSelectedStation] = useState(null);
  const [gracePeriodCountdown, setGracePeriodCountdown] = useState(1800); // 30 min in seconds

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setGracePeriodCountdown(prev => prev > 0 ? prev - 1 : 1800);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const loadData = async () => {
    try {
      const [availData, conflictsData] = await Promise.all([
        getAvailability(),
        getConflicts()
      ]);
      setData(availData);
      setConflicts(conflictsData);
      if (!selectedStation && availData.stations.length > 0) {
        setSelectedStation(availData.stations[0]);
      }
    } catch (err) {
      console.error('Failed to load availability:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (loading) {
    return <div className="page-content"><div className="skeleton" style={{ height: 400 }} /></div>;
  }

  const totalSlots = data?.stations?.reduce((s, st) => s + st.total, 0) || 0;
  const totalAvail = data?.stations?.reduce((s, st) => s + st.available, 0) || 0;
  const totalSensorsOnline = data?.stations?.reduce((s, st) => s + st.sensorsOnline, 0) || 0;
  const totalSensorsOffline = data?.stations?.reduce((s, st) => s + st.sensorsOffline, 0) || 0;

  return (
    <div className="page-content fade-in">
      {/* Overview KPIs */}
      <div className="kpi-grid">
        <div className="glass-card kpi-card emerald">
          <div className="kpi-header">
            <div className="kpi-icon emerald">📡</div>
            <span className="kpi-trend up">Live</span>
          </div>
          <div className="kpi-value">{totalAvail}</div>
          <div className="kpi-label">Available Slots</div>
        </div>
        <div className="glass-card kpi-card rose">
          <div className="kpi-header">
            <div className="kpi-icon rose">🚗</div>
          </div>
          <div className="kpi-value">{totalSlots - totalAvail}</div>
          <div className="kpi-label">Occupied / Reserved</div>
        </div>
        <div className="glass-card kpi-card cyan">
          <div className="kpi-header">
            <div className="kpi-icon cyan">🔌</div>
            <span className="kpi-trend up">{Math.round(totalSensorsOnline / (totalSensorsOnline + totalSensorsOffline) * 100)}%</span>
          </div>
          <div className="kpi-value">{totalSensorsOnline}</div>
          <div className="kpi-label">IoT Sensors Online</div>
        </div>
        <div className="glass-card kpi-card amber">
          <div className="kpi-header">
            <div className="kpi-icon amber">⏱️</div>
          </div>
          <div className="kpi-value">{formatTime(gracePeriodCountdown)}</div>
          <div className="kpi-label">Next Auto-Cancel Timer</div>
        </div>
      </div>

      <div className="grid-2">
        {/* Station Availability Grid */}
        <div className="glass-card">
          <div className="section-title">
            <span className="icon">🏢</span> Station Availability
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {data?.stations?.map((station, i) => {
              const occupancyPct = Math.round(((station.total - station.available) / station.total) * 100);
              return (
                <div
                  key={i}
                  onClick={() => setSelectedStation(station)}
                  style={{
                    padding: 16, borderRadius: 12, cursor: 'pointer',
                    border: `1px solid ${selectedStation?.station === station.station ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    background: selectedStation?.station === station.station ? 'rgba(99, 102, 241, 0.06)' : 'var(--bg-glass)',
                    transition: 'all 0.2s'
                  }}
                >
                  <div className="flex items-center justify-between mb-8">
                    <span className="font-semibold text-sm">{station.station}</span>
                    <div className="flex items-center gap-8">
                      <span className="sensor-dot online" title="Sensors online" />
                      <span className="text-xs text-muted">{station.sensorsOnline} sensors</span>
                      {station.sensorsOffline > 0 && (
                        <>
                          <span className="sensor-dot offline" title="Sensors offline" />
                          <span className="text-xs" style={{ color: 'var(--accent-rose)' }}>{station.sensorsOffline}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="progress-bar mb-8">
                    <div
                      className={`progress-bar-fill ${occupancyPct > 80 ? 'amber' : occupancyPct > 60 ? 'cyan' : 'emerald'}`}
                      style={{ width: `${occupancyPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted">
                    <span>🟢 {station.available} free</span>
                    <span>🔴 {station.occupied} occupied</span>
                    <span>🔵 {station.reserved} reserved</span>
                    {station.maintenance > 0 && <span>🟡 {station.maintenance} maint.</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Station Detail + Conflict Resolution */}
        <div>
          {/* Selected Station Detail */}
          {selectedStation && (
            <div className="glass-card mb-24">
              <div className="section-title">
                <span className="icon">📊</span> {selectedStation.station} — Detail
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
                <div style={{ textAlign: 'center', padding: 16, background: 'rgba(16, 185, 129, 0.06)', borderRadius: 12 }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--accent-emerald)' }}>{selectedStation.available}</div>
                  <div className="text-xs text-muted">Available</div>
                </div>
                <div style={{ textAlign: 'center', padding: 16, background: 'rgba(244, 63, 94, 0.06)', borderRadius: 12 }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--accent-rose)' }}>{selectedStation.occupied}</div>
                  <div className="text-xs text-muted">Occupied</div>
                </div>
                <div style={{ textAlign: 'center', padding: 16, background: 'rgba(99, 102, 241, 0.06)', borderRadius: 12 }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--accent-primary)' }}>{selectedStation.reserved}</div>
                  <div className="text-xs text-muted">Reserved</div>
                </div>
                <div style={{ textAlign: 'center', padding: 16, background: 'rgba(245, 158, 11, 0.06)', borderRadius: 12 }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--accent-amber)' }}>{selectedStation.maintenance}</div>
                  <div className="text-xs text-muted">Maintenance</div>
                </div>
              </div>

              <div className="divider" />

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Auto-Reassignment</span>
                <span className="status-badge active">Enabled</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-12">
                <span className="text-muted">Grace Period</span>
                <span className="font-semibold">30 minutes</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-12">
                <span className="text-muted">Last Updated</span>
                <span className="font-semibold">{new Date().toLocaleTimeString()}</span>
              </div>
            </div>
          )}

          {/* Conflict Log */}
          <div className="glass-card">
            <div className="section-title">
              <span className="icon">⚠️</span> Conflict Resolution Log
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {conflicts.map((conflict, i) => (
                <div key={i} style={{
                  padding: 14, borderRadius: 10,
                  background: 'var(--bg-glass)', border: '1px solid var(--border-subtle)'
                }}>
                  <div className="flex items-center justify-between mb-8">
                    <span className={`conflict-type ${conflict.type}`}>
                      {conflict.type === 'auto-cancel' ? '⏱️' : conflict.type === 'reassignment' ? '🔄' : conflict.type === 'double-booking' ? '⚠️' : '🔌'}
                      {' '}{conflict.type.replace('-', ' ')}
                    </span>
                    <span className={`status-badge ${conflict.resolved ? 'active' : 'maintenance'}`}>
                      {conflict.resolved ? 'Resolved' : 'Pending'}
                    </span>
                  </div>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{conflict.detail}</p>
                  <div className="flex items-center justify-between mt-12 text-xs text-muted">
                    <span>{conflict.station} · Slot {conflict.slot}</span>
                    <span>{new Date(conflict.time).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
