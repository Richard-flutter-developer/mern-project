import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StatusBadge } from '../common/StatusBadge';
import { formatINR, formatDate } from '../../utils/formatters';
import { ArrowUpRight, AlertCircle, Briefcase, ChevronDown, Plus, CheckCircle2 } from 'lucide-react';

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4.5 border-b border-neutral-100">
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

        {/* Status Dropdown Filter & Actions */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="relative">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="text-xs font-semibold rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-800 py-1.5 pl-3 pr-8 shadow-2xs appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition-all"
            >
              <option value="all">All Sites ({projects.length})</option>
              <option value="delayed">At Risk / Delayed</option>
              <option value="inprogress">In Progress</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <Link
            to="/projects"
            className="text-xs font-semibold text-neutral-700 hover:text-neutral-900 flex items-center gap-1 pl-2 border-l border-neutral-200"
          >
            <span>All Projects</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="p-8 text-center text-xs text-neutral-400">
          No active projects match the selected filter.
        </div>
      ) : (
        <div className="overflow-x-auto touch-pan-x overscroll-x-contain scrollbar-thin">
          <table className="w-full text-left text-xs text-neutral-700 border-collapse">
            <thead className="bg-[#18191B] border-b border-neutral-800 text-[11px] font-bold text-white uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5 text-white font-bold text-center w-14">S.No</th>
                <th className="px-5 py-3.5 text-white font-bold">Site & Client</th>
                <th className="px-3.5 py-3.5 text-white font-bold">Status</th>
                <th className="px-3.5 py-3.5 text-white font-bold min-w-[120px]">Progress</th>
                <th className="px-3.5 py-3.5 text-white font-bold text-right">Agreed Value</th>
                <th className="px-3.5 py-3.5 text-white font-bold text-right">Actual Spent</th>
                <th className="px-3.5 py-3.5 text-white font-bold text-right">Est. Margin</th>
                <th className="px-4 py-3.5 text-white font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-normal">
              {filteredProjects.map((p, idx) => {
                const estProfit = (p.agreedAmount || 0) - (p.totalSpent || 0);
                const isOverBudget = (p.totalSpent || 0) > (p.budgetAmount || 0);

                return (
                  <tr
                    key={p.id || p._id}
                    onClick={() => navigate(`/projects/${p.id || p._id}`)}
                    title="Click row to view project contract details"
                    className="hover:bg-neutral-50/90 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 text-center font-mono text-neutral-500 font-semibold text-[11px] w-14">
                      {idx + 1}
                    </td>
                    <td className="px-5 py-3">
                      <div className="font-bold text-neutral-900 truncate max-w-[200px] sm:max-w-[260px]">
                        {p.title}
                      </div>
                      <div className="text-[11px] text-neutral-400 flex items-center gap-1.5 mt-0.5">
                        <span className="font-semibold text-neutral-600 font-mono">
                          {p.projectNumber}
                        </span>
                        <span>•</span>
                        <span>{p.clientName || 'Client'}</span>
                        <span>•</span>
                        <span>{p.area || 'Trichy'}</span>
                      </div>
                    </td>

                    <td className="px-3.5 py-3 whitespace-nowrap">
                      <StatusBadge status={p.status} size="xs" />
                    </td>

                    <td className="px-3.5 py-3 whitespace-nowrap">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-neutral-700 mb-1">
                        <span>{p.progressPercentage || 0}%</span>
                      </div>
                      <div className="w-full bg-neutral-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            p.status === 'Delayed'
                              ? 'bg-rose-500'
                              : p.progressPercentage >= 80
                              ? 'bg-emerald-500'
                              : 'bg-neutral-900'
                          }`}
                          style={{ width: `${Math.min(100, p.progressPercentage || 0)}%` }}
                        />
                      </div>
                    </td>

                    <td className="px-3.5 py-3 whitespace-nowrap text-right font-bold text-neutral-800 font-sans">
                      {formatINR(p.agreedAmount)}
                    </td>

                    <td className="px-3.5 py-3 whitespace-nowrap text-right">
                      <div className="font-bold text-neutral-800 font-sans">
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
                      <div
                        className={`font-bold font-sans ${
                          estProfit < 0 ? 'text-rose-600' : 'text-emerald-700'
                        }`}
                      >
                        {formatINR(estProfit)}
                      </div>
                      <span className="text-[10px] text-neutral-400">
                        {p.agreedAmount > 0
                          ? `${Math.round((estProfit / p.agreedAmount) * 100)}% Margin`
                          : '0%'}
                      </span>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-700 hover:text-black">
                        <span>Open</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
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
