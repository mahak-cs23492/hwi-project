const express = require('express');
const router = express.Router();
const { rides } = require('../config/seedData');

// GET all rides
router.get('/', (req, res) => {
  res.json(rides);
});

// POST book a ride
router.post('/', (req, res) => {
  const { rideType, fromStation, destination, isScheduled, scheduledTime, isPooling } = req.body;
  
  const drivers = [
    { name: 'Vikram Singh', rating: 4.8, vehicle: 'DL-01-MN-7890' },
    { name: 'Rajesh Kumar', rating: 4.6, vehicle: 'HR-26-ST-4567' },
    { name: 'Mohammed Ali', rating: 4.5, vehicle: 'DL-05-ER-2345' },
    { name: 'Suresh Yadav', rating: 4.9, vehicle: 'UP-16-AB-1234' },
    { name: 'Harish Verma', rating: 4.7, vehicle: 'DL-03-CD-5678' }
  ];
  
  const driver = drivers[Math.floor(Math.random() * drivers.length)];
  const distance = Math.round((Math.random() * 8 + 1) * 10) / 10;
  const baseFare = rideType === 'cab' ? 80 : rideType === 'shuttle' ? 30 : 50;
  const surgeMultiplier = calculateRideSurge();
  const fare = Math.round((baseFare + distance * 12) * surgeMultiplier * (isPooling ? 0.6 : 1));
  
  const newRide = {
    rideId: `RD-${Date.now()}`,
    userId: 'demo-user',
    userName: 'Demo User',
    rideType,
    fromStation,
    destination,
    isScheduled: isScheduled || false,
    scheduledTime: scheduledTime ? new Date(scheduledTime) : null,
    isPooling: isPooling || false,
    poolSize: isPooling ? Math.floor(Math.random() * 3) + 2 : 1,
    status: 'confirmed',
    fare,
    surgeMultiplier,
    estimatedDuration: Math.round(distance * 4 + 5),
    distance,
    driverName: driver.name,
    driverRating: driver.rating,
    vehicleNumber: driver.vehicle,
    startLocation: { lat: 28.6328 + (Math.random() - 0.5) * 0.1, lng: 77.2197 + (Math.random() - 0.5) * 0.1 },
    endLocation: { lat: 28.6328 + (Math.random() - 0.5) * 0.2, lng: 77.2197 + (Math.random() - 0.5) * 0.2 },
    createdAt: new Date()
  };
  
  rides.push(newRide);
  res.status(201).json(newRide);
});

// PUT rate a ride
router.put('/:rideId/rate', (req, res) => {
  const ride = rides.find(r => r.rideId === req.params.rideId);
  if (!ride) return res.status(404).json({ error: 'Ride not found' });
  
  ride.rating = req.body.rating;
  res.json(ride);
});

// PUT cancel a ride
router.put('/:rideId/cancel', (req, res) => {
  const ride = rides.find(r => r.rideId === req.params.rideId);
  if (!ride) return res.status(404).json({ error: 'Ride not found' });
  
  ride.status = 'cancelled';
  res.json(ride);
});

function calculateRideSurge() {
  const hour = new Date().getHours();
  if (hour >= 8 && hour <= 10) return 1.4;
  if (hour >= 17 && hour <= 19) return 1.6;
  return 1.0;
}

module.exports = router;
