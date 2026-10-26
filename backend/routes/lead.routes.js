const express = require('express');
const router = express.Router();
const {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  addLeadActivity,
  convertLead,
} = require('../controllers/lead.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getLeads);
router.get('/:id', getLeadById);
router.post('/', authorize('owner', 'supervisor'), createLead);
router.patch('/:id', authorize('owner', 'supervisor'), updateLead);
router.delete('/:id', authorize('owner'), deleteLead);
router.post('/:id/activities', authorize('owner', 'supervisor'), addLeadActivity);
router.post('/:id/convert', authorize('owner', 'supervisor'), convertLead);

module.exports = router;
