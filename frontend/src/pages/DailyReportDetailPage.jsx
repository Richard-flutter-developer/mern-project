import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle,
  AlertTriangle,
  HardHat,
  Package,
  Printer,
  ShieldCheck,
  User,
  Clock,
  MapPin,
  Edit2,
  Trash2,
  Share2,
} from 'lucide-react';
import { dailyReportsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { PageHeader } from '../components/common/PageHeader';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatDate, formatDateTime } from '../utils/formatters';

export const DailyReportDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const { addToast } = useNotification();

  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    workCompletedSummary: '',
    hoursWorked: 8,
    siteConditions: '',
    safetyNotes: '',
    delaysEncountered: '',
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchReport = async () => {
    setIsLoading(true);
    try {
      const res = await dailyReportsApi.getById(id);
      setReport(res.data);
      if (res.data) {
        setEditForm({
          workCompletedSummary: res.data.workCompletedSummary || res.data.workDescription || '',
          hoursWorked: res.data.hoursWorked || 8,
          siteConditions: res.data.siteConditions || '',
          safetyNotes: res.data.safetyNotes || '',
          delaysEncountered: res.data.delaysEncountered || '',
        });
      }
    } catch (err) {
      addToast(err.message || 'Failed to load report', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateReport = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      await dailyReportsApi.update(id, {
        workCompletedSummary: editForm.workCompletedSummary,
        hoursWorked: Number(editForm.hoursWorked) || 8,
        siteConditions: editForm.siteConditions,
        safetyNotes: editForm.safetyNotes,
        delaysEncountered: editForm.delaysEncountered,
      });
      addToast('Daily progress log updated successfully');
      setIsEditModalOpen(false);
      fetchReport();
    } catch (err) {
      addToast(err.message || 'Failed to update report', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteReport = async () => {
    if (!window.confirm('Are you sure you want to permanently delete this daily progress report?')) {
      return;
    }
    setIsDeleting(true);
    try {
      await dailyReportsApi.delete(id);
      addToast('Daily work report deleted successfully');
      navigate('/daily-reports');
    } catch (err) {
      addToast(err.message || 'Failed to delete report', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [id]);

  const handleReview = async (status) => {
    try {
      await dailyReportsApi.review(id, {
        status,
        approvalNotes: `Reviewed by owner on ${new Date().toLocaleDateString()}`,
      });
      addToast(`Daily work report marked as ${status}`);
      fetchReport();
    } catch (err) {
      addToast(err.message || 'Failed to update review status', 'error');
    }
  };

  const handleShareWhatsApp = () => {
    const project = report?.projectId || {};
    const customer = project?.customerId || {};
    let clean = (customer?.phone || '').replace(/[^\d]/g, '');
    if (clean.length === 10) clean = '91' + clean;

    const text = `🎨 *Trichy Royal Painting Contractors*
*Daily Site Progress Update* • ${formatDate(report?.reportDate || report?.workDate)}

Vanakkam ${customer?.name || 'Homeowner'},
Here is today's painting work update for: *${project?.title || 'Painting Contract'}*.

📋 *Work Completed Today:*
${report?.workCompletedSummary || report?.workDescription || 'All planned operations completed for the shift.'}

⏱️ *Shift Hours:* ${report?.hoursWorked || 8} hours
👷 *Lead Supervisor:* ${report?.supervisorId?.name || 'Site Foreman'}
🌤️ *Site Status:* ${report?.siteConditions || 'Normal progress / good ventilation'}
${report?.safetyNotes ? `🛡️ *Safety & Prep:* ${report.safetyNotes}\n` : ''}
───────────────
Track your live project pass anytime:
${window.location.origin}/portal/${project?.clientPortalToken || ''}

Trichy Royal Painting Contractors | +91 98424 56789`;

    window.open(`https://wa.me/${clean}?text=${encodeURIComponent(text)}`, '_blank');
  };

  if (isLoading) {
    return (
      <LoadingSpinner
        label="Loading daily work report details..."
        size="lg"
        className="min-h-[50vh]"
      />
    );
  }

  if (!report) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12">
        <p className="text-slate-800 font-bold text-sm">Report Not Found</p>
        <Link to="/daily-reports" className="inline-block mt-4">
          <Button variant="outline" size="sm" icon={ArrowLeft}>
            Back to Daily Reports
          </Button>
        </Link>
      </div>
    );
  }

  const isVerified = report.isVerifiedByOwner || report.status === 'Approved';

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Site Progress Report — ${formatDate(report.reportDate || report.workDate)}`}
        subtitle={`${report.projectId?.title || 'Painting Contract'} • Submitted by ${report.supervisorId?.name || report.createdBy?.name || 'Supervisor'}`}
        breadcrumbs={[
          { label: 'Daily Reports', to: '/daily-reports' },
          { label: formatDate(report.reportDate || report.workDate) },
        ]}
        badge={
          <StatusBadge
            status={isVerified ? 'Verified' : report.status || 'Pending Verification'}
            size="sm"
          />
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={Printer}
              onClick={() => window.print()}
            >
              Print
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="text-emerald-700 border-emerald-300 hover:bg-emerald-50"
              icon={Share2}
              onClick={handleShareWhatsApp}
            >
              WhatsApp Update
            </Button>

            {hasRole('owner', 'supervisor') && (
              <Button
                variant="outline"
                size="sm"
                icon={Edit2}
                onClick={() => setIsEditModalOpen(true)}
              >
                Edit Report
              </Button>
            )}

            {hasRole('owner') && !isVerified && (
              <Button
                variant="success"
                size="sm"
                icon={ShieldCheck}
                onClick={() => handleReview('Approved')}
              >
                Sign Off & Verify
              </Button>
            )}

            {hasRole('owner') && (
              <Button
                variant="ghost"
                size="sm"
                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                icon={Trash2}
                isLoading={isDeleting}
                onClick={handleDeleteReport}
              >
                Delete
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Scope & Delays */}
        <div className="lg:col-span-2 space-y-5">
          {/* Work Description Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2.5">
              Work Completed Today
            </h3>
            <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-line">
              {report.workCompletedSummary || report.workDescription}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 text-[11px] block">Area Coated</span>
                <span className="font-bold text-slate-900 text-sm">
                  {report.sqFtCompletedToday || 0} sq ft
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Hours Worked</span>
                <span className="font-bold text-slate-900 text-sm">
                  {report.hoursWorked || 8} hrs
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Weather</span>
                <span className="font-semibold text-slate-700">
                  {report.siteConditions || 'Clear'}
                </span>
              </div>
            </div>
          </div>

          {/* Delays & Issues Card */}
          {(report.delaysEncountered || report.issuesOrDelays) && (
            <div className="bg-rose-50/60 rounded-2xl border border-rose-200/80 p-5 space-y-2">
              <div className="flex items-center gap-2 text-rose-800">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <h4 className="text-xs font-bold uppercase tracking-wide">
                  Site Bottlenecks & Delays Logged
                </h4>
              </div>
              <p className="text-xs text-rose-900 leading-relaxed">
                {report.delaysEncountered || report.issuesOrDelays}
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Site & Supervisor Metadata */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 text-xs space-y-3.5">
            <h3 className="font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
              Project Site Context
            </h3>

            <div>
              <p className="text-slate-400 text-[11px]">Site Contract</p>
              <Link
                to={`/projects/${report.projectId?._id}`}
                className="font-bold text-brand-700 hover:underline mt-0.5 block"
              >
                {report.projectId?.title || 'Project'}
              </Link>
            </div>

            <div>
              <p className="text-slate-400 text-[11px]">Location</p>
              <p className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{report.projectId?.siteAddress?.area || 'Trichy'}</span>
              </p>
            </div>

            <div>
              <p className="text-slate-400 text-[11px]">Submitting Supervisor</p>
              <p className="font-semibold text-slate-800 mt-0.5">
                {report.supervisorId?.name || report.createdBy?.name || 'Supervisor'}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <span className="text-slate-400 text-[11px] block">Labor On Site</span>
              <span className="font-bold text-slate-900 text-sm">
                {report.workerCount || (report.assignedWorkers || []).length || 0} Painters / Helpers
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Daily Report Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        maxWidth="max-w-lg"
        title="Edit Daily Site Report"
        subtitle={`Update progress log for ${formatDate(report.reportDate || report.workDate)}`}
      >
        <form onSubmit={handleUpdateReport} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Work Completed Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={editForm.workCompletedSummary}
              onChange={(e) => setEditForm({ ...editForm, workCompletedSummary: e.target.value })}
              className="w-full text-xs rounded-xl border border-slate-200/90 p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Hours Worked on Site"
              type="number"
              value={editForm.hoursWorked}
              onChange={(e) => setEditForm({ ...editForm, hoursWorked: e.target.value })}
              required
            />
            <Input
              label="Site & Weather Conditions"
              value={editForm.siteConditions}
              onChange={(e) => setEditForm({ ...editForm, siteConditions: e.target.value })}
              placeholder="e.g. Clear, optimal humidity"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Site Issues / Delays Encountered
            </label>
            <textarea
              rows={2}
              value={editForm.delaysEncountered}
              onChange={(e) => setEditForm({ ...editForm, delaysEncountered: e.target.value })}
              placeholder="e.g. Minor scaffolding adjustment needed..."
              className="w-full text-xs rounded-xl border border-slate-200/90 p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Safety Equipment & Precaution Notes
            </label>
            <textarea
              rows={2}
              value={editForm.safetyNotes}
              onChange={(e) => setEditForm({ ...editForm, safetyNotes: e.target.value })}
              placeholder="e.g. Safety harness, helmets, safety goggles worn..."
              className="w-full text-xs rounded-xl border border-slate-200/90 p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isUpdating}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
