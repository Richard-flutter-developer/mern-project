const express = require('express');
const router = express.Router();
const {
  getQuotations,
  getQuotationById,
  createQuotation,
  updateQuotation,
  deleteQuotation,
  convertToProject,
} = require('../controllers/quotation.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getQuotations);
router.get('/:id', getQuotationById);
router.post('/', authorize('owner', 'supervisor', 'accountant'), createQuotation);
router.patch('/:id', authorize('owner', 'supervisor', 'accountant'), updateQuotation);
router.delete('/:id', authorize('owner'), deleteQuotation);
router.post('/:id/convert-to-project', authorize('owner', 'supervisor'), convertToProject);

module.exports = router;
