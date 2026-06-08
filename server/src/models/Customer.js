// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\models\Customer.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

/**
 * Customer Schema
 */
const CustomerSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: String,
  address: {
    line1: String, 
    city: String, 
    state: String,
    country: String, 
    pincode: String,
  },
  gstNumber: String,
  status: { type: String, enum: ['active','inactive'], default: 'active' },
}, { timestamps: true });

CustomerSchema.index({ organizationId: 1, email: 1 }, { unique: true });

module.exports = mongoose.model('Customer', CustomerSchema);
