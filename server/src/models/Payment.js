// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\models\Payment.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

/**
 * Payment Schema
 */
const PaymentSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  invoiceId: { type: Schema.Types.ObjectId, ref: 'Invoice', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  paymentMethod: { type: String, enum: ['stripe','razorpay','bank_transfer','cash','other'] },
  transactionId: { type: String },
  status: { 
    type: String, 
    enum: ['pending','processing','completed','failed','refunded'],
    default: 'pending' 
  },
  paidAt: { type: Date },
  metadata: { type: Schema.Types.Mixed },
}, { timestamps: true });

PaymentSchema.index({ organizationId: 1, invoiceId: 1, status: 1 });

module.exports = mongoose.model('Payment', PaymentSchema);
