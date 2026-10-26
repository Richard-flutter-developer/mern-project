import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Package,
  Users2,
  Calendar,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react';
import { reportsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatINR, formatPercent, formatDate } from '../utils/formatters';

export const ReportsPage = () => {
  const { addToast } = useNotification();
  const [activeTab, setActiveTab] = useState('profitability'); // profitability, materials, leads

  const [profitabilityData, setProfitabilityData] = useState(null);
  const [materialData, setMaterialData] = useState(null);
  const [leadData, setLeadData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'profitability') {
        const res = await reportsApi.getProfitability();
        setProfitabilityData(res.data);
      } else if (activeTab === 'materials') {
        const res = await reportsApi.getMaterialConsumption();
        setMaterialData(res.data);
      } else if (activeTab === 'leads') {
        const res = await reportsApi.getLeadConversion();
        setLeadData(res.data);
      }
    } catch (err) {
      addToast(err.message || 'Failed to generate report', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [activeTab]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Financial & Operational Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Audit project profitability margins, material consumption on site, and sales conversion rates
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-xs">
          <button
            onClick={() => setActiveTab('profitability')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'profitability' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Project Margins</span>
          </button>
          <button
            onClick={() => setActiveTab('materials')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'materials' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Material Usage</span>
          </button>
          <button
            onClick={() => setActiveTab('leads')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'leads' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users2 className="w-4 h-4" />
            <span>Sales Conversion</span>
          </button>
        </div>
      </div>

      {/* TAB 1: PROFITABILITY & VARIANCE */}
      {activeTab === 'profitability' && (
        <div className="space-y-6">
          {isLoading ? (
            <LoadingSpinner label="Auditing project variances..." size="md" />
          ) : (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white p-4.5 rounded-2xl border border-slate-200 shadow-xs">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Agreed Revenue</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">
                    {formatINR(profitabilityData?.summary?.totalAgreedRevenue)}
                  </p>
                </div>

                <div className="bg-white p-4.5 rounded-2xl border border-slate-200 shadow-xs">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Actual Costs</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">
                    {formatINR(profitabilityData?.summary?.totalActualCost)}
                  </p>
                </div>

                <div className="bg-white p-4.5 rounded-2xl border border-slate-200 shadow-xs">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Net Estimated Profit</p>
                  <p className="text-xl font-bold text-emerald-600 mt-1">
                    {formatINR(profitabilityData?.summary?.netEstimatedProfit)}
                  </p>
                </div>

                <div className="bg-white p-4.5 rounded-2xl border border-slate-200 shadow-xs">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Overall Margin</p>
                  <p className="text-xl font-bold text-brand-600 mt-1">
                    {formatPercent(profitabilityData?.summary?.overallMarginPercentage)}
                  </p>
                </div>
              </div>

              {/* Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Project-Wise Variance & Gross Profit Analysis
                  </h3>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b text-slate-600 uppercase font-bold tracking-wider">
                      <tr>
                        <th className="p-3.5">Project / Site</th>
                        <th className="p-3.5">Agreed Revenue</th>
                        <th className="p-3.5">Budgeted Cost</th>
                        <th className="p-3.5">Actual Cost</th>
                        <th className="p-3.5">Cost Variance</th>
                        <th className="p-3.5">Est. Profit</th>
                        <th className="p-3.5">Margin %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {profitabilityData?.projects?.map((p) => {
                        const isOver = p.costVariance > 0;
                        return (
                          <tr key={p.projectId} className="hover:bg-slate-50">
                            <td className="p-3.5">
                              <span className="font-bold text-slate-900 block">{p.title}</span>
                              <span className="text-[11px] text-slate-500">{p.customerName} • {p.area}</span>
                            </td>
                            <td className="p-3.5 font-bold text-slate-900">{formatINR(p.agreedRevenue)}</td>
                            <td className="p-3.5 text-slate-600">{formatINR(p.budgetedCost)}</td>
                            <td className="p-3.5 font-bold text-slate-900">{formatINR(p.actualCost)}</td>
                            <td className="p-3.5">
                              <span className={`font-bold ${isOver ? 'text-rose-600' : 'text-emerald-700'}`}>
                                {isOver ? `+${formatINR(p.costVariance)}` : formatINR(p.costVariance)}
                              </span>
                            </td>
                            <td className="p-3.5 font-bold text-emerald-600">{formatINR(p.estimatedMargin)}</td>
                            <td className="p-3.5 font-bold text-slate-900">{p.marginPercentage}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: MATERIAL USAGE */}
      {activeTab === 'materials' && (
        <div className="space-y-6">
          {isLoading ? (
            <LoadingSpinner label="Auditing stock movements..." size="md" />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Material-Wise Summary */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-4">
                  Material Consumption Aggregates
                </h3>
                <div className="space-y-3">
                  {materialData?.materialWise?.map((m, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-900 block">{m.material}</span>
                        <span className="text-slate-500 text-[11px]">
                          Total Consumed: <span className="font-bold text-slate-800">{m.totalQty} {m.unit || 'Units'}</span>
                        </span>
                      </div>
                      <span className="font-bold text-sm text-brand-700">{formatINR(m.totalCost)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Site-Wise Summary */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-4">
                  Site-Wise Material Expenditures
                </h3>
                <div className="space-y-3">
                  {materialData?.projectWise?.map((p, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                      <div className="flex items-center justify-between font-bold text-slate-900 mb-2">
                        <span>{p.project}</span>
                        <span className="text-brand-700 font-extrabold">{formatINR(p.totalCost)}</span>
                      </div>
                      <div className="space-y-1 text-slate-600 pl-2 border-l-2 border-slate-200 text-[11px]">
                        {p.items?.map((it, ii) => (
                          <div key={ii} className="flex justify-between">
                            <span>{it.material} ({it.quantity} {it.unit})</span>
                            <span className="font-semibold">{formatINR(it.cost)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: LEAD CONVERSION */}
      {activeTab === 'leads' && (
        <div className="space-y-6">
          {isLoading ? (
            <LoadingSpinner label="Auditing lead conversion rates..." size="md" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Inquiries</p>
                <p className="text-3xl font-black text-slate-900 mt-2">{leadData?.totalLeads || 0}</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Won Projects</p>
                <p className="text-3xl font-black text-emerald-600 mt-2">{leadData?.wonLeads || 0}</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Conversion Rate</p>
                <p className="text-3xl font-black text-brand-600 mt-2">{leadData?.conversionRate || 0}%</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
