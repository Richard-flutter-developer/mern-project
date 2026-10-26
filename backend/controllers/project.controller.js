const Project = require('../models/Project');
const DailyWorkReport = require('../models/DailyWorkReport');
const Expense = require('../models/Expense');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// List projects
const getProjects = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const { status, priority, supervisorId, search, delayedOnly } = req.query;

    const query = {};
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (supervisorId) query.supervisorId = supervisorId;

    // Filter by delayed projects
    if (delayedOnly === 'true') {
      query.$or = [
        { status: 'Delayed' },
        {
          expectedCompletionDate: { $lt: new Date() },
          status: { $in: ['Planned', 'Scheduled', 'In Progress', 'On Hold'] },
        },
      ];
    }

    if (search) {
      query.$or = [
        { projectNumber: { $regex: search.trim(), $options: 'i' } },
        { title: { $regex: search.trim(), $options: 'i' } },
        { 'siteAddress.area': { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const [projects, total] = await Promise.all([
      Project.find(query)
        .populate('customerId', 'name phone siteAddress')
        .populate('supervisorId', 'name phone email')
        .populate('assignedWorkers', 'workerId name trade dailyWage')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit),
      Project.countDocuments(query),
    ]);

    return paginatedResponse(res, projects, { total, page, limit });
  } catch (err) {
    next(err);
  }
};

// Get single project with 360-degree financials & operations
const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('customerId')
      .populate('quotationId')
      .populate('supervisorId', 'name email phone')
      .populate('assignedWorkers');

    if (!project) {
      return errorResponse(res, 'Project not found', null, 404);
    }

    // Parallel fetch related operational data
    const [dailyReports, expenses, invoices, payments] = await Promise.all([
      DailyWorkReport.find({ projectId: project._id })
        .populate('supervisorId', 'name')
        .populate('assignedWorkers', 'workerId name trade')
        .sort({ workDate: -1 }),
      Expense.find({ projectId: project._id }).sort({ date: -1 }),
      Invoice.find({ projectId: project._id }).sort({ issueDate: -1 }),
      Payment.find({ projectId: project._id, verificationStatus: 'Verified' }).sort({ date: -1 }),
    ]);

    // Financial calculations
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const totalCollected = payments
      .filter((p) => p.paymentType === 'Customer Inflow')
      .reduce((sum, p) => sum + p.amount, 0);
    const outstandingInvoiced = Math.max(0, totalInvoiced - totalCollected);

    // Cost Breakdown
    const expenseBreakdown = expenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {});

    // Profitability metrics
    const budgetedCost = project.budgetAmount || 0;
    const agreedRevenue = project.agreedAmount || 0;
    const costVariance = totalExpenses - budgetedCost; // positive = over budget
    const estimatedProfit = agreedRevenue - totalExpenses;
    const profitMarginPercentage = agreedRevenue > 0
      ? Number(((estimatedProfit / agreedRevenue) * 100).toFixed(2))
      : 0;

    return successResponse(res, {
      project,
      dailyReports,
      expenses,
      invoices,
      payments,
      financials: {
        agreedRevenue,
        budgetedCost,
        totalExpenses,
        expenseBreakdown,
        totalInvoiced,
        totalCollected,
        outstandingInvoiced,
        costVariance,
        estimatedProfit,
        profitMarginPercentage,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Create Project
const createProject = async (req, res, next) => {
  try {
    const count = await Project.countDocuments();
    const projectNumber = `PRJ-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const project = await Project.create({
      projectNumber,
      ...req.body,
      createdBy: req.user._id,
    });

    await logAudit({
      action: 'CREATE_PROJECT',
      entityType: 'Project',
      entityId: project._id,
      details: { projectNumber: project.projectNumber, title: project.title },
      user: req.user,
      req,
    });

    return successResponse(res, project, 'Project created successfully', 201);
  } catch (err) {
    next(err);
  }
};

// Update Project
const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return errorResponse(res, 'Project not found', null, 404);
    }

    // Auto-calculate progress if completionChecklist is updated
    if (req.body.completionChecklist && Array.isArray(req.body.completionChecklist)) {
      const totalTasks = req.body.completionChecklist.length;
      if (totalTasks > 0) {
        const completedTasks = req.body.completionChecklist.filter((t) => t.isCompleted).length;
        req.body.progressPercentage = Math.round((completedTasks / totalTasks) * 100);
      }
    }

    // If marked Completed, set actualCompletionDate
    if (req.body.status === 'Completed' && !project.actualCompletionDate) {
      req.body.actualCompletionDate = new Date();
      req.body.progressPercentage = 100;
    }

    Object.assign(project, req.body);
    await project.save();

    await logAudit({
      action: 'UPDATE_PROJECT',
      entityType: 'Project',
      entityId: project._id,
      details: { status: project.status, progress: project.progressPercentage },
      user: req.user,
      req,
    });

    return successResponse(res, project, 'Project updated successfully');
  } catch (err) {
    next(err);
  }
};

// Delete Project
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return errorResponse(res, 'Project not found', null, 404);
    }

    await Project.findByIdAndDelete(req.params.id);

    await logAudit({
      action: 'DELETE_PROJECT',
      entityType: 'Project',
      entityId: project._id,
      details: { projectNumber: project.projectNumber },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Project deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};
