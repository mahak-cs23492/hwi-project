import { useState, useEffect } from 'react';
import { getRides, bookRide, cancelRide, rateRide, getStations } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function RidesPage() {
  const addToast = useToast();
  const [rides, setRides] = useState([]);
  const [stations, setStations] = useState([]);
  const [activeTab, setActiveTab] = useState('book');
  const [selectedType, setSelectedType] = useState('cab');
  const [isPooling, setIsPooling] = useState(false);
  const [isScheduled, setIsScheduled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [rideForm, setRideForm] = useState({
    fromStation: '',
    destination: '',
    scheduledTime: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ridesData, stationsData] = await Promise.all([getRides(), getStations()]);
      setRides(ridesData);
      setStations(stationsData);
      if (stationsData.length > 0) {
        setRideForm(prev => ({ ...prev, fromStation: stationsData[0].name }));
      }
    } catch (err) {
      console.error('Failed to load rides:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBookRide = async () => {
    if (!rideForm.fromStation || !rideForm.destination) {
      addToast('Please fill in pickup and destination', 'warning');
      return;
    }
    setBooking(true);
    try {
      const newRide = await bookRide({
        rideType: selectedType,
        fromStation: rideForm.fromStation,
        destination: rideForm.destination,
        isPooling,
        isScheduled,
        scheduledTime: isScheduled ? rideForm.scheduledTime : null
      });
      setRides(prev => [...prev, newRide]);
      addToast(`${selectedType} booked! Driver ${newRide.driverName} assigned. ETA: ${newRide.estimatedDuration} min`, 'success');
      setRideForm(prev => ({ ...prev, destination: '' }));
      setActiveTab('history');
    } catch (err) {
      addToast('Booking failed: ' + err.message, 'error');
    } finally {
      setBooking(false);
    }
  };

  const handleCancelRide = async (rideId) => {
    try {
      await cancelRide(rideId);
      setRides(prev => prev.map(r => r.rideId === rideId ? { ...r, status: 'cancelled' } : r));
      addToast('Ride cancelled', 'info');
    } catch (err) {
      addToast('Cancel failed', 'error');
    }
  };

  const handleRate = async (rideId, rating) => {
    try {
      await rateRide(rideId, rating);
      setRides(prev => prev.map(r => r.rideId === rideId ? { ...r, rating } : r));
      addToast(`Rated ${rating} stars`, 'success');
    } catch (err) {
      addToast('Rating failed', 'error');
    }
  };

  const rideTypes = [
    { id: 'cab', icon: '🚕', name: 'Cab', desc: 'Private ride', basePrice: '₹80+' },
    { id: 'shuttle', icon: '🚌', name: 'Shuttle', desc: 'Shared bus', basePrice: '₹30+' },
    { id: 'e-rickshaw', icon: '🛺', name: 'E-Rickshaw', desc: 'Green ride', basePrice: '₹50+' }
  ];

  const destinations = [
    'Connaught Place', 'Cyber Hub', 'Red Fort', 'India Gate', 'Nehru Place',
    'Saket Mall', 'ITO', 'Lajpat Nagar', 'Hauz Khas Village', 'DLF Phase 3'
  ];

  return (
    <div className="page-content fade-in">
      <div className="tab-bar" style={{ maxWidth: 400 }}>
        <button className={`tab-btn ${activeTab === 'book' ? 'active' : ''}`} onClick={() => setActiveTab('book')}>
          🚕 Book Ride
        </button>
        <button className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
          📋 Ride History
        </button>
      </div>

      {activeTab === 'book' && (
        <div className="grid-2">
          {/* Ride Type Selection */}
          <div className="glass-card">
            <div className="section-title">
              <span className="icon">🚗</span> Choose Ride Type
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
              {rideTypes.map(type => (
                <div
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  style={{
                    padding: 20, borderRadius: 16, textAlign: 'center', cursor: 'pointer',
                    border: `2px solid ${selectedType === type.id ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    background: selectedType === type.id ? 'rgba(99, 102, 241, 0.08)' : 'var(--bg-glass)',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ fontSize: 36, marginBottom: 8 }}>{type.icon}</div>
                  <div className="font-semibold text-sm">{type.name}</div>
                  <div className="text-xs text-muted">{type.desc}</div>
                  <div className="text-xs font-semibold mt-12" style={{ color: 'var(--accent-cyan)' }}>{type.basePrice}</div>
                </div>
              ))}
            </div>

            {/* Options */}
            <div className="flex items-center justify-between mb-16" style={{ padding: '12px 16px', background: 'var(--bg-glass)', borderRadius: 12 }}>
              <div>
                <div className="text-sm font-semibold">🤝 Ride Pooling</div>
                <div className="text-xs text-muted">Save up to 40% by sharing</div>
              </div>
              <div
                onClick={() => setIsPooling(!isPooling)}
                style={{
                  width: 48, height: 26, borderRadius: 13, cursor: 'pointer',
                  background: isPooling ? 'var(--accent-emerald)' : 'rgba(255,255,255,0.1)',
                  position: 'relative', transition: 'all 0.2s'
                }}
              >
                <div style={{
                  width: 20, height: 20, borderRadius: '50%', background: 'white',
                  position: 'absolute', top: 3,
                  left: isPooling ? 25 : 3, transition: 'all 0.2s'
                }} />
              </div>
            </div>

            <div className="flex items-center justify-between mb-16" style={{ padding: '12px 16px', background: 'var(--bg-glass)', borderRadius: 12 }}>
              <div>
                <div className="text-sm font-semibold">📅 Schedule Ride</div>
                <div className="text-xs text-muted">Book for later</div>
              </div>
              <div
                onClick={() => setIsScheduled(!isScheduled)}
                style={{
                  width: 48, height: 26, borderRadius: 13, cursor: 'pointer',
                  background: isScheduled ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)',
                  position: 'relative', transition: 'all 0.2s'
                }}
              >
                <div style={{
                  width: 20, height: 20, borderRadius: '50%', background: 'white',
                  position: 'absolute', top: 3,
                  left: isScheduled ? 25 : 3, transition: 'all 0.2s'
                }} />
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="glass-card">
            <div className="section-title">
              <span className="icon">📍</span> Ride Details
            </div>

            <div className="form-group">
              <label className="form-label">Pickup Station</label>
              <select
                className="form-select"
                value={rideForm.fromStation}
                onChange={e => setRideForm(prev => ({ ...prev, fromStation: e.target.value }))}
              >
                {stations.map(s => (
                  <option key={s.name} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Destination</label>
              <select
                className="form-select"
                value={rideForm.destination}
                onChange={e => setRideForm(prev => ({ ...prev, destination: e.target.value }))}
              >
                <option value="">Select destination...</option>
                {destinations.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {isScheduled && (
              <div className="form-group">
                <label className="form-label">Scheduled Time</label>
                <input
                  type="datetime-local"
                  className="form-input"
                  value={rideForm.scheduledTime}
                  onChange={e => setRideForm(prev => ({ ...prev, scheduledTime: e.target.value }))}
                />
              </div>
            )}

            {/* Fare Estimate */}
            <div style={{
              padding: 20, background: 'rgba(99, 102, 241, 0.06)', borderRadius: 12,
              border: '1px dashed rgba(99, 102, 241, 0.2)', margin: '20px 0'
            }}>
              <div className="text-xs text-muted mb-8">Estimated Fare</div>
              <div className="flex items-center justify-between">
                <div>
                  <span style={{ fontSize: 28, fontWeight: 800 }}>
                    ₹{selectedType === 'cab' ? (isPooling ? '72' : '120') : selectedType === 'shuttle' ? '35' : (isPooling ? '42' : '70')}
                  </span>
                  <span className="text-xs text-muted"> approx</span>
                </div>
                {isPooling && (
                  <span className="status-badge available">💰 40% saved</span>
                )}
              </div>
              <div className="text-xs text-muted mt-12">
                {selectedType === 'cab' ? '🚕' : selectedType === 'shuttle' ? '🚌' : '🛺'} {selectedType} · {isPooling ? 'Shared' : 'Private'} · ~15 min
              </div>
            </div>

            <button
              className="btn btn-primary w-full btn-lg"
              onClick={handleBookRide}
              disabled={booking}
            >
              {booking ? '⏳ Finding Driver...' : `🚀 Book ${selectedType}`}
            </button>

            {/* Metro Schedule Integration */}
            <div className="divider" />
            <div className="section-title" style={{ fontSize: 14 }}>
              <span className="icon">🚇</span> Metro Schedule
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { line: 'Blue Line', next: '3 min', status: 'On Time' },
                { line: 'Yellow Line', next: '7 min', status: 'On Time' },
                { line: 'Violet Line', next: '12 min', status: 'Delayed' }
              ].map((metro, i) => (
                <div key={i} className="flex items-center justify-between" style={{ padding: '8px 12px', background: 'var(--bg-glass)', borderRadius: 8 }}>
                  <span className="text-sm">{metro.line}</span>
                  <div className="flex items-center gap-12">
                    <span className="text-xs font-semibold" style={{ color: 'var(--accent-cyan)' }}>Next: {metro.next}</span>
                    <span className={`status-badge ${metro.status === 'On Time' ? 'active' : 'occupied'}`} style={{ fontSize: 10, padding: '2px 8px' }}>
                      {metro.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="glass-card">
          <div className="section-title">
            <span className="icon">📋</span> Ride History
          </div>
          {rides.length === 0 ? (
            <div className="empty-state">
              <div className="icon">🚕</div>
              <h3>No Rides Yet</h3>
              <p>Book your first ride to see it here</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {rides.map((ride, i) => (
                <div key={i} className="ride-card">
                  <div className={`ride-icon ${ride.rideType}`}>
                    {ride.rideType === 'cab' ? '🚕' : ride.rideType === 'shuttle' ? '🚌' : '🛺'}
                  </div>
                  <div className="ride-info">
                    <h4>{ride.fromStation} → {ride.destination}</h4>
                    <p>
                      {ride.driverName} · ⭐ {ride.driverRating} · {ride.vehicleNumber}
                      {ride.isPooling && ' · 🤝 Pooling'}
                    </p>
                    <p style={{ fontSize: 11 }}>
                      {ride.distance} km · ~{ride.estimatedDuration} min
                      {ride.surgeMultiplier > 1 && ` · ⚡ ${ride.surgeMultiplier}x surge`}
                    </p>
                  </div>
                  <div className="ride-meta">
                    <div className="ride-fare">₹{ride.fare}</div>
                    <span className={`status-badge ${ride.status}`}>{ride.status}</span>
                    <div style={{ marginTop: 8, display: 'flex', gap: 4 }}>
                      {ride.status === 'completed' && !ride.rating && (
                        [1, 2, 3, 4, 5].map(star => (
                          <button key={star} onClick={() => handleRate(ride.rideId, star)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, opacity: 0.5 }}
                          >⭐</button>
                        ))
                      )}
                      {ride.rating && (
                        <span className="text-xs" style={{ color: 'var(--accent-amber)' }}>
                          {'⭐'.repeat(ride.rating)} 
                        </span>
                      )}
                      {['confirmed', 'searching'].includes(ride.status) && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleCancelRide(ride.rideId)}>
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
