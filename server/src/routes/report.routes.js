// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\routes\report.routes.js
const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const { requireRole, ROLES } = require('../middleware/rbac.middleware');
const { tenantMiddleware } = require('../middleware/tenant.middleware');

router.use(verifyToken, tenantMiddleware);

router.get('/revenue', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.BILLING_MANAGER), reportController.getRevenue);
router.get('/subscriptions', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.BILLING_MANAGER), reportController.getSubscriptions);
router.get('/customers', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.BILLING_MANAGER), reportController.getCustomers);
router.get('/tax', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.BILLING_MANAGER), reportController.getTax);
router.get('/export', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.BILLING_MANAGER), reportController.exportData);

module.exports = router;
