const mongoose = require('mongoose');

const pricingSchema = new mongoose.Schema({
  station: { type: String, required: true },
  timeSlot: { type: String, required: true }, // e.g., "08:00-09:00"
  dayType: { type: String, enum: ['weekday', 'weekend', 'holiday'], default: 'weekday' },
  basePrice: { type: Number, required: true },
  surgeMultiplier: { type: Number, default: 1.0 },
  occupancyPercent: { type: Number, default: 0 },
  demandLevel: { type: String, enum: ['low', 'moderate', 'high', 'surge'], default: 'moderate' },
  factors: {
    weather: { type: Number, default: 1.0 },
    event: { type: Number, default: 1.0 },
    traffic: { type: Number, default: 1.0 }
  }
}, { timestamps: true });

const subscriptionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  tier: { type: String, enum: ['basic', 'pro', 'enterprise'], required: true },
  price: { type: Number, required: true },
  duration: { type: String, enum: ['monthly', 'quarterly', 'yearly'], default: 'monthly' },
  features: [String],
  parkingHoursIncluded: { type: Number },
  rideCredits: { type: Number },
  discountPercent: { type: Number, default: 0 },
  isPopular: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = {
  Pricing: mongoose.model('Pricing', pricingSchema),
  Subscription: mongoose.model('Subscription', subscriptionSchema)
};
