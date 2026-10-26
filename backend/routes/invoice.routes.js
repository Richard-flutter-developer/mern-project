const express = require('express');
const router = express.Router();
const {
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice,
} = require('../controllers/invoice.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getInvoices);
router.get('/:id', getInvoiceById);
router.post('/', authorize('owner', 'accountant'), createInvoice);
router.patch('/:id', authorize('owner', 'accountant'), updateInvoice);
router.delete('/:id', authorize('owner', 'accountant'), deleteInvoice);

module.exports = router;
