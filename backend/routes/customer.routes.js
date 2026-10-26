const express = require('express');
const router = express.Router();
const {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} = require('../controllers/customer.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getCustomers);
router.get('/:id', getCustomerById);
router.post('/', authorize('owner', 'supervisor', 'accountant'), createCustomer);
router.patch('/:id', authorize('owner', 'supervisor', 'accountant'), updateCustomer);
router.delete('/:id', authorize('owner'), deleteCustomer);

module.exports = router;
