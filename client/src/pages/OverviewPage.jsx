import { useState, useEffect, useRef } from 'react';
import { getDashboardStats, getBookings, getRides } from '../services/api';

function AnimatedNumber({ value, prefix = '', suffix = '' }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    let start = 0;
    const end = parseInt(value);
    if (isNaN(end)) return;
    const duration = 1200;
    const stepTime = 16;
    const steps = duration / stepTime;
    const increment = end / steps;
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setDisplay(end);
        clearInterval(timer);
      } else {
        setDisplay(Math.floor(start));
      }
    }, stepTime);
    
    return () => clearInterval(timer);
  }, [value]);

  return <span>{prefix}{display.toLocaleString()}{suffix}</span>;
}

export default function OverviewPage() {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsData, bookingsData, ridesData] = await Promise.all([
        getDashboardStats(),
        getBookings(),
        getRides()
      ]);
      setStats(statsData);
      setBookings(bookingsData);
      setRides(ridesData);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-content">
        <div className="kpi-grid">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="glass-card kpi-card">
              <div className="skeleton" style={{ height: 44, width: 44, borderRadius: 12 }} />
              <div className="skeleton" style={{ height: 36, width: '60%', marginTop: 16 }} />
              <div className="skeleton" style={{ height: 16, width: '40%', marginTop: 8 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const kpis = stats ? [
    { label: 'Total Slots', value: stats.totalSlots, icon: '🏗️', color: 'purple', trend: '+12%', trendDir: 'up' },
    { label: 'Available Now', value: stats.availableSlots, icon: '✅', color: 'emerald', trend: `${stats.occupancyRate}% full`, trendDir: stats.occupancyRate > 80 ? 'down' : 'up' },
    { label: 'Active Bookings', value: stats.activeBookings, icon: '📋', color: 'cyan', trend: '+8%', trendDir: 'up' },
    { label: "Today's Revenue", value: stats.todayRevenue, icon: '💰', color: 'amber', trend: '+24%', trendDir: 'up', prefix: '₹' },
  ] : [];

  return (
    <div className="page-content fade-in">
      {/* KPI Cards */}
      <div className="kpi-grid">
        {kpis.map((kpi, i) => (
          <div key={i} className={`glass-card kpi-card ${kpi.color}`}>
            <div className="kpi-header">
              <div className={`kpi-icon ${kpi.color}`}>{kpi.icon}</div>
              <span className={`kpi-trend ${kpi.trendDir}`}>{kpi.trend}</span>
            </div>
            <div className="kpi-value">
              <AnimatedNumber value={kpi.value} prefix={kpi.prefix || ''} />
            </div>
            <div className="kpi-label">{kpi.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Station Occupancy */}
        <div className="glass-card">
          <div className="section-title">
            <span className="icon">🏢</span> Station Occupancy
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {stats?.stationStats?.map((station, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-8">
                  <span className="text-sm font-semibold">{station.name}</span>
                  <span className="text-xs text-muted">
                    {station.available}/{station.total} free · {station.occupancy}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className={`progress-bar-fill ${station.occupancy > 80 ? 'amber' : station.occupancy > 60 ? 'cyan' : 'emerald'}`}
                    style={{ width: `${station.occupancy}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-card">
          <div className="section-title">
            <span className="icon">🕐</span> Recent Activity
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {bookings.slice(0, 3).map((booking, i) => (
              <div key={i} className="ride-card">
                <div className={`ride-icon ${booking.vehicleType === 'ev' ? 'e-rickshaw' : 'cab'}`}>
                  {booking.vehicleType === 'ev' ? '⚡' : booking.vehicleType === 'suv' ? '🚙' : '🚗'}
                </div>
                <div className="ride-info">
                  <h4>{booking.userName}</h4>
                  <p>{booking.station} · Slot {booking.slotNumber}</p>
                </div>
                <div className="ride-meta">
                  <div className="ride-fare">₹{booking.amount}</div>
                  <span className={`status-badge ${booking.status}`}>{booking.status}</span>
                </div>
              </div>
            ))}
            {rides.slice(0, 2).map((ride, i) => (
              <div key={`ride-${i}`} className="ride-card">
                <div className={`ride-icon ${ride.rideType}`}>
                  {ride.rideType === 'cab' ? '🚕' : ride.rideType === 'shuttle' ? '🚌' : '🛺'}
                </div>
                <div className="ride-info">
                  <h4>{ride.userName} · {ride.rideType}</h4>
                  <p>{ride.fromStation} → {ride.destination}</p>
                </div>
                <div className="ride-meta">
                  <div className="ride-fare">₹{ride.fare}</div>
                  <span className={`status-badge ${ride.status}`}>{ride.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions & Surge */}
      <div className="grid-2">
        <div className="glass-card">
          <div className="section-title">
            <span className="icon">⚡</span> Quick Actions
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <button className="btn btn-primary btn-lg" style={{ justifyContent: 'flex-start' }}>
              🅿️ Book Parking
            </button>
            <button className="btn btn-outline btn-lg" style={{ justifyContent: 'flex-start' }}>
              🚕 Book Ride
            </button>
            <button className="btn btn-outline btn-lg" style={{ justifyContent: 'flex-start' }}>
              📊 View Reports
            </button>
            <button className="btn btn-outline btn-lg" style={{ justifyContent: 'flex-start' }}>
              💳 Subscriptions
            </button>
          </div>
        </div>

        <div className="glass-card">
          <div className="section-title">
            <span className="icon">📈</span> Current Surge
          </div>
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div className="surge-gauge">
              <div className="surge-gauge-circle" />
              <div className="surge-gauge-value">
                <div className="multiplier" style={{ color: stats?.surgeMultiplier > 1.5 ? 'var(--accent-rose)' : stats?.surgeMultiplier > 1.0 ? 'var(--accent-amber)' : 'var(--accent-emerald)' }}>
                  {stats?.surgeMultiplier || 1.0}x
                </div>
                <div className="label">Surge Rate</div>
              </div>
            </div>
            <p className="text-sm text-muted">
              {stats?.surgeMultiplier > 1.5 ? '🔴 Peak demand - higher rates active' :
               stats?.surgeMultiplier > 1.0 ? '🟡 Moderate demand' :
               '🟢 Low demand - best rates available'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
