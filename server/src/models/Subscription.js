// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\models\Subscription.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

/**
 * Subscription Schema
 */
const SubscriptionSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  plan: { type: String, enum: ['free','basic','pro','enterprise'], required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  interval: { type: String, enum: ['monthly','yearly'], default: 'monthly' },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  trialEndsAt: { type: Date },
  status: { 
    type: String, 
    enum: ['trialing','active','past_due','cancelled','expired'],
    default: 'trialing' 
  },
  stripeSubscriptionId: String,
  razorpaySubscriptionId: String,
}, { timestamps: true });

SubscriptionSchema.index({ organizationId: 1 });

module.exports = mongoose.model('Subscription', SubscriptionSchema);
