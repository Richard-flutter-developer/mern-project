import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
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
} from 'lucide-react';
import { dailyReportsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { PageHeader } from '../components/common/PageHeader';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatDate, formatDateTime } from '../utils/formatters';

export const DailyReportDetailPage = () => {
  const { id } = useParams();
  const { hasRole } = useAuth();
  const { addToast } = useNotification();

  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReport = async () => {
    setIsLoading(true);
    try {
      const res = await dailyReportsApi.getById(id);
      setReport(res.data);
    } catch (err) {
      addToast(err.message || 'Failed to load report', 'error');
    } finally {
      setIsLoading(false);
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
    </div>
  );
};
