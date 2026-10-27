import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCircle,
  AlertTriangle,
  Clock,
  Package,
  Receipt,
  CreditCard,
  Briefcase,
  Users2,
  ArrowRight,
  CheckCheck,
} from 'lucide-react';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { PageHeader } from '../components/common/PageHeader';
import { formatDateTime } from '../utils/formatters';

export const NotificationsPage = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotification();

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'project_delay':
      case 'site_issue':
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case 'low_stock':
        return <Package className="w-4 h-4 text-amber-600" />;
      case 'expense_approval':
        return <Receipt className="w-4 h-4 text-brand-600" />;
      case 'invoice_overdue':
        return <CreditCard className="w-4 h-4 text-rose-600" />;
      case 'lead_followup':
        return <Clock className="w-4 h-4 text-indigo-600" />;
      default:
        return <Bell className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Operational Alerts & Notifications"
        subtitle="Real-time notifications for client follow-ups due, Godown material stockouts, project delivery risks, and pending invoice payments."
        breadcrumbs={[{ label: 'Notifications' }]}
        actions={
          unreadCount > 0 ? (
            <Button
              variant="outline"
              size="sm"
              icon={CheckCheck}
              onClick={markAllAsRead}
            >
              Mark All as Read
            </Button>
          ) : null
        }
      />

      <div className="space-y-2.5">
        {notifications.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 border border-slate-200/90 text-center text-slate-500 shadow-xs">
            <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto mb-2.5 stroke-[1.8]" />
            <p className="font-bold text-slate-800 text-sm">You're completely caught up!</p>
            <p className="text-xs text-slate-400 mt-1">
              Zero pending bottlenecks or unread alerts at this time.
            </p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              className={`p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                !n.isRead
                  ? 'bg-white border-brand-200/90 shadow-xs'
                  : 'bg-slate-50/70 border-slate-200/80 opacity-80'
              }`}
            >
              <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200/60 shrink-0 mt-0.5">
                {getNotificationIcon(n.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-900 truncate">{n.title}</h4>
                  <span className="text-[10px] text-slate-400 shrink-0">
                    {formatDateTime(n.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>

                <div className="mt-3 flex items-center justify-between">
                  {n.linkUrl ? (
                    <Link
                      to={n.linkUrl}
                      onClick={() => markAsRead(n._id)}
                      className="text-xs font-bold text-brand-700 hover:text-brand-800 inline-flex items-center gap-1"
                    >
                      <span>View Record</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : <div />}

                  {!n.isRead && (
                    <button
                      onClick={() => markAsRead(n._id)}
                      className="text-[11px] text-slate-400 hover:text-slate-700 font-semibold"
                    >
                      Dismiss
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
