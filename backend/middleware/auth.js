const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { errorResponse } = require('../utils/apiResponse');

/**
 * Protect routes - JWT verification
 */
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return errorResponse(res, 'Not authorized to access this route. No token provided.', null, 401);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret_painting_contractor_trichy_2026');

    const user = await User.findById(decoded.id);

    if (!user) {
      return errorResponse(res, 'User belonging to this token no longer exists.', null, 401);
    }

    if (user.status !== 'active') {
      return errorResponse(res, 'Your user account has been deactivated. Please contact the administrator.', null, 403);
    }

    req.user = user;
    next();
  } catch (err) {
    return errorResponse(res, 'Invalid or expired authentication token.', null, 401);
  }
};

/**
 * Grant access to specific roles
 * @param  {...string} roles - e.g. 'owner', 'supervisor', 'accountant', 'worker'
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return errorResponse(
        res,
        `User role '${req.user ? req.user.role : 'unauthenticated'}' is not authorized to access this resource.`,
        null,
        403
      );
    }
    next();
  };
};

module.exports = { protect, authorize };
