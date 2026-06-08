// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\services\razorpay.service.js
const Razorpay = require('razorpay');
const crypto = require('crypto');

// Initialize only if keys are present (to avoid crashing if unused)
const razorpay = process.env.RAZORPAY_KEY_ID ? new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
}) : null;

module.exports = {
  async createOrder({ amount, currency = 'INR', receipt, notes }) {
    if (!razorpay) throw new Error("Razorpay not configured");
    // amount in paise
    return razorpay.orders.create({ amount, currency, receipt, notes });
  },

  verifyPaymentSignature({ orderId, paymentId, signature }) {
    const body = orderId + '|' + paymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');
    return expectedSignature === signature;
  },

  async fetchPayment(paymentId) {
    if (!razorpay) throw new Error("Razorpay not configured");
    return razorpay.payments.fetch(paymentId);
  },

  async refund(paymentId, amount, notes) {
    if (!razorpay) throw new Error("Razorpay not configured");
    return razorpay.payments.refund(paymentId, { amount, notes });
  },
};
