const express = require('express');
const router = express.Router();
const {
  getDailyReports,
  getDailyReportById,
  createDailyReport,
  updateDailyReport,
  deleteDailyReport,
  reviewDailyReport,
} = require('../controllers/dailyReport.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getDailyReports);
router.get('/:id', getDailyReportById);
router.post('/', authorize('owner', 'supervisor'), createDailyReport);
router.patch('/:id', authorize('owner', 'supervisor'), updateDailyReport);
router.delete('/:id', authorize('owner'), deleteDailyReport);
router.patch('/:id/review', authorize('owner'), reviewDailyReport);

module.exports = router;
