const express = require('express');
const router = express.Router();
const { pricingData, conflictLog } = require('../config/seedData');

// GET pricing data
router.get('/', (req, res) => {
  res.json(pricingData);
});

// GET subscriptions
router.get('/subscriptions', (req, res) => {
  res.json(pricingData.subscriptions);
});

// GET surge factors
router.get('/surge', (req, res) => {
  const hour = new Date().getHours();
  let multiplier = 1.0;
  let level = 'moderate';
  
  if (hour >= 8 && hour <= 10) { multiplier = 1.5; level = 'surge'; }
  else if (hour >= 17 && hour <= 19) { multiplier = 1.8; level = 'surge'; }
  else if (hour >= 6 && hour <= 8) { multiplier = 1.2; level = 'high'; }
  else if (hour >= 15 && hour <= 17) { multiplier = 1.3; level = 'high'; }
  else if (hour >= 22 || hour <= 5) { multiplier = 0.7; level = 'low'; }
  
  res.json({
    currentMultiplier: multiplier,
    level,
    factors: {
      weather: 1.0 + Math.random() * 0.2,
      event: Math.random() > 0.8 ? 1.3 : 1.0,
      traffic: 1.0 + Math.random() * 0.3,
      occupancy: 60 + Math.floor(Math.random() * 30)
    },
    hourlyRates: pricingData.hourlyRates
  });
});

// GET loyalty points
router.get('/loyalty', (req, res) => {
  res.json(pricingData.loyaltyPoints);
});

// GET conflict log
router.get('/conflicts', (req, res) => {
  res.json(conflictLog);
});

// GET availability stats (for conflict resolution module)
router.get('/availability', (req, res) => {
  const { stations, generateSlots } = require('../config/seedData');
  
  const stationAvailability = stations.map(s => {
    const slots = generateSlots(s);
    const available = slots.filter(sl => sl.status === 'available').length;
    const occupied = slots.filter(sl => sl.status === 'occupied').length;
    const reserved = slots.filter(sl => sl.status === 'reserved').length;
    const maintenance = slots.filter(sl => sl.status === 'maintenance').length;
    
    return {
      station: s.name,
      total: s.totalSlots,
      available,
      occupied,
      reserved,
      maintenance,
      sensorsOnline: slots.filter(sl => sl.sensor.status === 'online').length,
      sensorsOffline: slots.filter(sl => sl.sensor.status === 'offline').length
    };
  });
  
  res.json({
    stations: stationAvailability,
    conflicts: conflictLog,
    noShowGracePeriod: 30,
    autoReassignEnabled: true,
    lastUpdated: new Date()
  });
});

module.exports = router;
