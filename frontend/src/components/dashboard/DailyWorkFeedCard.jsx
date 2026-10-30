import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, ArrowUpRight, Plus, Mic, AlertTriangle, CheckCircle2, Clock, Camera } from 'lucide-react';
import { formatDate } from '../../utils/formatters';

export const DailyWorkFeedCard = ({ dailyReportsData = {} }) => {
  const navigate = useNavigate();
  const {
    todayReportsCount = 0,
    pendingReviewCount = 0,
    recentReports = [],
  } = dailyReportsData;

  return (
    <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-4 sm:p-5 flex flex-col justify-between h-full">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-neutral-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center text-amber-700 border border-amber-100 shrink-0">
              <ClipboardList className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
                Daily Site Work Execution Feed
              </h3>
              <p className="text-[11px] text-neutral-400 font-medium">
                {todayReportsCount} report(s) logged today • {pendingReviewCount} awaiting owner review
              </p>
            </div>
          </div>
          <Link
            to="/daily-reports"
            className="text-xs font-semibold text-amber-700 hover:text-amber-900 flex items-center gap-1"
          >
            <span>All Logs</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Feature Banner: Wet-paint Voice Dictation in English / Tamil */}
        <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-200/70 rounded-xl p-2.5 my-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Mic className="w-3.5 h-3.5 animate-pulse" />
            </div>
            <div className="text-[11px]">
              <span className="font-bold text-amber-950 block">Voice Dictation Enabled</span>
              <span className="text-amber-700 text-[10px]">Supervisors can record logs in English (en-IN) or Tamil (ta-IN)</span>
            </div>
          </div>
          <span className="text-[10px] font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full shrink-0">
            ₹0 Cost AI
          </span>
        </div>

        {/* Recent Work Reports */}
        <div className="space-y-2">
          {recentReports.length === 0 ? (
            <div className="py-6 text-center text-xs text-neutral-400">
              No daily reports recorded yet.
            </div>
          ) : (
            recentReports.slice(0, 4).map((r) => {
              const hasDelay = !!r.delaysEncountered;
              const photoCount = (r.photoUrls || []).length;

              return (
                <div
                  key={r._id || r.id}
                  onClick={() => navigate(`/daily-reports/${r._id || r.id}`)}
                  className="p-3 rounded-xl bg-neutral-50/60 hover:bg-neutral-100/70 border border-neutral-100 hover:border-neutral-200 transition-all cursor-pointer flex items-start justify-between gap-3 group"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-xs text-neutral-900 group-hover:text-amber-700 transition-colors">
                        {r.projectId?.title || 'Painting Site'}
                      </span>
                      <span className="text-neutral-300">•</span>
                      <span className="text-[11px] font-medium text-neutral-500">
                        {r.supervisorId?.name || 'Supervisor'}
                      </span>
                    </div>

                    <p className="text-[11px] text-neutral-600 line-clamp-1 mt-1 font-normal">
                      {r.workCompletedSummary}
                    </p>

                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-neutral-400">
                      <span>{formatDate(r.workDate)}</span>
                      <span>•</span>
                      <span>{r.hoursWorked || 8} hrs</span>
                      {photoCount > 0 && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-0.5 text-neutral-600 font-medium">
                            <Camera className="w-3 h-3 text-neutral-500" />
                            {photoCount} photos
                          </span>
                        </>
                      )}
                      {hasDelay && (
                        <span className="inline-flex items-center gap-0.5 text-rose-600 font-bold ml-auto">
                          <AlertTriangle className="w-3 h-3 text-rose-500 shrink-0" />
                          Delay logged
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 self-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      r.status === 'Approved'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : r.status === 'Rejected'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {r.status}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Footer Action */}
      <div className="pt-3 mt-3 border-t border-neutral-100 flex items-center justify-between">
        <span className="text-[11px] text-neutral-400 font-medium">Site execution & photos</span>
        <button
          onClick={() => navigate('/daily-reports')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-black text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Submit Report</span>
        </button>
      </div>
    </div>
  );
};

