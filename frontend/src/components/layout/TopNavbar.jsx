import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  Bell,
  LogOut,
  User,
  Shield,
  Search,
  CheckCheck,
  Briefcase,
  Users2,
  Contact2,
  Package,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { Modal } from '../common/Modal';

export const TopNavbar = ({ onOpenSidebar, isSidebarCollapsed, onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const { unreadCount, notifications, markAllAsRead } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotificationsMenu, setShowNotificationsMenu] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Keyboard shortcut ⌘K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearchModal((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Page title helper - exactly matching reference style
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Overview';
    if (path.startsWith('/projects/') && path !== '/projects') return 'Project Hub';
    if (path.startsWith('/projects')) return 'Projects';
    if (path.startsWith('/leads/') && path !== '/leads') return 'Lead Details';
    if (path.startsWith('/leads')) return 'Leads';
    if (path.startsWith('/customers/') && path !== '/customers') return 'Customer Profile';
    if (path.startsWith('/customers')) return 'Customers';
    if (path.startsWith('/quotations/') && path !== '/quotations') return 'Quotation Preview';
    if (path.startsWith('/quotations')) return 'Quotations';
    if (path.startsWith('/estimator')) return 'Paint & Area Estimator';
    if (path.startsWith('/shades')) return 'Digital Shades & Textures';
    if (path.startsWith('/daily-reports/') && path !== '/daily-reports') return 'Daily Work Log';
    if (path.startsWith('/daily-reports')) return 'Daily Work';
    if (path.startsWith('/inventory')) return 'Inventory & Materials';
    if (path.startsWith('/workforce')) return 'Workforce';
    if (path.startsWith('/attendance')) return 'Attendance & Muster Roll';
    if (path.startsWith('/payroll')) return 'Saturday Worker Payroll';
    if (path.startsWith('/expenses')) return 'Expenses & Purchases';
    if (path.startsWith('/invoices/') && path !== '/invoices') return 'Invoice Receipt';
    if (path.startsWith('/invoices')) return 'Invoices & Billing';
    if (path.startsWith('/reports')) return 'Reports & Audits';
    if (path.startsWith('/users')) return 'User Management';
    if (path.startsWith('/notifications')) return 'Notifications';
    if (path.startsWith('/settings')) return 'Settings';
    return 'Dashboard';
  };

  const quickNavLinks = [
    { title: 'Projects', to: '/projects', icon: Briefcase, desc: 'View active painting contracts' },
    { title: 'Leads', to: '/leads', icon: Users2, desc: 'Sales enquiries & follow-ups' },
    { title: 'Customers', to: '/customers', icon: Contact2, desc: 'Client accounts' },
  ];

  const filteredQuickLinks = quickNavLinks.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <header className="shrink-0 px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-3.5 sm:pb-4 flex items-center justify-between border-b border-neutral-100 bg-white">
        {/* Left: Mobile Menu & Bold Title matching reference "Overview" */}
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <button
            onClick={onOpenSidebar}
            className="lg:hidden p-2 rounded-2xl text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 focus:outline-none transition-colors"
            title="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Desktop Sidebar Toggle Button */}
          <button
            type="button"
            onClick={onToggleSidebar}
            className="hidden lg:flex items-center justify-center w-10 h-10 rounded-full bg-neutral-100 hover:bg-neutral-200/80 text-neutral-700 hover:text-neutral-900 transition-all shadow-2xs group cursor-pointer"
            title={isSidebarCollapsed ? "Expand sidebar (⌘B)" : "Collapse sidebar (⌘B)"}
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen className="w-4.5 h-4.5 transition-transform group-hover:scale-110" />
            ) : (
              <PanelLeftClose className="w-4.5 h-4.5 transition-transform group-hover:scale-110" />
            )}
          </button>

          <h1 className="text-lg sm:text-2xl lg:text-3xl font-black text-neutral-900 tracking-tight leading-none truncate max-w-[140px] sm:max-w-none">
            {getPageTitle()}
          </h1>
        </div>

        {/* Right: Round Search, Round Bell, User Capsule Pill matching reference image */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* 1. Circular Search Button */}
          <button
            onClick={() => setShowSearchModal(true)}
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-neutral-100/90 hover:bg-neutral-200/80 flex items-center justify-center text-neutral-700 transition-colors shadow-xs"
            title="Search (⌘K)"
          >
            <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-neutral-700 stroke-[2.2]" />
          </button>

          {/* 2. Circular Notifications Button */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotificationsMenu(!showNotificationsMenu);
                setShowUserMenu(false);
              }}
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-neutral-100/90 hover:bg-neutral-200/80 flex items-center justify-center text-neutral-700 transition-colors relative shadow-xs"
              title="Notifications"
            >
              <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-neutral-700 stroke-[2.2]" />
              {unreadCount > 0 && (
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 absolute top-2.5 right-2.5 ring-2 ring-white" />
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotificationsMenu && (
              <div className="absolute right-0 mt-3 w-[calc(100vw-2rem)] max-w-sm sm:w-96 bg-white rounded-3xl shadow-dropdown border border-neutral-100 py-3 z-50 animate-in zoom-in-95 duration-100">
                <div className="flex items-center justify-between px-4 pb-2.5 border-b border-neutral-100">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-neutral-800">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="inline-flex items-center gap-1 text-[11px] text-neutral-700 hover:text-neutral-900 font-semibold"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-neutral-100 scrollbar-none">
                  {notifications.length === 0 ? (
                    <p className="p-6 text-xs text-neutral-400 text-center">No alerts at this moment</p>
                  ) : (
                    notifications.slice(0, 6).map((n) => (
                      <Link
                        key={n._id}
                        to={n.linkUrl || '/notifications'}
                        onClick={() => setShowNotificationsMenu(false)}
                        className={`block px-4 py-3 hover:bg-neutral-50 transition-colors ${
                          !n.isRead ? 'bg-amber-50/20' : ''
                        }`}
                      >
                        <p className="text-xs font-bold text-neutral-800 truncate">{n.title}</p>
                        <p className="text-[11px] text-neutral-500 line-clamp-2 mt-0.5 leading-relaxed">
                          {n.message}
                        </p>
                      </Link>
                    ))
                  )}
                </div>

                <div className="pt-2 px-4 border-t border-neutral-100 text-center">
                  <Link
                    to="/notifications"
                    onClick={() => setShowNotificationsMenu(false)}
                    className="text-xs text-neutral-800 hover:text-black font-semibold inline-block py-1"
                  >
                    View All Notifications
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* 3. User Capsule Pill Button matching reference image (Zoia M. style) */}
          <div className="relative">
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotificationsMenu(false);
              }}
              className="flex items-center gap-1.5 sm:gap-2.5 pl-1 sm:pl-1.5 pr-2 sm:pr-3 py-1 rounded-full bg-neutral-100/90 hover:bg-neutral-200/80 transition-colors cursor-pointer border border-neutral-200/60 shadow-xs"
            >
              {/* Circular Avatar */}
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden bg-gradient-to-tr from-amber-200 to-orange-300 border border-white flex items-center justify-center shrink-0 shadow-xs text-neutral-900 font-extrabold text-xs">
                {user?.name ? user.name.slice(0, 2).toUpperCase() : 'ZM'}
              </div>

              {/* User Name */}
              <span className="hidden sm:inline text-xs sm:text-sm font-bold text-neutral-900 truncate max-w-[110px]">
                {user?.name || 'Zoia M.'}
              </span>

              {/* Downward Chevron */}
              <ChevronDown className="w-3.5 h-3.5 text-neutral-600 stroke-[2.5]" />
            </button>

            {/* User Dropdown Popover */}
            {showUserMenu && (
              <div className="absolute right-0 mt-3 w-56 max-w-[calc(100vw-2rem)] bg-white rounded-3xl shadow-dropdown border border-neutral-100 py-2.5 z-50 animate-in zoom-in-95 duration-100">
                <div className="px-4 py-2 border-b border-neutral-100">
                  <p className="text-xs font-bold text-neutral-900 truncate">{user?.name || 'Zoia M.'}</p>
                  <p className="text-[11px] text-neutral-500 truncate">{user?.email || 'admin@trichypainting.in'}</p>
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 text-neutral-800 capitalize">
                    {user?.role || 'owner'}
                  </span>
                </div>

                <Link
                  to="/settings"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs text-neutral-700 hover:bg-neutral-50 font-medium transition-colors"
                >
                  <User className="w-4 h-4 text-neutral-400" />
                  <span>Account & Settings</span>
                </Link>

                <div className="border-t border-neutral-100 mt-1 pt-1">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-semibold text-left transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global Quick Search Modal */}
      <Modal
        isOpen={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        maxWidth="max-w-lg"
        title="Quick Navigation & Search"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              autoFocus
              placeholder="Search by module, project, or area..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
            />
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
              Modules & Workspaces
            </p>
            {filteredQuickLinks.map((item) => (
              <button
                key={item.to}
                onClick={() => {
                  navigate(item.to);
                  setShowSearchModal(false);
                }}
                className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-neutral-100 text-neutral-700 flex items-center justify-center">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">{item.title}</p>
                    <p className="text-[11px] text-slate-400">{item.desc}</p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-neutral-800">Jump ➔</span>
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </>
  );
};
