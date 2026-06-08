// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\routes\invoice.routes.js
const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoice.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const { requireRole, ROLES } = require('../middleware/rbac.middleware');
const { tenantMiddleware } = require('../middleware/tenant.middleware');

router.use(verifyToken, tenantMiddleware);

router.get('/', invoiceController.getInvoices); // all authenticated roles
router.post('/', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.BILLING_MANAGER), invoiceController.createInvoice);
router.get('/:id', invoiceController.getInvoice); // all authenticated roles
router.put('/:id', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.BILLING_MANAGER), invoiceController.updateInvoice);
router.delete('/:id', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN), invoiceController.deleteInvoice);

router.post('/:id/send', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.BILLING_MANAGER), invoiceController.sendInvoice);
router.get('/:id/pdf', invoiceController.getInvoicePDF); // all authenticated roles
router.post('/:id/mark-paid', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.BILLING_MANAGER), invoiceController.markPaid);

module.exports = router;
