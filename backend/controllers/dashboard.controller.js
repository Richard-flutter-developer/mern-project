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
const { successResponse } = require('../utils/apiResponse');

// Get comprehensive live operational dashboard overview
const getDashboardOverview = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Run parallel database queries
    const [
      activeProjects,
      completedMonthProjects,
      allDelayedProjects,
      approachingDeadlineProjects,
      allProjects,
      leadsMonthCount,
      leadsWonMonthCount,
      followUpsDueToday,
      todayAttendance,
      totalActiveWorkers,
      lowStockMaterials,
      monthExpenses,
      monthInflows,
      allInvoices,
      todayReports,
      pendingApprovalReports,
      pendingApprovalExpenses,
      unreadNotifications,
    ] = await Promise.all([
      // 1. Active projects count
      Project.countDocuments({ status: { $in: ['Planned', 'Scheduled', 'In Progress'] } }),
      // Projects completed this month
      Project.countDocuments({
        status: 'Completed',
        actualCompletionDate: { $gte: startOfMonth, $lte: endOfMonth },
      }),
      // Delayed projects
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
      // Projects approaching deadline in next 7 days
      Project.find({
        expectedCompletionDate: { $gte: now, $lte: sevenDaysFromNow },
        status: { $in: ['Planned', 'Scheduled', 'In Progress'] },
      }).populate('customerId', 'name phone').limit(5),
      // All projects for profitability estimation
      Project.find().select('projectNumber title status agreedAmount budgetAmount customerId expectedCompletionDate progressPercentage siteAddress'),
      // Enquiries this month
      Lead.countDocuments({ createdAt: { $gte: startOfMonth, $lte: endOfMonth } }),
      Lead.countDocuments({ status: 'Won', updatedAt: { $gte: startOfMonth, $lte: endOfMonth } }),
      // Follow-ups due today or overdue
      Lead.find({
        nextFollowUpDate: { $lte: endOfToday },
        status: { $nin: ['Won', 'Lost'] },
      }).select('customerName phone siteAddress status nextFollowUpDate estimatedBudget').sort({ nextFollowUpDate: 1 }).limit(10),
      // Today's attendance
      Attendance.find({ date: { $gte: startOfToday, $lte: endOfToday } }).populate('workerId', 'name trade dailyWage').populate('projectId', 'projectNumber title'),
      // Total active workers in business
      Worker.countDocuments({ isActive: true }),
      // Low stock materials
      Material.find({ $expr: { $lte: ['$currentStock', '$reorderLevel'] }, isActive: true }).select('name sku category brand currentStock reorderLevel unit purchasePrice'),
      // Expenses this month
      Expense.find({ date: { $gte: startOfMonth, $lte: endOfMonth } }).select('amount category approvalStatus'),
      // Verified customer payments this month
      Payment.find({
        paymentType: 'Customer Inflow',
        verificationStatus: 'Verified',
        date: { $gte: startOfMonth, $lte: endOfMonth },
      }).select('amount paymentMethod'),
      // Invoices with pending balances
      Invoice.find({ status: { $in: ['Issued', 'Partially Paid', 'Overdue'] } }).populate('customerId', 'name phone').populate('projectId', 'projectNumber title').sort({ dueDate: 1 }).limit(10),
      // Today's daily work reports
      DailyWorkReport.find({ workDate: { $gte: startOfToday, $lte: endOfToday } }).populate('projectId', 'projectNumber title siteAddress').populate('supervisorId', 'name'),
      // Reports pending approval
      DailyWorkReport.countDocuments({ status: 'Submitted' }),
      // Expenses pending approval
      Expense.countDocuments({ approvalStatus: 'Pending Approval' }),
      // Unread notifications
      Notification.countDocuments({ isRead: false }),
    ]);

    // Financial aggregations
    const totalExpensesMonth = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const totalRevenueCollectedMonth = monthInflows.reduce((sum, p) => sum + p.amount, 0);
    const totalOutstandingReceivables = allInvoices.reduce((sum, inv) => sum + inv.balanceDue, 0);

    // Conversion rate
    const conversionRate = leadsMonthCount > 0
      ? Number(((leadsWonMonthCount / leadsMonthCount) * 100).toFixed(1))
      : 0;

    // Workforce stats today
    const presentToday = todayAttendance.filter((a) => a.status === 'Present').length;
    const halfDayToday = todayAttendance.filter((a) => a.status === 'Half Day').length;
    const absentToday = todayAttendance.filter((a) => a.status === 'Absent').length;
    const workersDeployedToday = presentToday + halfDayToday;

    // Project profitability snapshot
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
          area: p.siteAddress?.area || 'Trichy',
          agreedAmount: p.agreedAmount,
          budgetAmount: p.budgetAmount,
          totalSpent: spent,
          estimatedProfit: estProfit,
          isOverBudget,
          progressPercentage: p.progressPercentage,
          status: p.status,
          expectedCompletionDate: p.expectedCompletionDate,
        };
      });

    const estimatedProfitOnActive = totalAgreedRevenueActive - totalSpentActive;

    // What requires the owner's immediate attention?
    const attentionItems = [];
    if (allDelayedProjects.length > 0) {
      attentionItems.push({
        type: 'delay',
        count: allDelayedProjects.length,
        label: `${allDelayedProjects.length} project(s) delayed or overdue`,
        link: '/projects?delayedOnly=true',
        severity: 'high',
      });
    }
    if (lowStockMaterials.length > 0) {
      attentionItems.push({
        type: 'inventory',
        count: lowStockMaterials.length,
        label: `${lowStockMaterials.length} material item(s) running low on stock`,
        link: '/inventory?lowStockOnly=true',
        severity: 'high',
      });
    }
    if (followUpsDueToday.length > 0) {
      attentionItems.push({
        type: 'lead',
        count: followUpsDueToday.length,
        label: `${followUpsDueToday.length} sales follow-up(s) due today`,
        link: '/leads?overdueOnly=true',
        severity: 'medium',
      });
    }
    if (pendingApprovalExpenses > 0) {
      attentionItems.push({
        type: 'expense',
        count: pendingApprovalExpenses,
        label: `${pendingApprovalExpenses} expense submission(s) pending approval`,
        link: '/expenses',
        severity: 'medium',
      });
    }
    if (pendingApprovalReports > 0) {
      attentionItems.push({
        type: 'report',
        count: pendingApprovalReports,
        label: `${pendingApprovalReports} daily site report(s) awaiting review`,
        link: '/daily-reports',
        severity: 'medium',
      });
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
      },
      workforceMonitoring: {
        totalActiveWorkers,
        workersDeployedToday,
        presentToday,
        halfDayToday,
        absentToday,
        todayAttendance,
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
