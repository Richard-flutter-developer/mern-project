import React from 'react';
import {
  Briefcase,
  AlertTriangle,
  TrendingUp,
  Receipt,
  PiggyBank,
  Users2,
  Clock,
  BadgePercent,
} from 'lucide-react';
import { StatCard } from '../common/StatCard';
import { formatINR, formatPercent } from '../../utils/formatters';

export const MetricsGrid = ({ metrics = {} }) => {
  return (
    <div className="space-y-4">
      {/* Primary KPI Row: 4 High-Impact Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Active Projects */}
        <StatCard
          title="Active Projects"
          value={metrics.activeProjects ?? 0}
          subtitle={`${metrics.completedMonthProjects ?? 0} completed this month`}
          icon={Briefcase}
          variant="brand"
          link="/projects?status=In Progress"
        />

        {/* 2. Delayed / At Risk */}
        <StatCard
          title="Delayed / At Risk"
          value={metrics.delayedProjectsCount ?? 0}
          subtitle={`${metrics.approachingDeadlinesCount ?? 0} nearing completion date`}
          icon={AlertTriangle}
          variant={metrics.delayedProjectsCount > 0 ? 'rose' : 'slate'}
          trend={metrics.delayedProjectsCount > 0 ? 'Action Req.' : undefined}
          trendPositive={metrics.delayedProjectsCount === 0}
          link="/projects?delayedOnly=true"
        />

        {/* 3. Revenue Collected This Month */}
        <StatCard
          title="Revenue Collected"
          value={formatINR(metrics.monthRevenueCollected ?? 0)}
          subtitle="Verified client receipts"
          icon={TrendingUp}
          variant="emerald"
          link="/invoices"
        />

        {/* 4. Pending Receivables */}
        <StatCard
          title="Outstanding Balance"
          value={formatINR(metrics.outstandingReceivables ?? 0)}
          subtitle="Uncollected client invoices"
          icon={Clock}
          variant={metrics.outstandingReceivables > 0 ? 'amber' : 'slate'}
          link="/invoices?status=Overdue"
        />
      </div>

      {/* Secondary Operational Row: 4 Compact Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Enquiries */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
              New Enquiries
            </p>
            <p className="text-lg font-bold text-slate-800 mt-0.5">
              {metrics.enquiriesMonth ?? 0}
            </p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
            <Users2 className="w-4 h-4" />
          </div>
        </div>

        {/* Conversion Rate */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
              Lead Win Rate
            </p>
            <p className="text-lg font-bold text-slate-800 mt-0.5">
              {formatPercent(metrics.conversionRate ?? 0)}
            </p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center">
            <BadgePercent className="w-4 h-4" />
          </div>
        </div>

        {/* Monthly Expenses */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
              Expenses MTD
            </p>
            <p className="text-lg font-bold text-slate-800 mt-0.5">
              {formatINR(metrics.monthExpenses ?? 0)}
            </p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
            <Receipt className="w-4 h-4" />
          </div>
        </div>

        {/* Est. Active Profit */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
              Est. Gross Margin
            </p>
            <p className="text-lg font-bold text-emerald-700 mt-0.5">
              {formatINR(metrics.estimatedProfitOnActive ?? 0)}
            </p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <PiggyBank className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
};
