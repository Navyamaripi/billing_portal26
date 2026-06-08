// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\seed.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('./config/db');
const Organization = require('./models/Organization');
const User = require('./models/User');
const Customer = require('./models/Customer');
const Invoice = require('./models/Invoice');
const Subscription = require('./models/Subscription');
const Payment = require('./models/Payment');

const seedData = async () => {
  try {
    await connectDB();

    // 1. Find or create Organization
    let org = await Organization.findOne();
    if (!org) {
      org = new Organization({ companyName: 'Google', plan: 'enterprise' });
      await org.save();
      console.log('Created default organization: Google');
    } else {
      console.log(`Using existing organization: ${org.companyName}`);
    }

    // 2. Find or create default admin User
    let admin = await User.findOne({ organizationId: org._id });
    if (!admin) {
      admin = new User({
        name: 'Admin User',
        email: 'navya@gmail.com',
        password: 'password123',
        role: 'org_admin',
        organizationId: org._id,
        isEmailVerified: true
      });
      await admin.save();
      console.log('Created default admin user: navya@gmail.com (password: password123)');
    } else {
      console.log(`Using existing user: ${admin.email}`);
    }

    // 3. Clear existing seedable data for this organization to prevent duplicates
    await Customer.deleteMany({ organizationId: org._id });
    await Invoice.deleteMany({ organizationId: org._id });
    await Subscription.deleteMany({ organizationId: org._id });
    await Payment.deleteMany({ organizationId: org._id });
    console.log('Cleared existing customers, invoices, subscriptions, and payments.');

    // 4. Seed Customers
    const customersData = [
      { name: 'Stark Industries', email: 'billing@stark.com', phone: '+1-555-0199', address: '10880 Wilshire Blvd, Los Angeles, CA', status: 'active', organizationId: org._id },
      { name: 'Wayne Enterprises', email: 'finance@wayne.com', phone: '+1-555-0143', address: '1007 Mountain Drive, Gotham City', status: 'active', organizationId: org._id },
      { name: 'Oscorp Technologies', email: 'ap@oscorp.com', phone: '+1-555-0182', address: 'Times Square, New York, NY', status: 'active', organizationId: org._id },
      { name: 'LexCorp', email: 'accounts@lexcorp.com', phone: '+1-555-0122', address: 'LexCorp Plaza, Metropolis', status: 'active', organizationId: org._id },
      { name: 'Pied Piper', email: 'richard@piedpiper.com', phone: '+1-555-0105', address: '5230 Newell Rd, Palo Alto, CA', status: 'inactive', organizationId: org._id }
    ];
    const seededCustomers = await Customer.insertMany(customersData);
    console.log(`Seeded ${seededCustomers.length} customers.`);

    // 5. Seed Invoices
    const invoicesData = [
      {
        organizationId: org._id,
        customerId: seededCustomers[0]._id,
        items: [
          { description: 'Cloud Platform Subscription (Starter)', quantity: 1, unitPrice: 999, taxRate: 18 }
        ],
        status: 'paid',
        dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        issueDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      },
      {
        organizationId: org._id,
        customerId: seededCustomers[1]._id,
        items: [
          { description: 'Enterprise Integration Consulting', quantity: 1, unitPrice: 4999, taxRate: 18 }
        ],
        status: 'paid',
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        issueDate: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000)
      },
      {
        organizationId: org._id,
        customerId: seededCustomers[2]._id,
        items: [
          { description: 'Dedicated Dedicated Server Hosting', quantity: 1, unitPrice: 10800, taxRate: 18 }
        ],
        status: 'sent',
        dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        issueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        organizationId: org._id,
        customerId: seededCustomers[3]._id,
        items: [
          { description: 'Custom SaaS Infrastructure Deployment', quantity: 1, unitPrice: 28788, taxRate: 18 }
        ],
        status: 'draft',
        dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        issueDate: new Date()
      },
      {
        organizationId: org._id,
        customerId: seededCustomers[4]._id,
        items: [
          { description: 'Decentralized Storage Setup', quantity: 1, unitPrice: 3000, taxRate: 18 }
        ],
        status: 'cancelled',
        dueDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        issueDate: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000)
      }
    ];

    const seededInvoices = [];
    for (const inv of invoicesData) {
      const invoice = new Invoice(inv);
      await invoice.save();
      seededInvoices.push(invoice);
    }
    console.log(`Seeded ${seededInvoices.length} invoices with unique invoice numbers and calculated totals.`);

    // 6. Seed Payments for Paid Invoices
    const paymentsData = [
      {
        organizationId: org._id,
        invoiceId: seededInvoices[0]._id,
        amount: seededInvoices[0].total,
        paymentMethod: 'stripe',
        status: 'completed',
        transactionId: 'ch_stark_12345',
        paidAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        organizationId: org._id,
        invoiceId: seededInvoices[1]._id,
        amount: seededInvoices[1].total,
        paymentMethod: 'razorpay',
        status: 'completed',
        transactionId: 'pay_wayne_67890',
        paidAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      }
    ];
    const seededPayments = await Payment.insertMany(paymentsData);
    console.log(`Seeded ${seededPayments.length} payments.`);

    // 7. Seed Subscriptions
    const subscriptionsData = [
      {
        organizationId: org._id,
        plan: 'enterprise',
        interval: 'yearly',
        amount: 24000,
        status: 'active',
        startDate: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 245 * 24 * 60 * 60 * 1000)
      },
      {
        organizationId: org._id,
        plan: 'pro',
        interval: 'monthly',
        amount: 150,
        status: 'active',
        startDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
      },
      {
        organizationId: org._id,
        plan: 'basic',
        interval: 'monthly',
        amount: 49,
        status: 'cancelled',
        startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      }
    ];
    const seededSubscriptions = await Subscription.insertMany(subscriptionsData);
    console.log(`Seeded ${seededSubscriptions.length} subscriptions.`);

    // 8. Seed additional team members
    const teamMembers = [
      { name: 'Peter Parker', email: 'peter@acme.com', password: 'password123', role: 'employee', organizationId: org._id, isEmailVerified: true },
      { name: 'Gwen Stacy', email: 'gwen@acme.com', password: 'password123', role: 'billing_manager', organizationId: org._id, isEmailVerified: true }
    ];
    
    for (const member of teamMembers) {
      const exists = await User.findOne({ email: member.email });
      if (!exists) {
        const u = new User(member);
        await u.save();
        console.log(`Seeded team member: ${member.email}`);
      }
    }

    console.log('\nSeeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
