import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Briefcase,
  ClipboardList,
  UserCheck,
  Palette,
  Package,
  Receipt,
  Wallet,
  ArrowUpRight,
} from 'lucide-react';

export const ModuleLaunchpad = () => {
  const actions = [
    {
      title: 'New Quotation',
      tag: 'Quotations',
      desc: 'Build itemized multi-surface estimate with 0% tax standard',
      to: '/quotations',
      icon: FileText,
      badge: 'Sales',
      colorClass: 'hover:border-blue-300 hover:bg-blue-50/40 text-blue-700 bg-blue-50/60 border-blue-100',
    },
    {
      title: 'Painting Projects',
      tag: 'Projects',
      desc: 'Track active sites, milestones, substrate diagnosis & P&L',
      to: '/projects',
      icon: Briefcase,
      badge: 'Core',
      colorClass: 'hover:border-indigo-300 hover:bg-indigo-50/40 text-indigo-700 bg-indigo-50/60 border-indigo-100',
    },
    {
      title: 'Daily Site Report',
      tag: 'Daily Work',
      desc: 'Voice dictation in English/Tamil, sq ft coated & photo logs',
      to: '/daily-reports',
      icon: ClipboardList,
      badge: 'Site Ops',
      colorClass: 'hover:border-amber-300 hover:bg-amber-50/40 text-amber-700 bg-amber-50/60 border-amber-100',
    },
    {
      title: 'Muster Roll Attendance',
      tag: 'Attendance',
      desc: 'Log daily shifts (Present / Half Day) per site for workers',
      to: '/attendance',
      icon: UserCheck,
      badge: 'Labour',
      colorClass: 'hover:border-emerald-300 hover:bg-emerald-50/40 text-emerald-700 bg-emerald-50/60 border-emerald-100',
    },
    {
      title: 'Shades & 3D Palette',
      tag: 'Shades & 3D',
      desc: '319 famous brand shades, 60-30-10 rule & 3D room preview',
      to: '/shades',
      icon: Palette,
      badge: 'Design',
      colorClass: 'hover:border-pink-300 hover:bg-pink-50/40 text-pink-700 bg-pink-50/60 border-pink-100',
    },
    {
      title: 'Stock & Auto-PO',
      tag: 'Inventory',
      desc: 'Godown stock levels, low-stock alerts & dealer Khata ledger',
      to: '/inventory',
      icon: Package,
      badge: 'Supplies',
      colorClass: 'hover:border-purple-300 hover:bg-purple-50/40 text-purple-700 bg-purple-50/60 border-purple-100',
    },
    {
      title: 'Site Expenses',
      tag: 'Expenses',
      desc: 'Record scaffold rent, tempo freight, food/tea vouchers',
      to: '/expenses',
      icon: Receipt,
      badge: 'Finance',
      colorClass: 'hover:border-rose-300 hover:bg-rose-50/40 text-rose-700 bg-rose-50/60 border-rose-100',
    },
    {
      title: 'Saturday Payroll',
      tag: 'Payroll',
      desc: 'Weekly wage settlements, advance deductions & cash disbursal',
      to: '/payroll',
      icon: Wallet,
      badge: 'Weekly',
      colorClass: 'hover:border-teal-300 hover:bg-teal-50/40 text-teal-700 bg-teal-50/60 border-teal-100',
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-4 sm:p-5">
      <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-neutral-100">
        <div>
          <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
            Panel Modules Quick Launchpad
          </h3>
          <p className="text-[11px] text-neutral-400 font-medium">
            Direct operational access across all Core Work, Site Operations, and Commercial modules
          </p>
        </div>
        <span className="hidden sm:inline-block text-[10px] font-bold text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-full uppercase tracking-wider">
          8 Quick Actions
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {actions.map((act, idx) => {
          const Icon = act.icon;
          return (
            <Link
              key={idx}
              to={act.to}
              className={`p-3.5 rounded-xl border transition-all duration-200 flex flex-col justify-between group ${act.colorClass}`}
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-white/90 shadow-2xs flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-white/80 shadow-2xs">
                    {act.badge}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-neutral-900 group-hover:text-black tracking-tight leading-tight">
                  {act.title}
                </h4>
                <p className="text-[11px] text-neutral-500 mt-1 leading-snug line-clamp-2 font-normal">
                  {act.desc}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-black/5 flex items-center justify-between text-[11px] font-semibold">
                <span className="text-neutral-600 group-hover:text-neutral-900">{act.tag}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-neutral-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

