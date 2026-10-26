import React from 'react';

export const StatusBadge = ({ status, className = '' }) => {
  if (!status) return null;

  const getStyle = (val) => {
    switch (val) {
      // Success / Won / Completed / Paid / Present
      case 'Won':
      case 'Completed':
      case 'Paid':
      case 'Present':
      case 'Accepted':
      case 'Approved':
      case 'Verified':
      case 'Active':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';

      // Warning / Attention / Half Day / Partial / In Progress
      case 'In Progress':
      case 'Half Day':
      case 'Partially Paid':
      case 'Quotation Sent':
      case 'Negotiation':
      case 'Site Visit Scheduled':
      case 'Pending Approval':
      case 'Pending Verification':
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';

      // Delayed / Danger / Overdue / Lost / Absent / Rejected
      case 'Delayed':
      case 'Overdue':
      case 'Lost':
      case 'Absent':
      case 'Rejected':
      case 'Cancelled':
      case 'High':
      case 'Urgent':
        return 'bg-rose-50 text-rose-700 border-rose-200';

      // Info / New / Planned / Scheduled
      case 'New':
      case 'Contacted':
      case 'Qualified':
      case 'Planned':
      case 'Scheduled':
      case 'Issued':
        return 'bg-sky-50 text-sky-700 border-sky-200';

      // Neutral / Draft / On Hold / Leave
      case 'Draft':
      case 'On Hold':
      case 'Leave':
      case 'Holiday':
      case 'Low':
      case 'Expired':
      case 'Reversed':
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStyle(
        status
      )} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-70" />
      {status}
    </span>
  );
};
