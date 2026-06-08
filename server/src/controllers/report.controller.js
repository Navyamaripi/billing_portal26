// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\controllers\report.controller.js
const Invoice = require('../models/Invoice');
const Subscription = require('../models/Subscription');
const Customer = require('../models/Customer');
const Payment = require('../models/Payment');

exports.getRevenue = async (req, res, next) => {
  try {
    const { from, to, groupBy = 'month' } = req.query;
    
    // Default to last 12 months if no dates provided
    const startDate = from ? new Date(from) : new Date(new Date().setFullYear(new Date().getFullYear() - 1));
    const endDate = to ? new Date(to) : new Date();

    const matchQuery = {
      organizationId: req.tenantId,
      issueDate: { $gte: startDate, $lte: endDate },
      status: { $ne: 'cancelled' }
    };

    const invoices = await Invoice.find(matchQuery);
    
    let labels = [];
    let revenue = [];
    let collected = [];
    let invoiceCount = 0;
    let outstandingAmount = 0;
    
    // Grouping logic for 'month'
    const grouped = {};
    
    // Initialize last 12 months
    const tempDate = new Date(startDate);
    while (tempDate <= endDate) {
      const label = tempDate.toLocaleString('default', { month: 'short', year: 'numeric' });
      grouped[label] = { billed: 0, collected: 0, count: 0 };
      tempDate.setMonth(tempDate.getMonth() + 1);
    }

    const statusDistribution = { draft: 0, sent: 0, paid: 0, cancelled: 0 };
    invoices.forEach(inv => {
      invoiceCount++;
      statusDistribution[inv.status] = (statusDistribution[inv.status] || 0) + 1;
      const monthLabel = new Date(inv.issueDate).toLocaleString('default', { month: 'short', year: 'numeric' });
      
      if (!grouped[monthLabel]) grouped[monthLabel] = { billed: 0, collected: 0, count: 0 };
      
      grouped[monthLabel].billed += inv.total;
      grouped[monthLabel].count++;
      
      if (inv.status === 'paid') {
        grouped[monthLabel].collected += inv.total;
      } else {
        outstandingAmount += inv.total;
      }
    });

    Object.keys(grouped).forEach(key => {
      labels.push(key);
      revenue.push(grouped[key].billed);
      collected.push(grouped[key].collected);
    });

    res.json({ labels, revenue, collected, invoiceCount, outstandingAmount, statusDistribution });
  } catch (error) {
    next(error);
  }
};

exports.getSubscriptions = async (req, res, next) => {
  try {
    const subscriptions = await Subscription.find({ ...req.tenantQuery });
    
    let active = 0;
    let trialing = 0;
    let cancelled = 0;
    let mrr = 0;
    const planBreakdown = { free: 0, basic: 0, pro: 0, enterprise: 0 };

    subscriptions.forEach(sub => {
      if (sub.status === 'active') active++;
      else if (sub.status === 'trialing') trialing++;
      else if (sub.status === 'cancelled') cancelled++;

      if (sub.status === 'active' || sub.status === 'trialing') {
        planBreakdown[sub.plan] = (planBreakdown[sub.plan] || 0) + 1;
        
        // Calculate MRR
        if (sub.interval === 'monthly') mrr += sub.amount;
        else if (sub.interval === 'yearly') mrr += (sub.amount / 12);
      }
    });

    res.json({ active, trialing, cancelled, mrr, arr: mrr * 12, planBreakdown });
  } catch (error) {
    next(error);
  }
};

exports.getCustomers = async (req, res, next) => {
  try {
    const total = await Customer.countDocuments({ ...req.tenantQuery });
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const new30days = await Customer.countDocuments({
      ...req.tenantQuery,
      createdAt: { $gte: thirtyDaysAgo }
    });
    
    // Get top customers by invoice amount
    const topCustomersPipeline = [
      { $match: { organizationId: req.tenantId, status: { $ne: 'cancelled' } } },
      { $group: { _id: '$customerId', totalBilled: { $sum: '$total' } } },
      { $sort: { totalBilled: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'customers', localField: '_id', foreignField: '_id', as: 'customer' } },
      { $unwind: '$customer' },
      { $project: { name: '$customer.name', email: '$customer.email', totalBilled: 1 } }
    ];
    
    const topCustomers = await Invoice.aggregate(topCustomersPipeline);

    res.json({ total, new30days, topCustomers });
  } catch (error) {
    next(error);
  }
};

exports.getTax = async (req, res, next) => {
  try {
    const payments = await Payment.find({ ...req.tenantQuery, status: 'completed' })
      .populate('invoiceId');
      
    let totalTaxCollected = 0;
    const breakdown = {};
    
    payments.forEach(payment => {
      const invoice = payment.invoiceId;
      if (invoice && invoice.taxAmount > 0) {
        totalTaxCollected += invoice.taxAmount;
        // simplistic breakdown by month
        const monthLabel = new Date(payment.paidAt || payment.createdAt).toLocaleString('default', { month: 'short', year: 'numeric' });
        breakdown[monthLabel] = (breakdown[monthLabel] || 0) + invoice.taxAmount;
      }
    });
    
    const breakdownArray = Object.keys(breakdown).map(k => ({ period: k, amount: breakdown[k] }));

    res.json({ totalTaxCollected, breakdown: breakdownArray });
  } catch (error) {
    next(error);
  }
};

exports.exportData = async (req, res, next) => {
  try {
    const { type, format = 'csv' } = req.query;
    
    if (format !== 'csv') return res.status(400).json({ error: { message: 'Only CSV format supported' } });
    
    let csv = '';
    
    if (type === 'payments') {
      const payments = await Payment.find({ ...req.tenantQuery }).populate('invoiceId');
      csv = 'Payment ID,Invoice Number,Amount,Method,Status,Date\n';
      payments.forEach(p => {
        csv += `${p._id},${p.invoiceId?.invoiceNumber || 'N/A'},${p.amount},${p.paymentMethod},${p.status},${new Date(p.createdAt).toISOString()}\n`;
      });
    } else if (type === 'invoices') {
      const invoices = await Invoice.find({ ...req.tenantQuery }).populate('customerId');
      csv = 'Invoice Number,Customer Name,Subtotal,Tax,Total,Status,Issue Date\n';
      invoices.forEach(i => {
        csv += `${i.invoiceNumber},"${i.customerId?.name || 'N/A'}",${i.subtotal},${i.taxAmount},${i.total},${i.status},${new Date(i.issueDate).toISOString()}\n`;
      });
    } else if (type === 'revenue') {
       csv = 'Not implemented yet\n';
    } else {
      return res.status(400).json({ error: { message: 'Invalid export type' } });
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=export_${type}.csv`);
    res.send(csv);
  } catch (error) {
    next(error);
  }
};
