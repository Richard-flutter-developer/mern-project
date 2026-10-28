const express = require('express');
const router = express.Router();
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addProjectMaterial,
  deleteProjectMaterial,
  logProjectWorkerAttendance,
  deleteProjectWorkerAttendance,
  recordProjectCustomerPayment,
  deleteProjectCustomerPayment,
  getProjectByPortalToken,
  updateProjectShades,
} = require('../controllers/project.controller');
const { protect, authorize } = require('../middleware/auth');

// Public route for Homeowner Client Transparency Portal
router.get('/portal/:token', getProjectByPortalToken);

// Protected routes below
router.use(protect);

router.get('/', getProjects);
router.get('/:id', getProjectById);
router.post('/', authorize('owner', 'supervisor'), createProject);
router.patch('/:id', authorize('owner', 'supervisor'), updateProject);
router.delete('/:id', authorize('owner'), deleteProject);
router.post('/:id/shades', authorize('owner', 'supervisor'), updateProjectShades);

// Site Material Purchases & Consumption
router.post('/:id/materials', authorize('owner', 'supervisor', 'accountant'), addProjectMaterial);
router.delete('/:id/materials/:movementId', authorize('owner', 'supervisor', 'accountant'), deleteProjectMaterial);

// Daywise Site Workers & Labour
router.post('/:id/workers/attendance', authorize('owner', 'supervisor', 'accountant'), logProjectWorkerAttendance);
router.delete('/:id/workers/attendance/:attendanceId', authorize('owner', 'supervisor', 'accountant'), deleteProjectWorkerAttendance);

// Customer Payments & Pending Inflow
router.post('/:id/payments', authorize('owner', 'supervisor', 'accountant'), recordProjectCustomerPayment);
router.delete('/:id/payments/:paymentId', authorize('owner'), deleteProjectCustomerPayment);

module.exports = router;

