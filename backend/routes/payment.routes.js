const express = require('express');
const router = express.Router();
const {
  getPayments,
  recordPayment,
  updatePaymentStatus,
  updatePayment,
  deletePayment,
} = require('../controllers/payment.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getPayments);
router.post('/', authorize('owner', 'accountant', 'supervisor'), recordPayment);
router.patch('/:id/status', authorize('owner', 'accountant'), updatePaymentStatus);
router.patch('/:id', authorize('owner', 'accountant'), updatePayment);
router.delete('/:id', authorize('owner', 'accountant'), deletePayment);

module.exports = router;
