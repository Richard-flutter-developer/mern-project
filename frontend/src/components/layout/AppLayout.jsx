import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';
import { ErrorBoundary } from '../common/ErrorBoundary';

export const AppLayout = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      const saved = localStorage.getItem('paint_sidebar_collapsed');
      return saved !== null ? saved === 'true' : false;
    } catch {
      return false;
    }
  });

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('paint_sidebar_collapsed', String(next));
      } catch (err) {
        console.warn('Could not save sidebar preference:', err);
      }
      return next;
    });
  };

  // Keyboard shortcut: ⌘B / Ctrl+B to toggle expand/close sidebar
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        toggleCollapse();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="h-screen h-[100dvh] max-h-screen w-screen overflow-hidden p-2 sm:p-3 lg:p-4 flex justify-center items-center">
      {/* Master Tablet Shell Enclosure - Responsive Screen Size Only (Never overflows window) */}
      <div className="w-full max-w-[1720px] h-full max-h-full bg-[#141517] rounded-[2rem] sm:rounded-[2.5rem] p-2 sm:p-3 lg:p-3.5 shadow-canvas flex flex-col lg:flex-row gap-2 sm:gap-3 lg:gap-3.5 relative overflow-hidden">
        {/* Dark Left Sidebar Built Directly in the Frame - Scrollable internally */}
        <Sidebar
          isOpen={mobileSidebarOpen}
          onClose={() => setMobileSidebarOpen(false)}
          isCollapsed={isCollapsed}
          onToggleCollapse={toggleCollapse}
        />

        {/* Pure White Rounded Content Body Card - Contained in black surface, Body scrollable internally */}
        <div className="bg-white rounded-[1.75rem] sm:rounded-[2rem] flex-1 min-w-0 min-h-0 h-full max-h-full flex flex-col shadow-sm overflow-hidden">
          <TopNavbar
            onOpenSidebar={() => setMobileSidebarOpen(true)}
            isSidebarCollapsed={isCollapsed}
            onToggleSidebar={toggleCollapse}
          />
          {/* Scrollable Body Content inside the white container */}
          <main className="flex-1 min-h-0 p-4 sm:p-6 lg:p-7 w-full max-w-[1600px] mx-auto overflow-y-auto">
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </main>
        </div>
      </div>
    </div>
  );
};
