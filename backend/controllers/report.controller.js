const Project = require('../models/Project');
const Expense = require('../models/Expense');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Attendance = require('../models/Attendance');
const StockMovement = require('../models/StockMovement');
const Lead = require('../models/Lead');
const { successResponse } = require('../utils/apiResponse');

// Comprehensive financial & profitability report
const getProfitabilityReport = async (req, res, next) => {
  try {
    const { startDate, endDate, projectId } = req.query;

    const projectQuery = {};
    if (projectId) projectQuery._id = projectId;

    const projects = await Project.find(projectQuery).populate('customerId', 'name phone');

    // Fetch all related expenses, invoices, payments
    const expenseQuery = {};
    const paymentQuery = { paymentType: 'Customer Inflow', verificationStatus: 'Verified' };

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(new Date(endDate).setHours(23, 59, 59, 999));
      expenseQuery.date = { $gte: start, $lte: end };
      paymentQuery.date = { $gte: start, $lte: end };
    }

    const [allExpenses, allInvoices, allPayments] = await Promise.all([
      Expense.find(expenseQuery),
      Invoice.find(),
      Payment.find(paymentQuery),
    ]);

    // Group expenses by project and category
    const projectReportList = projects.map((p) => {
      const pExpenses = allExpenses.filter((e) => e.projectId && e.projectId.toString() === p._id.toString());
      const pInvoices = allInvoices.filter((i) => i.projectId && i.projectId.toString() === p._id.toString());
      const pPayments = allPayments.filter((pay) => pay.projectId && pay.projectId.toString() === p._id.toString());

      const agreedRevenue = p.agreedAmount || 0;
      const budgetedCost = p.budgetAmount || 0;
      const actualCost = pExpenses.reduce((sum, e) => sum + e.amount, 0);
      const invoicedTotal = pInvoices.reduce((sum, i) => sum + i.totalAmount, 0);
      const collectedRevenue = pPayments.reduce((sum, pay) => sum + pay.amount, 0);
      const pendingReceivables = Math.max(0, invoicedTotal - collectedRevenue);

      // Formulas clearly defined:
      const costVariance = Number((actualCost - budgetedCost).toFixed(2)); // Positive = Over budget
      const estimatedMargin = Number((agreedRevenue - actualCost).toFixed(2));
      const marginPercentage = agreedRevenue > 0
        ? Number(((estimatedMargin / agreedRevenue) * 100).toFixed(1))
        : 0;

      // Category breakdown
      const categories = pExpenses.reduce((acc, curr) => {
        acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
        return acc;
      }, {});

      return {
        projectId: p._id,
        projectNumber: p.projectNumber,
        title: p.title,
        customerName: p.customerId ? p.customerId.name : 'N/A',
        area: p.siteAddress?.area || 'Trichy',
        status: p.status,
        agreedRevenue,
        budgetedCost,
        actualCost,
        costVariance,
        invoicedTotal,
        collectedRevenue,
        pendingReceivables,
        estimatedMargin,
        marginPercentage,
        categoryBreakdown: categories,
      };
    });

    // Summary totals
    const totalAgreedRevenue = projectReportList.reduce((sum, p) => sum + p.agreedRevenue, 0);
    const totalBudgetedCost = projectReportList.reduce((sum, p) => sum + p.budgetedCost, 0);
    const totalActualCost = projectReportList.reduce((sum, p) => sum + p.actualCost, 0);
    const totalCollected = projectReportList.reduce((sum, p) => sum + p.collectedRevenue, 0);
    const totalPending = projectReportList.reduce((sum, p) => sum + p.pendingReceivables, 0);
    const netEstimatedProfit = totalAgreedRevenue - totalActualCost;

    return successResponse(res, {
      summary: {
        totalProjects: projects.length,
        totalAgreedRevenue,
        totalBudgetedCost,
        totalActualCost,
        totalCollected,
        totalPending,
        netEstimatedProfit,
        overallMarginPercentage: totalAgreedRevenue > 0 ? Number(((netEstimatedProfit / totalAgreedRevenue) * 100).toFixed(1)) : 0,
      },
      projects: projectReportList,
    });
  } catch (err) {
    next(err);
  }
};

// Material Consumption Report
const getMaterialConsumptionReport = async (req, res, next) => {
  try {
    const movements = await StockMovement.find({ movementType: 'Issue to Project' })
      .populate('materialId', 'name sku category brand unit purchasePrice')
      .populate('projectId', 'projectNumber title siteAddress')
      .sort({ movementDate: -1 });

    const groupedByProject = {};
    const groupedByMaterial = {};

    movements.forEach((m) => {
      const pName = m.projectId ? m.projectId.title : 'Unassigned Site';
      const mName = m.materialId ? m.materialId.name : 'Unknown Material';

      // Group by project
      if (!groupedByProject[pName]) groupedByProject[pName] = { project: pName, totalCost: 0, items: [] };
      groupedByProject[pName].totalCost += m.totalCost;
      groupedByProject[pName].items.push({
        material: mName,
        quantity: m.quantity,
        unit: m.materialId?.unit || 'Units',
        cost: m.totalCost,
        date: m.movementDate,
      });

      // Group by material
      if (!groupedByMaterial[mName]) groupedByMaterial[mName] = { material: mName, totalQty: 0, totalCost: 0, unit: m.materialId?.unit };
      groupedByMaterial[mName].totalQty += m.quantity;
      groupedByMaterial[mName].totalCost += m.totalCost;
    });

    return successResponse(res, {
      projectWise: Object.values(groupedByProject),
      materialWise: Object.values(groupedByMaterial),
      totalConsumptionCost: movements.reduce((sum, m) => sum + m.totalCost, 0),
    });
  } catch (err) {
    next(err);
  }
};

// Lead conversion report
const getLeadConversionReport = async (req, res, next) => {
  try {
    const leads = await Lead.find();
    const sourceBreakdown = {};
    const statusBreakdown = {};

    leads.forEach((l) => {
      sourceBreakdown[l.leadSource] = (sourceBreakdown[l.leadSource] || 0) + 1;
      statusBreakdown[l.status] = (statusBreakdown[l.status] || 0) + 1;
    });

    const totalLeads = leads.length;
    const wonLeads = statusBreakdown['Won'] || 0;
    const lostLeads = statusBreakdown['Lost'] || 0;
    const activeLeads = totalLeads - wonLeads - lostLeads;
    const conversionRate = totalLeads > 0 ? Number(((wonLeads / totalLeads) * 100).toFixed(1)) : 0;

    return successResponse(res, {
      totalLeads,
      wonLeads,
      lostLeads,
      activeLeads,
      conversionRate,
      sourceBreakdown,
      statusBreakdown,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProfitabilityReport,
  getMaterialConsumptionReport,
  getLeadConversionReport,
};
