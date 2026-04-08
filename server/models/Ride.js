const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema({
  rideId: { type: String, required: true, unique: true },
  userId: { type: String, default: 'demo-user' },
  userName: { type: String, default: 'Demo User' },
  rideType: { type: String, enum: ['cab', 'e-rickshaw', 'shuttle'], required: true },
  fromStation: { type: String, required: true },
  destination: { type: String, required: true },
  scheduledTime: { type: Date },
  isScheduled: { type: Boolean, default: false },
  isPooling: { type: Boolean, default: false },
  poolSize: { type: Number, default: 1 },
  status: { type: String, enum: ['searching', 'confirmed', 'en-route', 'arrived', 'in-progress', 'completed', 'cancelled'], default: 'searching' },
  fare: { type: Number, required: true },
  surgeMultiplier: { type: Number, default: 1.0 },
  estimatedDuration: { type: Number }, // in minutes
  distance: { type: Number }, // in km
  driverName: { type: String },
  driverRating: { type: Number },
  vehicleNumber: { type: String },
  rating: { type: Number },
  startLocation: {
    lat: Number,
    lng: Number
  },
  endLocation: {
    lat: Number,
    lng: Number
  }
}, { timestamps: true });

module.exports = mongoose.model('Ride', rideSchema);
