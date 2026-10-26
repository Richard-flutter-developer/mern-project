import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  icon: Icon,
  iconPosition = 'left',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]';

  const variants = {
    primary:
      'bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white shadow-xs hover:shadow-sm focus:ring-brand-500/30 border border-brand-700/20',
    secondary:
      'bg-slate-900 hover:bg-slate-800 text-white shadow-xs focus:ring-slate-700/30 border border-slate-800',
    outline:
      'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 shadow-xs hover:border-slate-300 focus:ring-slate-300',
    danger:
      'bg-rose-600 hover:bg-rose-700 text-white shadow-xs focus:ring-rose-500/30 border border-rose-700/20',
    success:
      'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs focus:ring-emerald-500/30 border border-emerald-700/20',
    ghost:
      'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 focus:ring-slate-300',
    link:
      'text-brand-600 hover:text-brand-700 underline-offset-4 hover:underline p-0 h-auto font-semibold focus:ring-0',
  };

  const sizes = {
    xs: 'text-xs px-2.5 py-1 gap-1.5 h-7',
    sm: 'text-xs px-3 py-1.5 gap-1.5 h-8.5',
    md: 'text-xs font-semibold px-3.5 py-2 gap-2 h-9.5',
    lg: 'text-sm font-semibold px-4.5 py-2.5 gap-2.5 h-11',
  };

  const iconSizes = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-4.5 h-4.5',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant] || variants.primary} ${
        sizes[size] || sizes.md
      } ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className={`${iconSizes[size] || 'w-4 h-4'} animate-spin shrink-0`} />
      ) : Icon && iconPosition === 'left' ? (
        <Icon className={`${iconSizes[size] || 'w-4 h-4'} shrink-0`} />
      ) : null}
      {children}
      {!isLoading && Icon && iconPosition === 'right' ? (
        <Icon className={`${iconSizes[size] || 'w-4 h-4'} shrink-0`} />
      ) : null}
    </button>
  );
};
