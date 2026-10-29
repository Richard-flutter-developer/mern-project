import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock, ArrowRight, ShieldAlert, CheckCircle2 } from 'lucide-react';

export const AttentionAlerts = ({ items = [] }) => {
  if (!items || items.length === 0) {
    return (
      <div className="bg-emerald-50/50 border border-emerald-300/40 rounded-2xl p-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-100/80 flex items-center justify-center text-emerald-700 shrink-0">
            <CheckCircle2 className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-emerald-950">
              Operations Healthy & On Track
            </h4>
            <p className="text-[11px] text-emerald-700 mt-0.5">
              Zero critical project delays, material stockouts, or unverified work reports right now.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-amber-200/80 rounded-2xl p-4 sm:p-5 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
            <ShieldAlert className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Immediate Owner Attention Feed ({items.length})
            </h3>
            <p className="text-[11px] text-slate-500">
              Critical issues affecting deadlines, client payments, and site materials
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {items.map((item, idx) => {
          const isHigh = item.severity === 'high';
          return (
            <Link
              key={idx}
              to={item.link}
              className={`p-3 rounded-xl border flex items-center justify-between transition-all hover:shadow-xs group ${
                isHigh
                  ? 'bg-rose-50/50 border-rose-200/80 text-rose-950 hover:bg-rose-50'
                  : 'bg-amber-50/40 border-amber-200/70 text-amber-950 hover:bg-amber-50/70'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {isHigh ? (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                ) : (
                  <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                )}
                <span className="text-xs font-semibold truncate leading-tight">
                  {item.label}
                </span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
            </Link>
          );
        })}
      </div>
    </div>
  );
};
