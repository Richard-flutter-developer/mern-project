const Quotation = require('../models/Quotation');
const Customer = require('../models/Customer');
const Project = require('../models/Project');
const BusinessSettings = require('../models/BusinessSettings');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// Helper to compute quotation totals safely on the backend
const calculateQuotationTotals = (data) => {
  const lineItems = (data.lineItems || []).map((item) => {
    const qty = Number(item.quantity) || 0;
    const unitPrice = Number(item.unitPrice) || 0;
    const amount = Number((qty * unitPrice).toFixed(2));
    return {
      ...item,
      quantity: qty,
      unitPrice,
      amount,
    };
  });

  const lineItemsSubtotal = lineItems.reduce((acc, item) => acc + item.amount, 0);
  const surfacePrepCost = Number(data.surfacePrepCost) || 0;
  const laborCost = Number(data.laborCost) || 0;
  const scaffoldingCost = Number(data.scaffoldingCost) || 0;
  const otherCost = Number(data.otherCost) || 0;

  const rawSubtotal = lineItemsSubtotal + surfacePrepCost + laborCost + scaffoldingCost + otherCost;

  let discountAmount = Number(data.discountAmount) || 0;
  const discountPercent = Number(data.discountPercent) || 0;
  if (discountPercent > 0) {
    discountAmount = Number(((rawSubtotal * discountPercent) / 100).toFixed(2));
  }

  const taxableAmount = Math.max(0, rawSubtotal - discountAmount);
  const taxRatePercent = typeof data.taxRatePercent !== 'undefined' ? Number(data.taxRatePercent) : 0;
  const taxAmount = Number(((taxableAmount * taxRatePercent) / 100).toFixed(2));
  const grandTotal = Number((taxableAmount + taxAmount).toFixed(2));

  return {
    lineItems,
    surfacePrepCost,
    laborCost,
    scaffoldingCost,
    otherCost,
    subtotal: rawSubtotal,
    discountPercent,
    discountAmount,
    taxRatePercent,
    taxAmount,
    grandTotal,
  };
};

// List quotations
const getQuotations = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const { status, customerId, search } = req.query;

    const query = {};
    if (status) query.status = status;
    if (customerId) query.customerId = customerId;

    if (search) {
      query.$or = [
        { quotationNumber: { $regex: search.trim(), $options: 'i' } },
        { 'siteAddress.area': { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const [quotations, total] = await Promise.all([
      Quotation.find(query)
        .populate('customerId', 'name phone email siteAddress')
        .populate('convertedToProjectId', 'projectNumber title status')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Quotation.countDocuments(query),
    ]);

    return paginatedResponse(res, quotations, { total, page, limit });
  } catch (err) {
    next(err);
  }
};

// Get single quotation with business details for print/PDF
const getQuotationById = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id)
      .populate('customerId')
      .populate('leadId')
      .populate('convertedToProjectId')
      .populate('createdBy', 'name email phone')
      .populate('approvedBy', 'name email');

    if (!quotation) {
      return errorResponse(res, 'Quotation not found', null, 404);
    }

    const settings = await BusinessSettings.findOne();

    return successResponse(res, { quotation, settings });
  } catch (err) {
    next(err);
  }
};

// Create quotation
const createQuotation = async (req, res, next) => {
  try {
    const count = await Quotation.countDocuments();
    const quotationNumber = `QT-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const computed = calculateQuotationTotals(req.body);

    const quotation = await Quotation.create({
      quotationNumber,
      customerId: req.body.customerId,
      leadId: req.body.leadId,
      siteAddress: req.body.siteAddress,
      propertyType: req.body.propertyType,
      ...computed,
      pricingTiers: req.body.pricingTiers || [],
      selectedTier: req.body.selectedTier || 'standard',
      whatsappShareHistory: req.body.whatsappShareHistory || [],
      validityDays: req.body.validityDays || 30,
      termsAndConditions: req.body.termsAndConditions,
      status: req.body.status || 'Draft',
      createdBy: req.user._id,
    });

    await logAudit({
      action: 'CREATE_QUOTATION',
      entityType: 'Quotation',
      entityId: quotation._id,
      details: { quotationNumber: quotation.quotationNumber, grandTotal: quotation.grandTotal },
      user: req.user,
      req,
    });

    return successResponse(res, quotation, 'Quotation created successfully', 201);
  } catch (err) {
    next(err);
  }
};

// Update quotation
const updateQuotation = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) {
      return errorResponse(res, 'Quotation not found', null, 404);
    }

    if (quotation.status === 'Accepted' && quotation.convertedToProjectId) {
      return errorResponse(res, 'Cannot edit a quotation that has already been accepted and converted to an active project.', null, 400);
    }

    const computed = calculateQuotationTotals({ ...quotation.toObject(), ...req.body });

    Object.assign(quotation, req.body, computed);

    if (req.body.status === 'Accepted' && !quotation.approvedBy) {
      quotation.approvedBy = req.user._id;
    }

    await quotation.save();

    await logAudit({
      action: 'UPDATE_QUOTATION',
      entityType: 'Quotation',
      entityId: quotation._id,
      details: { status: quotation.status, grandTotal: quotation.grandTotal },
      user: req.user,
      req,
    });

    return successResponse(res, quotation, 'Quotation updated successfully');
  } catch (err) {
    next(err);
  }
};

// Convert accepted quotation to Project
const convertToProject = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id).populate('customerId');
    if (!quotation) {
      return errorResponse(res, 'Quotation not found', null, 404);
    }

    if (quotation.convertedToProjectId) {
      return errorResponse(res, 'This quotation has already been converted to a project.', null, 400);
    }

    const count = await Project.countDocuments();
    const projectNumber = `PRJ-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const startDate = req.body.startDate ? new Date(req.body.startDate) : new Date();
    const expectedEndDate = req.body.expectedCompletionDate
      ? new Date(req.body.expectedCompletionDate)
      : new Date(Date.now() + 25 * 24 * 60 * 60 * 1000);

    const project = await Project.create({
      projectNumber,
      title: req.body.projectTitle || `${quotation.propertyType} Painting - ${quotation.customerId.name}`,
      customerId: quotation.customerId._id,
      quotationId: quotation._id,
      siteAddress: quotation.siteAddress,
      propertyType: quotation.propertyType,
      scopeOfWork: quotation.lineItems.map((item) => `${item.category}: ${item.description}`),
      startDate,
      expectedCompletionDate: expectedEndDate,
      agreedAmount: quotation.grandTotal,
      budgetAmount: req.body.budgetAmount || Number((quotation.grandTotal * 0.75).toFixed(2)),
      supervisorId: req.body.supervisorId || req.user._id,
      status: 'Planned',
      priority: 'Medium',
      notes: `Generated from accepted Quotation #${quotation.quotationNumber}`,
      createdBy: req.user._id,
    });

    quotation.status = 'Accepted';
    quotation.convertedToProjectId = project._id;
    await quotation.save();

    await logAudit({
      action: 'CONVERT_QUOTATION_TO_PROJECT',
      entityType: 'Quotation',
      entityId: quotation._id,
      details: { projectId: project._id },
      user: req.user,
      req,
    });

    return successResponse(res, { quotation, project }, 'Quotation converted into project successfully', 201);
  } catch (err) {
    next(err);
  }
};

// Delete Quotation
const deleteQuotation = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) {
      return errorResponse(res, 'Quotation not found', null, 404);
    }

    if (quotation.status === 'Accepted' && quotation.convertedToProjectId) {
      return errorResponse(res, 'Cannot delete a quotation that has already been converted to an active project.', null, 400);
    }

    await Quotation.findByIdAndDelete(req.params.id);

    await logAudit({
      action: 'DELETE_QUOTATION',
      entityType: 'Quotation',
      entityId: quotation._id,
      details: { quotationNumber: quotation.quotationNumber },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Quotation deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getQuotations,
  getQuotationById,
  createQuotation,
  updateQuotation,
  deleteQuotation,
  convertToProject,
};
