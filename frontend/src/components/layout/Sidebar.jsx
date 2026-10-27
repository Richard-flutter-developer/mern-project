import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  Users2,
  Contact2,
  FileSpreadsheet,
  PackageCheck,
  HardHat,
  Receipt,
  CreditCard,
  BarChart3,
  CalendarCheck2,
  Bell,
  Settings,
  ShieldCheck,
  LogOut,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export const Sidebar = ({
  isOpen,
  onClose,
  isCollapsed = true,
  onToggleCollapse,
}) => {
  const { user, hasRole, logout } = useAuth();
  const { unreadCount } = useNotification();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Overview', to: '/', icon: LayoutDashboard },
    { name: 'Projects', to: '/projects', icon: Briefcase },
    { name: 'Quotations', to: '/quotations', icon: FileSpreadsheet, roles: ['owner', 'supervisor', 'accountant'] },
    { name: 'Leads', to: '/leads', icon: Users2, roles: ['owner', 'supervisor'] },
    { name: 'Customers', to: '/customers', icon: Contact2, roles: ['owner', 'supervisor', 'accountant'] },
    { name: 'Daily Work', to: '/daily-reports', icon: CalendarCheck2 },
    { name: 'Workforce', to: '/workforce', icon: HardHat, roles: ['owner', 'supervisor'] },
    { name: 'Expenses', to: '/expenses', icon: Receipt, roles: ['owner', 'accountant', 'supervisor'] },
    { name: 'Invoices', to: '/invoices', icon: CreditCard, roles: ['owner', 'accountant'] },
    { name: 'Reports', to: '/reports', icon: BarChart3, roles: ['owner', 'accountant'] },
    { name: 'Notifications', to: '/notifications', icon: Bell, badge: unreadCount > 0 ? unreadCount : null },
    { name: 'Settings', to: '/settings', icon: Settings },
  ];

  const visibleItems = navItems.filter((item) => {
    if (item.roles && !hasRole(...item.roles)) {
      return false;
    }
    return true;
  });

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Dark Sidebar Rail matching Reference Image */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-40 bg-[#141517] text-white flex flex-col justify-between py-4 sm:py-5 px-2.5 sm:px-3 transition-all duration-200 ease-in-out shrink-0 h-full max-h-full overflow-hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'w-[84px]' : 'w-64'}`}
      >
        {/* Top: Squircle Ivory Logo Badge */}
        <div className="flex flex-col items-center shrink-0">
          <div className="w-full flex items-center justify-between px-1">
            <NavLink
              to="/"
              onClick={onClose}
              className="flex items-center gap-3 group mx-auto"
              title="Trichy Royal Command"
            >
              {/* Reference-matching Warm Cream Squircle Logo */}
              <div className="w-12 h-12 rounded-2xl bg-[#FAF7EE] text-neutral-900 flex items-center justify-center shadow-md transition-transform duration-200 group-hover:scale-105 shrink-0">
                <svg
                  viewBox="0 0 24 24"
                  className="w-6 h-6 fill-current text-neutral-950"
                  strokeWidth="0"
                >
                  <path d="M12 2L4 7v10l8 5 8-5V7l-8-5zm0 2.8L17.5 8 12 11.2 6.5 8 12 4.8zm-6 4.7l5 3.1v6.2l-5-3.1V9.5zm7 9.3v-6.2l5-3.1v6.2l-5-3.1z" />
                </svg>
              </div>

              {!isCollapsed && (
                <div className="min-w-0 pr-2">
                  <h1 className="text-sm font-black text-white tracking-tight leading-none truncate">
                    Trichy Royal
                  </h1>
                  <p className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider mt-1 truncate">
                    Painting OS
                  </p>
                </div>
              )}
            </NavLink>

            {/* Mobile close button */}
            <button
              onClick={onClose}
              className="lg:hidden text-neutral-400 hover:text-white p-1 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Center: Vertical Navigation Icons - Scrollable internally */}
        <nav className="flex-1 min-h-0 my-3 sm:my-4 flex flex-col items-center space-y-2 overflow-y-auto scrollbar-none w-full">
          {visibleItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.to}
              onClick={onClose}
              title={isCollapsed ? item.name : undefined}
              className={({ isActive }) =>
                `group relative flex items-center ${
                  isCollapsed ? 'justify-center w-12 h-12' : 'w-full px-3.5 py-2.5'
                } rounded-2xl transition-all duration-150 ${
                  isActive
                    ? 'bg-white/15 text-white shadow-xs'
                    : 'text-neutral-400 hover:text-white hover:bg-white/10'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <item.icon
                      className={`w-5 h-5 shrink-0 transition-colors ${
                        isActive ? 'text-white' : 'text-neutral-400 group-hover:text-white'
                      }`}
                    />
                    {!isCollapsed && (
                      <span className="text-xs font-semibold truncate text-neutral-200 group-hover:text-white">
                        {item.name}
                      </span>
                    )}
                  </div>

                  {/* Badge */}
                  {item.badge && !isCollapsed && (
                    <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-neutral-900">
                      {item.badge}
                    </span>
                  )}
                  {item.badge && isCollapsed && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-400" />
                  )}

                  {/* Floating Tooltip in collapsed mode */}
                  {isCollapsed && (
                    <div className="hidden lg:group-hover:block absolute left-full ml-3 px-3 py-1.5 bg-neutral-900 text-white text-xs font-semibold rounded-xl shadow-dropdown border border-white/10 whitespace-nowrap z-50 pointer-events-none">
                      {item.name}
                      {item.badge && ` (${item.badge})`}
                    </div>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom: Collapse Toggle & Logout / Exit Icon */}
        <div className="flex flex-col items-center space-y-2 pt-3 border-t border-white/10 w-full shrink-0">
          {/* Collapse / Expand Toggle Button for Desktop */}
          <button
            onClick={onToggleCollapse}
            className={`hidden lg:flex items-center ${
              isCollapsed ? 'justify-center w-11 h-11' : 'w-full px-3 py-2 gap-2'
            } rounded-2xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors`}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4" />
                <span className="text-[11px] font-semibold text-neutral-300">Collapse</span>
              </>
            )}
          </button>

          {/* Sign Out / Exit Icon Button (matching reference image bottom icon) */}
          <button
            onClick={handleLogout}
            className={`group relative flex items-center ${
              isCollapsed ? 'justify-center w-12 h-12' : 'w-full px-3.5 py-2.5 gap-3'
            } rounded-2xl text-neutral-400 hover:text-rose-400 hover:bg-rose-500/15 transition-all duration-150`}
            title="Sign Out"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!isCollapsed && (
              <span className="text-xs font-semibold text-neutral-300 group-hover:text-rose-400 truncate">
                Sign Out
              </span>
            )}
            {isCollapsed && (
              <div className="hidden lg:group-hover:block absolute left-full ml-3 px-3 py-1.5 bg-neutral-900 text-rose-300 text-xs font-semibold rounded-xl shadow-dropdown border border-white/10 whitespace-nowrap z-50 pointer-events-none">
                Sign Out
              </div>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};
