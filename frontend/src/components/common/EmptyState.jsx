import React from 'react';
import { Button } from './Button';

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  actionIcon,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white rounded-2xl border border-dashed border-slate-200/90 ${className}`}
    >
      {Icon && (
        <div className="w-12 h-12 mb-3.5 rounded-2xl bg-slate-50 border border-slate-200/60 flex items-center justify-center text-brand-600 shadow-xs">
          <Icon className="w-6 h-6 stroke-[1.8]" />
        </div>
      )}
      <h4 className="text-sm font-bold text-slate-800">{title}</h4>
      {description && (
        <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <Button
          onClick={onAction}
          icon={actionIcon}
          size="sm"
          className="mt-4.5"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
