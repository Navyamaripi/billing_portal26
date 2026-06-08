// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\middleware\rbac.middleware.js
exports.ROLES = {
  SUPER_ADMIN: 'super_admin',
  ORG_ADMIN: 'org_admin',
  BILLING_MANAGER: 'billing_manager',
  EMPLOYEE: 'employee'
};

exports.requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({ error: { message: 'User not authenticated' } });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: { message: 'Forbidden: Insufficient permissions' } });
    }
    
    next();
  };
};
