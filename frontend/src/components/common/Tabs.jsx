import React from 'react';

export const Tabs = ({
  tabs = [],
  activeTab,
  onChange,
  className = '',
}) => {
  return (
    <div className={`border-b border-slate-200 mb-4 sm:mb-6 ${className}`}>
      <nav className="flex space-x-3 sm:space-x-6 overflow-x-auto scrollbar-none touch-pan-x -mx-1 px-1 sm:mx-0 sm:px-0 py-0.5" aria-label="Tabs">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              onClick={() => onChange(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 py-2.5 sm:py-3 px-1 border-b-2 font-medium text-xs whitespace-nowrap transition-all ${
                isActive
                  ? 'border-brand-600 text-brand-700 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
              }`}
            >
              {Icon && (
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-brand-600' : 'text-slate-400'
                  }`}
                />
              )}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`ml-1 px-1.5 py-0.5 text-[10px] rounded-full font-bold ${
                    isActive
                      ? 'bg-brand-100 text-brand-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
