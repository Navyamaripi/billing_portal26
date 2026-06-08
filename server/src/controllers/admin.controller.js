// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\controllers\admin.controller.js
const Organization = require('../models/Organization');
const User = require('../models/User');
const Invoice = require('../models/Invoice');

exports.getOrganizations = async (req, res, next) => {
  try {
    const orgs = await Organization.find().sort({ createdAt: -1 });
    res.json(orgs);
  } catch (error) {
    next(error);
  }
};

exports.getOrganization = async (req, res, next) => {
  try {
    const org = await Organization.findById(req.params.id);
    if (!org) return res.status(404).json({ error: { message: 'Organization not found' } });
    res.json(org);
  } catch (error) {
    next(error);
  }
};

exports.updateOrganizationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const org = await Organization.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!org) return res.status(404).json({ error: { message: 'Organization not found' } });
    res.json(org);
  } catch (error) {
    next(error);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().populate('organizationId', 'companyName').select('-password');
    res.json(users);
  } catch (error) {
    next(error);
  }
};

exports.getPlatformAnalytics = async (req, res, next) => {
  try {
    const totalOrgs = await Organization.countDocuments();
    const invoices = await Invoice.find({ status: 'paid' });
    
    let totalRevenue = 0;
    invoices.forEach(i => totalRevenue += i.total);

    const planDistributionPipeline = [
      { $group: { _id: '$plan', count: { $sum: 1 } } }
    ];
    const planStats = await Organization.aggregate(planDistributionPipeline);
    const planDistribution = planStats.map(p => ({ name: p._id, value: p.count }));

    // Monthly growth simplified
    const monthlyGrowth = [];

    res.json({ totalOrgs, totalRevenue, planDistribution, monthlyGrowth });
  } catch (error) {
    next(error);
  }
};
