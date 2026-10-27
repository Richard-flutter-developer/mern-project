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
      title: 'Total Sales',
      value: formatVal(metrics.monthRevenueCollected, '$54,890'),
      trend: '+12.5% This month',
      trendPositive: true,
    },
    {
      title: 'Orders',
      value: formatVal(metrics.activeProjects ? `${metrics.activeProjects} Active` : null, '1,429'),
      trend: '+8.2% This month',
      trendPositive: true,
    },
    {
      title: 'Average Order Value',
      value: formatVal(metrics.estimatedProfitOnActive, '$38.42'),
      trend: '+3.1% This month',
      trendPositive: true,
    },
    {
      title: 'Returning Customers',
      value: metrics.conversionRate ? `${metrics.conversionRate}%` : '68%',
      trend: '+2.4% This month',
      trendPositive: true,
    },
    {
      title: 'Cart Abandonment',
      value: metrics.outstandingReceivables ? formatINR(metrics.outstandingReceivables) : '23.8%',
      trend: '-1.8% This month',
      trendPositive: false,
    },
    {
      title: 'Product Views',
      value: formatVal(metrics.enquiriesMonth ? `${metrics.enquiriesMonth * 120} views` : null, '45,210'),
      trend: '+15.3% This month',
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
