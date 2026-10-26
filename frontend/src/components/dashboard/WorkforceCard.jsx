import React from 'react';
import { Link } from 'react-router-dom';
import { HardHat, Users, CheckCircle2, AlertCircle, ArrowUpRight } from 'lucide-react';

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
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-800">
            <HardHat className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Workforce & Site Deployment Today</h3>
            <p className="text-xs text-slate-500">{workersDeployedToday} of {totalActiveWorkers} workers deployed on sites</p>
          </div>
        </div>
        <Link to="/attendance" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
          <span>Attendance</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Quick Attendance Stats */}
      <div className="grid grid-cols-3 gap-2.5 my-4">
        <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3 text-center">
          <p className="text-xs font-semibold text-emerald-800">Present Full Day</p>
          <p className="text-xl font-bold text-emerald-900 mt-0.5">{presentToday}</p>
        </div>
        <div className="bg-amber-50/70 border border-amber-100 rounded-xl p-3 text-center">
          <p className="text-xs font-semibold text-amber-800">Half Day</p>
          <p className="text-xl font-bold text-amber-900 mt-0.5">{halfDayToday}</p>
        </div>
        <div className="bg-rose-50/70 border border-rose-100 rounded-xl p-3 text-center">
          <p className="text-xs font-semibold text-rose-800">Absent / Leave</p>
          <p className="text-xl font-bold text-rose-900 mt-0.5">{absentToday}</p>
        </div>
      </div>

      {/* Roster Preview */}
      <div className="mt-3">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
          Today's Site Deployments
        </p>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {todayAttendance.length === 0 ? (
            <p className="text-xs text-slate-400 py-3 text-center">No attendance logged yet for today.</p>
          ) : (
            todayAttendance.map((att, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 text-xs">
                <div>
                  <span className="font-bold text-slate-800">{att.workerId?.name || 'Worker'}</span>
                  <span className="text-slate-400 ml-1.5">({att.workerId?.trade || 'Painter'})</span>
                  <p className="text-[11px] text-slate-500 truncate max-w-[200px]">
                    Site: {att.projectId?.title || 'Trichy Central Godown'}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                    att.status === 'Present'
                      ? 'bg-emerald-100 text-emerald-800'
                      : att.status === 'Half Day'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {att.status}
                  </span>
                  {att.checkInTime && <p className="text-[10px] text-slate-400 mt-0.5">{att.checkInTime}</p>}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
