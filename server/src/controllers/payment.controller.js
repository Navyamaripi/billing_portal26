// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\controllers\payment.controller.js
const Payment = require('../models/Payment');
const Invoice = require('../models/Invoice');
const stripeService = require('../services/stripe.service');
const razorpayService = require('../services/razorpay.service');

exports.getPayments = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, gateway, status, from, to } = req.query;
    const query = { ...req.tenantQuery };
    
    if (gateway) query.paymentMethod = gateway;
    if (status) query.status = status;
    if (req.query.search) {
      const matchingCustomers = await Customer.find({
        organizationId: req.tenantId,
        name: { $regex: req.query.search, $options: 'i' }
      }).select('_id');
      const customerIds = matchingCustomers.map(c => c._id);
      
      const matchingInvoices = await Invoice.find({
        organizationId: req.tenantId,
        customerId: { $in: customerIds }
      }).select('_id');
      const invoiceIds = matchingInvoices.map(i => i._id);
      query.invoiceId = { $in: invoiceIds };
    }
    if (from || to) {
      query.createdAt = {};
      if (from) query.createdAt.$gte = new Date(from);
      if (to) query.createdAt.$lte = new Date(to);
    }

    const payments = await Payment.find(query)
      .populate({ path: 'invoiceId', select: 'invoiceNumber customerId', populate: { path: 'customerId', select: 'name' } })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
      
    const total = await Payment.countDocuments(query);

    res.json({ payments, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

exports.createStripeOrder = async (req, res, next) => {
  try {
    const { invoiceId } = req.body;
    const invoice = await Invoice.findOne({ _id: invoiceId, ...req.tenantQuery });
    if (!invoice) return res.status(404).json({ error: { message: 'Invoice not found' } });

    const paymentIntent = await stripeService.createPaymentIntent({
      amount: Math.round(invoice.total * 100), // convert to cents/paise
      currency: 'inr',
      metadata: { invoiceId: invoice._id.toString(), organizationId: req.tenantId.toString() }
    });

    res.json({ clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id });
  } catch (error) {
    next(error);
  }
};

exports.confirmStripePayment = async (req, res, next) => {
  try {
    const { paymentIntentId } = req.body;
    const intent = await stripeService.confirmPayment(paymentIntentId);
    
    if (intent.status === 'succeeded') {
      const invoiceId = intent.metadata.invoiceId;
      const invoice = await Invoice.findById(invoiceId);
      
      if (invoice && invoice.status !== 'paid') {
        invoice.status = 'paid';
        await invoice.save();

        const payment = new Payment({
          organizationId: invoice.organizationId,
          invoiceId: invoice._id,
          amount: invoice.total,
          paymentMethod: 'stripe',
          transactionId: intent.id,
          status: 'completed',
          paidAt: new Date(),
          metadata: intent
        });
        await payment.save();
      }
      res.json({ success: true, status: 'paid' });
    } else {
      res.json({ success: false, status: intent.status });
    }
  } catch (error) {
    next(error);
  }
};

exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { invoiceId } = req.body;
    const invoice = await Invoice.findOne({ _id: invoiceId, ...req.tenantQuery });
    if (!invoice) return res.status(404).json({ error: { message: 'Invoice not found' } });

    const order = await razorpayService.createOrder({
      amount: Math.round(invoice.total * 100), // paise
      receipt: invoice.invoiceNumber,
      notes: { invoiceId: invoice._id.toString(), organizationId: req.tenantId.toString() }
    });

    res.json({ orderId: order.id, amount: order.amount, currency: order.currency });
  } catch (error) {
    next(error);
  }
};

exports.verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, invoiceId } = req.body;
    
    const isValid = razorpayService.verifyPaymentSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature
    });

    if (!isValid) return res.status(400).json({ error: { message: 'Invalid payment signature' } });

    const invoice = await Invoice.findById(invoiceId);
    if (invoice && invoice.status !== 'paid') {
      invoice.status = 'paid';
      await invoice.save();

      const payment = new Payment({
        organizationId: invoice.organizationId,
        invoiceId: invoice._id,
        amount: invoice.total,
        paymentMethod: 'razorpay',
        transactionId: razorpay_payment_id,
        status: 'completed',
        paidAt: new Date(),
        metadata: { orderId: razorpay_order_id, paymentId: razorpay_payment_id }
      });
      await payment.save();
    }

    res.json({ success: true, status: 'paid' });
  } catch (error) {
    next(error);
  }
};

exports.getPaymentReceipt = async (req, res, next) => {
  try {
    const payment = await Payment.findOne({ _id: req.params.id, ...req.tenantQuery }).populate('invoiceId');
    if (!payment) return res.status(404).json({ error: { message: 'Payment not found' } });
    
    // In a real app, generate a specific receipt PDF. Here we just return data.
    res.json(payment);
  } catch (error) {
    next(error);
  }
};
