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
  getDealerKhataSummary,
  getSupplierKhataLedger,
  recordDealerTransaction,
} = require('../controllers/inventory.controller');
const {
  getPurchaseOrders,
  getPurchaseOrderById,
  createPurchaseOrder,
  receivePurchaseOrder,
  autoGenerateFromLowStock,
} = require('../controllers/purchaseOrder.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// Purchase Orders Engine
router.get('/purchase-orders', getPurchaseOrders);
router.get('/purchase-orders/auto-generate', autoGenerateFromLowStock);
router.get('/purchase-orders/:id', getPurchaseOrderById);
router.post('/purchase-orders', authorize('owner', 'accountant', 'supervisor'), createPurchaseOrder);
router.post('/purchase-orders/:id/receive', authorize('owner', 'accountant', 'supervisor'), receivePurchaseOrder);

// Dealer Khata & Credit Ledger (30-Day Working Capital)
router.get('/dealer-khata', getDealerKhataSummary);
router.get('/dealer-khata/:supplierId', getSupplierKhataLedger);
router.post('/dealer-khata/transaction', authorize('owner', 'accountant'), recordDealerTransaction);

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
