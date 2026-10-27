import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export const SalesAnalyticsChart = ({ data: propData }) => {
  const [timeframe, setTimeframe] = useState('monthly');

  const monthlyData = [
    { name: 'Jan', value: 3200 },
    { name: 'Feb', value: 6800 },
    { name: 'Mar', value: 5200 },
    { name: 'Apr', value: 9600 },
    { name: 'May', value: 6400 },
    { name: 'Jun', value: 4200 },
    { name: 'Jul', value: 2400 },
    { name: 'Aug', value: 8600 },
    { name: 'Sep', value: 7400 },
    { name: 'Oct', value: 9900 },
    { name: 'Nov', value: 5800 },
    { name: 'Dec', value: 3100 },
  ];

  const weeklyData = [
    { name: 'Week 1', value: 4200 },
    { name: 'Week 2', value: 7800 },
    { name: 'Week 3', value: 9100 },
    { name: 'Week 4', value: 6500 },
  ];

  const dailyData = [
    { name: 'Mon', value: 1200 },
    { name: 'Tue', value: 2400 },
    { name: 'Wed', value: 3800 },
    { name: 'Thu', value: 3100 },
    { name: 'Fri', value: 4900 },
    { name: 'Sat', value: 2900 },
    { name: 'Sun', value: 1400 },
  ];

  const activeData =
    timeframe === 'daily'
      ? dailyData
      : timeframe === 'weekly'
      ? weeklyData
      : propData || monthlyData;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-neutral-900 text-white px-3 py-2 rounded-xl text-xs shadow-dropdown">
          <p className="text-neutral-400 text-[10px] uppercase font-bold">{label}</p>
          <p className="text-amber-400 font-extrabold text-sm mt-0.5">
            ${payload[0].value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h3 className="text-base font-bold text-neutral-900 tracking-tight">
            Sales Analytics
          </h3>
          <p className="text-xs text-neutral-400 mt-0.5 font-medium">
            Revenue trends and business performance over time
          </p>
        </div>

        {/* Time Segmented Pills */}
        <div className="flex items-center gap-1 bg-neutral-100/80 p-1 rounded-full self-start sm:self-auto">
          <button
            onClick={() => setTimeframe('daily')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
              timeframe === 'daily'
                ? 'bg-neutral-900 text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Daily
          </button>
          <button
            onClick={() => setTimeframe('weekly')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
              timeframe === 'weekly'
                ? 'bg-neutral-900 text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Weekly
          </button>
          <button
            onClick={() => setTimeframe('monthly')}
            className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all ${
              timeframe === 'monthly'
                ? 'bg-neutral-900 text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      {/* Recharts Bar Container with Amber Gradient */}
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={activeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="amberGoldBar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.95} />
                <stop offset="50%" stopColor="#fbbf24" stopOpacity={0.7} />
                <stop offset="100%" stopColor="#fde68a" stopOpacity={0.25} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f4f5f8" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              dy={8}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#9ca3af' }}
              axisLine={false}
              tickLine={false}
              ticks={[0, 2500, 5000, 7500, 10000]}
              domain={[0, 10000]}
              dx={-4}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(244, 245, 248, 0.4)' }} />
            <Bar
              dataKey="value"
              fill="url(#amberGoldBar)"
              radius={[8, 8, 0, 0]}
              maxBarSize={38}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
