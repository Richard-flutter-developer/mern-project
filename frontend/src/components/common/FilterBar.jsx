import React, { useState, useRef, useEffect } from 'react';
import { Search, X, RotateCcw, Filter, ChevronDown, Check } from 'lucide-react';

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
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const hasActiveFilters = Boolean(
    (search && search.trim() !== '') ||
      (statusFilter && statusFilter !== '' && statusFilter !== 'all')
  );

  // Close dropdown on outside click or escape
  useEffect(() => {
    if (!isDropdownOpen) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDropdownOpen]);

  // Find active option details
  const currentVal = statusFilter || 'all';
  const selectedOption = statusOptions.find((opt) => {
    const val = typeof opt === 'object' ? opt.value : opt;
    return val === currentVal || (currentVal === 'all' && val === '');
  }) || statusOptions[0];

  const selectedLabel = typeof selectedOption === 'object' ? selectedOption.label : selectedOption;
  const isSelectedFiltered = Boolean(statusFilter && statusFilter !== '' && statusFilter !== 'all');

  return (
    <div
      className={`bg-white rounded-2xl border border-neutral-200/90 p-3 sm:p-4 shadow-xs mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${className}`}
    >
      {/* Search Input & Custom filters */}
      <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        {onSearchChange && (
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search || ''}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-neutral-200 bg-neutral-50/50 hover:bg-white focus:bg-white text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition-all shadow-2xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange && onSearchChange('')}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Extra filters slot */}
        {children && <div className="flex items-center gap-2 flex-wrap">{children}</div>}
      </div>

      {/* Status Dropdown Filter */}
      {statusOptions.length > 0 && (
        <div className="flex items-center gap-2 self-start lg:self-auto shrink-0">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border shadow-2xs select-none ${
                isSelectedFiltered
                  ? 'bg-neutral-900 text-white border-neutral-900 shadow-sm'
                  : 'bg-white hover:bg-neutral-50 text-neutral-800 border-neutral-200/90'
              }`}
            >
              <Filter className={`w-3.5 h-3.5 shrink-0 ${isSelectedFiltered ? 'text-white' : 'text-neutral-500'}`} />
              <span className="truncate max-w-[160px] sm:max-w-[200px]">
                {selectedLabel || 'Filter Status'}
              </span>
              {selectedOption && typeof selectedOption === 'object' && selectedOption.count !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    isSelectedFiltered ? 'bg-neutral-800 text-white' : 'bg-neutral-100 text-neutral-600'
                  }`}
                >
                  {selectedOption.count}
                </span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                  isDropdownOpen ? 'rotate-180' : ''
                } ${isSelectedFiltered ? 'text-white' : 'text-neutral-400'}`}
              />
            </button>

            {/* Dropdown Menu Popover */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-60 rounded-2xl bg-white border border-neutral-200/90 shadow-dropdown p-1.5 z-40 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1.5 text-[10px] font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-100 mb-1 flex items-center justify-between">
                  <span>Filter by Status</span>
                  {isSelectedFiltered && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onStatusChange && onStatusChange(statusOptions[0]?.value ?? 'all');
                        setIsDropdownOpen(false);
                      }}
                      className="text-[10px] text-neutral-500 hover:text-neutral-900 font-semibold"
                    >
                      Reset
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto space-y-0.5">
                  {statusOptions.map((opt) => {
                    const val = typeof opt === 'object' ? opt.value : opt;
                    const label = typeof opt === 'object' ? opt.label : opt;
                    const count = typeof opt === 'object' ? opt.count : undefined;
                    const isSelected =
                      (statusFilter || 'all') === val ||
                      (statusFilter === '' && (val === 'all' || val === ''));

                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          onStatusChange && onStatusChange(val);
                          setIsDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-left transition-colors ${
                          isSelected
                            ? 'bg-neutral-900 text-white font-semibold'
                            : 'text-neutral-700 hover:bg-neutral-100/80 hover:text-neutral-900'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {isSelected ? (
                            <Check className="w-3.5 h-3.5 text-white shrink-0" />
                          ) : (
                            <span className="w-3.5 h-3.5 shrink-0 inline-block" />
                          )}
                          <span className="truncate">{label}</span>
                        </div>
                        {count !== undefined && (
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ml-2 ${
                              isSelected ? 'bg-neutral-800 text-white' : 'bg-neutral-100 text-neutral-500'
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {onReset && hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="p-2 text-neutral-400 hover:text-neutral-700 rounded-xl hover:bg-neutral-100 border border-transparent hover:border-neutral-200 transition-colors"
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
