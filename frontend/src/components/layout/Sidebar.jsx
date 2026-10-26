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
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export const Sidebar = ({
  isOpen,
  onClose,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const { user, hasRole } = useAuth();
  const { unreadCount } = useNotification();

  const navigationGroups = [
    {
      label: 'Core Workflow',
      items: [
        { name: 'Overview', to: '/', icon: LayoutDashboard },
        { name: 'Leads', to: '/leads', icon: Users2, roles: ['owner', 'supervisor'] },
        { name: 'Customers', to: '/customers', icon: Contact2, roles: ['owner', 'supervisor', 'accountant'] },
        { name: 'Quotations', to: '/quotations', icon: FileSpreadsheet, roles: ['owner', 'supervisor', 'accountant'] },
        { name: 'Projects', to: '/projects', icon: Briefcase },
        { name: 'Daily Work', to: '/daily-reports', icon: CalendarCheck2 },
      ],
    },
    {
      label: 'Operations & Logistics',
      items: [
        { name: 'Workforce', to: '/workforce', icon: HardHat, roles: ['owner', 'supervisor'] },
        { name: 'Attendance', to: '/attendance', icon: Clock },
        { name: 'Materials & Stock', to: '/inventory', icon: PackageCheck, roles: ['owner', 'supervisor', 'accountant'] },
      ],
    },
    {
      label: 'Financials',
      items: [
        { name: 'Expenses', to: '/expenses', icon: Receipt, roles: ['owner', 'accountant', 'supervisor'] },
        { name: 'Invoices & Payments', to: '/invoices', icon: CreditCard, roles: ['owner', 'accountant'] },
        {
          name: 'Reports',
          to: '/reports',
          icon: BarChart3,
          roles: ['owner', 'accountant'],
        },
      ],
    },
    {
      label: 'System & Admin',
      items: [
        {
          name: 'Notifications',
          to: '/notifications',
          icon: Bell,
          badge: unreadCount > 0 ? unreadCount : null,
        },
        {
          name: 'Users & Roles',
          to: '/users',
          icon: ShieldCheck,
          roles: ['owner'],
        },
        { name: 'Settings', to: '/settings', icon: Settings },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/70 lg:hidden backdrop-blur-xs transition-opacity duration-200"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 bg-slate-950 text-slate-300 flex flex-col border-r border-slate-800/80 transition-all duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-64'} w-64`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-slate-850 bg-slate-950/90 shrink-0">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white shadow-xs shrink-0">
              <Paintbrush className="w-5 h-5 stroke-[2.2]" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <h1 className="text-xs font-bold text-white tracking-wide leading-none truncate">
                  TRICHY ROYAL
                </h1>
                <p className="text-[10px] font-semibold text-brand-400 uppercase tracking-widest mt-1 truncate">
                  Painting Enterprise
                </p>
              </div>
            )}
          </div>

          {/* Mobile close button */}
          <button
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto overflow-x-hidden scrollbar-none">
          {navigationGroups.map((group, groupIdx) => {
            // Filter group items by role
            const visibleItems = group.items.filter((item) => {
              if (item.roles && !hasRole(...item.roles)) {
                return false;
              }
              return true;
            });

            if (visibleItems.length === 0) return null;

            return (
              <div key={groupIdx} className="space-y-1">
                {!isCollapsed ? (
                  <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    {group.label}
                  </p>
                ) : (
                  <div className="w-8 h-[1px] bg-slate-800 mx-auto my-2" />
                )}

                {visibleItems.map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.to}
                    onClick={onClose}
                    title={isCollapsed ? item.name : undefined}
                    className={({ isActive }) =>
                      `group relative flex items-center ${
                        isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
                      } py-2 rounded-xl text-xs font-medium transition-all duration-150 ${
                        isActive
                          ? 'bg-brand-600/90 text-white shadow-xs font-semibold'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/90'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div className="flex items-center gap-3 min-w-0">
                          <item.icon
                            className={`w-4 h-4 shrink-0 transition-colors ${
                              isActive
                                ? 'text-white'
                                : 'text-slate-400 group-hover:text-slate-200'
                            }`}
                          />
                          {!isCollapsed && <span className="truncate">{item.name}</span>}
                        </div>

                        {/* Badge */}
                        {item.badge && !isCollapsed && (
                          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-500 text-white shadow-xs">
                            {item.badge}
                          </span>
                        )}
                        {item.badge && isCollapsed && (
                          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
                        )}

                        {/* Collapsed floating tooltip */}
                        {isCollapsed && (
                          <div className="hidden lg:group-hover:block absolute left-full ml-3 px-2.5 py-1 bg-slate-900 text-white text-xs rounded-lg shadow-dropdown border border-slate-750 whitespace-nowrap z-50 pointer-events-none">
                            {item.name}
                            {item.badge && ` (${item.badge})`}
                          </div>
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>

        {/* Desktop Collapse Toggle Button */}
        <div className="hidden lg:flex items-center justify-between px-3 py-2 border-t border-slate-850/60 bg-slate-950/60">
          <button
            onClick={onToggleCollapse}
            className="w-full flex items-center justify-center gap-2 py-1.5 px-2 rounded-xl text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4" />
                <span className="text-[11px] font-medium">Collapse Menu</span>
              </>
            )}
          </button>
        </div>

        {/* User Card in Sidebar Footer */}
        <div className="p-3 border-t border-slate-850 bg-slate-950/90 shrink-0">
          <div
            className={`flex items-center ${
              isCollapsed ? 'justify-center' : 'gap-3 px-2'
            } py-1 rounded-xl`}
          >
            <div className="w-8 h-8 rounded-full bg-brand-600/20 border border-brand-500/30 flex items-center justify-center text-brand-400 text-xs font-bold uppercase shrink-0">
              {user?.name?.charAt(0) || 'U'}
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate">{user?.name || 'User'}</p>
                <p className="text-[10px] font-medium text-slate-400 capitalize truncate">
                  Role: <span className="text-brand-400 font-semibold">{user?.role}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
