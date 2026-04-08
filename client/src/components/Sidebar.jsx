import { useState, useEffect } from 'react';

const navItems = [
  { id: 'overview', label: 'Overview', icon: '📊', section: 'MAIN' },
  { id: 'parking', label: 'Parking', icon: '🅿️', section: 'MAIN' },
  { id: 'rides', label: 'Rides', icon: '🚕', section: 'MAIN', badge: 2 },
  { id: 'availability', label: 'Availability', icon: '📡', section: 'MONITORING' },
  { id: 'pricing', label: 'Pricing', icon: '💰', section: 'MONITORING' },
  { id: 'settings', label: 'Settings', icon: '⚙️', section: 'SYSTEM' },
];

export default function Sidebar({ activePage, onPageChange, isOpen, onClose }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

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

  const sections = ['MAIN', 'MONITORING', 'SYSTEM'];

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0,0,0,0.5)', zIndex: 99, display: 'none'
      }} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">🚗</div>
            <div className="sidebar-logo-text">
              <h1>Park & Ride</h1>
              <span>Smart Mobility</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {sections.map(section => (
            <div key={section}>
              <div className="nav-section-label">{section}</div>
              {navItems.filter(item => item.section === section).map(item => (
                <button
                  key={item.id}
                  className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                  onClick={() => { onPageChange(item.id); onClose?.(); }}
                >
                  <span className="nav-item-icon">{item.icon}</span>
                  <span>{item.label}</span>
                  {item.badge && <span className="nav-item-badge">{item.badge}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="connection-status">
            <span className={`connection-dot ${isOnline ? '' : 'offline'}`} />
            <span>{isOnline ? 'System Online' : 'Offline Mode'}</span>
          </div>
        </div>
      </aside>
    </>
  );
}
