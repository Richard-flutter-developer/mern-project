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
    emerald: 'bg-emerald-50 text-emerald-800 border-emerald-300/40',
    rose: 'bg-rose-50 text-rose-700 border-rose-200/60',
    amber: 'bg-amber-50 text-amber-700 border-amber-200/60',
    sky: 'bg-blue-50 text-blue-700 border-blue-200/60',
  };

  const cardContent = (
    <div
      className={`bg-white rounded-2xl p-5 border border-neutral-100/90 shadow-card-clean hover:shadow-card-hover transition-all duration-200 group flex flex-col justify-between ${
        link ? 'cursor-pointer hover:border-neutral-200' : ''
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-neutral-500 tracking-tight">
          {title}
        </span>
        {Icon && (
          <div
            className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
              colorMap[scheme] || colorMap.slate
            }`}
          >
            <Icon className="w-4 h-4 stroke-[2.2]" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight font-sans">
          {value}
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-xs">
          {trend ? (
            <span
              className={`inline-flex items-center gap-0.5 font-semibold ${
                trendPositive ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {trendPositive ? (
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5 stroke-[2.5]" />
              )}
              {trend}
            </span>
          ) : null}

          {(subtitle || trendLabel) && (
            <span className="text-neutral-400 truncate text-[11px] font-medium">
              {subtitle || trendLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );

  if (link) {
    return <Link to={link}>{cardContent}</Link>;
  }

  return cardContent;
};
