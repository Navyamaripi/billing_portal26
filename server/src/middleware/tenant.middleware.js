// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\middleware\tenant.middleware.js
exports.tenantMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: { message: 'User not authenticated' } });
  }

  // Super admin can override organizationId via query param
  if (req.user.role === 'super_admin' && req.query.organizationId) {
    req.tenantId = req.query.organizationId;
  } else {
    req.tenantId = req.user.organizationId;
  }

  // Attach a helper to easily scope queries
  req.tenantQuery = { organizationId: req.tenantId };
  
  next();
};
