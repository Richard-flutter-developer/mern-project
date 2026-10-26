const Lead = require('../models/Lead');
const LeadActivity = require('../models/LeadActivity');
const Customer = require('../models/Customer');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// Get leads with filters & search
const getLeads = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const { status, leadSource, search, overdueOnly } = req.query;

    const query = {};
    if (status) query.status = status;
    if (leadSource) query.leadSource = leadSource;

    if (overdueOnly === 'true') {
      query.nextFollowUpDate = { $lt: new Date() };
      query.status = { $nin: ['Won', 'Lost'] };
    }

    if (search) {
      query.$or = [
        { customerName: { $regex: search.trim(), $options: 'i' } },
        { phone: { $regex: search.trim(), $options: 'i' } },
        { 'siteAddress.area': { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const [leads, total] = await Promise.all([
      Lead.find(query)
        .populate('assignedSalesperson', 'name email phone')
        .populate('convertedCustomerId', 'name phone')
        .populate('convertedProjectId', 'projectNumber title')
        .sort({ nextFollowUpDate: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Lead.countDocuments(query),
    ]);

    return paginatedResponse(res, leads, { total, page, limit });
  } catch (err) {
    next(err);
  }
};

// Get single lead with activity timeline
const getLeadById = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('assignedSalesperson', 'name email phone')
      .populate('convertedCustomerId')
      .populate('convertedProjectId');

    if (!lead) {
      return errorResponse(res, 'Lead not found', null, 404);
    }

    const activities = await LeadActivity.find({ leadId: lead._id })
      .populate('performedBy', 'name role')
      .sort({ createdAt: -1 });

    return successResponse(res, { lead, activities });
  } catch (err) {
    next(err);
  }
};

// Create a new lead
const createLead = async (req, res, next) => {
  try {
    const {
      customerName,
      phone,
      email,
      siteAddress,
      propertyType,
      paintingRequirements,
      estimatedAreaSqFt,
      estimatedBudget,
      leadSource,
      assignedSalesperson,
      status,
      nextFollowUpDate,
      notes,
    } = req.body;

    const lead = await Lead.create({
      customerName,
      phone,
      email,
      siteAddress,
      propertyType,
      paintingRequirements,
      estimatedAreaSqFt,
      estimatedBudget,
      leadSource,
      assignedSalesperson: assignedSalesperson || req.user._id,
      status: status || 'New',
      nextFollowUpDate,
      notes,
      createdBy: req.user._id,
    });

    // Record initial activity
    await LeadActivity.create({
      leadId: lead._id,
      activityType: 'General Note',
      notes: `Lead registered into system. Initial status: ${lead.status}. ${notes || ''}`,
      performedBy: req.user._id,
    });

    // Notification for follow up
    if (lead.nextFollowUpDate) {
      await Notification.create({
        title: 'New Lead Follow-Up Scheduled',
        message: `Follow-up scheduled with ${lead.customerName} on ${new Date(lead.nextFollowUpDate).toLocaleDateString()}`,
        type: 'lead_followup',
        priority: 'medium',
        linkUrl: `/leads/${lead._id}`,
        relatedEntity: { entityType: 'Lead', entityId: lead._id },
        targetRoles: ['owner', 'supervisor'],
      });
    }

    await logAudit({
      action: 'CREATE_LEAD',
      entityType: 'Lead',
      entityId: lead._id,
      details: { customerName: lead.customerName, phone: lead.phone },
      user: req.user,
      req,
    });

    return successResponse(res, lead, 'Lead created successfully', 201);
  } catch (err) {
    next(err);
  }
};

// Update lead
const updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return errorResponse(res, 'Lead not found', null, 404);
    }

    const previousStatus = lead.status;
    Object.assign(lead, req.body);
    await lead.save();

    // If status changed, record timeline activity
    if (req.body.status && req.body.status !== previousStatus) {
      await LeadActivity.create({
        leadId: lead._id,
        activityType: 'Status Change',
        notes: `Stage updated from "${previousStatus}" to "${req.body.status}". Notes: ${req.body.notes || 'Status progression'}`,
        performedBy: req.user._id,
      });
    }

    await logAudit({
      action: 'UPDATE_LEAD',
      entityType: 'Lead',
      entityId: lead._id,
      details: req.body,
      user: req.user,
      req,
    });

    return successResponse(res, lead, 'Lead updated successfully');
  } catch (err) {
    next(err);
  }
};

// Add interaction activity (call, site visit, meeting, note)
const addLeadActivity = async (req, res, next) => {
  try {
    const { activityType, notes, outcome, scheduledNextDate } = req.body;
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return errorResponse(res, 'Lead not found', null, 404);
    }

    const activity = await LeadActivity.create({
      leadId: lead._id,
      activityType,
      notes,
      outcome,
      scheduledNextDate,
      performedBy: req.user._id,
    });

    if (scheduledNextDate) {
      lead.nextFollowUpDate = scheduledNextDate;
      await lead.save();
    }

    return successResponse(res, activity, 'Activity recorded successfully', 201);
  } catch (err) {
    next(err);
  }
};

// Convert a Won lead into Customer and Project without duplicating
const convertLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return errorResponse(res, 'Lead not found', null, 404);
    }

    if (lead.convertedCustomerId) {
      return errorResponse(res, 'This lead has already been converted into a customer and project.', null, 400);
    }

    // 1. Find or create Customer
    let customer = await Customer.findOne({ phone: lead.phone });
    if (!customer) {
      customer = await Customer.create({
        name: lead.customerName,
        phone: lead.phone,
        email: lead.email,
        siteAddress: lead.siteAddress,
        notes: `Converted from Lead ID: ${lead._id}. ${lead.notes || ''}`,
        createdBy: req.user._id,
      });
    }

    // 2. Generate unique project number
    const count = await Project.countDocuments();
    const projectNumber = `PRJ-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    // 3. Create Project
    const startDate = req.body.startDate ? new Date(req.body.startDate) : new Date();
    const expectedEndDate = req.body.expectedCompletionDate
      ? new Date(req.body.expectedCompletionDate)
      : new Date(Date.now() + 21 * 24 * 60 * 60 * 1000); // 3 weeks default

    const project = await Project.create({
      projectNumber,
      title: req.body.projectTitle || `${lead.propertyType} - ${lead.customerName} (${lead.siteAddress?.area || 'Trichy'})`,
      customerId: customer._id,
      siteAddress: lead.siteAddress,
      propertyType: lead.propertyType,
      scopeOfWork: lead.paintingRequirements,
      startDate,
      expectedCompletionDate: expectedEndDate,
      agreedAmount: req.body.agreedAmount || lead.estimatedBudget || 0,
      budgetAmount: req.body.budgetAmount || (lead.estimatedBudget ? lead.estimatedBudget * 0.7 : 0),
      supervisorId: req.body.supervisorId || req.user._id,
      status: 'Planned',
      priority: 'Medium',
      notes: `Initiated from Won Lead. Area: ${lead.estimatedAreaSqFt || 'N/A'} sq ft`,
      createdBy: req.user._id,
    });

    // 4. Update customer total projects count
    customer.totalProjects += 1;
    await customer.save();

    // 5. Update lead state
    lead.status = 'Won';
    lead.convertedCustomerId = customer._id;
    lead.convertedProjectId = project._id;
    await lead.save();

    // 6. Record timeline activity
    await LeadActivity.create({
      leadId: lead._id,
      activityType: 'Status Change',
      notes: `Lead successfully won and converted to Customer (${customer.name}) & Project (${project.projectNumber}).`,
      performedBy: req.user._id,
    });

    await logAudit({
      action: 'CONVERT_LEAD',
      entityType: 'Lead',
      entityId: lead._id,
      details: { customerId: customer._id, projectId: project._id },
      user: req.user,
      req,
    });

    return successResponse(
      res,
      {
        customer,
        project,
        lead,
      },
      'Lead successfully converted to Customer and Project without duplicates',
      201
    );
  } catch (err) {
    next(err);
  }
};

// Delete lead and linked activities
const deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return errorResponse(res, 'Lead not found', null, 404);
    }

    await Promise.all([
      Lead.findByIdAndDelete(req.params.id),
      LeadActivity.deleteMany({ leadId: req.params.id }),
    ]);

    await logAudit({
      action: 'DELETE_LEAD',
      entityType: 'Lead',
      entityId: lead._id,
      details: { customerName: lead.customerName, phone: lead.phone },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Lead deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  addLeadActivity,
  convertLead,
};
