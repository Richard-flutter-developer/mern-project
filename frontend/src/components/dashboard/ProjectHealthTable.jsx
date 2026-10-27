import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StatusBadge } from '../common/StatusBadge';
import { formatINR, formatDate } from '../../utils/formatters';
import { ArrowUpRight, AlertCircle, Briefcase } from 'lucide-react';

export const ProjectHealthTable = ({ projects = [] }) => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');

  const filteredProjects = projects.filter((p) => {
    if (filter === 'delayed') return p.status === 'Delayed' || p.riskLevel === 'High';
    if (filter === 'inprogress') return p.status === 'In Progress';
    return true;
  });

  return (
    <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean overflow-hidden">
      {/* Table Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4.5 border-b border-neutral-100">
        <div>
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-neutral-800" />
            <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
              Active Contracts & Delivery Health
            </h3>
          </div>
          <p className="text-[11px] text-neutral-400 mt-0.5 font-medium">
            Timeline status, budget compliance, and profitability tracking per site
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
              filter === 'all'
                ? 'bg-neutral-900 text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100'
            }`}
          >
            All ({projects.length})
          </button>
          <button
            onClick={() => setFilter('delayed')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
              filter === 'delayed'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-neutral-500 hover:text-rose-700 hover:bg-rose-50'
            }`}
          >
            At Risk
          </button>
          <Link
            to="/projects"
            className="text-xs font-semibold text-brand-700 hover:text-brand-800 flex items-center gap-1 pl-2 border-l border-slate-200"
          >
            <span>All Projects</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-400">
          No projects match the selected filter.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3">Site & Client</th>
                <th className="px-3.5 py-3">Status</th>
                <th className="px-3.5 py-3 min-w-[120px]">Progress</th>
                <th className="px-3.5 py-3 text-right">Agreed Value</th>
                <th className="px-3.5 py-3 text-right">Actual Spent</th>
                <th className="px-3.5 py-3 text-right">Est. Margin</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredProjects.map((p) => {
                const estProfit = (p.agreedAmount || 0) - (p.totalSpent || 0);
                const isOverBudget = (p.totalSpent || 0) > (p.budgetAmount || 0);

                return (
                  <tr
                    key={p.id || p._id}
                    onClick={() => navigate(`/projects/${p.id || p._id}`)}
                    title="Click row to view project contract details"
                    className="hover:bg-neutral-50/90 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3">
                      <div className="font-bold text-slate-900 truncate max-w-[200px] sm:max-w-[260px]">
                        {p.title}
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <span className="font-semibold text-slate-600">
                          {p.projectNumber}
                        </span>
                        <span>•</span>
                        <span>{p.area || 'Trichy'}</span>
                        <span>•</span>
                        <span>Due: {formatDate(p.expectedCompletionDate)}</span>
                      </div>
                    </td>

                    <td className="px-3.5 py-3 whitespace-nowrap">
                      <StatusBadge status={p.status} size="xs" />
                    </td>

                    <td className="px-3.5 py-3 whitespace-nowrap">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 mb-1">
                        <span>{p.progressPercentage || 0}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            p.status === 'Delayed'
                              ? 'bg-rose-500'
                              : p.progressPercentage >= 80
                              ? 'bg-emerald-500'
                              : 'bg-brand-600'
                          }`}
                          style={{ width: `${Math.min(100, p.progressPercentage || 0)}%` }}
                        />
                      </div>
                    </td>

                    <td className="px-3.5 py-3 whitespace-nowrap text-right font-bold text-slate-800">
                      {formatINR(p.agreedAmount)}
                    </td>

                    <td className="px-3.5 py-3 whitespace-nowrap text-right">
                      <div className="font-bold text-slate-800">
                        {formatINR(p.totalSpent)}
                      </div>
                      {isOverBudget && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-rose-600">
                          <AlertCircle className="w-3 h-3" />
                          Over Budget
                        </span>
                      )}
                    </td>

                    <td className="px-3.5 py-3 whitespace-nowrap text-right">
                      <span
                        className={`font-bold text-xs ${
                          estProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {formatINR(estProfit)}
                      </span>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <Link
                        to={`/projects/${p.id || p._id}`}
                        className="inline-flex items-center px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-xs"
                      >
                        Workspace
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
