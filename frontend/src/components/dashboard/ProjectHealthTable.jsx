import React from 'react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../common/StatusBadge';
import { formatINR, formatDate } from '../../utils/formatters';
import { ArrowUpRight, AlertCircle } from 'lucide-react';

export const ProjectHealthTable = ({ projects = [] }) => {
  if (projects.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center text-slate-500 text-sm">
        No active projects currently running.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Active Projects & Profitability Monitoring
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time tracking of budget vs actual spending, completion progress, and delay risks
          </p>
        </div>
        <Link
          to="/projects"
          className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
        >
          <span>All Projects</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700 uppercase tracking-wider">
            <tr>
              <th className="px-5 py-3">Project / Site</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Progress</th>
              <th className="px-4 py-3">Agreed Revenue</th>
              <th className="px-4 py-3">Budgeted Cost</th>
              <th className="px-4 py-3">Actual Spent</th>
              <th className="px-4 py-3">Est. Profit</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {projects.map((p) => {
              const estProfit = (p.agreedAmount || 0) - (p.totalSpent || 0);
              const isOverBudget = (p.totalSpent || 0) > (p.budgetAmount || 0);

              return (
                <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-4">
                    <div className="font-bold text-slate-900">{p.title}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span className="font-semibold text-slate-700">{p.projectNumber}</span>
                      <span>•</span>
                      <span>{p.area}</span>
                      <span>•</span>
                      <span>Target: {formatDate(p.expectedCompletionDate)}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap min-w-[140px]">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
                      <span>{p.progressPercentage || 0}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          p.status === 'Delayed'
                            ? 'bg-rose-500'
                            : p.progressPercentage >= 80
                            ? 'bg-emerald-500'
                            : 'bg-brand-500'
                        }`}
                        style={{ width: `${p.progressPercentage || 0}%` }}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap font-bold text-slate-900">
                    {formatINR(p.agreedAmount)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-slate-600 text-xs">
                    {formatINR(p.budgetAmount)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="font-bold text-slate-900">{formatINR(p.totalSpent)}</div>
                    {isOverBudget && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 mt-0.5">
                        <AlertCircle className="w-3 h-3" />
                        Over budget
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span
                      className={`font-bold text-xs ${
                        estProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {formatINR(estProfit)}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-right">
                    <Link
                      to={`/projects/${p.id}`}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                    >
                      View 360°
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
