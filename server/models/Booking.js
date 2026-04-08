const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingId: { type: String, required: true, unique: true },
  userId: { type: String, default: 'demo-user' },
  userName: { type: String, default: 'Demo User' },
  station: { type: String, required: true },
  slotNumber: { type: String, required: true },
  vehiclePlate: { type: String, required: true },
  vehicleType: { type: String, enum: ['car', 'suv', 'bike', 'ev'], default: 'car' },
  bookingType: { type: String, enum: ['hourly', 'daily', 'monthly'], default: 'hourly' },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  status: { type: String, enum: ['confirmed', 'active', 'completed', 'cancelled', 'no-show'], default: 'confirmed' },
  amount: { type: Number, required: true },
  surgeMultiplier: { type: Number, default: 1.0 },
  qrCode: { type: String },
  checkedIn: { type: Boolean, default: false },
  checkedInAt: { type: Date },
  checkedOut: { type: Boolean, default: false },
  checkedOutAt: { type: Date },
  gracePeriodEnd: { type: Date },
  cancelledAt: { type: Date },
  refundAmount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
