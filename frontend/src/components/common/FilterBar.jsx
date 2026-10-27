import React from 'react';
import { Search, X, RotateCcw } from 'lucide-react';

export const FilterBar = ({
  search,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  statusFilter,
  onStatusChange,
  statusOptions = [],
  children,
  onReset,
  className = '',
}) => {
  const hasActiveFilters = Boolean(
    (search && search.trim() !== '') ||
      (statusFilter && statusFilter !== '' && statusFilter !== 'all')
  );

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 p-3 sm:p-4 shadow-xs mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${className}`}
    >
      {/* Search Input & Custom filters */}
      <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search || ''}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-slate-200/90 bg-slate-50/50 hover:bg-white focus:bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition-all"
          />
          {search && (
            <button
              onClick={() => onSearchChange && onSearchChange('')}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Extra filters slot */}
        {children && <div className="flex items-center gap-2">{children}</div>}
      </div>

      {/* Quick Status Pills */}
      {statusOptions.length > 0 && (
        <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          {statusOptions.map((opt) => {
            const val = typeof opt === 'object' ? opt.value : opt;
            const label = typeof opt === 'object' ? opt.label : opt;
            const count = typeof opt === 'object' ? opt.count : undefined;
            const isSelected = (statusFilter || 'all') === val;

            return (
              <button
                key={val}
                onClick={() => onStatusChange && onStatusChange(val)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-neutral-900 text-white shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 bg-transparent'
                }`}
              >
                <span>{label}</span>
                {count !== undefined && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      isSelected
                        ? 'bg-neutral-800 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}

          {onReset && hasActiveFilters && (
            <button
              onClick={onReset}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors ml-1"
              title="Reset all filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
