// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\controllers\subscription.controller.js
const Subscription = require('../models/Subscription');
const Organization = require('../models/Organization');
const plans = require('../constants/plans');
const stripeService = require('../services/stripe.service');

exports.getSubscriptions = async (req, res, next) => {
  try {
    const subscriptions = await Subscription.find({ ...req.tenantQuery }).sort({ createdAt: -1 });
    res.json(subscriptions);
  } catch (error) {
    next(error);
  }
};

exports.createSubscription = async (req, res, next) => {
  try {
    const { plan, interval = 'monthly' } = req.body;
    
    if (!plans[plan]) return res.status(400).json({ error: { message: 'Invalid plan' } });
    
    const amount = plans[plan][interval];
    
    const startDate = new Date();
    const endDate = new Date();
    if (interval === 'monthly') endDate.setMonth(endDate.getMonth() + 1);
    else endDate.setFullYear(endDate.getFullYear() + 1);

    const subscription = new Subscription({
      organizationId: req.tenantId,
      plan,
      interval,
      amount,
      startDate,
      endDate,
      status: 'active' // simplifying logic for now, usually would be pending until paid
    });

    await subscription.save();
    
    // Update org plan
    await Organization.findByIdAndUpdate(req.tenantId, { plan });

    res.status(201).json(subscription);
  } catch (error) {
    next(error);
  }
};

exports.getSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({ _id: req.params.id, ...req.tenantQuery });
    if (!subscription) return res.status(404).json({ error: { message: 'Subscription not found' } });
    res.json(subscription);
  } catch (error) {
    next(error);
  }
};

exports.updateSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOneAndUpdate(
      { _id: req.params.id, ...req.tenantQuery },
      req.body,
      { new: true, runValidators: true }
    );
    if (!subscription) return res.status(404).json({ error: { message: 'Subscription not found' } });
    res.json(subscription);
  } catch (error) {
    next(error);
  }
};

exports.deleteSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOneAndDelete({ _id: req.params.id, ...req.tenantQuery });
    if (!subscription) return res.status(404).json({ error: { message: 'Subscription not found' } });
    res.json({ message: 'Subscription deleted' });
  } catch (error) {
    next(error);
  }
};

exports.cancelSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({ _id: req.params.id, ...req.tenantQuery });
    if (!subscription) return res.status(404).json({ error: { message: 'Subscription not found' } });

    if (subscription.stripeSubscriptionId) {
      await stripeService.cancelSubscription(subscription.stripeSubscriptionId);
    }
    
    subscription.status = 'cancelled';
    await subscription.save();

    await Organization.findByIdAndUpdate(req.tenantId, { plan: 'free' });

    res.json({ message: 'Subscription cancelled', subscription });
  } catch (error) {
    next(error);
  }
};

exports.upgradeSubscription = async (req, res, next) => {
  // Simplified logic, would typically redirect to payment gateway
  try {
    const { plan, interval } = req.body;
    if (!plans[plan]) return res.status(400).json({ error: { message: 'Invalid plan' } });

    const subscription = await Subscription.findOne({ _id: req.params.id, ...req.tenantQuery });
    if (!subscription) return res.status(404).json({ error: { message: 'Subscription not found' } });

    subscription.plan = plan;
    subscription.interval = interval || subscription.interval;
    subscription.amount = plans[plan][subscription.interval];
    await subscription.save();

    await Organization.findByIdAndUpdate(req.tenantId, { plan });

    res.json({ message: 'Subscription upgraded', subscription });
  } catch (error) {
    next(error);
  }
};
