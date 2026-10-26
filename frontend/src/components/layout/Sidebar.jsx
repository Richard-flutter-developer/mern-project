import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users2,
  Contact2,
  FileSpreadsheet,
  Briefcase,
  CalendarCheck2,
  HardHat,
  Clock,
  PackageCheck,
  Receipt,
  CreditCard,
  BarChart3,
  Bell,
  ShieldCheck,
  Settings,
  Paintbrush,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export const Sidebar = ({ isOpen, onClose }) => {
  const { user, hasRole } = useAuth();
  const { unreadCount } = useNotification();

  const navigationItems = [
    { name: 'Overview', to: '/', icon: LayoutDashboard },
    { name: 'Leads', to: '/leads', icon: Users2 },
    { name: 'Customers', to: '/customers', icon: Contact2 },
    { name: 'Quotations', to: '/quotations', icon: FileSpreadsheet },
    { name: 'Projects', to: '/projects', icon: Briefcase },
    { name: 'Daily Work', to: '/daily-reports', icon: CalendarCheck2 },
    { name: 'Workforce', to: '/workforce', icon: HardHat },
    { name: 'Attendance', to: '/attendance', icon: Clock },
    { name: 'Materials & Stock', to: '/inventory', icon: PackageCheck },
    { name: 'Expenses', to: '/expenses', icon: Receipt },
    { name: 'Invoices & Payments', to: '/invoices', icon: CreditCard },
    { name: 'Reports', to: '/reports', icon: BarChart3, roles: ['owner', 'accountant'] },
    {
      name: 'Notifications',
      to: '/notifications',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
    },
    { name: 'Users & Roles', to: '/users', icon: ShieldCheck, roles: ['owner'] },
    { name: 'Settings', to: '/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center text-slate-950 shadow-md">
              <Paintbrush className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white tracking-tight leading-none">
                TRICHY ROYAL
              </h1>
              <p className="text-[10px] font-semibold text-brand-400 uppercase tracking-widest mt-1">
                Painting Contractors
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navigationItems.map((item) => {
            if (item.roles && !hasRole(...item.roles)) {
              return null;
            }

            return (
              <NavLink
                key={item.name}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                    isActive
                      ? 'bg-brand-500 text-slate-950 shadow-sm font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white shadow-sm">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* User Card in Sidebar Footer */}
        <div className="p-3.5 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-3 px-2 py-1.5 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-brand-400 text-xs font-bold uppercase">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">{user?.name || 'User'}</p>
              <p className="text-[10px] font-medium text-slate-400 capitalize">
                Role: <span className="text-brand-400 font-semibold">{user?.role}</span>
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
