import React, { useState } from 'react';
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
  ClipboardList,
  Calculator,
  Palette,
  Coins,
  Bell,
  Settings,
  ShieldCheck,
  LogOut,
  X,
  Search,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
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
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Nav items clustered into intuitive operational domains
  const navGroups = [
    {
      id: 'core',
      label: 'Core Work',
      tag: 'Projects & Scope',
      items: [
        { name: 'Overview', to: '/', icon: LayoutDashboard },
        { name: 'Projects', to: '/projects', icon: Briefcase },
        { name: 'Estimator', to: '/estimator', icon: Calculator },
        { name: 'Quotations', to: '/quotations', icon: FileSpreadsheet, roles: ['owner', 'supervisor', 'accountant'] },
        { name: 'Shades & 3D', to: '/shades', icon: Palette },
      ],
    },
    {
      id: 'operations',
      label: 'Operations',
      tag: 'Sites & Labour',
      items: [
        { name: 'Daily Work', to: '/daily-reports', icon: CalendarCheck2 },
        { name: 'Inventory', to: '/inventory', icon: PackageCheck, roles: ['owner', 'supervisor', 'accountant'] },
        { name: 'Workforce', to: '/workforce', icon: HardHat, roles: ['owner', 'supervisor'] },
        { name: 'Attendance', to: '/attendance', icon: ClipboardList },
        { name: 'Saturday Payroll', to: '/payroll', icon: Coins, roles: ['owner', 'accountant', 'supervisor'] },
      ],
    },
    {
      id: 'finance',
      label: 'Commercial & CRM',
      tag: 'Accounts & Sales',
      items: [
        { name: 'Leads Pipeline', to: '/leads', icon: Users2, roles: ['owner', 'supervisor'] },
        { name: 'Customers', to: '/customers', icon: Contact2, roles: ['owner', 'supervisor', 'accountant'] },
        { name: 'Site Expenses', to: '/expenses', icon: Receipt, roles: ['owner', 'accountant', 'supervisor'] },
        { name: 'Tax Invoices', to: '/invoices', icon: CreditCard, roles: ['owner', 'accountant'] },
        { name: 'Audit Reports', to: '/reports', icon: BarChart3, roles: ['owner', 'accountant'] },
      ],
    },
    {
      id: 'system',
      label: 'Administration',
      tag: 'System',
      items: [
        { name: 'Team / Users', to: '/users', icon: ShieldCheck, roles: ['owner'] },
        { name: 'Notifications', to: '/notifications', icon: Bell, badge: unreadCount > 0 ? unreadCount : null },
        { name: 'Settings', to: '/settings', icon: Settings },
      ],
    },
  ];

  // Filter groups by user permissions and live search
  const filteredGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (item.roles && !hasRole(...item.roles)) return false;
        if (searchQuery.trim() !== '') {
          return item.name.toLowerCase().includes(searchQuery.toLowerCase().trim());
        }
        return true;
      }),
    }))
    .filter((group) => group.items.length > 0);

  // User initial for avatar badge
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'M';

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Obsidian Royal Rail Sidebar */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-40 sidebar-glass text-white flex flex-col justify-between py-4 sm:py-5 px-2.5 sm:px-3 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shrink-0 h-full max-h-full border-r border-white/[0.07] relative ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'w-[84px]' : 'w-72'}`}
      >
        {/* Floating Desktop Edge Toggle Button (Linear / Notion Style) */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:flex items-center justify-center absolute -right-3 top-7 z-50 w-6 h-6 rounded-full bg-[#1A1C20] hover:bg-[#282B32] border border-white/20 text-neutral-300 hover:text-white shadow-[0_2px_8px_rgba(0,0,0,0.5)] hover:scale-110 active:scale-95 transition-all cursor-pointer"
          title={isCollapsed ? 'Expand sidemenu (⌘B)' : 'Collapse sidemenu (⌘B)'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>

        {/* TOP BRAND EMBLEM HEADER */}
        <div className="flex flex-col items-center shrink-0">
          <div className="w-full flex items-center justify-between px-1">
            <NavLink
              to="/"
              onClick={onClose}
              className={`flex items-center gap-3 group min-w-0 ${isCollapsed ? 'mx-auto' : ''}`}
              title="Trichy Royal Command"
            >
              {/* Dynamic Ivory Squircle with Metallic Sheen */}
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-b from-[#FAF7EE] via-[#F4EEDC] to-[#E5DEC7] text-neutral-950 flex items-center justify-center shadow-[0_4px_22px_rgba(250,247,238,0.18)] transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_6px_28px_rgba(250,247,238,0.28)] shrink-0 relative overflow-hidden ring-1 ring-white/20">
                {/* Diagonal Light Shimmer */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/50 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
                <svg
                  viewBox="0 0 24 24"
                  className="w-6 h-6 fill-current text-neutral-950 transition-transform duration-300 group-hover:rotate-12"
                  strokeWidth="0"
                >
                  <path d="M12 2L4 7v10l8 5 8-5V7l-8-5zm0 2.8L17.5 8 12 11.2 6.5 8 12 4.8zm-6 4.7l5 3.1v6.2l-5-3.1V9.5zm7 9.3v-6.2l5-3.1v6.2l-5-3.1z" />
                </svg>
              </div>

              {/* Title & Live Status Beacon in Expanded Mode */}
              {!isCollapsed && (
                <div className="min-w-0 pr-2 animate-in fade-in duration-200">
                  <div className="flex items-center gap-1.5">
                    <h1 className="text-sm font-black text-white tracking-tight leading-none truncate">
                      Trichy Royal
                    </h1>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                    <p className="text-[10px] font-semibold text-neutral-400 uppercase tracking-widest font-mono truncate">
                      Painting OS • HQ
                    </p>
                  </div>
                </div>
              )}
            </NavLink>

            {/* Desktop Collapse Button in Header */}
            {!isCollapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden lg:flex items-center justify-center p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer border border-white/5 hover:border-white/15"
                title="Collapse sidebar (⌘B)"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )}

            {/* Mobile close button */}
            <button
              onClick={onClose}
              className="lg:hidden text-neutral-400 hover:text-white p-1 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Expand Button in Collapsed Mode below emblem */}
          {isCollapsed && (
            <div className="hidden lg:flex w-full justify-center mt-3">
              <button
                type="button"
                onClick={onToggleCollapse}
                className="w-10 h-7 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-neutral-400 hover:text-amber-300 flex items-center justify-center transition-all duration-150 group/exp cursor-pointer"
                title="Expand sidebar (⌘B)"
              >
                <PanelLeftOpen className="w-4 h-4 transition-transform group-hover/exp:scale-110" />
              </button>
            </div>
          )}

          {/* Quick Filter Search in Expanded View */}
          {!isCollapsed && (
            <div className="w-full mt-4 px-1 animate-in fade-in duration-200">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Quick search module..."
                  className="w-full pl-8 pr-7 py-1.5 bg-white/[0.05] hover:bg-white/[0.08] focus:bg-white/[0.1] border border-white/[0.08] focus:border-white/20 rounded-xl text-xs text-neutral-200 placeholder:text-neutral-500 focus:outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* CENTER SCROLLABLE NAVIGATION RAIL */}
        <nav className="flex-1 min-h-0 my-3 sm:my-4 overflow-y-auto scrollbar-none w-full space-y-3 px-0.5">
          {filteredGroups.map((group, groupIdx) => (
            <div key={group.id} className="space-y-1.5">
              {/* Group Divider / Header */}
              {!isCollapsed ? (
                <div className="px-3 pt-2 pb-0.5 flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-neutral-400 font-mono">
                    {group.label}
                  </span>
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-white/[0.06] text-neutral-400 border border-white/[0.05]">
                    {group.items.length}
                  </span>
                </div>
              ) : (
                groupIdx > 0 && (
                  <div className="my-2.5 flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
                  </div>
                )
              )}

              {/* Group Nav Items */}
              <div className="space-y-1.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.to}
                    onClick={onClose}
                    title={isCollapsed ? item.name : undefined}
                    className={({ isActive }) =>
                      `group relative flex items-center ${
                        isCollapsed ? 'justify-center w-12 h-12 mx-auto' : 'w-full px-3.5 py-2.5'
                      } rounded-2xl transition-all duration-200 ease-out select-none ${
                        isActive
                          ? 'bg-white text-neutral-950 font-bold shadow-[0_4px_20px_rgba(255,255,255,0.22)] scale-[1.02]'
                          : 'text-neutral-400 hover:text-white hover:bg-white/[0.08] hover:translate-x-0.5'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {/* Animated Left Magnetic Amber Glow Bar */}
                        {isActive && (
                          <span
                            className={`absolute ${
                              isCollapsed ? '-left-1 top-2.5 bottom-2.5 w-1.5' : 'left-1 top-2.5 bottom-2.5 w-1'
                            } rounded-r-full bg-amber-400 shadow-[0_0_10px_#fbbf24] transition-all`}
                          />
                        )}

                        <div className="flex items-center gap-3 min-w-0">
                          {/* Animated Icon with Micro-Rotation on Hover */}
                          <item.icon
                            className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                              isActive
                                ? 'text-neutral-950 stroke-[2.3] scale-110'
                                : 'text-neutral-400 group-hover:text-white group-hover:scale-110 group-hover:-rotate-6'
                            }`}
                          />
                          {!isCollapsed && (
                            <span
                              className={`text-xs font-semibold truncate transition-colors ${
                                isActive
                                  ? 'text-neutral-950 font-bold'
                                  : 'text-neutral-300 group-hover:text-white'
                              }`}
                            >
                              {item.name}
                            </span>
                          )}
                        </div>

                        {/* Notification / Alert Badge */}
                        {item.badge && !isCollapsed && (
                          <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-neutral-950 shadow-xs animate-pulse">
                            {item.badge}
                          </span>
                        )}
                        {item.badge && isCollapsed && (
                          <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-[#141517] animate-pulse" />
                        )}

                        {/* Custom Animated Tooltip in Collapsed Rail */}
                        {isCollapsed && (
                          <div className="hidden lg:group-hover:flex items-center gap-2 absolute left-full ml-3.5 px-3 py-1.5 bg-[#1B1E24] text-white text-xs font-semibold rounded-xl shadow-dropdown border border-white/15 whitespace-nowrap z-50 pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            <span>{item.name}</span>
                            {item.badge && (
                              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-400 text-neutral-950 ml-1">
                                {item.badge}
                              </span>
                            )}
                            {/* Arrow Pointer */}
                            <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-[#1B1E24]" />
                          </div>
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* BOTTOM USER DECK & COLLAPSE CONTROL */}
        <div className="pt-3 border-t border-white/[0.08] w-full flex flex-col space-y-2.5 shrink-0">
          {/* Quick Collapse Pill in Expanded Mode */}
          {!isCollapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="w-full py-1.5 px-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 hover:border-white/10 text-neutral-400 hover:text-neutral-200 text-[11px] font-mono flex items-center justify-between transition-colors cursor-pointer group/col"
            >
              <span className="flex items-center gap-2">
                <PanelLeftClose className="w-3.5 h-3.5 text-neutral-400 group-hover/col:text-amber-300 transition-colors" />
                <span>Collapse Sidemenu</span>
              </span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[9px] font-mono text-neutral-300 border border-white/10">⌘B</kbd>
            </button>
          )}

          {/* User Profile Card (Expanded) */}
          {!isCollapsed ? (
            <div className="p-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-between hover:bg-white/[0.07] transition-colors group/user">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative shrink-0">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-200 text-neutral-950 font-black text-xs flex items-center justify-center shadow-xs">
                    {userInitial}
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#141517]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate group-hover/user:text-amber-300 transition-colors">
                    {user?.name || 'Murugan Swaminathan'}
                  </p>
                  <p className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider truncate font-mono">
                    {user?.role || 'Master Owner'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="p-2 text-neutral-400 hover:text-rose-400 hover:bg-rose-500/15 rounded-xl transition-all duration-150 shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* User Avatar & Logout in Collapsed Rail */
            <div className="relative group/avatar flex justify-center">
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="w-11 h-11 rounded-2xl bg-white/[0.04] hover:bg-rose-500/20 border border-white/[0.07] hover:border-rose-500/30 text-neutral-400 hover:text-rose-400 flex items-center justify-center transition-all duration-200 group-hover/avatar:scale-105"
              >
                <LogOut className="w-4 h-4 transition-transform group-hover/avatar:translate-x-0.5" />
              </button>
              {/* Tooltip for sign out */}
              <div className="hidden lg:group-hover/avatar:flex items-center gap-2 absolute left-full ml-3.5 px-3 py-1.5 bg-[#1B1E24] text-rose-300 text-xs font-semibold rounded-xl shadow-dropdown border border-white/15 whitespace-nowrap z-50 pointer-events-none animate-in fade-in slide-in-from-left-2 duration-150">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                <span>Sign Out ({user?.name || 'Murugan S.'})</span>
                <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-[#1B1E24]" />
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
