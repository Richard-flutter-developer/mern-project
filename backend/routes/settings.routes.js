const express = require('express');
const router = express.Router();
const {
  getSettings,
  updateSettings,
  getAuditLogs,
} = require('../controllers/settings.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getSettings);
router.patch('/', authorize('owner'), updateSettings);
router.get('/audit-logs', authorize('owner'), getAuditLogs);

module.exports = router;
