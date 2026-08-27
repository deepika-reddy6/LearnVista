/**
 * Middleware to restrict access to administrator users only.
 * Must be placed after the `protect` middleware so `req.user` is available.
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'Access denied. Administrator privileges required.',
  });
};

/**
 * Middleware factory to authorize specific user roles.
 * @param  {...string} roles Allowed roles (e.g. 'admin', 'user')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user ? req.user.role : 'none'}' is not authorized to access this resource.`,
      });
    }
    return next();
  };
};

module.exports = {
  adminOnly,
  authorize,
};
