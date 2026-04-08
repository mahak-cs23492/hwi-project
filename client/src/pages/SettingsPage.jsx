import { useState, useEffect } from 'react';

export default function SettingsPage() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [offlineMode, setOfflineMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [autoSync, setAutoSync] = useState(true);
  const [cachedData, setCachedData] = useState({ bookings: 4, routes: 2, passes: 3 });
  const [syncStatus, setSyncStatus] = useState('synced');

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const Toggle = ({ checked, onChange, color = 'var(--accent-primary)' }) => (
    <div
      onClick={() => onChange(!checked)}
      style={{
        width: 48, height: 26, borderRadius: 13, cursor: 'pointer',
        background: checked ? color : 'rgba(255,255,255,0.1)',
        position: 'relative', transition: 'all 0.2s'
      }}
    >
      <div style={{
        width: 20, height: 20, borderRadius: '50%', background: 'white',
        position: 'absolute', top: 3,
        left: checked ? 25 : 3, transition: 'all 0.2s'
      }} />
    </div>
  );

  const simulateSync = () => {
    setSyncStatus('syncing');
    setTimeout(() => setSyncStatus('synced'), 2000);
  };

  return (
    <div className="page-content fade-in">
      <div className="grid-2">
        {/* Connection Status */}
        <div className="glass-card">
          <div className="section-title">
            <span className="icon">📡</span> Connection Status
          </div>
          
          <div style={{
            textAlign: 'center', padding: 32,
            background: isOnline ? 'rgba(16, 185, 129, 0.06)' : 'rgba(244, 63, 94, 0.06)',
            borderRadius: 16, border: `1px solid ${isOnline ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)'}`,
            marginBottom: 24
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>{isOnline ? '🟢' : '🔴'}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: isOnline ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
              {isOnline ? 'Connected' : 'Offline'}
            </div>
            <div className="text-sm text-muted mt-12">
              {isOnline ? 'All services are running normally' : 'Using cached data. Changes will sync when reconnected.'}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="flex items-center justify-between" style={{ padding: '14px 16px', background: 'var(--bg-glass)', borderRadius: 12 }}>
              <div>
                <div className="text-sm font-semibold">📴 Force Offline Mode</div>
                <div className="text-xs text-muted">Test offline capabilities</div>
              </div>
              <Toggle checked={offlineMode} onChange={setOfflineMode} color="var(--accent-amber)" />
            </div>

            <div className="flex items-center justify-between" style={{ padding: '14px 16px', background: 'var(--bg-glass)', borderRadius: 12 }}>
              <div>
                <div className="text-sm font-semibold">🔄 Auto-Sync</div>
                <div className="text-xs text-muted">Sync data on reconnection</div>
              </div>
              <Toggle checked={autoSync} onChange={setAutoSync} color="var(--accent-emerald)" />
            </div>

            <button className="btn btn-outline w-full" onClick={simulateSync}>
              {syncStatus === 'syncing' ? '⏳ Syncing...' : '🔄 Sync Now'}
            </button>
          </div>
        </div>

        {/* Offline Data */}
        <div className="glass-card">
          <div className="section-title">
            <span className="icon">💾</span> Cached Offline Data
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ padding: 20, background: 'var(--bg-glass)', borderRadius: 12 }}>
              <div className="flex items-center justify-between mb-12">
                <span className="text-sm font-semibold">📋 Cached Reservations</span>
                <span className="status-badge active">{cachedData.bookings} items</span>
              </div>
              <div className="text-xs text-muted">
                Your active bookings are stored locally for offline access.
                QR codes and digital passes work without internet.
              </div>
            </div>

            <div style={{ padding: 20, background: 'var(--bg-glass)', borderRadius: 12 }}>
              <div className="flex items-center justify-between mb-12">
                <span className="text-sm font-semibold">🗺️ Stored Navigation Routes</span>
                <span className="status-badge confirmed">{cachedData.routes} maps</span>
              </div>
              <div className="text-xs text-muted">
                Parking area maps and metro station layouts are preloaded.
                Voice-guided navigation available offline.
              </div>
            </div>

            <div style={{ padding: 20, background: 'var(--bg-glass)', borderRadius: 12 }}>
              <div className="flex items-center justify-between mb-12">
                <span className="text-sm font-semibold">🎫 Digital Passes</span>
                <span className="status-badge active">{cachedData.passes} passes</span>
              </div>
              <div className="text-xs text-muted">
                QR codes are generated client-side and stored for offline use.
                Show at parking gates even without network.
              </div>
            </div>
          </div>

          <div className="divider" />

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Cached data size</span>
            <span className="text-sm font-semibold">2.4 MB</span>
          </div>
          <button className="btn btn-danger btn-sm mt-16">🗑️ Clear Cache</button>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="glass-card mt-24">
        <div className="section-title">
          <span className="icon">🔔</span> Preferences
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          {[
            { label: 'Push Notifications', desc: 'Booking confirmations and ride updates', icon: '🔔', key: 'notifications' },
            { label: 'Dark Mode', desc: 'Use dark theme (recommended)', icon: '🌙', key: 'darkMode' },
            { label: 'Surge Alerts', desc: 'Notify when prices drop below threshold', icon: '📉', key: 'surgeAlerts' },
            { label: 'Auto Check-in', desc: 'Use LPR for automatic check-in', icon: '📸', key: 'autoCheckin' },
            { label: 'Ride Pooling Default', desc: 'Enable pooling by default for rides', icon: '🤝', key: 'pooling' },
            { label: 'Voice Navigation', desc: 'Audio guidance in parking areas', icon: '🔊', key: 'voice' }
          ].map((pref, i) => (
            <div key={i} className="flex items-center justify-between" style={{
              padding: '16px', background: 'var(--bg-glass)', borderRadius: 12,
              border: '1px solid var(--border-subtle)'
            }}>
              <div className="flex items-center gap-12">
                <span style={{ fontSize: 24 }}>{pref.icon}</span>
                <div>
                  <div className="text-sm font-semibold">{pref.label}</div>
                  <div className="text-xs text-muted">{pref.desc}</div>
                </div>
              </div>
              <Toggle checked={i < 2} onChange={() => {}} />
            </div>
          ))}
        </div>
      </div>

      {/* Profile */}
      <div className="glass-card mt-24">
        <div className="section-title">
          <span className="icon">👤</span> Profile
        </div>
        <div className="flex items-center gap-20">
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'var(--gradient-primary)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            fontSize: 28, fontWeight: 700
          }}>RS</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>Rahul Sharma</div>
            <div className="text-sm text-muted">rahul.sharma@email.com</div>
            <div className="text-xs text-muted mt-12">
              Member since March 2026 · Gold Tier · 2,450 points
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
