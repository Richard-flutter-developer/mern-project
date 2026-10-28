import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export const MetricsGrid = ({ metrics = {} }) => {
  const formatVal = (val, fallback) => {
    if (val !== undefined && val !== null && val !== 0) {
      if (typeof val === 'number') {
        return val >= 1000 ? formatINR(val) : val.toLocaleString();
      }
      return val;
    }
    return fallback;
  };

  const cards = [
    {
      title: 'Month Revenue Collected',
      value: formatVal(metrics.monthRevenueCollected, '₹0'),
      trend: '+12.5% vs last month',
      trendPositive: true,
    },
    {
      title: 'Active Painting Sites',
      value: `${metrics.activeProjects ?? 0} Active`,
      trend: `${metrics.delayedProjectsCount ?? 0} delayed / at risk`,
      trendPositive: (metrics.delayedProjectsCount || 0) === 0,
    },
    {
      title: 'Projected Site Margin',
      value: formatVal(metrics.estimatedProfitOnActive, '₹0'),
      trend: 'Contract gross profitability',
      trendPositive: (metrics.estimatedProfitOnActive || 0) >= 0,
    },
    {
      title: 'Lead Conversion Rate',
      value: `${metrics.conversionRate ?? 0}%`,
      trend: `${metrics.enquiriesMonth ?? 0} Trichy enquiries this month`,
      trendPositive: true,
    },
    {
      title: 'Outstanding Receivables',
      value: formatVal(metrics.outstandingReceivables, '₹0'),
      trend: 'Pending milestone invoices',
      trendPositive: false,
    },
    {
      title: 'Site Expenses This Month',
      value: formatVal(metrics.monthExpenses, '₹0'),
      trend: 'Materials, daily wages & logistics',
      trendPositive: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((card, idx) => (
        <div
          key={idx}
          className="bg-white rounded-2xl p-5 border border-neutral-100/90 shadow-card-clean hover:shadow-card-hover transition-all duration-200"
        >
          <p className="text-xs font-medium text-neutral-500">
            {card.title}
          </p>

          <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight my-2 font-sans">
            {card.value}
          </div>

          <div className="flex items-center gap-1 text-xs">
            {card.trendPositive ? (
              <span className="inline-flex items-center gap-0.5 text-emerald-600 font-semibold">
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
                {card.trend}
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 text-rose-500 font-semibold">
                <ArrowDownRight className="w-3.5 h-3.5 stroke-[2.5]" />
                {card.trend}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
