import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock, ArrowRight, ShieldAlert, Sparkles } from 'lucide-react';

export const AttentionAlerts = ({ items = [] }) => {
  if (!items || items.length === 0) {
    return (
      <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-4.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-emerald-900">
              Operations Running Smoothly
            </h4>
            <p className="text-xs text-emerald-700 mt-0.5">
              No urgent delays, stock outages, or pending approvals requiring immediate owner action.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-600" />
          <h3 className="text-sm font-bold text-amber-950 uppercase tracking-wider">
            Requires Owner's Immediate Attention ({items.length})
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((item, idx) => (
          <Link
            key={idx}
            to={item.link}
            className={`p-3.5 rounded-xl border flex items-center justify-between transition-all hover:scale-[1.01] ${
              item.severity === 'high'
                ? 'bg-rose-50/80 border-rose-200 text-rose-900 hover:bg-rose-100/80'
                : 'bg-white border-amber-200/80 text-amber-900 hover:bg-amber-100/50'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {item.severity === 'high' ? (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              ) : (
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              )}
              <span className="text-xs font-semibold truncate">{item.label}</span>
            </div>
            <ArrowRight className="w-4 h-4 opacity-60 ml-2 shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  );
};
