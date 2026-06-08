// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\routes\admin.routes.js
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const { requireRole, ROLES } = require('../middleware/rbac.middleware');

router.use(verifyToken, requireRole(ROLES.SUPER_ADMIN));

router.get('/organizations', adminController.getOrganizations);
router.get('/organizations/:id', adminController.getOrganization);
router.put('/organizations/:id/status', adminController.updateOrganizationStatus);
router.get('/users', adminController.getUsers);
router.get('/analytics/platform', adminController.getPlatformAnalytics);

module.exports = router;
