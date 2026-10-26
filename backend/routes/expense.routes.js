const express = require('express');
const router = express.Router();
const {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} = require('../controllers/expense.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getExpenses);
router.post('/', authorize('owner', 'accountant', 'supervisor'), createExpense);
router.patch('/:id', authorize('owner', 'accountant'), updateExpense);
router.delete('/:id', authorize('owner'), deleteExpense);

module.exports = router;
