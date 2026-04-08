const express = require('express');
const router = express.Router();
const { stations, generateSlots, bookings } = require('../config/seedData');

// GET all stations
router.get('/stations', (req, res) => {
  res.json(stations);
});

// GET slots for a station
router.get('/slots/:stationName', (req, res) => {
  const station = stations.find(s => s.name === req.params.stationName);
  if (!station) return res.status(404).json({ error: 'Station not found' });
  const slots = generateSlots(station);
  res.json(slots);
});

// GET all bookings
router.get('/bookings', (req, res) => {
  res.json(bookings);
});

// POST create a booking
router.post('/bookings', (req, res) => {
  const { station, slotNumber, vehiclePlate, vehicleType, bookingType, startTime, endTime } = req.body;
  
  const stationData = stations.find(s => s.name === station);
  if (!stationData) return res.status(404).json({ error: 'Station not found' });
  
  const hours = Math.ceil((new Date(endTime) - new Date(startTime)) / (1000 * 60 * 60));
  const baseRate = 50;
  const surgeMultiplier = calculateSurge();
  const amount = Math.round(baseRate * hours * surgeMultiplier);
  
  const newBooking = {
    bookingId: `BK-${Date.now()}`,
    userId: 'demo-user',
    userName: 'Demo User',
    station,
    slotNumber,
    vehiclePlate,
    vehicleType: vehicleType || 'car',
    bookingType: bookingType || 'hourly',
    startTime: new Date(startTime),
    endTime: new Date(endTime),
    status: 'confirmed',
    amount,
    surgeMultiplier,
    checkedIn: false,
    gracePeriodEnd: new Date(new Date(startTime).getTime() + 30 * 60000),
    createdAt: new Date()
  };
  
  bookings.push(newBooking);
  stationData.availableSlots = Math.max(0, stationData.availableSlots - 1);
  
  res.status(201).json(newBooking);
});

// PUT cancel a booking
router.put('/bookings/:bookingId/cancel', (req, res) => {
  const booking = bookings.find(b => b.bookingId === req.params.bookingId);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  
  const hoursBeforeStart = (new Date(booking.startTime) - new Date()) / (1000 * 60 * 60);
  let refundAmount = 0;
  if (hoursBeforeStart >= 2) refundAmount = booking.amount;
  else if (hoursBeforeStart >= 1) refundAmount = Math.round(booking.amount * 0.5);
  
  booking.status = 'cancelled';
  booking.cancelledAt = new Date();
  booking.refundAmount = refundAmount;
  
  const station = stations.find(s => s.name === booking.station);
  if (station) station.availableSlots = Math.min(station.totalSlots, station.availableSlots + 1);
  
  res.json({ ...booking, refundAmount });
});

// PUT check-in to a booking
router.put('/bookings/:bookingId/checkin', (req, res) => {
  const booking = bookings.find(b => b.bookingId === req.params.bookingId);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  
  booking.status = 'active';
  booking.checkedIn = true;
  booking.checkedInAt = new Date();
  
  res.json(booking);
});

function calculateSurge() {
  const hour = new Date().getHours();
  if (hour >= 8 && hour <= 10) return 1.5;
  if (hour >= 17 && hour <= 19) return 1.8;
  if (hour >= 6 && hour <= 22) return 1.0;
  return 0.8;
}

// GET dashboard stats
router.get('/stats', (req, res) => {
  const totalSlots = stations.reduce((sum, s) => sum + s.totalSlots, 0);
  const availableSlots = stations.reduce((sum, s) => sum + s.availableSlots, 0);
  const activeBookings = bookings.filter(b => b.status === 'active').length;
  const todayRevenue = bookings
    .filter(b => b.status !== 'cancelled')
    .reduce((sum, b) => sum + b.amount, 0);
  
  res.json({
    totalSlots,
    availableSlots,
    occupancyRate: Math.round(((totalSlots - availableSlots) / totalSlots) * 100),
    activeBookings,
    totalBookings: bookings.length,
    todayRevenue,
    surgeMultiplier: calculateSurge(),
    stationStats: stations.map(s => ({
      name: s.name,
      total: s.totalSlots,
      available: s.availableSlots,
      occupancy: Math.round(((s.totalSlots - s.availableSlots) / s.totalSlots) * 100)
    }))
  });
});

module.exports = router;
