// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\routes\customer.routes.js
const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customer.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const { requireRole, ROLES } = require('../middleware/rbac.middleware');
const { tenantMiddleware } = require('../middleware/tenant.middleware');

router.use(verifyToken, tenantMiddleware);

router.get('/', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.BILLING_MANAGER), customerController.getCustomers);
router.post('/', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.BILLING_MANAGER), customerController.createCustomer);
router.get('/:id', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.BILLING_MANAGER), customerController.getCustomer);
router.put('/:id', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.BILLING_MANAGER), customerController.updateCustomer);
router.delete('/:id', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN), customerController.deleteCustomer);

module.exports = router;
