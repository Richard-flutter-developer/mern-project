const express = require('express');
const router = express.Router();
const {
  getAttendance,
  recordAttendance,
  bulkRecordAttendance,
  updateAttendance,
  deleteAttendance,
  getMonthlySummary,
} = require('../controllers/attendance.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getAttendance);
router.get('/monthly-summary', getMonthlySummary);
router.post('/', authorize('owner', 'supervisor'), recordAttendance);
router.post('/bulk', authorize('owner', 'supervisor'), bulkRecordAttendance);
router.patch('/:id', authorize('owner', 'supervisor'), updateAttendance);
router.delete('/:id', authorize('owner', 'supervisor'), deleteAttendance);

module.exports = router;
