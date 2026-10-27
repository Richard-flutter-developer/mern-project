import React from 'react';

export const Input = React.forwardRef(
  (
    {
      label,
      error,
      helperText,
      icon: Icon,
      rightIcon: RightIcon,
      onRightIconClick,
      className = '',
      required = false,
      size = 'md',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || props.name || Math.random().toString(36).substring(7);

    const sizes = {
      sm: 'py-1.5 text-xs',
      md: 'py-2 text-xs font-normal',
      lg: 'py-2.5 text-sm',
    };

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            {label} {required && <span className="text-rose-500 font-bold">*</span>}
          </label>
        )}
        <div className="relative rounded-xl">
          {Icon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`block w-full rounded-2xl border text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-offset-0 transition-all ${
              sizes[size] || sizes.md
            } ${Icon ? 'pl-9' : 'pl-3.5'} ${
              RightIcon ? 'pr-9' : 'pr-3.5'
            } ${
              error
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20 bg-rose-50/20'
                : 'border-neutral-200 hover:border-neutral-300 focus:border-neutral-900 focus:ring-neutral-900/10 bg-white'
            } ${className}`}
            {...props}
          />
          {RightIcon && (
            <div
              onClick={onRightIconClick}
              className={`absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 ${
                onRightIconClick ? 'cursor-pointer hover:text-slate-600' : 'pointer-events-none'
              }`}
            >
              <RightIcon className="w-4 h-4" />
            </div>
          )}
        </div>
        {error && <p className="mt-1 text-[11px] font-medium text-rose-600">{error}</p>}
        {helperText && !error && (
          <p className="mt-1 text-[11px] text-slate-400">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
