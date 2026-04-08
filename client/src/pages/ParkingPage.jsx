import { useState, useEffect, useRef } from 'react';
import { getStations, getSlots, getBookings, createBooking, cancelBooking, checkinBooking } from '../services/api';
import { useToast } from '../context/ToastContext';

function QRCode({ text }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !text) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const size = 150;
    canvas.width = size;
    canvas.height = size;

    // Simple QR-like pattern generation
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#000000';

    const moduleSize = 5;
    const modules = Math.floor(size / moduleSize);
    
    // Generate deterministic pattern from text
    let seed = 0;
    for (let i = 0; i < text.length; i++) seed += text.charCodeAt(i);
    
    const random = (s) => {
      s = Math.sin(s) * 10000;
      return s - Math.floor(s);
    };

    // Finder patterns (corners)
    const drawFinder = (x, y) => {
      for (let i = 0; i < 7; i++) {
        for (let j = 0; j < 7; j++) {
          if (i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4)) {
            ctx.fillRect((x + i) * moduleSize, (y + j) * moduleSize, moduleSize, moduleSize);
          }
        }
      }
    };

    drawFinder(1, 1);
    drawFinder(modules - 9, 1);
    drawFinder(1, modules - 9);

    // Data pattern
    for (let i = 9; i < modules - 1; i++) {
      for (let j = 9; j < modules - 1; j++) {
        if (random(seed + i * modules + j) > 0.55) {
          ctx.fillRect(i * moduleSize, j * moduleSize, moduleSize, moduleSize);
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < modules - 8; i++) {
      if (i % 2 === 0) {
        ctx.fillRect(i * moduleSize, 6 * moduleSize, moduleSize, moduleSize);
        ctx.fillRect(6 * moduleSize, i * moduleSize, moduleSize, moduleSize);
      }
    }
  }, [text]);

  return <canvas ref={canvasRef} style={{ imageRendering: 'pixelated' }} />;
}

export default function ParkingPage() {
  const addToast = useToast();
  const [stations, setStations] = useState([]);
  const [selectedStation, setSelectedStation] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(null);
  const [activeTab, setActiveTab] = useState('book');
  const [loading, setLoading] = useState(true);
  const [bookingForm, setBookingForm] = useState({
    vehiclePlate: '',
    vehicleType: 'car',
    bookingType: 'hourly',
    startTime: '',
    endTime: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedStation) loadSlots(selectedStation);
  }, [selectedStation]);

  const loadData = async () => {
    try {
      const [stationsData, bookingsData] = await Promise.all([
        getStations(),
        getBookings()
      ]);
      setStations(stationsData);
      setBookings(bookingsData);
      if (stationsData.length > 0) {
        setSelectedStation(stationsData[0].name);
      }
    } catch (err) {
      console.error('Failed to load parking data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadSlots = async (stationName) => {
    try {
      const slotsData = await getSlots(stationName);
      setSlots(slotsData);
    } catch (err) {
      console.error('Failed to load slots:', err);
    }
  };

  const handleBooking = async () => {
    if (!selectedSlot || !bookingForm.vehiclePlate || !bookingForm.startTime || !bookingForm.endTime) {
      addToast('Please fill in all fields and select a slot', 'warning');
      return;
    }

    try {
      const newBooking = await createBooking({
        station: selectedStation,
        slotNumber: selectedSlot.slotNumber,
        ...bookingForm
      });
      setBookings(prev => [...prev, newBooking]);
      setShowBookingModal(false);
      setSelectedSlot(null);
      setBookingForm({ vehiclePlate: '', vehicleType: 'car', bookingType: 'hourly', startTime: '', endTime: '' });
      addToast(`Booking confirmed! Slot ${newBooking.slotNumber} at ${newBooking.station}`, 'success');
      loadSlots(selectedStation);
    } catch (err) {
      addToast('Booking failed: ' + err.message, 'error');
    }
  };

  const handleCancel = async (bookingId) => {
    try {
      const result = await cancelBooking(bookingId);
      setBookings(prev => prev.map(b => b.bookingId === bookingId ? { ...b, status: 'cancelled', refundAmount: result.refundAmount } : b));
      addToast(`Booking cancelled. Refund: ₹${result.refundAmount}`, 'info');
    } catch (err) {
      addToast('Cancel failed: ' + err.message, 'error');
    }
  };

  const handleCheckin = async (bookingId) => {
    try {
      await checkinBooking(bookingId);
      setBookings(prev => prev.map(b => b.bookingId === bookingId ? { ...b, status: 'active', checkedIn: true } : b));
      addToast('Check-in successful! Welcome.', 'success');
    } catch (err) {
      addToast('Check-in failed: ' + err.message, 'error');
    }
  };

  const stationData = stations.find(s => s.name === selectedStation);
  const zoneSlots = {};
  slots.forEach(slot => {
    if (!zoneSlots[slot.zone]) zoneSlots[slot.zone] = [];
    zoneSlots[slot.zone].push(slot);
  });

  return (
    <div className="page-content fade-in">
      {/* Tab Bar */}
      <div className="tab-bar" style={{ maxWidth: 400 }}>
        <button className={`tab-btn ${activeTab === 'book' ? 'active' : ''}`} onClick={() => setActiveTab('book')}>
          🅿️ Book Slot
        </button>
        <button className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>
          📋 My Bookings
        </button>
      </div>

      {activeTab === 'book' && (
        <>
          {/* Station Selector */}
          <div className="glass-card mb-24">
            <div className="section-title">
              <span className="icon">🏢</span> Select Metro Station
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {stations.map(station => (
                <button
                  key={station.name}
                  className={`btn ${selectedStation === station.name ? 'btn-primary' : 'btn-outline'} btn-sm`}
                  onClick={() => setSelectedStation(station.name)}
                >
                  {station.name}
                  <span style={{ opacity: 0.7, marginLeft: 4 }}>
                    ({station.availableSlots}/{station.totalSlots})
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Station Info + Slot Grid */}
          <div className="grid-2">
            <div className="glass-card">
              <div className="section-title">
                <span className="icon">📍</span> {selectedStation || 'Station'} — Parking Map
              </div>
              {stationData && (
                <div className="flex items-center gap-16 mb-16">
                  <div className="flex items-center gap-8">
                    <div className="parking-slot available" style={{ width: 20, height: 20, fontSize: 0, cursor: 'default' }} />
                    <span className="text-xs text-muted">Available</span>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="parking-slot occupied" style={{ width: 20, height: 20, fontSize: 0, cursor: 'default' }} />
                    <span className="text-xs text-muted">Occupied</span>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="parking-slot reserved" style={{ width: 20, height: 20, fontSize: 0, cursor: 'default' }} />
                    <span className="text-xs text-muted">Reserved</span>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="parking-slot selected" style={{ width: 20, height: 20, fontSize: 0, cursor: 'default' }} />
                    <span className="text-xs text-muted">Selected</span>
                  </div>
                </div>
              )}

              {Object.entries(zoneSlots).map(([zone, zSlots]) => (
                <div key={zone} style={{ marginBottom: 16 }}>
                  <div className="text-xs font-semibold text-muted mb-8">Zone {zone} · ₹{zSlots[0]?.pricePerHour}/hr</div>
                  <div className="parking-grid">
                    {zSlots.slice(0, 30).map((slot, i) => (
                      <div
                        key={i}
                        className={`parking-slot ${slot.status} ${selectedSlot?.slotNumber === slot.slotNumber ? 'selected' : ''}`}
                        onClick={() => slot.status === 'available' && setSelectedSlot(slot)}
                        title={`${slot.slotNumber} - ${slot.type} - ${slot.status}`}
                      >
                        {slot.slotNumber.split('-')[1]}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Booking Form */}
            <div className="glass-card">
              <div className="section-title">
                <span className="icon">📝</span> Booking Details
              </div>

              {selectedSlot ? (
                <div>
                  <div style={{
                    padding: 16, background: 'rgba(6, 182, 212, 0.08)', borderRadius: 12,
                    border: '1px solid rgba(6, 182, 212, 0.15)', marginBottom: 20
                  }}>
                    <div className="flex items-center justify-between mb-8">
                      <span className="font-semibold">Selected Slot</span>
                      <span className="status-badge available">{selectedSlot.slotNumber}</span>
                    </div>
                    <div className="text-sm text-muted">
                      Zone {selectedSlot.zone} · Floor {selectedSlot.floor} · {selectedSlot.type} · ₹{selectedSlot.pricePerHour}/hr
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Vehicle Number</label>
                    <input
                      className="form-input"
                      placeholder="e.g., DL-01-AB-1234"
                      value={bookingForm.vehiclePlate}
                      onChange={e => setBookingForm(prev => ({ ...prev, vehiclePlate: e.target.value }))}
                    />
                  </div>

                  <div className="grid-2" style={{ marginBottom: 0 }}>
                    <div className="form-group">
                      <label className="form-label">Vehicle Type</label>
                      <select
                        className="form-select"
                        value={bookingForm.vehicleType}
                        onChange={e => setBookingForm(prev => ({ ...prev, vehicleType: e.target.value }))}
                      >
                        <option value="car">🚗 Car</option>
                        <option value="suv">🚙 SUV</option>
                        <option value="bike">🏍️ Bike</option>
                        <option value="ev">⚡ EV</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Booking Type</label>
                      <select
                        className="form-select"
                        value={bookingForm.bookingType}
                        onChange={e => setBookingForm(prev => ({ ...prev, bookingType: e.target.value }))}
                      >
                        <option value="hourly">⏱️ Hourly</option>
                        <option value="daily">📅 Daily</option>
                        <option value="monthly">📆 Monthly</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid-2" style={{ marginBottom: 0 }}>
                    <div className="form-group">
                      <label className="form-label">Start Time</label>
                      <input
                        type="datetime-local"
                        className="form-input"
                        value={bookingForm.startTime}
                        onChange={e => setBookingForm(prev => ({ ...prev, startTime: e.target.value }))}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">End Time</label>
                      <input
                        type="datetime-local"
                        className="form-input"
                        value={bookingForm.endTime}
                        onChange={e => setBookingForm(prev => ({ ...prev, endTime: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="divider" />

                  <div className="flex items-center justify-between mb-16">
                    <span className="text-sm text-muted">LPR Auto-Detection</span>
                    <div style={{
                      width: 44, height: 24, borderRadius: 12, background: 'var(--accent-emerald)',
                      position: 'relative', cursor: 'pointer'
                    }}>
                      <div style={{
                        width: 18, height: 18, borderRadius: '50%', background: 'white',
                        position: 'absolute', top: 3, right: 3, transition: 'all 0.2s'
                      }} />
                    </div>
                  </div>

                  <div className="flex gap-12">
                    <button className="btn btn-primary w-full" onClick={handleBooking}>
                      ✅ Confirm Booking
                    </button>
                    <button className="btn btn-ghost" onClick={() => setSelectedSlot(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <div className="icon">🅿️</div>
                  <h3>Select a Parking Slot</h3>
                  <p>Click on a green (available) slot on the parking map to start booking</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {activeTab === 'bookings' && (
        <div className="glass-card">
          <div className="section-title">
            <span className="icon">📋</span> Booking History
          </div>
          {bookings.length === 0 ? (
            <div className="empty-state">
              <div className="icon">📭</div>
              <h3>No Bookings Yet</h3>
              <p>Book your first parking slot to see it here</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Station</th>
                  <th>Slot</th>
                  <th>Vehicle</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking, i) => (
                  <tr key={i}>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{booking.bookingId}</td>
                    <td>{booking.station}</td>
                    <td><span className="font-semibold">{booking.slotNumber}</span></td>
                    <td>{booking.vehiclePlate}</td>
                    <td style={{ textTransform: 'capitalize' }}>{booking.bookingType}</td>
                    <td className="font-bold">₹{booking.amount}</td>
                    <td><span className={`status-badge ${booking.status}`}>{booking.status}</span></td>
                    <td>
                      <div className="flex gap-8">
                        <button className="btn btn-ghost btn-sm" onClick={() => setShowQRModal(booking)}>
                          📱 QR
                        </button>
                        {booking.status === 'confirmed' && (
                          <>
                            <button className="btn btn-success btn-sm" onClick={() => handleCheckin(booking.bookingId)}>
                              ✅ Check In
                            </button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleCancel(booking.bookingId)}>
                              ✕
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* QR Code Modal */}
      {showQRModal && (
        <div className="modal-overlay" onClick={() => setShowQRModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>🎫 Digital Parking Pass</h3>
              <button className="modal-close" onClick={() => setShowQRModal(null)}>✕</button>
            </div>
            <div className="qr-container">
              <div className="qr-code">
                <QRCode text={showQRModal.bookingId} />
              </div>
              <div className="text-center">
                <div className="font-bold" style={{ fontSize: 18 }}>{showQRModal.bookingId}</div>
                <div className="text-sm text-muted mt-12">
                  {showQRModal.station} · Slot {showQRModal.slotNumber}
                </div>
                <div className="text-xs text-muted mt-12">
                  {showQRModal.vehiclePlate} · {showQRModal.vehicleType}
                </div>
                <div className="divider" />
                <p className="text-xs text-muted">
                  Show this QR code at the parking gate for contactless entry.
                  <br />RFID & LPR auto-detection is also enabled.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
