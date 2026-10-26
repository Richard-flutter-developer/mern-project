import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  Bell,
  LogOut,
  User,
  Shield,
  MapPin,
  Calendar,
  Plus,
  Search,
  CheckCheck,
  Briefcase,
  Users2,
  Contact2,
  Package,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { Modal } from '../common/Modal';

export const TopNavbar = ({ onOpenSidebar, isSidebarCollapsed }) => {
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

  const todayStr = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // Breadcrumbs title helper
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Executive Command Center';
    if (path.startsWith('/leads')) return 'Sales Leads & Enquiries';
    if (path.startsWith('/customers')) return 'Customer Directory';
    if (path.startsWith('/quotations')) return 'Estimations & Quotations';
    if (path.startsWith('/projects')) return 'Active Painting Contracts';
    if (path.startsWith('/daily-reports')) return 'Daily Site Progress';
    if (path.startsWith('/workforce')) return 'Workforce Roster';
    if (path.startsWith('/attendance')) return 'Daily Attendance Muster';
    if (path.startsWith('/inventory')) return 'Paint & Material Stock';
    if (path.startsWith('/expenses')) return 'Site Expenses & Purchases';
    if (path.startsWith('/invoices')) return 'Billing & Invoicing';
    if (path.startsWith('/reports')) return 'Financial & Margin Reports';
    if (path.startsWith('/notifications')) return 'Operational Alerts';
    if (path.startsWith('/users')) return 'Staff & Access Management';
    if (path.startsWith('/settings')) return 'Business Settings';
    return 'Management Panel';
  };

  const quickNavLinks = [
    { title: 'Projects', to: '/projects', icon: Briefcase, desc: 'View active contracts' },
    { title: 'Leads', to: '/leads', icon: Users2, desc: 'Sales pipeline' },
    { title: 'Customers', to: '/customers', icon: Contact2, desc: 'Client profiles' },
    { title: 'Inventory', to: '/inventory', icon: Package, desc: 'Godown stock' },
  ];

  const filteredQuickLinks = quickNavLinks.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between shadow-xs">
        {/* Left: Mobile hamburger & location indicator */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button
            onClick={onOpenSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none transition-colors"
            title="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumb Context / Page Title */}
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900 truncate">
              {getPageTitle()}
            </h2>
            <div className="hidden md:flex items-center gap-2 text-[11px] font-medium text-slate-500">
              <span className="flex items-center gap-1 text-brand-700">
                <MapPin className="w-3 h-3 text-brand-600" />
                <span>Trichy Operational Hub</span>
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" />
                <span>{todayStr}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Global search, Quick action, Notifications, User profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Global Search Trigger */}
          <button
            onClick={() => setShowSearchModal(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white text-slate-400 hover:text-slate-600 hover:border-slate-300 text-xs transition-all shadow-xs"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="text-slate-500">Search system...</span>
            <kbd className="hidden lg:inline-block ml-2 px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-200/70 text-slate-600 border border-slate-300/50">
              ⌘K
            </kbd>
          </button>

          {/* Quick Action Button */}
          <Link
            to="/leads?action=new"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-brand-50 hover:bg-brand-100 text-brand-800 border border-brand-200/80 transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 text-brand-600 stroke-[2.5]" />
            <span>New Lead</span>
          </Link>

          {/* Notifications Popover */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotificationsMenu(!showNotificationsMenu);
                setShowUserMenu(false);
              }}
              className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none transition-colors"
              title="Notifications"
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotificationsMenu && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-dropdown border border-slate-200 py-3 z-50 animate-in zoom-in-95 duration-100">
                <div className="flex items-center justify-between px-4 pb-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200/60">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="inline-flex items-center gap-1 text-[11px] text-brand-700 hover:text-brand-800 font-semibold"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 scrollbar-none">
                  {notifications.length === 0 ? (
                    <p className="p-6 text-xs text-slate-400 text-center">
                      No alerts at this moment
                    </p>
                  ) : (
                    notifications.slice(0, 6).map((n) => (
                      <Link
                        key={n._id}
                        to={n.linkUrl || '/notifications'}
                        onClick={() => setShowNotificationsMenu(false)}
                        className={`block px-4 py-3 hover:bg-slate-50 transition-colors ${
                          !n.isRead ? 'bg-brand-50/20' : ''
                        }`}
                      >
                        <p className="text-xs font-bold text-slate-800 truncate">
                          {n.title}
                        </p>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">
                          {n.message}
                        </p>
                      </Link>
                    ))
                  )}
                </div>

                <div className="pt-2 px-4 border-t border-slate-100 text-center">
                  <Link
                    to="/notifications"
                    onClick={() => setShowNotificationsMenu(false)}
                    className="text-xs text-brand-700 hover:text-brand-800 font-semibold inline-block py-1"
                  >
                    View All Notifications
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotificationsMenu(false);
              }}
              className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 transition-colors focus:outline-none"
            >
              <div className="w-8 h-8 rounded-full bg-brand-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="hidden sm:block text-left pr-1">
                <p className="text-xs font-bold text-slate-900 leading-none truncate max-w-[120px]">
                  {user?.name}
                </p>
                <p className="text-[10px] font-medium text-slate-500 capitalize mt-0.5">
                  {user?.role}
                </p>
              </div>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-dropdown border border-slate-200 py-2 z-50 animate-in zoom-in-95 duration-100">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900 truncate">{user?.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-50 text-brand-700 border border-brand-200/60 capitalize">
                    {user?.role} Account
                  </span>
                </div>

                <Link
                  to="/settings"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  <span>Account & Settings</span>
                </Link>

                {user?.role === 'owner' && (
                  <Link
                    to="/users"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                  >
                    <Shield className="w-4 h-4 text-slate-400" />
                    <span>Manage Staff & Roles</span>
                  </Link>
                )}

                <div className="border-t border-slate-100 mt-1 pt-1">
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
                  <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">{item.title}</p>
                    <p className="text-[11px] text-slate-400">{item.desc}</p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-brand-600">Jump ➔</span>
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </>
  );
};
