const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// Helper to generate JWT
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'dev_secret_painting_contractor_trichy_2026',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * Setup first Administrator / Owner safely
 * Only allows creation if no owner exists yet
 */
const setupAdmin = async (req, res, next) => {
  try {
    const existingOwner = await User.findOne({ role: 'owner' });
    if (existingOwner) {
      return errorResponse(res, 'Administrator account already configured. Please log in.', null, 400);
    }

    const { name, email, password, phone } = req.body;
    const user = await User.create({
      name,
      email,
      password,
      role: 'owner',
      phone: phone || '+91 98424 56789',
      status: 'active',
    });

    const token = generateToken(user._id);

    await logAudit({
      action: 'SETUP_INITIAL_ADMIN',
      entityType: 'User',
      entityId: user._id,
      details: { email: user.email },
      user,
      req,
    });

    return successResponse(
      res,
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
        },
        token,
      },
      'Master Owner account successfully initialized',
      201
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Login user
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return errorResponse(res, 'Invalid credentials entered.', null, 401);
    }

    if (user.status !== 'active') {
      return errorResponse(res, 'This account has been deactivated. Please contact the administrator.', null, 403);
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return errorResponse(res, 'Invalid credentials entered.', null, 401);
    }

    // Restrict access strictly to business owner role only
    if (user.role !== 'owner') {
      return errorResponse(res, 'Access restricted to Business Owners only. Other staff roles are not authorized to log in.', null, 403);
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id);

    await logAudit({
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user._id,
      details: { email: user.email, role: user.role },
      user,
      req,
    });

    return successResponse(
      res,
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
        },
        token,
      },
      'Logged in successfully'
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Get current user
 */
const getMe = async (req, res, next) => {
  try {
    return successResponse(res, {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        phone: req.user.phone,
        status: req.user.status,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * List all users (Owner only)
 */
const listUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return successResponse(res, users);
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new user (Owner only)
 */
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, phone } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return errorResponse(res, 'A user with this email already exists.', null, 400);
    }

    const newUser = await User.create({
      name,
      email,
      password,
      role,
      phone,
      status: 'active',
    });

    await logAudit({
      action: 'CREATE_USER',
      entityType: 'User',
      entityId: newUser._id,
      details: { email: newUser.email, role: newUser.role },
      user: req.user,
      req,
    });

    return successResponse(
      res,
      {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
        status: newUser.status,
      },
      'User created successfully',
      201
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Update user status or role (Owner only)
 */
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, role, name, phone } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return errorResponse(res, 'User not found.', null, 404);
    }

    // Prevent deactivating own account if only owner
    if (user._id.toString() === req.user._id.toString() && status === 'inactive') {
      return errorResponse(res, 'You cannot deactivate your own owner account.', null, 400);
    }

    if (status) user.status = status;
    if (role) user.role = role;
    if (name) user.name = name;
    if (phone) user.phone = phone;

    await user.save();

    await logAudit({
      action: 'UPDATE_USER',
      entityType: 'User',
      entityId: user._id,
      details: { status, role },
      user: req.user,
      req,
    });

    return successResponse(res, {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      status: user.status,
    }, 'User updated successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Change current user password
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return errorResponse(res, 'Current password entered is incorrect.', null, 400);
    }

    user.password = newPassword;
    await user.save();

    return successResponse(res, null, 'Password updated successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Delete user (Owner only)
 */
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
      return errorResponse(res, 'You cannot delete your own active owner account.', null, 400);
    }

    const user = await User.findById(id);
    if (!user) {
      return errorResponse(res, 'User not found.', null, 404);
    }

    await User.findByIdAndDelete(id);

    await logAudit({
      action: 'DELETE_USER',
      entityType: 'User',
      entityId: user._id,
      details: { email: user.email, name: user.name, role: user.role },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'User removed successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  setupAdmin,
  login,
  getMe,
  listUsers,
  createUser,
  updateUser,
  deleteUser,
  changePassword,
};
