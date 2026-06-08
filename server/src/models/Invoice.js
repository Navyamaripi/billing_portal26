// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\models\Invoice.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

/**
 * Invoice Schema
 */
const InvoiceSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  invoiceNumber: { type: String, unique: true }, // auto-generated: INV-2024-001
  status: { 
    type: String,
    enum: ['draft','sent','viewed','paid','overdue','cancelled'],
    default: 'draft' 
  },
  issueDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  items: [{
    description: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    taxRate: { type: Number, default: 0 },
    total: { type: Number }, // computed: qty * unitPrice
  }],
  subtotal: { type: Number }, // sum of item totals
  taxAmount: { type: Number },
  discountAmount: { type: Number, default: 0 },
  total: { type: Number }, // subtotal + tax - discount
  notes: String,
  pdfUrl: String,
}, { timestamps: true });

// Pre-save hook to auto-generate invoiceNumber and compute totals
InvoiceSchema.pre('save', async function (next) {
  // Compute totals
  if (this.items && this.items.length > 0) {
    let subtotal = 0;
    let taxAmount = 0;
    this.items.forEach(item => {
      const itemTotal = item.quantity * item.unitPrice;
      item.total = itemTotal;
      subtotal += itemTotal;
      taxAmount += itemTotal * (item.taxRate / 100);
    });
    this.subtotal = subtotal;
    this.taxAmount = taxAmount;
  }
  
  this.total = (this.subtotal || 0) + (this.taxAmount || 0) - (this.discountAmount || 0);

  // Auto-generate invoice number if it doesn't exist
  if (!this.invoiceNumber) {
    const org = await mongoose.model('Organization').findById(this.organizationId);
    const prefix = org?.settings?.invoicePrefix || 'INV';
    const year = new Date().getFullYear();
    
    // Find the latest invoice for this org and year to increment the counter
    const latestInvoice = await this.constructor.findOne({
      organizationId: this.organizationId,
      invoiceNumber: new RegExp(`^${prefix}-${year}-`)
    }).sort({ createdAt: -1 });

    let nextNumber = 1;
    if (latestInvoice && latestInvoice.invoiceNumber) {
      const parts = latestInvoice.invoiceNumber.split('-');
      if (parts.length === 3) {
        nextNumber = parseInt(parts[2], 10) + 1;
      }
    }
    
    this.invoiceNumber = `${prefix}-${year}-${nextNumber.toString().padStart(3, '0')}`;
  }
  
  next();
});

InvoiceSchema.index({ organizationId: 1, status: 1, dueDate: 1 });
InvoiceSchema.index({ customerId: 1 });

module.exports = mongoose.model('Invoice', InvoiceSchema);
