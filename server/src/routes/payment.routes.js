// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\routes\payment.routes.js
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const { requireRole, ROLES } = require('../middleware/rbac.middleware');
const { tenantMiddleware } = require('../middleware/tenant.middleware');

router.use(verifyToken, tenantMiddleware);

router.get('/', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.BILLING_MANAGER), paymentController.getPayments);

router.post('/stripe/create-order', paymentController.createStripeOrder);
router.post('/stripe/confirm', paymentController.confirmStripePayment);

router.post('/razorpay/create-order', paymentController.createRazorpayOrder);
router.post('/razorpay/verify', paymentController.verifyRazorpayPayment);

router.get('/:id/receipt', paymentController.getPaymentReceipt); // all auth

module.exports = router;
