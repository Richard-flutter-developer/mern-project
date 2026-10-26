const express = require('express');
const router = express.Router();
const { getDashboardOverview } = require('../controllers/dashboard.controller');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/overview', getDashboardOverview);

module.exports = router;
