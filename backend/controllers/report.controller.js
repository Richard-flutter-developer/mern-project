const Project = require('../models/Project');
const Expense = require('../models/Expense');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Attendance = require('../models/Attendance');
const StockMovement = require('../models/StockMovement');
const Material = require('../models/Material');
const Lead = require('../models/Lead');
const { successResponse } = require('../utils/apiResponse');

// Comprehensive financial & profitability report
const getProfitabilityReport = async (req, res, next) => {
  try {
    const { startDate, endDate, projectId } = req.query;

    const projectQuery = {};
    if (projectId) projectQuery._id = projectId;

    const projects = await Project.find(projectQuery).populate('customerId', 'name phone');

    // Fetch all related expenses, invoices, payments, and attendance records
    const expenseQuery = {};
    const paymentQuery = { paymentType: 'Customer Inflow', verificationStatus: 'Verified' };
    const attendanceQuery = {};

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(new Date(endDate).setHours(23, 59, 59, 999));
      expenseQuery.date = { $gte: start, $lte: end };
      paymentQuery.date = { $gte: start, $lte: end };
      attendanceQuery.date = { $gte: start, $lte: end };
    }

    const [allExpenses, allInvoices, allPayments, allAttendance] = await Promise.all([
      Expense.find(expenseQuery),
      Invoice.find(),
      Payment.find(paymentQuery),
      Attendance.find(attendanceQuery).populate('workerId', 'name dailyWage'),
    ]);

    // Group expenses and attendance wages by project
    const projectReportList = projects.map((p) => {
      const pExpenses = allExpenses.filter((e) => e.projectId && e.projectId.toString() === p._id.toString());
      const pInvoices = allInvoices.filter((i) => i.projectId && i.projectId.toString() === p._id.toString());
      const pPayments = allPayments.filter((pay) => pay.projectId && pay.projectId.toString() === p._id.toString());
      const pAttendance = allAttendance.filter((att) => att.projectId && att.projectId.toString() === p._id.toString());

      const agreedRevenue = p.agreedAmount || p.contractValue || 0;
      const budgetedCost = p.budgetAmount || 0;

      // 1. Calculate Daywise Worker Attendance Labour Cost
      let attendanceLaborCost = 0;
      pAttendance.forEach((att) => {
        const wage = att.dailyWage || att.workerId?.dailyWage || 0;
        let cost = wage;
        if (att.status === 'Half Day') cost = wage * 0.5;
        else if (att.status === 'Absent' || att.status === 'Leave') cost = 0;
        if ((att.hoursWorked || 8) > 8) cost += (att.hoursWorked - 8) * (wage / 8);
        attendanceLaborCost += cost;
      });

      // 2. Voucher Labour Expenses
      const voucherLaborCost = pExpenses
        .filter((e) => e.category === 'Labor Wages' || e.category === 'Painter Daily Wages')
        .reduce((sum, e) => sum + (e.amount || 0), 0);

      // Total Labour Cost: account for attendance shifts and vouchers without double-counting
      const laborCost = attendanceLaborCost > 0 && voucherLaborCost > 0
        ? Math.max(attendanceLaborCost, voucherLaborCost)
        : attendanceLaborCost + voucherLaborCost;

      // 3. Materials Cost
      const materialCost = pExpenses
        .filter((e) => e.category === 'Materials' || e.category === 'Asian Paints & Materials')
        .reduce((sum, e) => sum + (e.amount || 0), 0);

      // 4. Other Direct Operational Costs (rentals, transport, fuel, food)
      const otherCost = pExpenses
        .filter((e) => !['Materials', 'Asian Paints & Materials', 'Labor Wages', 'Painter Daily Wages'].includes(e.category))
        .reduce((sum, e) => sum + (e.amount || 0), 0);

      // Total Actual Direct Cost includes Materials + Ops + Labour Cost
      const actualCost = materialCost + otherCost + laborCost;
      const costWithoutLabor = materialCost + otherCost;

      const invoicedTotal = pInvoices.reduce((sum, i) => sum + (i.totalAmount || 0), 0);
      const collectedRevenue = pPayments.reduce((sum, pay) => sum + (pay.amount || 0), 0);
      const pendingReceivables = Math.max(0, invoicedTotal - collectedRevenue);

      // Profit formula: Agreed Revenue minus Actual Cost (deducting the labour cost also!)
      const costVariance = Number((actualCost - budgetedCost).toFixed(2));
      const estimatedMargin = Number((agreedRevenue - actualCost).toFixed(2));
      const marginPercentage = agreedRevenue > 0
        ? Number(((estimatedMargin / agreedRevenue) * 100).toFixed(1))
        : 0;

      // Category breakdown
      const categories = {
        Materials: materialCost,
        'Labor Wages': laborCost,
        ...pExpenses.reduce((acc, curr) => {
          if (!['Materials', 'Asian Paints & Materials', 'Labor Wages', 'Painter Daily Wages'].includes(curr.category)) {
            acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
          }
          return acc;
        }, {}),
      };

      return {
        projectId: p._id,
        projectNumber: p.projectNumber,
        title: p.title,
        customerName: p.customerId ? p.customerId.name : 'N/A',
        area: p.siteAddress?.area || 'Trichy',
        status: p.status,
        agreedRevenue,
        budgetedCost,
        materialCost,
        otherCost,
        costWithoutLabor,
        laborCost,
        attendanceLaborCost,
        voucherLaborCost,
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
    const totalMaterialCost = projectReportList.reduce((sum, p) => sum + p.materialCost, 0);
    const totalOtherCost = projectReportList.reduce((sum, p) => sum + p.otherCost, 0);
    const totalLaborCost = projectReportList.reduce((sum, p) => sum + p.laborCost, 0);
    const totalCostWithoutLabor = totalMaterialCost + totalOtherCost;
    const totalActualCost = projectReportList.reduce((sum, p) => sum + p.actualCost, 0);
    const totalCollected = projectReportList.reduce((sum, p) => sum + p.collectedRevenue, 0);
    const totalPending = projectReportList.reduce((sum, p) => sum + p.pendingReceivables, 0);
    const netEstimatedProfit = totalAgreedRevenue - totalActualCost;
    const overallMargin = totalAgreedRevenue > 0 ? Number(((netEstimatedProfit / totalAgreedRevenue) * 100).toFixed(1)) : 0;

    const enrichedProjects = projectReportList.map((p) => ({
      ...p,
      _id: p.projectId,
      id: p.projectId,
      agreedAmount: p.agreedRevenue,
      totalCost: p.actualCost,
      profit: p.estimatedMargin,
      marginPercent: p.marginPercentage,
    }));

    return successResponse(res, {
      summary: {
        totalProjects: projects.length,
        totalAgreedRevenue,
        totalBudgetedCost,
        totalMaterialCost,
        totalOtherCost,
        totalCostWithoutLabor,
        totalLaborCost,
        totalActualCost,
        totalCollected,
        totalPending,
        netEstimatedProfit,
        overallMarginPercentage: overallMargin,
      },
      // Direct root aliases for convenience & backwards compatibility
      totalRevenue: totalAgreedRevenue,
      totalCost: totalActualCost,
      totalMaterialCost,
      totalLaborCost,
      totalCostWithoutLabor,
      grossProfit: netEstimatedProfit,
      overallMarginPercent: overallMargin,
      totalCollected,
      totalPending,
      projects: enrichedProjects,
    });
  } catch (err) {
    next(err);
  }
};

// Material Consumption Report
const getMaterialConsumptionReport = async (req, res, next) => {
  try {
    const [movements, materials] = await Promise.all([
      StockMovement.find({ movementType: 'Issue to Project' })
        .populate('materialId', 'name sku category brand unit purchasePrice')
        .populate('projectId', 'projectNumber title siteAddress')
        .sort({ movementDate: -1 }),
      Material.find(),
    ]);

    const totalInventoryValue = materials.reduce(
      (sum, m) => sum + ((m.currentStock || 0) * (m.purchasePrice || 0)),
      0
    );
    const totalMaterials = materials.length;
    const lowStockCount = materials.filter(
      (m) => (m.currentStock || 0) <= (m.minimumStockAlert || 5)
    ).length;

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
      totalInventoryValue,
      totalMaterials,
      lowStockCount,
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
