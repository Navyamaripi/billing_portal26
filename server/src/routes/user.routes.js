// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\routes\user.routes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const { requireRole, ROLES } = require('../middleware/rbac.middleware');
const { tenantMiddleware } = require('../middleware/tenant.middleware');

router.use(verifyToken, tenantMiddleware);

router.get('/me', userController.getMe);
router.put('/me', userController.updateMe);

router.get('/', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN), userController.getUsers);
router.post('/invite', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN), userController.inviteUser);
router.put('/:id/role', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN), userController.updateUserRole);
router.delete('/:id', requireRole(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN), userController.deleteUser);

module.exports = router;
