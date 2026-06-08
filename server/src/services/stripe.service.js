// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\services\stripe.service.js
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

module.exports = {
  async createPaymentIntent({ amount, currency = 'INR', metadata }) {
    // amount in smallest currency unit (paise for INR, cents for USD)
    return stripe.paymentIntents.create({ amount, currency, metadata });
  },

  async confirmPayment(paymentIntentId) {
    return stripe.paymentIntents.retrieve(paymentIntentId);
  },

  async createSubscription({ customerId, priceId }) {
    return stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      expand: ['latest_invoice.payment_intent'],
    });
  },

  async cancelSubscription(subscriptionId) {
    return stripe.subscriptions.cancel(subscriptionId);
  },

  verifyWebhookSignature(payload, sig) {
    return stripe.webhooks.constructEvent(
      payload, sig, process.env.STRIPE_WEBHOOK_SECRET
    );
  },

  async handleWebhookEvent(event) {
    // Implementation of webhook logic happens in the controller using this service
    // to keep business logic isolated.
    return event;
  }
};
