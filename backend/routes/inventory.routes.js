const express = require('express');
const router = express.Router();
const {
  getMaterials,
  getMaterialById,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  recordStockMovement,
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} = require('../controllers/inventory.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getMaterials);
router.get('/suppliers', getSuppliers);
router.post('/suppliers', authorize('owner', 'accountant'), createSupplier);
router.patch('/suppliers/:id', authorize('owner', 'accountant'), updateSupplier);
router.delete('/suppliers/:id', authorize('owner'), deleteSupplier);
router.get('/:id', getMaterialById);
router.post('/', authorize('owner', 'accountant', 'supervisor'), createMaterial);
router.patch('/:id', authorize('owner', 'accountant'), updateMaterial);
router.delete('/:id', authorize('owner'), deleteMaterial);
router.post('/movements', authorize('owner', 'supervisor', 'accountant'), recordStockMovement);

module.exports = router;
