import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HardHat, ArrowUpRight, Wallet, UserCheck, Calendar } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export const WorkforceCard = ({ workforce = {} }) => {
  const navigate = useNavigate();
  const {
    totalActiveWorkers = 0,
    workersDeployedToday = 0,
    presentToday = 0,
    halfDayToday = 0,
    absentToday = 0,
    todayAttendance = [],
    estimatedWeeklyPayroll = 0,
  } = workforce;

  return (
    <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-4 sm:p-5 flex flex-col justify-between h-full">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-neutral-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-800 shrink-0">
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

        {/* Saturday Payroll Accrued Banner */}
        <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 my-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider block">
                Saturday Payroll Liability
              </span>
              <span className="text-sm font-extrabold text-amber-950 font-sans block mt-0.5">
                {formatINR(estimatedWeeklyPayroll)} accrued this week
              </span>
            </div>
          </div>
          <Link
            to="/payroll"
            className="text-[11px] font-bold text-amber-800 hover:text-amber-950 bg-white/80 hover:bg-white px-2.5 py-1 rounded-lg border border-amber-200 transition-colors shrink-0 shadow-2xs"
          >
            View Payroll
          </Link>
        </div>

        {/* Attendance Metric Chips */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="bg-emerald-50/60 border border-emerald-300/40 rounded-xl p-2.5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Present</p>
            <p className="text-base font-extrabold text-emerald-900 mt-0.5 font-sans">{presentToday}</p>
          </div>
          <div className="bg-amber-50/60 border border-amber-200/60 rounded-xl p-2.5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Half Day</p>
            <p className="text-base font-extrabold text-amber-900 mt-0.5 font-sans">{halfDayToday}</p>
          </div>
          <div className="bg-rose-50/60 border border-rose-200/60 rounded-xl p-2.5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-800">Absent</p>
            <p className="text-base font-extrabold text-rose-900 mt-0.5 font-sans">{absentToday}</p>
          </div>
        </div>

        {/* Active Deployments Roster Preview */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
            Today's Field Deployments
          </p>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5 scrollbar-none">
            {todayAttendance.length === 0 ? (
              <p className="text-xs text-neutral-400 py-4 text-center">
                No worker attendance logged yet for today.
              </p>
            ) : (
              todayAttendance.map((att, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2 rounded-xl bg-neutral-50 border border-neutral-100 text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="font-bold text-neutral-900 truncate">
                        {att.workerId?.name || 'Worker'}
                      </span>
                      <span className="text-[11px] text-neutral-400 shrink-0">
                        • {att.workerId?.trade || att.workerId?.skillCategory || 'Painter'}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                      Site: {att.projectId?.title || 'Trichy Central Godown'}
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

      {/* Footer Action */}
      <div className="pt-3 mt-3 border-t border-neutral-100 flex items-center justify-between">
        <span className="text-[11px] text-neutral-400 font-medium">Daily wage settlements</span>
        <button
          onClick={() => navigate('/attendance')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-black text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>Mark Attendance</span>
        </button>
      </div>
    </div>
  );
};
