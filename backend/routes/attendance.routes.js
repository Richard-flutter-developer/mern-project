const express = require('express');
const router = express.Router();
const {
  getAttendance,
  recordAttendance,
  bulkRecordAttendance,
  getMonthlySummary,
} = require('../controllers/attendance.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getAttendance);
router.get('/monthly-summary', getMonthlySummary);
router.post('/', authorize('owner', 'supervisor'), recordAttendance);
router.post('/bulk', authorize('owner', 'supervisor'), bulkRecordAttendance);

module.exports = router;
