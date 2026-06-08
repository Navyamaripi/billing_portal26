// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\models\Organization.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

/**
 * Organization Schema
 */
const OrganizationSchema = new Schema({
  companyName: { type: String, required: true },
  slug: { type: String, unique: true }, // auto-generated from companyName
  plan: { 
    type: String, 
    enum: ['free','basic','pro','enterprise'], 
    default: 'free' 
  },
  status: { 
    type: String, 
    enum: ['active','suspended','cancelled'], 
    default: 'active' 
  },
  settings: {
    currency: { type: String, default: 'INR' },
    taxRate: { type: Number, default: 18 }, // GST default
    taxLabel: { type: String, default: 'GST' },
    invoicePrefix: { type: String, default: 'INV' },
  },
}, { timestamps: true });

OrganizationSchema.pre('save', function (next) {
  if (!this.slug && this.companyName) {
    this.slug = this.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  }
  next();
});

module.exports = mongoose.model('Organization', OrganizationSchema);
