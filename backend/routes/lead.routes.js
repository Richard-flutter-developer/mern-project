const express = require('express');
const router = express.Router();
const {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  addLeadActivity,
  convertLead,
} = require('../controllers/lead.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getLeads);
router.get('/:id', getLeadById);
router.post('/', authorize('owner', 'supervisor'), createLead);
router.patch('/:id', authorize('owner', 'supervisor'), updateLead);
router.post('/:id/activities', authorize('owner', 'supervisor'), addLeadActivity);
router.post('/:id/convert', authorize('owner', 'supervisor'), convertLead);

module.exports = router;
