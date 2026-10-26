const Customer = require('../models/Customer');
const Project = require('../models/Project');
const Quotation = require('../models/Quotation');
const Invoice = require('../models/Invoice');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// List customers with search & pagination
const getCustomers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search ? req.query.search.trim() : '';

    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { 'siteAddress.area': { $regex: search, $options: 'i' } },
      ];
    }

    const [customers, total] = await Promise.all([
      Customer.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Customer.countDocuments(query),
    ]);

    return paginatedResponse(res, customers, { total, page, limit });
  } catch (err) {
    next(err);
  }
};

// Get single customer details with associated projects & quotations
const getCustomerById = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return errorResponse(res, 'Customer not found', null, 404);
    }

    const [projects, quotations, invoices] = await Promise.all([
      Project.find({ customerId: customer._id }).sort({ createdAt: -1 }),
      Quotation.find({ customerId: customer._id }).sort({ createdAt: -1 }),
      Invoice.find({ customerId: customer._id }).sort({ createdAt: -1 }),
    ]);

    return successResponse(res, {
      customer,
      projects,
      quotations,
      invoices,
    });
  } catch (err) {
    next(err);
  }
};

// Create new customer
const createCustomer = async (req, res, next) => {
  try {
    const { name, phone, email, siteAddress, alternatePhone, notes } = req.body;

    const existing = await Customer.findOne({ phone });
    if (existing) {
      return errorResponse(res, `Customer with phone number ${phone} already exists.`, null, 400);
    }

    const customer = await Customer.create({
      name,
      phone,
      email,
      siteAddress,
      alternatePhone,
      notes,
      createdBy: req.user._id,
    });

    await logAudit({
      action: 'CREATE_CUSTOMER',
      entityType: 'Customer',
      entityId: customer._id,
      details: { name: customer.name, phone: customer.phone },
      user: req.user,
      req,
    });

    return successResponse(res, customer, 'Customer created successfully', 201);
  } catch (err) {
    next(err);
  }
};

// Update customer
const updateCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!customer) {
      return errorResponse(res, 'Customer not found', null, 404);
    }

    await logAudit({
      action: 'UPDATE_CUSTOMER',
      entityType: 'Customer',
      entityId: customer._id,
      details: req.body,
      user: req.user,
      req,
    });

    return successResponse(res, customer, 'Customer updated successfully');
  } catch (err) {
    next(err);
  }
};

// Delete customer
const deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return errorResponse(res, 'Customer not found', null, 404);
    }

    // Check if customer has projects
    const linkedProjects = await Project.countDocuments({ customerId: customer._id });
    if (linkedProjects > 0) {
      return errorResponse(res, `Cannot delete customer with ${linkedProjects} associated projects.`, null, 400);
    }

    await Customer.findByIdAndDelete(req.params.id);

    await logAudit({
      action: 'DELETE_CUSTOMER',
      entityType: 'Customer',
      entityId: customer._id,
      details: { name: customer.name },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Customer deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};
