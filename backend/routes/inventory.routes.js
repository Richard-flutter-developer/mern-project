const express = require('express');
const router = express.Router();
const {
  getMaterials,
  getMaterialById,
  createMaterial,
  updateMaterial,
  recordStockMovement,
  getSuppliers,
  createSupplier,
} = require('../controllers/inventory.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getMaterials);
router.get('/suppliers', getSuppliers);
router.post('/suppliers', authorize('owner', 'accountant'), createSupplier);
router.get('/:id', getMaterialById);
router.post('/', authorize('owner', 'accountant', 'supervisor'), createMaterial);
router.patch('/:id', authorize('owner', 'accountant'), updateMaterial);
router.post('/movements', authorize('owner', 'supervisor', 'accountant'), recordStockMovement);

module.exports = router;
