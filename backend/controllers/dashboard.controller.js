const Project = require('../models/Project');
const Lead = require('../models/Lead');
const Worker = require('../models/Worker');
const Attendance = require('../models/Attendance');
const DailyWorkReport = require('../models/DailyWorkReport');
const Material = require('../models/Material');
const Expense = require('../models/Expense');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const Quotation = require('../models/Quotation');
const PurchaseOrder = require('../models/PurchaseOrder');
const Customer = require('../models/Customer');
const { successResponse } = require('../utils/apiResponse');

// Get comprehensive live operational dashboard overview spanning all panel modules
const getDashboardOverview = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Run parallel database queries across all panel modules
    const [
      activeProjects,
      completedMonthProjects,
      allDelayedProjects,
      approachingDeadlineProjects,
      allProjects,
      leadsMonthCount,
      leadsWonMonthCount,
      leadsStageAggregate,
      followUpsDueToday,
      recentLeads,
      todayAttendance,
      weekAttendance,
      totalActiveWorkers,
      lowStockMaterials,
      inventoryValuation,
      pendingPurchaseOrdersCount,
      monthExpenses,
      recentExpenses,
      monthInflows,
      allInvoices,
      recentQuotations,
      pendingQuotesCount,
      acceptedQuotesCount,
      totalQuotesCount,
      todayReports,
      recentWorkReports,
      pendingApprovalReports,
      pendingApprovalExpenses,
      totalCustomersCount,
      unreadNotifications,
    ] = await Promise.all([
      // 1. Core Projects
      Project.countDocuments({ status: { $in: ['Planned', 'Scheduled', 'In Progress'] } }),
      Project.countDocuments({
        status: 'Completed',
        actualCompletionDate: { $gte: startOfMonth, $lte: endOfMonth },
      }),
      Project.find({
        $or: [
          { status: 'Delayed' },
          {
            expectedCompletionDate: { $lt: now },
            status: { $in: ['Planned', 'Scheduled', 'In Progress', 'On Hold'] },
          },
        ],
      })
        .populate('customerId', 'name phone')
        .populate('supervisorId', 'name phone')
        .limit(10),
      Project.find({
        expectedCompletionDate: { $gte: now, $lte: sevenDaysFromNow },
        status: { $in: ['Planned', 'Scheduled', 'In Progress'] },
      }).populate('customerId', 'name phone').limit(5),
      Project.find()
        .populate('customerId', 'name phone')
        .select('projectNumber title status agreedAmount budgetAmount customerId expectedCompletionDate progressPercentage siteAddress'),

      // 2. Leads Pipeline & CRM
      Lead.countDocuments({ createdAt: { $gte: startOfMonth, $lte: endOfMonth } }),
      Lead.countDocuments({ status: 'Won', updatedAt: { $gte: startOfMonth, $lte: endOfMonth } }),
      Lead.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Lead.find({
        nextFollowUpDate: { $lte: endOfToday },
        status: { $nin: ['Won', 'Lost'] },
      }).select('customerName phone siteAddress status nextFollowUpDate estimatedBudget leadSource').sort({ nextFollowUpDate: 1 }).limit(10),
      Lead.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('customerName phone status estimatedBudget siteAddress createdAt leadSource'),

      // 3. Workforce & Attendance
      Attendance.find({ date: { $gte: startOfToday, $lte: endOfToday } })
        .populate('workerId', 'name trade dailyWage phone skillCategory')
        .populate('projectId', 'projectNumber title'),
      Attendance.find({ date: { $gte: startOfWeek, $lte: endOfToday }, status: { $in: ['Present', 'Half Day'] } })
        .populate('workerId', 'dailyWage'),
      Worker.countDocuments({ isActive: true }),

      // 4. Inventory & Stock
      Material.find({ $expr: { $lte: ['$currentStock', '$reorderLevel'] }, isActive: true })
        .select('name sku category brand currentStock reorderLevel unit purchasePrice')
        .sort({ currentStock: 1 }),
      Material.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: null, totalValue: { $sum: { $multiply: ['$currentStock', { $ifNull: ['$purchasePrice', 0] }] } }, totalItems: { $sum: 1 } } }
      ]),
      PurchaseOrder.countDocuments({ status: { $in: ['Draft', 'Ordered'] } }),

      // 5. Site Expenses & Cash Inflows
      Expense.find({ date: { $gte: startOfMonth, $lte: endOfMonth } }).select('amount category approvalStatus'),
      Expense.find()
        .sort({ date: -1 })
        .limit(6)
        .populate('projectId', 'projectNumber title siteAddress')
        .select('expenseNumber category amount date description approvalStatus paymentMethod projectId'),
      Payment.find({
        paymentType: 'Customer Inflow',
        verificationStatus: 'Verified',
        date: { $gte: startOfMonth, $lte: endOfMonth },
      }).select('amount paymentMethod'),

      // 6. Invoices & Receivables
      Invoice.find({ status: { $in: ['Issued', 'Partially Paid', 'Overdue'] } })
        .populate('customerId', 'name phone')
        .populate('projectId', 'projectNumber title')
        .sort({ dueDate: 1 })
        .limit(10),

      // 7. Quotations Module
      Quotation.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('customerId', 'name phone')
        .select('quotationNumber customerId propertyType grandTotal status createdAt siteAddress lineItems validityDays'),
      Quotation.countDocuments({ status: { $in: ['Draft', 'Pending Approval', 'Sent'] } }),
      Quotation.countDocuments({ status: 'Accepted' }),
      Quotation.countDocuments(),

      // 8. Daily Work Reports
      DailyWorkReport.find({ workDate: { $gte: startOfToday, $lte: endOfToday } })
        .populate('projectId', 'projectNumber title siteAddress')
        .populate('supervisorId', 'name'),
      DailyWorkReport.find()
        .sort({ workDate: -1, createdAt: -1 })
        .limit(6)
        .populate('projectId', 'projectNumber title siteAddress')
        .populate('supervisorId', 'name')
        .populate('assignedWorkers', 'name trade')
        .select('workDate projectId supervisorId assignedWorkers hoursWorked workCompletedSummary delaysEncountered status photoUrls measurements'),
      DailyWorkReport.countDocuments({ status: 'Submitted' }),
      Expense.countDocuments({ approvalStatus: 'Pending Approval' }),

      // 9. Customers & Notifications
      Customer.countDocuments({ isActive: true }),
      Notification.countDocuments({ isRead: false }),
    ]);

    // Financial aggregations
    const totalExpensesMonth = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const totalRevenueCollectedMonth = monthInflows.reduce((sum, p) => sum + p.amount, 0);
    const totalOutstandingReceivables = allInvoices.reduce((sum, inv) => sum + (inv.balanceDue || 0), 0);

    // Conversion rate
    const conversionRate = leadsMonthCount > 0
      ? Number(((leadsWonMonthCount / leadsMonthCount) * 100).toFixed(1))
      : 0;

    // Workforce stats today
    const presentToday = todayAttendance.filter((a) => a.status === 'Present').length;
    const halfDayToday = todayAttendance.filter((a) => a.status === 'Half Day').length;
    const absentToday = todayAttendance.filter((a) => a.status === 'Absent').length;
    const workersDeployedToday = presentToday + halfDayToday;

    // Saturday Payroll wage liability accrued so far this week
    const estimatedWeeklyPayroll = weekAttendance.reduce((sum, att) => {
      const dailyWage = att.workerId?.dailyWage || 0;
      const multiplier = att.status === 'Half Day' ? 0.5 : 1.0;
      return sum + (dailyWage * multiplier);
    }, 0);

    // Leads by stage dictionary
    const leadsByStage = {
      New: 0,
      'Site Visit Scheduled': 0,
      'Estimate Sent': 0,
      Negotiation: 0,
      Won: 0,
      Lost: 0,
    };
    leadsStageAggregate.forEach((stage) => {
      if (leadsByStage.hasOwnProperty(stage._id)) {
        leadsByStage[stage._id] = stage.count;
      }
    });

    // Project expenses aggregation
    const activeProjectIds = allProjects
      .filter((p) => ['Planned', 'Scheduled', 'In Progress'].includes(p.status))
      .map((p) => p._id);

    const projectExpenses = await Expense.aggregate([
      { $match: { projectId: { $in: activeProjectIds } } },
      { $group: { _id: '$projectId', totalSpent: { $sum: '$amount' } } },
    ]);

    const expenseMap = {};
    projectExpenses.forEach((pe) => {
      expenseMap[pe._id.toString()] = pe.totalSpent;
    });

    let totalAgreedRevenueActive = 0;
    let totalSpentActive = 0;
    const projectHealthList = allProjects
      .filter((p) => ['Planned', 'Scheduled', 'In Progress'].includes(p.status))
      .map((p) => {
        const spent = expenseMap[p._id.toString()] || 0;
        totalAgreedRevenueActive += p.agreedAmount || 0;
        totalSpentActive += spent;
        const estProfit = (p.agreedAmount || 0) - spent;
        const isOverBudget = spent > (p.budgetAmount || 0);
        return {
          id: p._id,
          projectNumber: p.projectNumber,
          title: p.title,
          clientName: p.customerId?.name || 'Client',
          clientPhone: p.customerId?.phone || '',
          area: p.siteAddress?.area || 'Trichy',
          agreedAmount: p.agreedAmount || 0,
          budgetAmount: p.budgetAmount || 0,
          totalSpent: spent,
          estimatedProfit: estProfit,
          isOverBudget,
          progressPercentage: p.progressPercentage || 0,
          status: p.status,
          expectedCompletionDate: p.expectedCompletionDate,
        };
      });

    const estimatedProfitOnActive = totalAgreedRevenueActive - totalSpentActive;
    const totalStockValue = inventoryValuation[0]?.totalValue || 0;

    // Quotation pipeline sum
    const quotationPipelineValue = recentQuotations
      .filter(q => ['Draft', 'Pending Approval', 'Sent'].includes(q.status))
      .reduce((sum, q) => sum + (q.grandTotal || 0), 0);

    // Immediate Owner Attention Feed (Prioritized)
    const attentionItems = [];
    if (allDelayedProjects.length > 0) {
      attentionItems.push({
        type: 'delay',
        count: allDelayedProjects.length,
        label: `${allDelayedProjects.length} project site(s) delayed or overdue`,
        link: '/projects?delayedOnly=true',
        severity: 'high',
      });
    }
    if (lowStockMaterials.length > 0) {
      attentionItems.push({
        type: 'inventory',
        count: lowStockMaterials.length,
        label: `${lowStockMaterials.length} paint / material item(s) below reorder level`,
        link: '/inventory?lowStockOnly=true',
        severity: 'high',
      });
    }
    if (followUpsDueToday.length > 0) {
      attentionItems.push({
        type: 'lead',
        count: followUpsDueToday.length,
        label: `${followUpsDueToday.length} client sales follow-up(s) due today`,
        link: '/leads?overdueOnly=true',
        severity: 'medium',
      });
    }
    if (pendingApprovalReports > 0) {
      attentionItems.push({
        type: 'report',
        count: pendingApprovalReports,
        label: `${pendingApprovalReports} daily site report(s) awaiting owner review`,
        link: '/daily-reports',
        severity: 'medium',
      });
    }
    if (pendingApprovalExpenses > 0) {
      attentionItems.push({
        type: 'expense',
        count: pendingApprovalExpenses,
        label: `${pendingApprovalExpenses} site expense voucher(s) pending approval`,
        link: '/expenses',
        severity: 'medium',
      });
    }
    if (allInvoices.length > 0) {
      const overdueInvoices = allInvoices.filter(i => new Date(i.dueDate) < now);
      if (overdueInvoices.length > 0) {
        attentionItems.push({
          type: 'invoice',
          count: overdueInvoices.length,
          label: `${overdueInvoices.length} invoice(s) overdue for payment collection`,
          link: '/invoices?status=Overdue',
          severity: 'high',
        });
      }
    }

    return successResponse(res, {
      summaryMetrics: {
        activeProjects,
        completedMonthProjects,
        delayedProjectsCount: allDelayedProjects.length,
        approachingDeadlinesCount: approachingDeadlineProjects.length,
        enquiriesMonth: leadsMonthCount,
        conversionRate,
        outstandingReceivables: totalOutstandingReceivables,
        monthExpenses: totalExpensesMonth,
        monthRevenueCollected: totalRevenueCollectedMonth,
        estimatedProfitOnActive,
        totalStockValue,
        lowStockCount: lowStockMaterials.length,
        pendingPurchaseOrdersCount,
        totalCustomersCount,
        totalQuotations: totalQuotesCount,
        pendingQuotesCount,
        acceptedQuotesCount,
        quotationPipelineValue,
        totalActiveWorkers,
        workersDeployedToday,
        pendingApprovalReports,
        pendingApprovalExpenses,
      },
      workforceMonitoring: {
        totalActiveWorkers,
        workersDeployedToday,
        presentToday,
        halfDayToday,
        absentToday,
        todayAttendance,
        estimatedWeeklyPayroll,
      },
      quotationsData: {
        totalQuotations: totalQuotesCount,
        pendingQuotesCount,
        acceptedQuotesCount,
        quotationPipelineValue,
        recentQuotations,
      },
      dailyReportsData: {
        todayReportsCount: todayReports.length,
        pendingReviewCount: pendingApprovalReports,
        recentReports: recentWorkReports,
      },
      inventoryData: {
        totalStockValue,
        lowStockCount: lowStockMaterials.length,
        lowStockMaterials,
        pendingPurchaseOrdersCount,
      },
      leadsData: {
        enquiriesMonth: leadsMonthCount,
        conversionRate,
        leadsByStage,
        followUpsDueToday,
        recentLeads,
      },
      financeData: {
        monthRevenueCollected: totalRevenueCollectedMonth,
        monthExpenses: totalExpensesMonth,
        outstandingReceivables: totalOutstandingReceivables,
        recentExpenses,
        pendingInvoices: allInvoices,
      },
      delayedProjects: allDelayedProjects,
      approachingDeadlines: approachingDeadlineProjects,
      lowStockMaterials,
      pendingReceivables: allInvoices,
      followUpsDueToday,
      todayReports,
      projectHealthList,
      attentionItems,
      unreadNotifications,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboardOverview,
};
