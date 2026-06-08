// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\controllers\invoice.controller.js
const Invoice = require('../models/Invoice');
const Organization = require('../models/Organization');
const Customer = require('../models/Customer');
const Payment = require('../models/Payment');
const pdfService = require('../services/pdf.service');
const emailService = require('../services/email.service');

exports.getInvoices = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, customerId, from, to } = req.query;
    const query = { ...req.tenantQuery };
    
    if (status) query.status = status;
    if (customerId) query.customerId = customerId;
    if (req.query.search) {
      const matchingCustomers = await Customer.find({
        organizationId: req.tenantId,
        name: { $regex: req.query.search, $options: 'i' }
      }).select('_id');
      const customerIds = matchingCustomers.map(c => c._id);
      query.customerId = { $in: customerIds };
    }
    if (from || to) {
      query.issueDate = {};
      if (from) query.issueDate.$gte = new Date(from);
      if (to) query.issueDate.$lte = new Date(to);
    }

    const invoices = await Invoice.find(query)
      .populate('customerId', 'name email')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ issueDate: -1 });
      
    const total = await Invoice.countDocuments(query);

    res.json({ invoices, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

exports.createInvoice = async (req, res, next) => {
  try {
    const invoice = new Invoice({ ...req.body, organizationId: req.tenantId });
    await invoice.save();
    res.status(201).json(invoice);
  } catch (error) {
    next(error);
  }
};

exports.getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, ...req.tenantQuery })
      .populate('customerId', 'name email address phone');
    if (!invoice) return res.status(404).json({ error: { message: 'Invoice not found' } });
    res.json(invoice);
  } catch (error) {
    next(error);
  }
};

exports.updateInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, ...req.tenantQuery });
    if (!invoice) return res.status(404).json({ error: { message: 'Invoice not found' } });
    
    if (invoice.status === 'paid') return res.status(400).json({ error: { message: 'Cannot edit a paid invoice' } });

    Object.assign(invoice, req.body);
    await invoice.save(); // Using save to trigger pre-save hook totals
    res.json(invoice);
  } catch (error) {
    next(error);
  }
};

exports.deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, ...req.tenantQuery });
    if (!invoice) return res.status(404).json({ error: { message: 'Invoice not found' } });
    
    if (invoice.status === 'paid') return res.status(400).json({ error: { message: 'Cannot delete a paid invoice' } });

    await Invoice.deleteOne({ _id: req.params.id });
    res.json({ message: 'Invoice deleted' });
  } catch (error) {
    next(error);
  }
};

exports.sendInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, ...req.tenantQuery }).populate('customerId');
    if (!invoice) return res.status(404).json({ error: { message: 'Invoice not found' } });
    
    const organization = await Organization.findById(req.tenantId);
    
    // Generate PDF
    const pdfBuffer = await pdfService.generateInvoicePDF(invoice, organization, invoice.customerId);
    
    // Send email
    await emailService.sendInvoiceEmail(invoice.customerId.email, invoice, pdfBuffer);
    
    if (invoice.status === 'draft') {
      invoice.status = 'sent';
      await invoice.save();
    }
    
    res.json({ message: 'Invoice sent successfully', status: invoice.status });
  } catch (error) {
    next(error);
  }
};

exports.getInvoicePDF = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, ...req.tenantQuery }).populate('customerId');
    if (!invoice) return res.status(404).json({ error: { message: 'Invoice not found' } });
    
    const organization = await Organization.findById(req.tenantId);
    const pdfBuffer = await pdfService.generateInvoicePDF(invoice, organization, invoice.customerId);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=Invoice_${invoice.invoiceNumber}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

exports.markPaid = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, ...req.tenantQuery });
    if (!invoice) return res.status(404).json({ error: { message: 'Invoice not found' } });
    
    if (invoice.status === 'paid') return res.status(400).json({ error: { message: 'Invoice is already paid' } });

    invoice.status = 'paid';
    await invoice.save();

    // Create a manual payment record
    const payment = new Payment({
      organizationId: req.tenantId,
      invoiceId: invoice._id,
      amount: invoice.total,
      paymentMethod: 'other',
      status: 'completed',
      paidAt: new Date()
    });
    await payment.save();

    res.json(invoice);
  } catch (error) {
    next(error);
  }
};
