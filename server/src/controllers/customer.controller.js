// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\controllers\customer.controller.js
const Customer = require('../models/Customer');

exports.getCustomers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search = '', status } = req.query;
    const query = { ...req.tenantQuery };
    
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const customers = await Customer.find(query)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
      
    const total = await Customer.countDocuments(query);

    res.json({ customers, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

exports.createCustomer = async (req, res, next) => {
  try {
    const customer = new Customer({ ...req.body, organizationId: req.tenantId });
    await customer.save();
    res.status(201).json(customer);
  } catch (error) {
    next(error);
  }
};

exports.getCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findOne({ _id: req.params.id, ...req.tenantQuery });
    if (!customer) return res.status(404).json({ error: { message: 'Customer not found' } });
    res.json(customer);
  } catch (error) {
    next(error);
  }
};

exports.updateCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, ...req.tenantQuery },
      req.body,
      { new: true, runValidators: true }
    );
    if (!customer) return res.status(404).json({ error: { message: 'Customer not found' } });
    res.json(customer);
  } catch (error) {
    next(error);
  }
};

exports.deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findOneAndDelete({ _id: req.params.id, ...req.tenantQuery });
    if (!customer) return res.status(404).json({ error: { message: 'Customer not found' } });
    res.json({ message: 'Customer deleted' });
  } catch (error) {
    next(error);
  }
};
