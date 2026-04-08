const mongoose = require('mongoose');

const parkingSlotSchema = new mongoose.Schema({
  slotNumber: { type: String, required: true, unique: true },
  station: { type: String, required: true },
  floor: { type: Number, default: 1 },
  zone: { type: String, enum: ['A', 'B', 'C', 'D'], default: 'A' },
  type: { type: String, enum: ['standard', 'compact', 'ev', 'handicap'], default: 'standard' },
  status: { type: String, enum: ['available', 'occupied', 'reserved', 'maintenance'], default: 'available' },
  pricePerHour: { type: Number, default: 50 },
  sensor: {
    id: String,
    status: { type: String, enum: ['online', 'offline'], default: 'online' },
    lastPing: { type: Date, default: Date.now }
  }
}, { timestamps: true });

module.exports = mongoose.model('ParkingSlot', parkingSlotSchema);
