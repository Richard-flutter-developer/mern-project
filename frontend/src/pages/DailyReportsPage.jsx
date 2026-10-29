import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Plus,
  CalendarCheck2,
  Search,
  CheckCircle,
  AlertTriangle,
  Clock,
  HardHat,
  Package,
  ArrowRight,
  Eye,
  ShieldCheck,
  Edit2,
  Trash2,
  Share2,
  Copy,
  ExternalLink,
  MessageSquare,
} from 'lucide-react';
import { dailyReportsApi, projectsApi, inventoryApi, workersApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { ActionMenu } from '../components/common/ActionMenu';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { DataTable } from '../components/common/DataTable';
import { PageHeader } from '../components/common/PageHeader';
import { FilterBar } from '../components/common/FilterBar';
import { VoiceReportAssistant } from '../components/dailyReport/VoiceReportAssistant';
import { formatDate } from '../utils/formatters';

export const DailyReportsPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const { hasRole } = useAuth();

  const [reports, setReports] = useState([]);
  const [projects, setProjects] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [projectFilter, setProjectFilter] = useState(searchParams.get('projectId') || '');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // Submit Report Modal
  const [isModalOpen, setIsModalOpen] = useState(searchParams.get('action') === 'new');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    projectId: searchParams.get('projectId') || '',
    workDate: new Date().toISOString().split('T')[0],
    plannedActivities: '',
    workCompletedSummary: '',
    workRemainingSummary: '',
    hoursWorked: 8,
    siteConditions: 'Clear sunny weather, good ventilation for paint drying',
    safetyNotes: 'Safety harness and face masks used',
    delaysEncountered: '',
    assignedWorkers: [],
  });

  // Edit Report Modal State
  const [editingReport, setEditingReport] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState(null);

  // WhatsApp Dispatch Modal State
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [whatsAppReport, setWhatsAppReport] = useState(null);
  const [whatsAppPhone, setWhatsAppPhone] = useState('');
  const [whatsAppMessage, setWhatsAppMessage] = useState('');

  const openWhatsAppModal = (report) => {
    const prj = report?.projectId || {};
    const customer = prj?.customerId || {};
    let cleanPhone = (customer?.phone || '').replace(/[^\d]/g, '');
    const dateStr = formatDate(report.workDate);
    const portalUrl = prj._id ? `${window.location.origin}/portal/${prj._id}` : `${window.location.origin}/portal`;

    const msg = `🏛️ *TRICHY ROYAL COMMAND — DAILY PROGRESS REPORT*
📍 *Project:* ${prj.title || 'Painting Site'} (${prj?.siteAddress?.area || 'Trichy'})
📅 *Date:* ${dateStr}
👤 *Prepared For:* ${customer.name || 'Valued Homeowner'}

✅ *Work Accomplished Today:*
${report.workCompletedSummary || report.workDescription || '• Surface preparation, sanding & primer coat applied'}

👷 *Workforce on Site:* ${report.workerCount || (report.assignedWorkers || []).length || 0} skilled painters
⏱️ *Hours Worked:* ${report.hoursWorked || 8} hrs
${report.siteConditions ? `🌤️ *Site & Weather:* ${report.siteConditions}\n` : ''}${report.delaysEncountered ? `⚠️ *Site Issue / Delay Note:* ${report.delaysEncountered}\n` : '✅ *Site Status:* Clear & on schedule\n'}
🔗 *Interactive Client Portal Pass:*
${portalUrl}

📞 *Trichy Royal Office:* +91 98424 56789`;

    setWhatsAppReport(report);
    setWhatsAppPhone(cleanPhone || '9842456789');
    setWhatsAppMessage(msg);
    setIsWhatsAppModalOpen(true);
  };

  const handleSendWhatsApp = () => {
    let clean = whatsAppPhone.replace(/[^\d]/g, '');
    if (clean.length === 10) clean = '91' + clean;
    const url = `https://wa.me/${clean}?text=${encodeURIComponent(whatsAppMessage)}`;
    window.open(url, '_blank');
    addToast('Opening WhatsApp with daily report update...', 'success');
  };
  const [editFormData, setEditFormData] = useState({
    workCompletedSummary: '',
    workRemainingSummary: '',
    hoursWorked: 8,
    delaysEncountered: '',
    safetyNotes: '',
    status: 'Pending Verification',
  });

  const openEditReportModal = (r) => {
    setEditingReport(r);
    setEditFormData({
      workCompletedSummary: r.workCompletedSummary || r.workDescription || '',
      workRemainingSummary: r.workRemainingSummary || '',
      hoursWorked: r.hoursWorked || 8,
      delaysEncountered: r.delaysEncountered || r.issuesOrDelays || '',
      safetyNotes: r.safetyNotes || '',
      status: r.status || 'Pending Verification',
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateReport = async (e) => {
    e.preventDefault();
    if (!editingReport) return;
    setIsUpdating(true);
    try {
      await dailyReportsApi.update(editingReport._id, {
        workCompletedSummary: editFormData.workCompletedSummary,
        workRemainingSummary: editFormData.workRemainingSummary,
        hoursWorked: Number(editFormData.hoursWorked) || 8,
        delaysEncountered: editFormData.delaysEncountered,
        safetyNotes: editFormData.safetyNotes,
        status: editFormData.status,
      });
      addToast('Daily work report updated successfully');
      setIsEditModalOpen(false);
      setEditingReport(null);
      fetchReports(pagination.page || 1);
    } catch (err) {
      addToast(err.message || 'Failed to update report', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteReport = async (r) => {
    if (!window.confirm(`Are you sure you want to delete report for ${formatDate(r.reportDate || r.workDate)}?`)) {
      return;
    }
    setIsDeletingId(r._id);
    try {
      await dailyReportsApi.delete(r._id);
      addToast('Daily report deleted successfully');
      fetchReports(pagination.page || 1);
    } catch (err) {
      addToast(err.message || 'Failed to delete report', 'error');
    } finally {
      setIsDeletingId(null);
    }
  };

  const fetchReports = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await dailyReportsApi.list({
        page,
        limit: 20,
        projectId: projectFilter || undefined,
        status: statusFilter || undefined,
        date: dateFilter || undefined,
      });
      setReports(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 20, total: 0 });
    } catch (err) {
      addToast(err.message || 'Failed to load daily work reports', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadDependencies = async () => {
    try {
      const [pRes, mRes, wRes] = await Promise.all([
        projectsApi.list({ limit: 100 }),
        inventoryApi.listMaterials({ limit: 100 }).catch(() => ({ data: [] })),
        workersApi.listWorkers({ limit: 100 }).catch(() => ({ data: [] })),
      ]);
      setProjects(pRes.data || []);
      setMaterials(mRes.data || []);
      setWorkers(wRes.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchReports(1);
    loadDependencies();
  }, [projectFilter, statusFilter, dateFilter]);

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!formData.projectId) {
      addToast('Please select the painting project site', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      await dailyReportsApi.create({
        projectId: formData.projectId,
        workDate: formData.workDate,
        plannedActivities: formData.plannedActivities,
        workCompletedSummary: formData.workCompletedSummary,
        workRemainingSummary: formData.workRemainingSummary,
        hoursWorked: Number(formData.hoursWorked) || 8,
        siteConditions: formData.siteConditions,
        safetyNotes: formData.safetyNotes,
        delaysEncountered: formData.delaysEncountered,
        issuesRequiringOwnerApproval: formData.issuesRequiringOwnerApproval,
        assignedWorkers: formData.assignedWorkers,
      });

      addToast('Daily progress report submitted successfully');
      setIsModalOpen(false);
      setFormData({
        projectId: '',
        workDate: new Date().toISOString().split('T')[0],
        plannedActivities: '',
        workCompletedSummary: '',
        workRemainingSummary: '',
        hoursWorked: 8,
        siteConditions: 'Clear sunny weather, good ventilation for paint drying',
        safetyNotes: 'Safety harness and face masks used',
        delaysEncountered: '',
        issuesRequiringOwnerApproval: '',
        assignedWorkers: [],
      });
      fetchReports(1);
    } catch (err) {
      addToast(err.message || 'Failed to submit report', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Reporting Date',
      render: (r) => (
        <div>
          <Link
            to={`/daily-reports/${r._id}`}
            className="font-bold text-slate-900 hover:text-brand-600 transition-colors inline-flex items-center gap-1 group/log"
            title="Click to view daily work report details"
          >
            <span className="group-hover/log:underline">{formatDate(r.reportDate || r.workDate)}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover/log:text-brand-600 group-hover/log:translate-x-0.5 transition-all shrink-0" />
          </Link>
          <div className="text-[11px] text-slate-400 mt-0.5">
            By {r.supervisorId?.name || r.createdBy?.name || 'Site Supervisor'}
          </div>
        </div>
      ),
    },
    {
      header: 'Project / Site',
      render: (r) => (
        <div>
          <span className="font-semibold text-slate-800">
            {r.projectId?.title || 'Project'}
          </span>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {r.projectId?.siteAddress?.area || 'Trichy'}
          </div>
        </div>
      ),
    },
    {
      header: 'Work Accomplished',
      render: (r) => (
        <div className="max-w-xs truncate text-xs text-slate-700">
          {r.workCompletedSummary || r.workDescription || '—'}
        </div>
      ),
    },
    {
      header: 'Labor Deployed',
      align: 'center',
      render: (r) => (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
          <HardHat className="w-3.5 h-3.5 text-slate-500" />
          <span>{r.workerCount || (r.assignedWorkers || []).length || 0}</span>
        </span>
      ),
    },
    {
      header: 'Delays / Issues',
      render: (r) => {
        const hasDelay = Boolean(r.delaysEncountered || r.issuesOrDelays);
        return hasDelay ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200/60">
            <AlertTriangle className="w-3 h-3" />
            <span>Site Issue</span>
          </span>
        ) : (
          <span className="text-[11px] text-emerald-700 font-semibold">None (Clear)</span>
        );
      },
    },
    {
      header: 'Audit Status',
      render: (r) => (
        <StatusBadge
          status={
            r.isVerifiedByOwner || r.status === 'Approved'
              ? 'Verified'
              : r.status === 'Pending Verification'
              ? 'Pending Approval'
              : r.status || 'Pending Verification'
          }
          size="xs"
        />
      ),
    },
    {
      header: 'Action',
      align: 'right',
      render: (r) => {
        const menuItems = [
          {
            label: 'View Detailed Log',
            icon: Eye,
            onClick: () => navigate(`/daily-reports/${r._id}`),
          },
          {
            label: 'Send on WhatsApp',
            icon: Share2,
            onClick: () => openWhatsAppModal(r),
          },
        ];

        if (hasRole('owner', 'supervisor')) {
          menuItems.push({
            label: 'Edit Daily Log',
            icon: Edit2,
            onClick: () => openEditReportModal(r),
          });
        }

        if (hasRole('owner')) {
          menuItems.push(
            { divider: true },
            {
              label: isDeletingId === r._id ? 'Deleting...' : 'Delete Daily Log',
              icon: Trash2,
              variant: 'danger',
              disabled: isDeletingId === r._id,
              onClick: () => handleDeleteReport(r),
            }
          );
        }

        return (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => openWhatsAppModal(r)}
              className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
              title="Dispatch Daily Update via WhatsApp"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <ActionMenu items={menuItems} />
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daily Site Progress Reports"
        subtitle="End-of-day supervisor logs tracking square footage painted, coats applied, worker counts, material consumption, and site issues."
        breadcrumbs={[{ label: 'Daily Work' }]}
        actions={
          hasRole('owner', 'supervisor') && (
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => setIsModalOpen(true)}
            >
              Submit Daily Report
            </Button>
          )
        }
      />

      {/* Filter Bar with Project Dropdown */}
      <FilterBar
        statusFilter={statusFilter}
        onStatusChange={(val) => setStatusFilter(val === 'all' ? '' : val)}
        statusOptions={[
          { label: 'All Reports', value: 'all' },
          { label: 'Verified', value: 'Approved' },
          { label: 'Pending Verification', value: 'Pending Verification' },
        ]}
        onReset={() => {
          setProjectFilter('');
          setStatusFilter('');
          setDateFilter('');
          fetchReports(1);
        }}
      >
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="text-xs rounded-xl border border-slate-200/90 py-2 px-3 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        >
          <option value="">Filter by Project Site...</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.title}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="text-xs rounded-xl border border-slate-200/90 py-2 px-3 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={reports}
        isLoading={isLoading}
        emptyMessage="No daily work reports found"
        emptySubtext="Field supervisors can submit today's work summary using the button above."
        pagination={pagination}
        onPageChange={(page) => fetchReports(page)}
        onRowClick={(rpt) => navigate(`/daily-reports/${rpt._id}`)}
      />

      {/* Supervisor Daily Report Entry Modal (Optimized for Mobile & Tablet) */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        maxWidth="max-w-2xl"
        title="Submit Daily Site Progress Report"
        subtitle="Log evening work completion, coats applied, worker count, and any delays"
      >
        <form onSubmit={handleSubmitReport} className="space-y-4">
          {/* AI Voice Assistant: Speech-to-Text with Zero Cost */}
          <VoiceReportAssistant
            onApplyParsedData={(parsed) => {
              setFormData((prev) => ({
                ...prev,
                workCompletedSummary: parsed.workCompletedSummary,
                hoursWorked: parsed.hoursWorked || prev.hoursWorked,
                delaysEncountered:
                  parsed.delaysEncountered !== 'None (Work proceeded smoothly)'
                    ? parsed.delaysEncountered
                    : prev.delaysEncountered,
                plannedActivities: parsed.plannedActivities || prev.plannedActivities,
              }));
              addToast('AI auto-filled daily report from voice dictation!', 'success');
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Select Project Site"
              value={formData.projectId}
              onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
              required
            >
              <option value="">Choose active contract site...</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title} ({p.siteAddress?.area || 'Trichy'})
                </option>
              ))}
            </Select>

            <Input
              label="Reporting Work Date"
              type="date"
              value={formData.workDate}
              onChange={(e) => setFormData({ ...formData, workDate: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Work Completed Today (Detailed Scope) <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              placeholder="e.g. Scraped exterior east wall. Applied 1st coat Apex Ultima Protek on south facade (approx. 650 sq ft). Putty repaired bedroom hairline cracks."
              value={formData.workCompletedSummary}
              onChange={(e) =>
                setFormData({ ...formData, workCompletedSummary: e.target.value })
              }
              className="w-full text-xs rounded-xl border border-slate-200 p-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Site Working Hours"
              type="number"
              value={formData.hoursWorked}
              onChange={(e) => setFormData({ ...formData, hoursWorked: e.target.value })}
              placeholder="8"
              required
            />
            <Input
              label="Weather / Site Conditions"
              value={formData.siteConditions}
              onChange={(e) => setFormData({ ...formData, siteConditions: e.target.value })}
              placeholder="Clear sunny weather, good ventilation"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Delays or Obstacles Encountered (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Power outage between 11 AM - 1 PM. Monsoon rain delayed exterior scaffolding work."
              value={formData.delaysEncountered}
              onChange={(e) =>
                setFormData({ ...formData, delaysEncountered: e.target.value })
              }
              className="w-full text-xs rounded-xl border border-slate-200 p-2.5 text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Issues Requiring Owner Attention / Decision (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Customer requested changing living room accent shade from Royale 7942 to 7914. Need owner rate confirmation."
              value={formData.issuesRequiringOwnerApproval}
              onChange={(e) =>
                setFormData({ ...formData, issuesRequiringOwnerApproval: e.target.value })
              }
              className="w-full text-xs rounded-xl border border-slate-200 p-2.5 text-slate-800"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              Submit Report
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Daily Report Modal */}
      {editingReport && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingReport(null);
          }}
          maxWidth="max-w-lg"
          title={`Edit Daily Report: ${formatDate(editingReport.reportDate || editingReport.workDate)}`}
          subtitle="Update progress summary, site issues, worker hours, or verification status"
        >
          <form onSubmit={handleUpdateReport} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Work Accomplished Summary
              </label>
              <textarea
                rows={3}
                value={editFormData.workCompletedSummary}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, workCompletedSummary: e.target.value })
                }
                className="w-full text-xs rounded-xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Remaining Work Scope
              </label>
              <textarea
                rows={2}
                value={editFormData.workRemainingSummary}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, workRemainingSummary: e.target.value })
                }
                className="w-full text-xs rounded-xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <Input
                label="Hours Worked"
                type="number"
                value={editFormData.hoursWorked}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, hoursWorked: e.target.value })
                }
              />
              <Select
                label="Verification Status"
                value={editFormData.status}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, status: e.target.value })
                }
                options={['Pending Verification', 'Verified', 'Approved', 'Rejected']}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Delays / Site Issues Encountered
              </label>
              <textarea
                rows={2}
                value={editFormData.delaysEncountered}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, delaysEncountered: e.target.value })
                }
                placeholder="e.g. Rain halted exterior primer coating for 2 hours..."
                className="w-full text-xs rounded-xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Safety Measures / PPE Observations
              </label>
              <textarea
                rows={2}
                value={editFormData.safetyNotes}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, safetyNotes: e.target.value })
                }
                className="w-full text-xs rounded-xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingReport(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={isUpdating}>
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* WhatsApp Daily Progress Dispatch Modal */}
      {isWhatsAppModalOpen && (
        <Modal
          isOpen={isWhatsAppModalOpen}
          onClose={() => setIsWhatsAppModalOpen(false)}
          title="💬 Dispatch Daily Progress via WhatsApp"
          subtitle={`Send real-time site accomplishment update to homeowner for ${whatsAppReport?.projectId?.title || 'Project'}.`}
          maxWidth="max-w-xl"
        >
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Recipient WhatsApp Phone Number
              </label>
              <input
                type="text"
                value={whatsAppPhone}
                onChange={(e) => setWhatsAppPhone(e.target.value)}
                placeholder="e.g. 9842456789 (Homeowner)"
                className="w-full text-xs font-bold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900"
              />
              <span className="text-[10px] text-neutral-400 mt-1 block">
                Auto-detected from client record. Format with or without +91 country code.
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-neutral-700 block">
                  Formatted Progress Message Preview
                </label>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(whatsAppMessage);
                    addToast('Message text copied to clipboard!');
                  }}
                  className="text-[11px] font-bold text-neutral-600 hover:text-neutral-900 flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </button>
              </div>
              <textarea
                rows={9}
                value={whatsAppMessage}
                onChange={(e) => setWhatsAppMessage(e.target.value)}
                className="w-full text-xs font-mono p-3 bg-neutral-900 text-neutral-100 rounded-xl border border-neutral-800 focus:outline-none"
              />
            </div>

            <div className="bg-emerald-50 rounded-2xl p-3 border border-emerald-200/80 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-emerald-900 font-semibold">
                <Share2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Opens WhatsApp Web or App with pre-filled message</span>
              </div>
              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                1-Click Send
              </span>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-neutral-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsWhatsAppModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSendWhatsApp}
                icon={Share2}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
              >
                Open in WhatsApp
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
