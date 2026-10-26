import React from 'react';
import { ChevronDown } from 'lucide-react';

export const Select = React.forwardRef(
  (
    {
      label,
      options = [],
      children,
      error,
      helperText,
      className = '',
      required = false,
      placeholder = 'Select an option',
      size = 'md',
      id,
      ...props
    },
    ref
  ) => {
    const selectId = id || props.name || Math.random().toString(36).substring(7);

    const sizes = {
      sm: 'py-1.5 text-xs',
      md: 'py-2 text-xs font-normal',
      lg: 'py-2.5 text-sm',
    };

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            {label} {required && <span className="text-rose-500 font-bold">*</span>}
          </label>
        )}
        <div className="relative rounded-xl">
          <select
            ref={ref}
            id={selectId}
            className={`block w-full rounded-xl border appearance-none text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-0 transition-all pl-3.5 pr-9 bg-white ${
              sizes[size] || sizes.md
            } ${
              error
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20 bg-rose-50/20'
                : 'border-slate-200/90 hover:border-slate-300 focus:border-brand-600 focus:ring-brand-500/20'
            } ${className}`}
            {...props}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {children
              ? children
              : options.map((opt) => {
                  const value = typeof opt === 'object' ? opt.value : opt;
                  const optLabel = typeof opt === 'object' ? opt.label : opt;
                  return (
                    <option key={value} value={value}>
                      {optLabel}
                    </option>
                  );
                })}
          </select>
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
        {error && <p className="mt-1 text-[11px] font-medium text-rose-600">{error}</p>}
        {helperText && !error && (
          <p className="mt-1 text-[11px] text-slate-400">{helperText}</p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
