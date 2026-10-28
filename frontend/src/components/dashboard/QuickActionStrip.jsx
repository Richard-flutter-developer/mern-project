import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export const QuickActionStrip = () => {
  const quickActions = [
    {
      title: 'New Quotation Estimate',
      description: 'Prepare custom multi-surface painting quote.',
      to: '/quotations',
      bgClass: 'bg-[#edf5ff] hover:bg-[#e4efff] border-[#d8e6fd] hover:border-[#c5dcfa]',
      accentClass: 'text-[#1d4ed8]',
    },
    {
      title: 'Daily Work Report',
      description: 'Submit evening work summary, sq ft & photo logs.',
      to: '/daily-reports',
      bgClass: 'bg-[#fff7ed] hover:bg-[#ffedd5] border-[#ffedd5] hover:border-[#fed7aa]',
      accentClass: 'text-[#c2410c]',
    },
    {
      title: 'Site Muster Roll',
      description: 'Clock worker attendance & daily site assignments.',
      to: '/attendance',
      bgClass: 'bg-[#f0fdf4] hover:bg-[#dcfce7] border-[#dcfce7] hover:border-[#bbf7d0]',
      accentClass: 'text-[#15803d]',
    },
    {
      title: 'Material Issue & Stock',
      description: 'Dispatch godown inventory or review low stock.',
      to: '/inventory',
      bgClass: 'bg-[#faf5ff] hover:bg-[#f3e8ff] border-[#f3e8ff] hover:border-[#e9d5ff]',
      accentClass: 'text-[#7e22ce]',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {quickActions.map((action, idx) => (
        <Link
          key={idx}
          to={action.to}
          className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between group ${action.bgClass}`}
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs sm:text-sm font-bold text-neutral-900 group-hover:text-black tracking-tight">
              {action.title}
            </span>
            <ArrowUpRight className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${action.accentClass}`} />
          </div>
          <p className="text-[11px] text-neutral-500 mt-1 leading-normal font-medium">
            {action.description}
          </p>
        </Link>
      ))}
    </div>
  );
};
