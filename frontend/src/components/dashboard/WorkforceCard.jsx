import React from 'react';
import { Link } from 'react-router-dom';
import { HardHat, ArrowUpRight } from 'lucide-react';

export const WorkforceCard = ({ workforce = {} }) => {
  const {
    totalActiveWorkers = 0,
    workersDeployedToday = 0,
    presentToday = 0,
    halfDayToday = 0,
    absentToday = 0,
    todayAttendance = [],
  } = workforce;

  return (
    <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-4 sm:p-6">
      <div className="flex items-center justify-between pb-3.5 border-b border-neutral-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-800">
            <HardHat className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
              Site Workforce & Attendance
            </h3>
            <p className="text-[11px] text-neutral-400 font-medium">
              {workersDeployedToday} of {totalActiveWorkers} painters & helpers deployed today
            </p>
          </div>
        </div>
        <Link
          to="/attendance"
          className="text-xs font-semibold text-neutral-800 hover:text-black flex items-center gap-1"
        >
          <span>Muster Roll</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Attendance Metric Chips */}
      <div className="grid grid-cols-3 gap-2 my-3.5">
        <div className="bg-emerald-50/60 border border-emerald-300/40 rounded-xl p-2.5 text-center">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Present</p>
          <p className="text-lg font-bold text-emerald-900 mt-0.5">{presentToday}</p>
        </div>
        <div className="bg-amber-50/60 border border-amber-200/60 rounded-xl p-2.5 text-center">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Half Day</p>
          <p className="text-lg font-bold text-amber-900 mt-0.5">{halfDayToday}</p>
        </div>
        <div className="bg-rose-50/60 border border-rose-200/60 rounded-xl p-2.5 text-center">
          <p className="text-[10px] font-bold uppercase tracking-wider text-rose-800">Absent</p>
          <p className="text-lg font-bold text-rose-900 mt-0.5">{absentToday}</p>
        </div>
      </div>

      {/* Active Deployments Roster Preview */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
          Today's Field Deployments
        </p>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5 scrollbar-none">
          {todayAttendance.length === 0 ? (
            <p className="text-xs text-slate-400 py-3 text-center">
              No worker attendance marked yet today.
            </p>
          ) : (
            todayAttendance.map((att, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100 text-xs"
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="font-bold text-slate-800 truncate">
                      {att.workerId?.name || 'Worker'}
                    </span>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      • {att.workerId?.skillCategory || 'Painter'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    Site: {att.projectId?.title || 'Central Godown'}
                  </p>
                </div>
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    att.status === 'Present'
                      ? 'bg-emerald-100/80 text-emerald-800'
                      : att.status === 'Half Day'
                      ? 'bg-amber-100/80 text-amber-800'
                      : 'bg-rose-100/80 text-rose-800'
                  }`}
                >
                  {att.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
