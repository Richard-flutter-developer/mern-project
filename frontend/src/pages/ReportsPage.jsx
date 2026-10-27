import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Package,
  Users2,
  Calendar,
  AlertCircle,
  FileSpreadsheet,
  Coins,
  ArrowRight,
} from 'lucide-react';
import { reportsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Tabs } from '../components/common/Tabs';
import { DataTable } from '../components/common/DataTable';
import { PageHeader } from '../components/common/PageHeader';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatINR, formatPercent, formatDate } from '../utils/formatters';
import { useNavigate } from 'react-router-dom';

export const ReportsPage = () => {
  const navigate = useNavigate();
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
      <PageHeader
        title="Business Analytics & Financial Audits"
        subtitle="Audit project profitability margins, actual material consumption against budget, and lead conversion rates."
        breadcrumbs={[{ label: 'Reports' }]}
      />

      {/* Tabs */}
      <Tabs
        tabs={[
          { id: 'profitability', label: 'Project Profitability & P&L', icon: TrendingUp },
          { id: 'materials', label: 'Material Consumption & Stock Value', icon: Package },
          { id: 'leads', label: 'Sales Pipeline & Conversion', icon: Users2 },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {isLoading ? (
        <LoadingSpinner
          label="Aggregating financial and operational reporting records..."
          size="md"
          className="py-12"
        />
      ) : activeTab === 'profitability' && profitabilityData ? (
        <div className="space-y-6">
          {/* Profitability KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                Total Invoiced Value
              </span>
              <p className="text-xl font-bold text-slate-900 mt-1">
                {formatINR(profitabilityData.totalRevenue || 0)}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Across all completed sites</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                Actual Costs Incurred
              </span>
              <p className="text-xl font-bold text-slate-900 mt-1">
                {formatINR(profitabilityData.totalCost || 0)}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Paint, labor & site transport</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                Realized Gross Profit
              </span>
              <p className="text-xl font-bold text-emerald-700 mt-1">
                {formatINR(profitabilityData.grossProfit || 0)}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Revenue minus direct costs</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                Average Gross Margin %
              </span>
              <p className="text-xl font-bold text-emerald-700 mt-1">
                {formatPercent(profitabilityData.overallMarginPercent || 0)}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Healthy contracting margin</p>
            </div>
          </div>

          {/* Project Wise Profit Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Project-Wise Gross Margin Breakdown
              </h3>
            </div>

            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3">Project / Site</th>
                  <th className="px-4 py-3 text-right">Agreed Revenue</th>
                  <th className="px-4 py-3 text-right">Actual Cost</th>
                  <th className="px-4 py-3 text-right">Gross Profit</th>
                  <th className="px-4 py-3 text-right">Margin %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(profitabilityData.projects || []).map((p, idx) => (
                  <tr
                    key={idx}
                    onClick={() => (p._id || p.id) && navigate(`/projects/${p._id || p.id}`)}
                    title={p._id || p.id ? 'Click row to view project contract details' : undefined}
                    className={`transition-colors ${
                      p._id || p.id ? 'hover:bg-neutral-50/90 cursor-pointer' : 'hover:bg-slate-50/50'
                    }`}
                  >
                    <td className="px-5 py-3 font-bold text-slate-900">{p.title}</td>
                    <td className="px-4 py-3 text-right font-medium text-slate-800">
                      {formatINR(p.agreedAmount)}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">
                      {formatINR(p.totalCost)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-emerald-700">
                      {formatINR(p.profit)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-800">
                      {formatPercent(p.marginPercent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'materials' && materialData ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                Godown Inventory Value
              </span>
              <p className="text-xl font-bold text-slate-900 mt-1">
                {formatINR(materialData.totalInventoryValue || 0)}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Current Central Stock asset value</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                Total Material Types
              </span>
              <p className="text-xl font-bold text-slate-900 mt-1">
                {materialData.totalMaterials || 0}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Primers, coatings, putties</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                Low Stock Warning Items
              </span>
              <p className="text-xl font-bold text-rose-700 mt-1">
                {materialData.lowStockCount || 0}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Below reorder trigger</p>
            </div>
          </div>
        </div>
      ) : activeTab === 'leads' && leadData ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                Total Enquiries Captured
              </span>
              <p className="text-xl font-bold text-slate-900 mt-1">{leadData.totalLeads || 0}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                Won Painting Contracts
              </span>
              <p className="text-xl font-bold text-emerald-700 mt-1">{leadData.wonLeads || 0}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                Conversion Success Rate
              </span>
              <p className="text-xl font-bold text-brand-700 mt-1">
                {formatPercent(leadData.conversionRate || 0)}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
