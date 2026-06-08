// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\routes\subscription.routes.js
const express = require('express');
const router = express.Router();
const subscriptionController = require('../controllers/subscription.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const { requireRole, ROLES } = require('../middleware/rbac.middleware');
const { tenantMiddleware } = require('../middleware/tenant.middleware');

router.use(verifyToken, tenantMiddleware);

router.get('/', subscriptionController.getSubscriptions); // all auth
router.post('/', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN), subscriptionController.createSubscription);
router.get('/:id', subscriptionController.getSubscription); // all auth
router.put('/:id', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN), subscriptionController.updateSubscription);
router.delete('/:id', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN), subscriptionController.deleteSubscription);

router.post('/:id/cancel', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN), subscriptionController.cancelSubscription);
router.post('/:id/upgrade', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN), subscriptionController.upgradeSubscription);

module.exports = router;
