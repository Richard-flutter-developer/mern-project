import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendLabel,
  trendPositive = true,
  link,
  colorScheme = 'slate',
  variant,
  className = '',
}) => {
  const scheme = variant || colorScheme || 'slate';

  const colorMap = {
    slate: 'bg-slate-100 text-slate-700 border-slate-200/60',
    brand: 'bg-brand-50 text-brand-700 border-brand-200/60',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
    rose: 'bg-rose-50 text-rose-700 border-rose-200/60',
    amber: 'bg-amber-50 text-amber-700 border-amber-200/60',
    sky: 'bg-sky-50 text-sky-700 border-sky-200/60',
  };

  const cardContent = (
    <div
      className={`bg-white rounded-2xl p-4.5 sm:p-5 border border-slate-200/80 shadow-xs hover:shadow-card transition-all duration-200 group flex flex-col justify-between ${
        link ? 'cursor-pointer hover:border-slate-300' : ''
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-500 tracking-tight">
          {title}
        </span>
        {Icon && (
          <div
            className={`w-8.5 h-8.5 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
              colorMap[scheme] || colorMap.slate
            }`}
          >
            <Icon className="w-4 h-4 stroke-[2.2]" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="flex items-baseline justify-between gap-2">
          <div className="text-2xl font-bold text-slate-900 tracking-tight font-sans">
            {value}
          </div>
          {trend && (
            <div
              className={`flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${
                trendPositive
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                  : 'bg-rose-50 text-rose-700 border border-rose-200/60'
              }`}
            >
              {trendPositive ? (
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
              )}
              {trend}
            </div>
          )}
        </div>

        {(subtitle || trendLabel) && (
          <div className="mt-1 text-xs text-slate-500 flex items-center justify-between gap-2 truncate">
            {subtitle && <span className="truncate">{subtitle}</span>}
            {trendLabel && (
              <span className="text-slate-400 shrink-0 text-[11px]">{trendLabel}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );

  if (link) {
    return <Link to={link}>{cardContent}</Link>;
  }

  return cardContent;
};
