import React from 'react';

export const StatusBadge = ({ status, size = 'sm', className = '' }) => {
  if (!status) return null;

  // Normalize string for matching
  const normalized = String(status).trim();
  const lower = normalized.toLowerCase().replace(/_/g, ' ');

  const getStyle = () => {
    // Success / Completed / Won / Paid / Present / Active
    if (
      ['won', 'completed', 'paid', 'present', 'accepted', 'approved', 'verified', 'active'].includes(
        lower
      )
    ) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    }

    // Warning / Attention / In Progress / Half Day / Partial
    if (
      [
        'in progress',
        'half day',
        'partially paid',
        'quotation sent',
        'negotiation',
        'site visit scheduled',
        'pending approval',
        'pending verification',
        'medium',
      ].includes(lower)
    ) {
      return 'bg-amber-50 text-amber-700 border-amber-200/80';
    }

    // Danger / Delayed / Lost / Overdue / High / Absent
    if (
      ['delayed', 'overdue', 'lost', 'absent', 'rejected', 'cancelled', 'high', 'urgent'].includes(
        lower
      )
    ) {
      return 'bg-rose-50 text-rose-700 border-rose-200/80';
    }

    // Information / New / Scheduled / Planned
    if (['new', 'contacted', 'qualified', 'planned', 'scheduled', 'issued'].includes(lower)) {
      return 'bg-sky-50 text-sky-700 border-sky-200/80';
    }

    // Neutral / Draft / Low / On Hold / Leave
    return 'bg-slate-50 text-slate-600 border-slate-200/90';
  };

  const sizes = {
    xs: 'px-2 py-0.5 text-[10px]',
    sm: 'px-2.5 py-0.5 text-xs',
    md: 'px-3 py-1 text-xs',
  };

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border tracking-normal capitalize select-none ${
        sizes[size] || sizes.sm
      } ${getStyle()} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0 mr-1.5 opacity-75" />
      {normalized}
    </span>
  );
};
