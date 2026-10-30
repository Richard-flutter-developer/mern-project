import React from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  ArrowUpRight,
  Briefcase,
  FileText,
  Package,
  Users,
  IndianRupee,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export const MetricsGrid = ({ metrics = {}, workforce = {} }) => {
  const cards = [
    {
      title: 'Month Cashflow Collected',
      category: 'Finance & Inflows',
      value: formatINR(metrics.monthRevenueCollected || 0),
      trend: `${formatINR(metrics.outstandingReceivables || 0)} pending receivables`,
      to: '/invoices',
      icon: IndianRupee,
      accentColor: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      isWarning: false,
    },
    {
      title: 'Active Painting Contracts',
      category: 'Projects & Execution',
      value: `${metrics.activeProjects ?? 0} Sites Active`,
      trend: (metrics.delayedProjectsCount || 0) > 0
        ? `${metrics.delayedProjectsCount} site(s) delayed or at risk`
        : 'All contracts running on schedule',
      to: '/projects',
      icon: Briefcase,
      accentColor: (metrics.delayedProjectsCount || 0) > 0
        ? 'text-rose-700 bg-rose-50 border-rose-200'
        : 'text-indigo-700 bg-indigo-50 border-indigo-200',
      isWarning: (metrics.delayedProjectsCount || 0) > 0,
    },
    {
      title: 'Contract Gross Margin Yield',
      category: 'P&L Profitability',
      value: formatINR(metrics.estimatedProfitOnActive || 0),
      trend: `${metrics.conversionRate || 0}% lead conversion rate`,
      to: '/reports',
      icon: TrendingUp,
      accentColor: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      isWarning: false,
    },
    {
      title: 'Quotations & Proposals',
      category: 'Commercial Pipeline',
      value: formatINR(metrics.quotationPipelineValue || 0),
      trend: `${metrics.pendingQuotesCount || 0} proposals awaiting client acceptance`,
      to: '/quotations',
      icon: FileText,
      accentColor: 'text-blue-700 bg-blue-50 border-blue-200',
      isWarning: false,
    },
    {
      title: 'Godown Stock Valuation',
      category: 'Inventory & Supplies',
      value: formatINR(metrics.totalStockValue || 0),
      trend: (metrics.lowStockCount || 0) > 0
        ? `${metrics.lowStockCount} item(s) below reorder level`
        : 'Sufficient paint stock on hand',
      to: '/inventory',
      icon: Package,
      accentColor: (metrics.lowStockCount || 0) > 0
        ? 'text-amber-700 bg-amber-50 border-amber-200'
        : 'text-purple-700 bg-purple-50 border-purple-200',
      isWarning: (metrics.lowStockCount || 0) > 0,
    },
    {
      title: 'Saturday Payroll Liability',
      category: 'Workforce & Wages',
      value: formatINR(workforce.estimatedWeeklyPayroll || 0),
      trend: `${workforce.workersDeployedToday ?? metrics.workersDeployedToday ?? 0} of ${workforce.totalActiveWorkers ?? metrics.totalActiveWorkers ?? 0} crew deployed today`,
      to: '/payroll',
      icon: Users,
      accentColor: 'text-amber-700 bg-amber-50 border-amber-200',
      isWarning: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((card, idx) => {
        const IconComponent = card.icon;
        return (
          <Link
            key={idx}
            to={card.to}
            className="group bg-white rounded-2xl p-5 border border-neutral-100/90 shadow-card-clean hover:shadow-card-hover hover:border-neutral-200 transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                  {card.category}
                </span>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center border ${card.accentColor} transition-transform group-hover:scale-105`}>
                  <IconComponent className="w-4 h-4 stroke-[2.2]" />
                </div>
              </div>

              <h3 className="text-xs font-semibold text-neutral-600 mt-2">
                {card.title}
              </h3>

              <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight my-2 font-sans">
                {card.value}
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs">
              <span className={`inline-flex items-center gap-1 font-semibold truncate ${
                card.isWarning ? 'text-rose-600' : 'text-neutral-500 group-hover:text-neutral-700'
              }`}>
                {card.isWarning ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                )}
                <span className="truncate">{card.trend}</span>
              </span>
              <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ml-1.5" />
            </div>
          </Link>
        );
      })}
    </div>
  );
};
