const express = require('express');
const router = express.Router();
const {
  setupAdmin,
  login,
  getMe,
  listUsers,
  createUser,
  updateUser,
  deleteUser,
  changePassword,
} = require('../controllers/auth.controller');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  loginSchema,
  setupAdminSchema,
  createUserSchema,
  changePasswordSchema,
} = require('../validators/auth.validator');

// Public routes
router.post('/setup-admin', validate(setupAdminSchema), setupAdmin);
router.post('/login', validate(loginSchema), login);

// Protected routes
router.use(protect);
router.get('/me', getMe);
router.post('/change-password', validate(changePasswordSchema), changePassword);

// Owner-only user administration
router.get('/users', authorize('owner'), listUsers);
router.post('/users', authorize('owner'), validate(createUserSchema), createUser);
router.patch('/users/:id', authorize('owner'), updateUser);
router.delete('/users/:id', authorize('owner'), deleteUser);

module.exports = router;
