import { useState, useEffect } from 'react';

const pageTitles = {
  overview: { title: 'Dashboard Overview', sub: 'Real-time parking and mobility analytics' },
  parking: { title: 'Parking Management', sub: 'Book, manage, and track parking reservations' },
  rides: { title: 'Ride Services', sub: 'Book cabs, shuttles, and e-rickshaws' },
  availability: { title: 'Availability Monitor', sub: 'Live slot tracking and conflict resolution' },
  pricing: { title: 'Dynamic Pricing', sub: 'Surge pricing, subscriptions, and loyalty rewards' },
  settings: { title: 'Settings', sub: 'Preferences and offline mode configuration' },
};

export default function Header({ activePage, onToggleSidebar }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const page = pageTitles[activePage] || pageTitles.overview;

  return (
    <header className="top-header">
      <div className="header-left">
        <h2>{page.title}</h2>
        <p>{page.sub}</p>
      </div>
      <div className="header-right">
        <div className="header-clock">
          🕐 {time.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
          {' · '}
          {time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </div>
        <button className="header-btn" title="Notifications">
          🔔
          <span className="badge">3</span>
        </button>
        <button className="header-btn" title="Search">🔍</button>
        <div className="user-avatar" title="Demo User">RS</div>
      </div>
      <button className="mobile-nav-toggle" onClick={onToggleSidebar}>☰</button>
    </header>
  );
}
