const Expense = require('../models/Expense');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// List expenses with filters
const getExpenses = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const skip = (page - 1) * limit;
    const { projectId, category, approvalStatus, status, startDate, endDate, search } = req.query;

    const query = {};
    if (projectId && projectId !== 'all') query.projectId = projectId;
    if (category && category !== 'all') query.category = category;
    
    const filterStatus = approvalStatus || status;
    if (filterStatus && filterStatus !== 'all') {
      query.approvalStatus = filterStatus;
    }

    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
      };
    }

    if (search) {
      query.$or = [
        { expenseNumber: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
        { payee: { $regex: search.trim(), $options: 'i' } },
        { referenceNumber: { $regex: search.trim(), $options: 'i' } },
        { notes: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const [expenses, total] = await Promise.all([
      Expense.find(query)
        .populate('projectId', 'projectNumber title siteAddress status')
        .populate('recordedBy', 'name role')
        .populate('approvedBy', 'name')
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit),
      Expense.countDocuments(query),
    ]);

    // Aggregate category summary
    const summaryAgg = await Expense.aggregate([
      { $match: query },
      { $group: { _id: '$category', totalAmount: { $sum: '$amount' } } },
    ]);

    const totalExpenseAmount = summaryAgg.reduce((acc, curr) => acc + curr.totalAmount, 0);

    return paginatedResponse(res, expenses, { total, page, limit }, 'Success', 200, {
      totalExpenseAmount,
      summaryAgg,
    });
  } catch (err) {
    next(err);
  }
};

// Create Expense
const createExpense = async (req, res, next) => {
  try {
    const {
      date,
      projectId,
      category,
      amount,
      payee,
      vendorName,
      description,
      paymentMethod,
      referenceNumber,
      receiptUrl,
      notes,
    } = req.body;

    const finalPayee = (payee || vendorName || description || 'Store / Vendor').trim();
    const finalDescription = (description || notes || finalPayee).trim();
    const validProjectId = projectId && typeof projectId === 'string' && projectId.trim() !== '' ? projectId.trim() : null;

    const expense = await Expense.create({
      date: date || new Date(),
      projectId: validProjectId,
      category,
      amount: Number(amount),
      payee: finalPayee,
      description: finalDescription,
      paymentMethod: paymentMethod || 'UPI / GPay',
      referenceNumber: referenceNumber || '',
      receiptUrl,
      notes: notes || description,
      recordedBy: req.user._id,
      // If recorded by owner, auto-approved; otherwise pending
      approvalStatus: req.user.role === 'owner' ? 'Approved' : 'Pending Approval',
      approvedBy: req.user.role === 'owner' ? req.user._id : null,
    });

    if (expense.approvalStatus === 'Pending Approval') {
      await Notification.create({
        title: 'New Expense Approval Request',
        message: `${req.user.name} submitted an expense of ₹${expense.amount} for "${expense.category}" (${expense.payee}).`,
        type: 'expense_approval',
        priority: 'medium',
        linkUrl: `/expenses`,
        relatedEntity: { entityType: 'Expense', entityId: expense._id },
        targetRoles: ['owner'],
      });
    }

    await logAudit({
      action: 'CREATE_EXPENSE',
      entityType: 'Expense',
      entityId: expense._id,
      details: { amount: expense.amount, category: expense.category, payee: expense.payee },
      user: req.user,
      req,
    });

    return successResponse(res, expense, 'Expense recorded successfully', 201);
  } catch (err) {
    next(err);
  }
};

// Update or Approve/Reject Expense
const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return errorResponse(res, 'Expense not found', null, 404);
    }

    if (req.body.approvalStatus && req.body.approvalStatus !== expense.approvalStatus) {
      if (req.user.role !== 'owner') {
        return errorResponse(res, 'Only the business owner can approve or reject expenses.', null, 403);
      }
      expense.approvalStatus = req.body.approvalStatus;
      expense.approvedBy = req.user._id;
    }

    Object.assign(expense, req.body);
    await expense.save();

    await logAudit({
      action: 'UPDATE_EXPENSE',
      entityType: 'Expense',
      entityId: expense._id,
      details: req.body,
      user: req.user,
      req,
    });

    return successResponse(res, expense, 'Expense updated successfully');
  } catch (err) {
    next(err);
  }
};

// Delete Expense
const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return errorResponse(res, 'Expense not found', null, 404);
    }

    await Expense.findByIdAndDelete(req.params.id);

    await logAudit({
      action: 'DELETE_EXPENSE',
      entityType: 'Expense',
      entityId: expense._id,
      details: { amount: expense.amount, payee: expense.payee },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Expense deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
};
