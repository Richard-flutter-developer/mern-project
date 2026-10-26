const express = require('express');
const router = express.Router();
const {
  getProfitabilityReport,
  getMaterialConsumptionReport,
  getLeadConversionReport,
} = require('../controllers/report.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/profitability', authorize('owner', 'accountant'), getProfitabilityReport);
router.get('/material-consumption', authorize('owner', 'accountant', 'supervisor'), getMaterialConsumptionReport);
router.get('/lead-conversion', authorize('owner', 'supervisor'), getLeadConversionReport);

module.exports = router;
