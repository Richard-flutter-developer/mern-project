import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Receipt,
  CreditCard,
  CalendarCheck2,
  Users,
  Plus,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
} from 'lucide-react';
import { projectsApi, dailyReportsApi, expensesApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { formatDate, formatDateTime, formatINR } from '../utils/formatters';

export const ProjectDetailPage = () => {
  const { id } = useParams();
  const { addToast } = useNotification();

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // overview, reports, expenses, invoices

  // Delay resolution modal
  const [isDelayModalOpen, setIsDelayModalOpen] = useState(false);
  const [delayForm, setDelayForm] = useState({ delayReason: '', correctiveAction: '' });

  // Add checklist task state
  const [newTaskText, setNewTaskText] = useState('');

  const fetchProjectDetails = async () => {
    setIsLoading(true);
    try {
      const res = await projectsApi.getById(id);
      setData(res.data);
      if (res.data?.project) {
        setDelayForm({
          delayReason: res.data.project.delayReason || '',
          correctiveAction: res.data.project.correctiveAction || '',
        });
      }
    } catch (err) {
      addToast(err.message || 'Failed to load project details', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    try {
      await projectsApi.update(id, { status: newStatus });
      addToast(`Project status updated to ${newStatus}`);
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleChecklistToggle = async (taskIndex) => {
    if (!data?.project?.completionChecklist) return;
    const updatedChecklist = data.project.completionChecklist.map((item, i) => {
      if (i === taskIndex) {
        return {
          ...item,
          isCompleted: !item.isCompleted,
          completedAt: !item.isCompleted ? new Date() : null,
        };
      }
      return item;
    });

    try {
      await projectsApi.update(id, { completionChecklist: updatedChecklist });
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to update checklist item', 'error');
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    const currentChecklist = data.project.completionChecklist || [];
    const updatedChecklist = [...currentChecklist, { task: newTaskText.trim(), isCompleted: false }];

    try {
      await projectsApi.update(id, { completionChecklist: updatedChecklist });
      setNewTaskText('');
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to add task', 'error');
    }
  };

  const handleSaveDelayNotes = async (e) => {
    e.preventDefault();
    try {
      await projectsApi.update(id, {
        delayReason: delayForm.delayReason,
        correctiveAction: delayForm.correctiveAction,
        status: delayForm.delayReason ? 'Delayed' : data.project.status,
      });
      addToast('Site delay details saved');
      setIsDelayModalOpen(false);
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to save delay notes', 'error');
    }
  };

  if (isLoading) {
    return <LoadingSpinner label="Loading 360° project operational file..." size="lg" className="min-h-[50vh]" />;
  }

  if (!data || !data.project) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
        <p className="text-slate-500 font-bold">Project not found</p>
        <Link to="/projects">
          <Button variant="outline" size="sm" className="mt-4">
            Back to Projects
          </Button>
        </Link>
      </div>
    );
  }

  const { project, financials = {}, dailyReports = [], expenses = [], invoices = [], payments = [] } = data;
  const isDelayed = project.status === 'Delayed' || (new Date(project.expectedCompletionDate) < new Date() && project.status !== 'Completed');

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/projects"
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {project.title}
              </h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {project.projectNumber} • Client:{' '}
              <Link to={`/customers/${project.customerId?._id}`} className="font-semibold text-brand-600 hover:underline">
                {project.customerId?.name}
              </Link>{' '}
              • {project.siteAddress?.area || 'Trichy'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status selector */}
          <select
            value={project.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="rounded-lg border border-slate-300 text-xs font-bold text-slate-800 px-3 py-2 bg-white"
          >
            {['Planned', 'Scheduled', 'In Progress', 'On Hold', 'Delayed', 'Completed', 'Cancelled'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <Button
            variant="outline"
            size="sm"
            icon={AlertTriangle}
            onClick={() => setIsDelayModalOpen(true)}
          >
            Delay Tracker
          </Button>

          <Link to={`/daily-reports?action=new&projectId=${project._id}`}>
            <Button variant="primary" size="sm" icon={CalendarCheck2}>
              New Daily Report
            </Button>
          </Link>
        </div>
      </div>

      {/* Delay Alert Banner if at risk */}
      {isDelayed && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-rose-900 shadow-xs">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-rose-950">
                Site Delay Notice — Expected Completion: {formatDate(project.expectedCompletionDate)}
              </h4>
              <p className="text-xs text-rose-700 mt-0.5">
                {project.delayReason || 'Project timeline has breached the planned delivery date.'}
              </p>
              {project.correctiveAction && (
                <p className="text-xs text-rose-800 font-semibold mt-1">
                  Corrective Action: {project.correctiveAction}
                </p>
              )}
            </div>
          </div>
          <Button variant="danger" size="sm" onClick={() => setIsDelayModalOpen(true)}>
            Update Action Plan
          </Button>
        </div>
      )}

      {/* Financial Overview Cards (360° Profitability) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Agreed Revenue</p>
          <p className="text-base font-bold text-slate-900 mt-1">{formatINR(financials.agreedRevenue)}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Total billing value</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Budget Limit</p>
          <p className="text-base font-bold text-slate-700 mt-1">{formatINR(financials.budgetedCost)}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Planned cost limit</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Actual Spent</p>
          <p className={`text-base font-bold mt-1 ${financials.costVariance > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
            {formatINR(financials.totalExpenses)}
          </p>
          <p className="text-[10px] text-slate-500 mt-0.5">
            {financials.costVariance > 0 ? `+${formatINR(financials.costVariance)} over budget` : 'Within budget'}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Est. Profit Margin</p>
          <p className="text-base font-bold text-emerald-600 mt-1">{formatINR(financials.estimatedProfit)}</p>
          <p className="text-[10px] font-semibold text-emerald-700 mt-0.5">{financials.profitMarginPercentage}% margin</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Invoiced</p>
          <p className="text-base font-bold text-slate-900 mt-1">{formatINR(financials.totalInvoiced)}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Total billed</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-rose-500">Pending Collection</p>
          <p className="text-base font-bold text-rose-600 mt-1">{formatINR(financials.outstandingInvoiced)}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">Unpaid balance</p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto text-xs font-semibold text-slate-600">
        <button
          onClick={() => setActiveTab('overview')}
          className={`py-3 px-4 border-b-2 transition-colors ${
            activeTab === 'overview'
              ? 'border-brand-500 text-slate-950 font-bold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          Overview & Checklist
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`py-3 px-4 border-b-2 transition-colors ${
            activeTab === 'reports'
              ? 'border-brand-500 text-slate-950 font-bold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          Daily Work Reports ({dailyReports.length})
        </button>
        <button
          onClick={() => setActiveTab('expenses')}
          className={`py-3 px-4 border-b-2 transition-colors ${
            activeTab === 'expenses'
              ? 'border-brand-500 text-slate-950 font-bold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          Project Expenses ({expenses.length})
        </button>
        <button
          onClick={() => setActiveTab('invoices')}
          className={`py-3 px-4 border-b-2 transition-colors ${
            activeTab === 'invoices'
              ? 'border-brand-500 text-slate-950 font-bold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          Invoices & Payments ({invoices.length})
        </button>
      </div>

      {/* TAB 1: OVERVIEW & COMPLETION CHECKLIST */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Progress Checklist */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                    Milestone Completion Checklist
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Checked milestones automatically recalculate site completion percentage
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-brand-600">
                    {project.progressPercentage || 0}%
                  </span>
                  <span className="text-[10px] text-slate-400 block font-semibold">Done</span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-100 rounded-full h-2.5 mb-5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    project.progressPercentage >= 100
                      ? 'bg-emerald-500'
                      : project.status === 'Delayed'
                      ? 'bg-rose-500'
                      : 'bg-brand-500'
                  }`}
                  style={{ width: `${project.progressPercentage || 0}%` }}
                />
              </div>

              {/* Checklist items */}
              <div className="space-y-2.5">
                {(!project.completionChecklist || project.completionChecklist.length === 0) ? (
                  <p className="text-xs text-slate-400 py-4 text-center italic">
                    No milestone tasks defined yet. Add key milestones below.
                  </p>
                ) : (
                  project.completionChecklist.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleChecklistToggle(idx)}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                        item.isCompleted
                          ? 'bg-emerald-50/50 border-emerald-200 text-slate-700'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={item.isCompleted}
                        onChange={() => {}} // handled by parent div click
                        className="w-4 h-4 text-emerald-600 rounded border-slate-300 mt-0.5 pointer-events-none"
                      />
                      <div className="flex-1">
                        <span className={`font-semibold ${item.isCompleted ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                          {item.task}
                        </span>
                        {item.completedAt && (
                          <span className="block text-[10px] text-emerald-700 mt-0.5">
                            Completed on {formatDate(item.completedAt)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add task inline form */}
              <form onSubmit={handleAddTask} className="mt-4 pt-4 border-t border-slate-100 flex gap-2">
                <Input
                  placeholder="e.g. Scaffolding dismantling and site deep cleaning..."
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                />
                <Button type="submit" variant="secondary" size="md">
                  Add Milestone
                </Button>
              </form>
            </div>

            {/* Scope of Work */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3">
                Scope of Work Specifications
              </h3>
              <ul className="space-y-2 text-xs text-slate-700">
                {project.scopeOfWork?.map((s, i) => (
                  <li key={i} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Site & Crew Metadata */}
          <div className="space-y-6">
            {/* Site & Timeline Card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4 text-xs">
              <h4 className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
                Project Timeline & Schedule
              </h4>
              <div>
                <p className="text-slate-400 font-semibold">Start Date</p>
                <p className="font-bold text-slate-900 mt-0.5">{formatDate(project.startDate)}</p>
              </div>
              <div>
                <p className="text-slate-400 font-semibold">Target Completion</p>
                <p className="font-bold text-slate-900 mt-0.5">{formatDate(project.expectedCompletionDate)}</p>
              </div>
              {project.actualCompletionDate && (
                <div>
                  <p className="text-emerald-600 font-semibold">Finished Date</p>
                  <p className="font-bold text-emerald-800 mt-0.5">{formatDate(project.actualCompletionDate)}</p>
                </div>
              )}
              <div className="pt-2 border-t border-slate-100">
                <p className="text-slate-400 font-semibold">Site Address</p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {project.siteAddress?.street ? `${project.siteAddress.street}, ` : ''}
                  {project.siteAddress?.area || 'Trichy'}, Trichy, Tamil Nadu
                </p>
              </div>
            </div>

            {/* Assigned Crew & Supervisor */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-3">
                <Users className="w-4 h-4 text-brand-600" />
                <h4 className="font-bold uppercase tracking-wider text-slate-900 text-xs">
                  Assigned Site Crew
                </h4>
              </div>

              <div className="mb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Supervisor
                </span>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {project.supervisorId?.name || 'Unassigned'}
                </p>
                <p className="text-xs text-slate-500">{project.supervisorId?.phone}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Workers Assigned ({project.assignedWorkers?.length || 0})
                </span>
                <div className="space-y-2">
                  {project.assignedWorkers?.map((w) => (
                    <div key={w._id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                      <p className="font-bold text-slate-900">{w.name}</p>
                      <p className="text-[11px] text-slate-500">{w.trade} • {formatINR(w.dailyWage)}/day</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DAILY WORK REPORTS */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                Daily Work Reports for this Site ({dailyReports.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Site progress logs, measurements completed, and materials consumed on this site
              </p>
            </div>
            <Link to={`/daily-reports?action=new&projectId=${project._id}`}>
              <Button variant="primary" size="sm" icon={Plus}>
                Submit Daily Report
              </Button>
            </Link>
          </div>

          {dailyReports.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center italic">
              No daily reports filed for this project yet.
            </p>
          ) : (
            <div className="space-y-4">
              {dailyReports.map((r) => (
                <div key={r._id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-900 text-sm">{formatDate(r.workDate)}</span>
                      <span className="text-slate-400 ml-2">Logged by: {r.supervisorId?.name}</span>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="text-slate-800 font-semibold">{r.workCompletedSummary}</p>
                  {r.measurements && r.measurements.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {r.measurements.map((m, mi) => (
                        <span key={mi} className="px-2 py-0.5 rounded bg-white border text-slate-600 font-medium">
                          {m.item}: {m.quantity} {m.unit}
                        </span>
                      ))}
                    </div>
                  )}
                  {r.delaysEncountered && (
                    <p className="text-rose-700 bg-rose-50 p-2 rounded-lg font-medium">
                      Site delay: {r.delaysEncountered}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PROJECT EXPENSES */}
      {activeTab === 'expenses' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                Site Expenses Ledger ({expenses.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Total Recorded Expenditure: <span className="font-bold text-slate-900">{formatINR(financials.totalExpenses)}</span>
              </p>
            </div>
            <Link to={`/expenses?projectId=${project._id}`}>
              <Button variant="outline" size="sm" icon={Receipt}>
                Manage Expenses
              </Button>
            </Link>
          </div>

          {expenses.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center italic">No expenses recorded for this project.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b text-slate-600 font-bold uppercase">
                  <tr>
                    <th className="p-3">Date</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Payee / Supplier</th>
                    <th className="p-3">Payment Method</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {expenses.map((e) => (
                    <tr key={e._id} className="hover:bg-slate-50">
                      <td className="p-3">{formatDate(e.date)}</td>
                      <td className="p-3 font-semibold text-slate-800">{e.category}</td>
                      <td className="p-3">{e.payee}</td>
                      <td className="p-3 text-slate-500">{e.paymentMethod}</td>
                      <td className="p-3 font-bold text-slate-900">{formatINR(e.amount)}</td>
                      <td className="p-3"><StatusBadge status={e.approvalStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: INVOICES & PAYMENTS */}
      {activeTab === 'invoices' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Invoices */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Customer Invoices ({invoices.length})
            </h3>
            {invoices.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center italic">No invoices created yet.</p>
            ) : (
              <div className="space-y-3">
                {invoices.map((inv) => (
                  <div key={inv._id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs flex justify-between items-center">
                    <div>
                      <span className="font-bold text-slate-900">{inv.invoiceNumber}</span>
                      <p className="text-slate-400 mt-0.5">Due: {formatDate(inv.dueDate)}</p>
                      <div className="mt-1"><StatusBadge status={inv.status} /></div>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-sm text-slate-900 block">{formatINR(inv.totalAmount)}</span>
                      <span className="text-rose-600 font-semibold text-[11px] block">
                        Bal: {formatINR(inv.balanceDue)}
                      </span>
                      <Link to={`/invoices/${inv._id}`} className="text-brand-600 font-bold hover:underline text-[11px]">
                        Open
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Verified Customer Payments */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Customer Payment Receipts ({payments.length})
            </h3>
            {payments.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center italic">No payments collected yet.</p>
            ) : (
              <div className="space-y-3">
                {payments.map((p) => (
                  <div key={p._id} className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-100 text-xs flex justify-between items-center">
                    <div>
                      <span className="font-bold text-slate-900">{p.paymentNumber}</span>
                      <p className="text-slate-500 mt-0.5">{p.paymentMethod} • Ref: {p.transactionReference || 'N/A'}</p>
                      <p className="text-[10px] text-slate-400">{formatDate(p.date)}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-emerald-800 text-sm block">+{formatINR(p.amount)}</span>
                      <span className="text-[10px] font-semibold text-emerald-600">Verified</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delay Tracker Modal */}
      <Modal
        isOpen={isDelayModalOpen}
        onClose={() => setIsDelayModalOpen(false)}
        title="Site Delay Tracker & Corrective Action"
        subtitle="Record reason for delay and operational plan to recover schedule"
      >
        <form onSubmit={handleSaveDelayNotes} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Reason for Delay
            </label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="e.g. Heavy unexpected monsoon rain delayed high-scaffold exterior painting by 4 days..."
              value={delayForm.delayReason}
              onChange={(e) => setDelayForm({ ...delayForm, delayReason: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Corrective Action Plan
            </label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="e.g. Dispatched 2 additional master painters and arranged portable halogen floodlights for evening shifts..."
              value={delayForm.correctiveAction}
              onChange={(e) => setDelayForm({ ...delayForm, correctiveAction: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsDelayModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Delay Action Plan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
