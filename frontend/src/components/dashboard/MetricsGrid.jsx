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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Active Projects */}
      <StatCard
        title="Active Projects"
        value={metrics.activeProjects ?? 0}
        subtitle={`${metrics.completedMonthProjects ?? 0} completed this month`}
        icon={Briefcase}
        colorScheme="slate"
        link="/projects?status=In Progress"
      />

      {/* 2. Delayed Projects */}
      <StatCard
        title="Delayed / At Risk"
        value={metrics.delayedProjectsCount ?? 0}
        subtitle={`${metrics.approachingDeadlinesCount ?? 0} approaching deadline`}
        icon={AlertTriangle}
        colorScheme={metrics.delayedProjectsCount > 0 ? 'rose' : 'slate'}
        link="/projects?delayedOnly=true"
      />

      {/* 3. Revenue Collected This Month */}
      <StatCard
        title="Collected This Month"
        value={formatINR(metrics.monthRevenueCollected ?? 0)}
        subtitle="Verified customer receipts"
        icon={TrendingUp}
        colorScheme="emerald"
        link="/invoices"
      />

      {/* 4. Expenses This Month */}
      <StatCard
        title="Expenses This Month"
        value={formatINR(metrics.monthExpenses ?? 0)}
        subtitle="Materials, wages & overheads"
        icon={Receipt}
        colorScheme="brand"
        link="/expenses"
      />

      {/* 5. Estimated Profit on Active */}
      <StatCard
        title="Est. Active Project Profit"
        value={formatINR(metrics.estimatedProfitOnActive ?? 0)}
        subtitle="Agreed revenue minus actual expenses"
        icon={PiggyBank}
        colorScheme="emerald"
        link="/reports"
      />

      {/* 6. Outstanding Receivables */}
      <StatCard
        title="Pending Receivables"
        value={formatINR(metrics.outstandingReceivables ?? 0)}
        subtitle="Unpaid customer invoice balances"
        icon={Clock}
        colorScheme="rose"
        link="/invoices?status=Overdue"
      />

      {/* 7. New Enquiries This Month */}
      <StatCard
        title="New Leads This Month"
        value={metrics.enquiriesMonth ?? 0}
        subtitle="Customer inquiries recorded"
        icon={Users2}
        colorScheme="sky"
        link="/leads"
      />

      {/* 8. Conversion Rate */}
      <StatCard
        title="Lead Conversion Rate"
        value={formatPercent(metrics.conversionRate ?? 0)}
        subtitle="Won inquiries ratio"
        icon={BadgePercent}
        colorScheme="brand"
        link="/leads"
      />
    </div>
  );
};
