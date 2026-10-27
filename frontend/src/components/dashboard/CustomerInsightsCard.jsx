import React from 'react';
import { UserPlus, Crown, Users, TrendingUp } from 'lucide-react';

export const CustomerInsightsCard = ({
  insightsData,
  topCustomersData,
  activePromotionsData,
}) => {
  const defaultInsights = [
    {
      title: 'New Customers',
      subtitle: 'This week',
      count: '15',
      icon: UserPlus,
      iconBg: 'bg-[#edf5ff] text-[#2563eb]',
    },
    {
      title: 'VIP Customers',
      subtitle: 'Active',
      count: '12',
      icon: Crown,
      iconBg: 'bg-[#fff7ed] text-[#ea580c]',
    },
    {
      title: 'Total Customers',
      subtitle: 'All time',
      count: '2,847',
      icon: Users,
      iconBg: 'bg-[#f0fdf4] text-[#16a34a]',
    },
  ];

  const defaultTopCustomers = [
    {
      name: 'Alice Johnson',
      orders: '18 orders',
      spent: '$2,340',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
      initials: 'AJ',
      avatarBg: 'bg-rose-100 text-rose-700',
    },
    {
      name: 'Robert Smith',
      orders: '12 orders',
      spent: '$1,980',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
      initials: 'RS',
      avatarBg: 'bg-blue-100 text-blue-700',
    },
    {
      name: 'Maria Garcia',
      orders: '16 orders',
      spent: '$1,650',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      initials: 'MG',
      avatarBg: 'bg-amber-100 text-amber-700',
    },
  ];

  const defaultPromotions = [
    {
      title: 'Holiday Sale',
      meta: 'Discount Code: 234 used',
      status: 'Active',
    },
    {
      title: 'New Customer Welcome',
      meta: 'Email Campaign: 89% open rate',
      status: 'Running',
    },
  ];

  const insights = insightsData || defaultInsights;
  const topCustomers = topCustomersData || defaultTopCustomers;
  const promotions = activePromotionsData || defaultPromotions;

  return (
    <div className="space-y-6">
      {/* 1. Customer Insights Master Card */}
      <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-6 space-y-6">
        <div>
          <h3 className="text-base font-bold text-neutral-900 tracking-tight">
            Customer Insights
          </h3>
        </div>

        {/* 3 Overview Metrics with Soft Pastel Icons */}
        <div className="space-y-3.5">
          {insights.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}
                >
                  <item.icon className="w-4 h-4 stroke-[2.2]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-neutral-800 leading-tight">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-neutral-400 font-medium mt-0.5">
                    {item.subtitle}
                  </p>
                </div>
              </div>
              <span className="text-sm font-extrabold text-neutral-900">
                {item.count}
              </span>
            </div>
          ))}
        </div>

        {/* Top Customers Section */}
        <div className="pt-2 border-t border-neutral-100/90">
          <p className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-3">
            Top Customers
          </p>
          <div className="space-y-3">
            {topCustomers.map((cust, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold overflow-hidden ${cust.avatarBg}`}
                  >
                    {cust.avatar ? (
                      <img
                        src={cust.avatar}
                        alt={cust.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      cust.initials
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-neutral-800 leading-tight">
                      {cust.name}
                    </p>
                    <p className="text-[10px] text-neutral-400 font-medium">
                      {cust.orders}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-emerald-600">
                  {cust.spent}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Customer Retention Progress Bar */}
        <div className="pt-2 border-t border-neutral-100/90">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-neutral-800">
              Customer Retention
            </span>
            <span className="text-xs font-extrabold text-emerald-600">
              60%
            </span>
          </div>
          <div className="w-full bg-neutral-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-400 to-brand-500 h-2 rounded-full"
              style={{ width: '60%' }}
            />
          </div>
          <p className="text-[11px] text-neutral-400 font-medium mt-1.5 flex items-center gap-1">
            <span className="text-emerald-600 font-semibold">+2.4%</span> from last month
          </p>
        </div>
      </div>

      {/* 2. Active Promotions Card */}
      <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-6">
        <h3 className="text-base font-bold text-neutral-900 tracking-tight mb-4">
          Active Promotions
        </h3>
        <div className="space-y-3.5">
          {promotions.map((promo, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-3 rounded-xl bg-neutral-50/70 border border-neutral-100"
            >
              <div>
                <p className="text-xs font-bold text-neutral-800">
                  {promo.title}
                </p>
                <p className="text-[11px] text-neutral-400 font-medium mt-0.5">
                  {promo.meta}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#eef9f2] text-[#15803d]">
                {promo.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
