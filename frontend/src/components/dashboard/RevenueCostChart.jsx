import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { formatINR } from '../../utils/formatters';

export const RevenueCostChart = ({
  revenue = 0,
  expenses = 0,
  receivables = 0,
}) => {
  const chartData = [
    {
      name: 'Cash Flow',
      'Collected Revenue': revenue,
      'Total Expenses': expenses,
      'Pending Receivables': receivables,
    },
  ];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-800 text-xs">
          <p className="font-bold border-b border-slate-700 pb-1 mb-1.5">Financial Summary</p>
          {payload.map((entry, index) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4 py-0.5">
              <span style={{ color: entry.color }} className="font-medium">
                {entry.name}:
              </span>
              <span className="font-bold">{formatINR(entry.value)}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          Financial Liquidity & Receivables
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Comparison of cash collected, recorded costs, and pending customer collections
        </p>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} />
            <YAxis
              tickFormatter={(val) => `₹${val / 1000}k`}
              tick={{ fontSize: 11, fill: '#64748b' }}
              axisLine={{ stroke: '#e2e8f0' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
            <Bar dataKey="Collected Revenue" fill="#10b981" radius={[6, 6, 0, 0]} />
            <Bar dataKey="Total Expenses" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            <Bar dataKey="Pending Receivables" fill="#f43f5e" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
