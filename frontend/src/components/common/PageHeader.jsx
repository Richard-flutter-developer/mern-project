import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export const PageHeader = ({
  title,
  subtitle,
  breadcrumbs = [],
  badge,
  actions,
  action,
  className = '',
}) => {
  const actionItems = actions || action;
  return (
    <div className={`mb-5 sm:mb-8 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <div className="min-w-0">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="flex items-center gap-1.5 text-xs text-slate-400 mb-1.5 overflow-x-auto scrollbar-none py-0.5">
            <Link to="/" className="hover:text-slate-700 transition-colors shrink-0">
              Home
            </Link>
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={idx}>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                {crumb.to ? (
                  <Link to={crumb.to} className="hover:text-slate-700 transition-colors shrink-0 truncate max-w-[140px] sm:max-w-none">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="font-semibold text-slate-600 shrink-0 truncate max-w-[140px] sm:max-w-none">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-900">
            {title}
          </h1>
          {badge && <div>{badge}</div>}
        </div>

        {subtitle && (
          <p className="text-xs text-neutral-500 mt-1 max-w-2xl font-medium leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      {actionItems && (
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 flex-wrap w-full sm:w-auto">
          {actionItems}
        </div>
      )}
    </div>
  );
};
