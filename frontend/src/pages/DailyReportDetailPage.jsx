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
} from 'lucide-react';
import { dailyReportsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatDate } from '../utils/formatters';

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
    return <LoadingSpinner label="Loading daily work report..." size="lg" className="min-h-[50vh]" />;
  }

  if (!report) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
        <p className="text-slate-500 font-bold">Report not found</p>
        <Link to="/daily-reports">
          <Button variant="outline" size="sm" className="mt-4">
            Back to Reports
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/daily-reports"
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Daily Work Report — {formatDate(report.workDate)}
              </h1>
              <StatusBadge status={report.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Project: <span className="font-semibold text-slate-800">{report.projectId?.title}</span> • Supervisor: {report.supervisorId?.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasRole('owner') && report.status === 'Submitted' && (
            <>
              <Button variant="success" size="sm" icon={CheckCircle} onClick={() => handleReview('Approved')}>
                Approve Report
              </Button>
              <Button variant="danger" size="sm" onClick={() => handleReview('Rejected')}>
                Reject
              </Button>
            </>
          )}

          <Button variant="outline" size="sm" icon={Printer} onClick={() => window.print()}>
            Print Report
          </Button>
        </div>
      </div>

      {/* Main Report Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-6 print-card">
        {/* Site & Timing Header */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pb-6 border-b border-slate-200 text-xs">
          <div>
            <p className="font-bold text-slate-400 uppercase text-[10px]">Site & Location</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{report.projectId?.title}</p>
            <p className="text-slate-500 mt-0.5">{report.projectId?.siteAddress?.area || 'Trichy'}</p>
          </div>

          <div>
            <p className="font-bold text-slate-400 uppercase text-[10px]">Work Date & Duration</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{formatDate(report.workDate)}</p>
            <p className="text-slate-500 mt-0.5">{report.hoursWorked || 8} Hours logged</p>
          </div>

          <div>
            <p className="font-bold text-slate-400 uppercase text-[10px]">Submitted By</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{report.supervisorId?.name || 'Supervisor'}</p>
            <p className="text-slate-500 mt-0.5">{report.supervisorId?.phone}</p>
          </div>
        </div>

        {/* Activities and Completed Work */}
        <div className="space-y-4 text-xs">
          <div>
            <h4 className="font-bold uppercase tracking-wider text-slate-400 text-[10px] mb-1">
              Planned Activities
            </h4>
            <p className="text-slate-800 font-medium bg-slate-50 p-3 rounded-xl border border-slate-100">
              {report.plannedActivities}
            </p>
          </div>

          <div>
            <h4 className="font-bold uppercase tracking-wider text-slate-400 text-[10px] mb-1">
              Work Completed Summary
            </h4>
            <p className="text-slate-900 font-semibold bg-brand-50/50 p-3.5 rounded-xl border border-brand-100 whitespace-pre-line text-sm">
              {report.workCompletedSummary}
            </p>
          </div>

          {report.workRemainingSummary && (
            <div>
              <h4 className="font-bold uppercase tracking-wider text-slate-400 text-[10px] mb-1">
                Work Remaining for Tomorrow
              </h4>
              <p className="text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                {report.workRemainingSummary}
              </p>
            </div>
          )}
        </div>

        {/* Measured Quantities Table */}
        {report.measurements && report.measurements.length > 0 && (
          <div className="pt-2">
            <h4 className="font-bold uppercase tracking-wider text-slate-900 text-xs mb-2">
              Measured Quantities Completed Today
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-50 font-bold uppercase text-slate-600 border-b">
                  <tr>
                    <th className="p-3">Work Item Description</th>
                    <th className="p-3 text-right">Quantity</th>
                    <th className="p-3 text-right">Unit of Measure</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {report.measurements.map((m, idx) => (
                    <tr key={idx}>
                      <td className="p-3 font-semibold">{m.item}</td>
                      <td className="p-3 text-right font-bold">{m.quantity}</td>
                      <td className="p-3 text-right text-slate-500">{m.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Materials Consumed */}
        {report.materialsConsumed && report.materialsConsumed.length > 0 && (
          <div className="pt-2">
            <h4 className="font-bold uppercase tracking-wider text-slate-900 text-xs mb-2">
              Materials Consumed on Site
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {report.materialsConsumed.map((m, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <span className="font-bold text-slate-900">{m.materialName || 'Material'}</span>
                  <span className="font-bold text-brand-700">
                    {m.quantity} {m.unit || 'Units'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Conditions & Safety */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs text-slate-600">
          <div className="p-3 rounded-xl bg-slate-50">
            <span className="font-bold text-slate-900 block mb-0.5">Site & Weather Conditions:</span>
            <span>{report.siteConditions || 'Normal weather conditions'}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50">
            <span className="font-bold text-slate-900 block mb-0.5">Safety Observations:</span>
            <span>{report.safetyNotes || 'Safety procedures adhered to.'}</span>
          </div>
        </div>

        {/* Alerts / Delays */}
        {(report.delaysEncountered || report.issuesRequiringOwnerApproval) && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-2">
            {report.delaysEncountered && (
              <div>
                <span className="font-bold block">Delays Encountered:</span>
                <span>{report.delaysEncountered}</span>
              </div>
            )}
            {report.issuesRequiringOwnerApproval && (
              <div>
                <span className="font-bold block text-rose-950">Issues Requiring Owner Approval:</span>
                <span>{report.issuesRequiringOwnerApproval}</span>
              </div>
            )}
          </div>
        )}

        {/* Approval Footer */}
        {report.approvedBy && (
          <div className="pt-4 border-t border-slate-100 text-xs text-emerald-800 bg-emerald-50/50 p-4 rounded-xl">
            <span className="font-bold">Verified & Approved by: {report.approvedBy?.name}</span>
            {report.approvalNotes && <p className="mt-1">{report.approvalNotes}</p>}
          </div>
        )}
      </div>
    </div>
  );
};
