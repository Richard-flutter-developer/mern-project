const express = require('express');
const router = express.Router();
const {
  getWorkers,
  getWorkerById,
  createWorker,
  updateWorker,
} = require('../controllers/worker.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getWorkers);
router.get('/:id', getWorkerById);
router.post('/', authorize('owner', 'supervisor'), createWorker);
router.patch('/:id', authorize('owner', 'supervisor'), updateWorker);

module.exports = router;
