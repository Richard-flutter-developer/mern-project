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
  MapPin,
  Building,
  User,
  Check,
} from 'lucide-react';
import { projectsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { Tabs } from '../components/common/Tabs';
import { DataTable } from '../components/common/DataTable';
import { PageHeader } from '../components/common/PageHeader';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { formatDate, formatDateTime, formatINR, formatPhone } from '../utils/formatters';

export const ProjectDetailPage = () => {
  const { id } = useParams();
  const { addToast } = useNotification();

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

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
    const updatedChecklist = [
      ...currentChecklist,
      {
        taskName: newTaskText.trim(),
        isCompleted: false,
      },
    ];

    try {
      await projectsApi.update(id, { completionChecklist: updatedChecklist });
      setNewTaskText('');
      addToast('Quality inspection task added');
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to add task', 'error');
    }
  };

  const handleSaveDelayResolution = async (e) => {
    e.preventDefault();
    try {
      await projectsApi.update(id, {
        delayReason: delayForm.delayReason,
        correctiveAction: delayForm.correctiveAction,
      });
      addToast('Delay resolution plan updated');
      setIsDelayModalOpen(false);
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to save delay info', 'error');
    }
  };

  if (isLoading) {
    return (
      <LoadingSpinner
        label="Loading project execution workspace & financial ledger..."
        size="lg"
        className="min-h-[60vh]"
      />
    );
  }

  const { project, dailyReports = [], expenses = [], invoices = [] } = data || {};

  if (!project) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12">
        <p className="text-slate-800 font-bold text-sm">Project Record Not Found</p>
        <Link to="/projects" className="inline-block mt-4">
          <Button variant="outline" size="sm" icon={ArrowLeft}>
            Back to Projects
          </Button>
        </Link>
      </div>
    );
  }

  // Financial calculations
  const totalExpenses = (expenses || []).reduce((sum, exp) => sum + (exp.amount || 0), 0);
  const totalInvoiced = (invoices || []).reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
  const totalCollected = (invoices || []).reduce((sum, inv) => sum + (inv.paidAmount || 0), 0);
  const contractValue = project.contractValue || project.agreedAmount || 0;
  const grossMargin = contractValue - totalExpenses;
  const marginPercent = contractValue > 0 ? ((grossMargin / contractValue) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title={project.title}
        subtitle={`Contract ${project.projectNumber} • Assigned to ${project.supervisorId?.name || 'Supervisor'} • ${project.siteAddress?.area || 'Trichy'}`}
        breadcrumbs={[{ label: 'Projects', to: '/projects' }, { label: project.title }]}
        badge={
          <div className="flex items-center gap-2">
            <StatusBadge status={project.status} size="sm" />
            {project.riskLevel === 'High' && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                High Risk
              </span>
            )}
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Link to={`/daily-reports?action=new&projectId=${project._id}`}>
              <Button variant="outline" size="sm" icon={CalendarCheck2}>
                Log Daily Work
              </Button>
            </Link>
            <Link to={`/expenses?action=new&projectId=${project._id}`}>
              <Button variant="outline" size="sm" icon={Receipt}>
                Add Expense
              </Button>
            </Link>
            <Link to={`/invoices?action=new&projectId=${project._id}`}>
              <Button variant="primary" size="sm" icon={CreditCard}>
                Milestone Invoice
              </Button>
            </Link>
          </div>
        }
      />

      {/* Financial Health & Progress Summary Band */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
            Contract Value
          </p>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {formatINR(contractValue)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Agreed client sum</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
            Actual Costs Incurred
          </p>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {formatINR(totalExpenses)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Materials, labor & site rent
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
            Cash Collected MTD
          </p>
          <p className="text-xl font-bold text-emerald-700 mt-1">
            {formatINR(totalCollected)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Of {formatINR(totalInvoiced)} billed
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
            Est. Gross Margin
          </p>
          <p className="text-xl font-bold text-emerald-700 mt-1">
            {formatINR(grossMargin)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 font-semibold">
            {marginPercent}% projected margin
          </p>
        </div>
      </div>

      {/* Progress & Timeline Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-1.5">
            <span>Overall Site Completion</span>
            <span>{project.completionPercent || 0}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                project.status === 'Delayed'
                  ? 'bg-rose-500'
                  : project.completionPercent >= 80
                  ? 'bg-emerald-500'
                  : 'bg-brand-600'
              }`}
              style={{ width: `${Math.min(100, project.completionPercent || 0)}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs shrink-0 border-t sm:border-t-0 sm:border-l border-slate-100 pt-2 sm:pt-0 sm:pl-4">
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">
              Timeline
            </span>
            <span className="font-semibold text-slate-800">
              {formatDate(project.startDate)} – {formatDate(project.expectedEndDate || project.expectedCompletionDate)}
            </span>
          </div>
          {project.status === 'Delayed' && (
            <Button
              variant="outline"
              size="xs"
              onClick={() => setIsDelayModalOpen(true)}
              className="text-rose-600 border-rose-200"
            >
              Resolve Delay
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div>
        <Tabs
          tabs={[
            { id: 'overview', label: 'Milestones & Tasks', icon: CheckCircle2 },
            {
              id: 'reports',
              label: 'Daily Progress Reports',
              badge: dailyReports.length,
              icon: CalendarCheck2,
            },
            {
              id: 'expenses',
              label: 'Site Expense Vouchers',
              badge: expenses.length,
              icon: Receipt,
            },
            {
              id: 'invoices',
              label: 'Milestone Tax Invoices',
              badge: invoices.length,
              icon: CreditCard,
            },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {/* Tab 1: Overview & Checklist */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              {/* Quality Checklist */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    Surface Preparation & Quality Handover Checklist
                  </h3>
                </div>

                <div className="space-y-2">
                  {(project.completionChecklist || []).length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">
                      No checklist tasks created yet. Add standard items below.
                    </p>
                  ) : (
                    (project.completionChecklist || []).map((task, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleChecklistToggle(idx)}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          task.isCompleted
                            ? 'bg-emerald-50/50 border-emerald-200/80 text-emerald-900'
                            : 'bg-slate-50 border-slate-200/80 text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-4.5 h-4.5 rounded-lg border flex items-center justify-center ${
                              task.isCompleted
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {task.isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span
                            className={`text-xs ${
                              task.isCompleted ? 'line-through text-slate-500 font-medium' : 'font-semibold'
                            }`}
                          >
                            {task.taskName}
                          </span>
                        </div>
                        {task.completedAt && (
                          <span className="text-[10px] text-emerald-700 font-medium">
                            Completed {formatDate(task.completedAt)}
                          </span>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Add Task Form */}
                <form onSubmit={handleAddTask} className="mt-4 flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Inspect primer coat for surface pinholes and moisture..."
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    className="flex-1 text-xs rounded-xl border border-slate-200 p-2.5 bg-slate-50 focus:bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
                  />
                  <Button type="submit" variant="outline" size="sm" icon={Plus}>
                    Add Task
                  </Button>
                </form>
              </div>
            </div>

            {/* Right: Site and Supervisor Details */}
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 text-xs space-y-4">
                <h3 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
                  Contract & Site Assignment
                </h3>

                <div>
                  <p className="text-slate-400 text-[11px]">Client</p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">
                    {project.customerId?.name || 'Customer'}
                  </p>
                  <p className="text-slate-600">{formatPhone(project.customerId?.phone)}</p>
                </div>

                <div>
                  <p className="text-slate-400 text-[11px]">Assigned Site Supervisor</p>
                  <p className="font-bold text-slate-800 mt-0.5">
                    {project.supervisorId?.name || 'Unassigned'}
                  </p>
                  <p className="text-slate-500">{project.supervisorId?.phone}</p>
                </div>

                <div>
                  <p className="text-slate-400 text-[11px]">Site Address</p>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {project.siteAddress?.street ? `${project.siteAddress.street}, ` : ''}
                    {project.siteAddress?.area || 'Trichy'}
                  </p>
                </div>

                {project.notes && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-slate-600">
                    <span className="font-semibold text-slate-800">Site Notes: </span>
                    {project.notes}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Daily Reports */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Link to={`/daily-reports?action=new&projectId=${project._id}`}>
                <Button variant="primary" size="sm" icon={Plus}>
                  Log Today's Work Report
                </Button>
              </Link>
            </div>

            {dailyReports.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-xs text-slate-400">
                No daily progress reports recorded yet for this project.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dailyReports.map((report) => (
                  <div
                    key={report._id}
                    className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-xs">
                      <span className="font-bold text-slate-900">
                        {formatDate(report.reportDate)}
                      </span>
                      <span className="text-slate-500 font-medium">
                        {report.workerCount || 0} Workers Deployed
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">
                      {report.workDescription}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                      <span>Area Coated: <strong>{report.sqFtCompletedToday || 0} sq ft</strong></span>
                      {report.isVerifiedByOwner && (
                        <span className="text-emerald-700 font-bold">✓ Verified by Owner</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Expenses */}
        {activeTab === 'expenses' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Link to={`/expenses?action=new&projectId=${project._id}`}>
                <Button variant="primary" size="sm" icon={Plus}>
                  Record Site Expense
                </Button>
              </Link>
            </div>

            <DataTable
              columns={[
                {
                  header: 'Expense Voucher',
                  render: (exp) => (
                    <div>
                      <div className="font-bold text-slate-900">{exp.expenseNumber}</div>
                      <div className="text-[11px] text-slate-400">{exp.description}</div>
                    </div>
                  ),
                },
                {
                  header: 'Category',
                  render: (exp) => (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                      {exp.category}
                    </span>
                  ),
                },
                {
                  header: 'Amount',
                  align: 'right',
                  render: (exp) => (
                    <span className="font-bold text-slate-900">{formatINR(exp.amount)}</span>
                  ),
                },
                {
                  header: 'Date',
                  render: (exp) => (
                    <span className="text-slate-600 text-xs">{formatDate(exp.date)}</span>
                  ),
                },
              ]}
              data={expenses}
              emptyMessage="No direct expenses logged for this project yet."
            />
          </div>
        )}

        {/* Tab 4: Invoices */}
        {activeTab === 'invoices' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Link to={`/invoices?action=new&projectId=${project._id}`}>
                <Button variant="primary" size="sm" icon={Plus}>
                  Issue Milestone Invoice
                </Button>
              </Link>
            </div>

            <DataTable
              columns={[
                {
                  header: 'Invoice #',
                  render: (inv) => (
                    <Link
                      to={`/invoices/${inv._id}`}
                      className="font-bold text-slate-900 hover:text-brand-700"
                    >
                      {inv.invoiceNumber}
                    </Link>
                  ),
                },
                {
                  header: 'Status',
                  render: (inv) => <StatusBadge status={inv.status} size="xs" />,
                },
                {
                  header: 'Billed Amount',
                  align: 'right',
                  render: (inv) => (
                    <span className="font-bold text-slate-900">{formatINR(inv.totalAmount)}</span>
                  ),
                },
                {
                  header: 'Balance Due',
                  align: 'right',
                  render: (inv) => (
                    <span
                      className={`font-bold ${
                        (inv.balanceDue || 0) > 0 ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {formatINR(inv.balanceDue || 0)}
                    </span>
                  ),
                },
                {
                  header: 'Due Date',
                  render: (inv) => (
                    <span className="text-slate-600 text-xs">{formatDate(inv.dueDate)}</span>
                  ),
                },
              ]}
              data={invoices}
              emptyMessage="No tax invoices issued for this project yet."
            />
          </div>
        )}
      </div>

      {/* Delay Resolution Modal */}
      <Modal
        isOpen={isDelayModalOpen}
        onClose={() => setIsDelayModalOpen(false)}
        maxWidth="max-w-md"
        title="Site Delay Resolution Plan"
        subtitle="Document bottleneck cause and corrective mitigation actions"
      >
        <form onSubmit={handleSaveDelayResolution} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Delay Reason (e.g. Monsoon rain in Srirangam, plaster curing delay)
            </label>
            <textarea
              rows={3}
              value={delayForm.delayReason}
              onChange={(e) => setDelayForm({ ...delayForm, delayReason: e.target.value })}
              className="w-full text-xs rounded-xl border border-slate-200 p-2.5 text-slate-800"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Corrective Action (e.g. Deploy 2 additional painters on weekend)
            </label>
            <textarea
              rows={3}
              value={delayForm.correctiveAction}
              onChange={(e) => setDelayForm({ ...delayForm, correctiveAction: e.target.value })}
              className="w-full text-xs rounded-xl border border-slate-200 p-2.5 text-slate-800"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDelayModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Resolution Plan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
