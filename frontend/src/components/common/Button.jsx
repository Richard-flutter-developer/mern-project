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
    'inline-flex items-center justify-center font-medium rounded-full transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]';

  const variants = {
    primary:
      'bg-neutral-900 hover:bg-black active:bg-neutral-950 text-white shadow-xs hover:shadow-sm focus:ring-neutral-800/30 border border-neutral-900',
    secondary:
      'bg-neutral-100 hover:bg-neutral-200 text-neutral-800 focus:ring-neutral-300 border border-neutral-200/60',
    outline:
      'bg-white hover:bg-neutral-50 text-neutral-700 border border-neutral-200/90 shadow-xs hover:border-neutral-300 focus:ring-neutral-300',
    danger:
      'bg-rose-600 hover:bg-rose-700 text-white shadow-xs focus:ring-rose-500/30 border border-rose-700/20',
    success:
      'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs focus:ring-emerald-500/30 border border-emerald-700/20',
    ghost:
      'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100/80 focus:ring-neutral-300',
    link:
      'text-neutral-900 hover:text-black underline-offset-4 hover:underline p-0 h-auto font-semibold focus:ring-0',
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
