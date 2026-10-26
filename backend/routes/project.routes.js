const express = require('express');
const router = express.Router();
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} = require('../controllers/project.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getProjects);
router.get('/:id', getProjectById);
router.post('/', authorize('owner', 'supervisor'), createProject);
router.patch('/:id', authorize('owner', 'supervisor'), updateProject);
router.delete('/:id', authorize('owner'), deleteProject);

module.exports = router;
