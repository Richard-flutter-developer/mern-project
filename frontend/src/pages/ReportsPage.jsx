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
  ArrowUpRight,
  Building,
  Boxes,
  CheckCircle2,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { reportsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Tabs } from '../components/common/Tabs';
import { PageHeader } from '../components/common/PageHeader';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatusBadge } from '../components/common/StatusBadge';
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
        breadcrumbs={[{ label: 'Audit Reports' }]}
      />

      {/* Tabs */}
      <Tabs
        tabs={[
          { id: 'profitability', label: 'Project Profitability & P&L', icon: TrendingUp },
          { id: 'materials', label: 'Material Consumption & Godown Value', icon: Package },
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
          {/* Profitability KPI Strip (5 Bento Command Tiles) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {/* 1. Agreed Revenue */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-neutral-100 shadow-card-clean flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-neutral-500 leading-normal block">Agreed Revenue</span>
                <p className="text-xl sm:text-2xl font-extrabold text-neutral-900 mt-1.5 font-sans">
                  {formatINR(profitabilityData.summary?.totalAgreedRevenue ?? profitabilityData.totalRevenue ?? 0)}
                </p>
              </div>
              <p className="text-[11px] text-neutral-400 font-medium mt-2 pt-2 border-t border-neutral-100">
                {profitabilityData.summary?.totalProjects || (profitabilityData.projects || []).length} active painting contracts
              </p>
            </div>

            {/* 2. Material & Site Ops Cost */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-neutral-100 shadow-card-clean flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-neutral-500 leading-normal block">Material & Site Ops</span>
                <p className="text-xl sm:text-2xl font-extrabold text-indigo-600 mt-1.5 font-sans">
                  {formatINR(profitabilityData.summary?.totalCostWithoutLabor ?? (profitabilityData.totalCostWithoutLabor || 0))}
                </p>
              </div>
              <p className="text-[11px] text-neutral-400 font-medium mt-2 pt-2 border-t border-neutral-100">
                Asian Paints, scaffold, transport
              </p>
            </div>

            {/* 3. Labour Wages Cost */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-neutral-100 shadow-card-clean flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-neutral-500 leading-normal">Labour Wages Cost</span>
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 shrink-0">
                    Crew Shifts
                  </span>
                </div>
                <p className="text-xl sm:text-2xl font-extrabold text-amber-600 mt-1.5 font-sans">
                  {formatINR(profitabilityData.summary?.totalLaborCost ?? profitabilityData.totalLaborCost ?? 0)}
                </p>
              </div>
              <p className="text-[11px] text-amber-700 font-medium mt-2 pt-2 border-t border-neutral-100">
                Muster roll attendance & vouchers
              </p>
            </div>

            {/* 4. Total Actual Costs */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-neutral-100 shadow-card-clean flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-neutral-500 leading-normal block">Total Actual Cost</span>
                <p className="text-xl sm:text-2xl font-extrabold text-rose-600 mt-1.5 font-sans">
                  {formatINR(profitabilityData.summary?.totalActualCost ?? profitabilityData.totalCost ?? 0)}
                </p>
              </div>
              <p className="text-[11px] text-rose-600 font-medium mt-2 pt-2 border-t border-neutral-100">
                Material + Ops + Labour cost
              </p>
            </div>

            {/* 5. Realized Gross Margin */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-neutral-100 shadow-card-clean flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-neutral-500 leading-normal">Net Gross Profit</span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                    {profitabilityData.summary?.overallMarginPercentage ?? profitabilityData.overallMarginPercent ?? 0}%
                  </span>
                </div>
                <p className="text-xl sm:text-2xl font-extrabold text-emerald-700 mt-1.5 font-sans">
                  {formatINR(profitabilityData.summary?.netEstimatedProfit ?? profitabilityData.grossProfit ?? 0)}
                </p>
              </div>
              <p className="text-[11px] text-emerald-700 font-medium mt-2 pt-2 border-t border-neutral-100 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Minus labour & direct costs</span>
              </p>
            </div>
          </div>

          {/* Project Wise Profit Table */}
          <div className="bg-white rounded-3xl border border-neutral-100/90 shadow-card-clean overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider font-mono">
                  Project-Wise Financial Statement & Audit
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Line-by-line contract audit deducting material costs, operational expenses, and painter labour wages to calculate net gross profit.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto touch-pan-x overscroll-x-contain scrollbar-thin">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#18191B] border-b border-neutral-800 text-[11px] font-bold text-white uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3.5 text-white font-bold text-center w-14">S.No</th>
                    <th className="px-5 py-3.5 text-white font-bold">Site Project</th>
                    <th className="px-4 py-3.5 text-white font-bold">Customer & Location</th>
                    <th className="px-3.5 py-3.5 text-white font-bold text-center">Status</th>
                    <th className="px-4 py-3.5 text-white font-bold text-right">Agreed Revenue</th>
                    <th className="px-4 py-3.5 text-white font-bold text-right">Material / Ops</th>
                    <th className="px-4 py-3.5 text-white font-bold text-right">Labour Wages</th>
                    <th className="px-4 py-3.5 text-white font-bold text-right">Total Actual Cost</th>
                    <th className="px-4 py-3.5 text-white font-bold text-right">Gross Profit (Net)</th>
                    <th className="px-4 py-3.5 text-white font-bold text-right">Margin %</th>
                    <th className="px-3.5 py-3.5 text-white font-bold text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {(profitabilityData.projects || []).map((p, idx) => {
                    const projectId = p.projectId || p._id || p.id;
                    const margin = p.marginPercent ?? p.marginPercentage ?? 0;
                    return (
                      <tr
                        key={idx}
                        onClick={() => projectId && navigate(`/projects/${projectId}`)}
                        title="Click row to open executive project command hub"
                        className="hover:bg-neutral-50/90 cursor-pointer transition-colors group"
                      >
                        <td className="px-4 py-3.5 text-center font-mono text-neutral-400 font-semibold text-[11px] w-14">
                          {idx + 1}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="font-bold text-neutral-900 group-hover:text-black">
                            {p.title}
                          </div>
                          <div className="text-[11px] text-neutral-400 font-mono mt-0.5">
                            {p.projectNumber}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-neutral-800">
                            {p.customerName || 'Direct Client'}
                          </div>
                          <div className="text-[11px] text-neutral-400">
                            {p.area || 'Trichy'}
                          </div>
                        </td>
                        <td className="px-3.5 py-3.5 text-center">
                          <StatusBadge status={p.status} size="sm" />
                        </td>
                        <td className="px-4 py-3.5 text-right font-bold text-neutral-900 font-sans">
                          {formatINR(p.agreedRevenue ?? p.agreedAmount ?? 0)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-medium text-neutral-700 font-sans">
                          {formatINR(p.costWithoutLabor ?? (p.materialCost || 0) + (p.otherCost || 0))}
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold text-amber-700 font-sans">
                          {formatINR(p.laborCost || 0)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-bold text-rose-600 font-sans">
                          {formatINR(p.actualCost ?? p.totalCost ?? 0)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-bold text-emerald-700 font-sans">
                          {formatINR(p.estimatedMargin ?? p.profit ?? 0)}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            margin >= 30
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : margin >= 15
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}>
                            {margin}%
                          </span>
                        </td>
                        <td className="px-3.5 py-3.5 text-center">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (projectId) navigate(`/projects/${projectId}`);
                            }}
                            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
                            title="View project details"
                          >
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === 'materials' && materialData ? (
        <div className="space-y-6">
          {/* Material Stock KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
              <span className="text-xs font-semibold text-neutral-500">Godown Inventory Value</span>
              <p className="text-2xl font-extrabold text-neutral-900 mt-2 font-sans">
                {formatINR(materialData.totalInventoryValue || 0)}
              </p>
              <p className="text-[11px] text-neutral-400 font-medium mt-1">Current Central Stock valuation</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
              <span className="text-xs font-semibold text-neutral-500">Catalogued Material SKUs</span>
              <p className="text-2xl font-extrabold text-neutral-900 mt-2 font-sans">
                {materialData.totalMaterials || 0}
              </p>
              <p className="text-[11px] text-neutral-400 font-medium mt-1">Primers, coatings, putties</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
              <span className="text-xs font-semibold text-neutral-500">Low Stock Reorders</span>
              <p className="text-2xl font-extrabold text-rose-600 mt-2 font-sans">
                {materialData.lowStockCount || 0}
              </p>
              <p className="text-[11px] text-rose-500 font-medium mt-1">Items below safety trigger</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
              <span className="text-xs font-semibold text-neutral-500">Site Material Dispatched</span>
              <p className="text-2xl font-extrabold text-indigo-600 mt-2 font-sans">
                {formatINR(materialData.totalConsumptionCost || 0)}
              </p>
              <p className="text-[11px] text-neutral-400 font-medium mt-1">Issued to active sites</p>
            </div>
          </div>

          {/* Project-Wise Material Consumption Table */}
          <div className="bg-white rounded-3xl border border-neutral-100/90 shadow-card-clean overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-100">
              <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider font-mono">
                Project Site Material Consumption Breakdown
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Audit of paint and supplies dispatched from warehouse to painting sites.
              </p>
            </div>

            {(materialData.projectWise || []).length === 0 ? (
              <div className="p-8 text-center text-xs text-neutral-400 font-medium">
                No site material dispatches logged yet.
              </div>
            ) : (
              <div className="overflow-x-auto touch-pan-x overscroll-x-contain scrollbar-thin">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#18191B] border-b border-neutral-800 text-[11px] font-bold text-white uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3.5 text-white font-bold text-center w-14">S.No</th>
                      <th className="px-5 py-3.5 text-white font-bold">Site Project Name</th>
                      <th className="px-4 py-3.5 text-white font-bold">Dispatched Materials Summary</th>
                      <th className="px-4 py-3.5 text-white font-bold text-right">Items Dispatched</th>
                      <th className="px-4 py-3.5 text-white font-bold text-right">Total Dispatched Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {materialData.projectWise.map((pw, idx) => (
                      <tr key={idx} className="hover:bg-neutral-50/70 transition-colors">
                        <td className="px-4 py-3.5 text-center font-mono text-neutral-400 font-semibold text-[11px] w-14">
                          {idx + 1}
                        </td>
                        <td className="px-5 py-3.5 font-bold text-neutral-900">
                          {pw.project}
                        </td>
                        <td className="px-4 py-3.5 text-neutral-600">
                          {(pw.items || []).map((it) => `${it.material} (${it.quantity} ${it.unit})`).join(', ') || 'Direct Dispatch'}
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold text-neutral-700">
                          {(pw.items || []).length}
                        </td>
                        <td className="px-4 py-3.5 text-right font-extrabold text-neutral-900">
                          {formatINR(pw.totalCost)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : activeTab === 'leads' && leadData ? (
        <div className="space-y-6">
          {/* Leads KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
              <span className="text-xs font-semibold text-neutral-500">Total Enquiries Captured</span>
              <p className="text-2xl font-extrabold text-neutral-900 mt-2 font-sans">{leadData.totalLeads || 0}</p>
              <p className="text-[11px] text-neutral-400 font-medium mt-1">All pipeline channels</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
              <span className="text-xs font-semibold text-neutral-500">Active In-Progress Leads</span>
              <p className="text-2xl font-extrabold text-blue-600 mt-2 font-sans">{leadData.activeLeads || 0}</p>
              <p className="text-[11px] text-neutral-400 font-medium mt-1">In estimation & qualification</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
              <span className="text-xs font-semibold text-neutral-500">Won Contracts</span>
              <p className="text-2xl font-extrabold text-emerald-700 mt-2 font-sans">{leadData.wonLeads || 0}</p>
              <p className="text-[11px] text-emerald-600 font-medium mt-1">Converted to active sites</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
              <span className="text-xs font-semibold text-neutral-500">Conversion Success Rate</span>
              <p className="text-2xl font-extrabold text-neutral-900 mt-2 font-sans">
                {leadData.conversionRate || 0}%
              </p>
              <p className="text-[11px] text-neutral-400 font-medium mt-1">Lead to contract conversion</p>
            </div>
          </div>

          {/* Lead Source Breakdown Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Acquisition Channels */}
            <div className="bg-white p-6 rounded-3xl border border-neutral-100/90 shadow-card-clean">
              <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider font-mono mb-4">
                Enquiry Acquisition Channels
              </h4>
              <div className="space-y-3">
                {Object.entries(leadData.sourceBreakdown || {}).map(([source, count], idx) => {
                  const pct = leadData.totalLeads > 0 ? ((count / leadData.totalLeads) * 100).toFixed(1) : 0;
                  return (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-neutral-50/80 border border-neutral-100">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-neutral-900" />
                        <span className="text-xs font-bold text-neutral-800">{source || 'Direct Referral'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-neutral-900">{count}</span>
                        <span className="text-[10px] font-mono font-semibold text-neutral-400 bg-white px-2 py-0.5 rounded-full border border-neutral-200">
                          {pct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pipeline Stage Distribution */}
            <div className="bg-white p-6 rounded-3xl border border-neutral-100/90 shadow-card-clean">
              <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider font-mono mb-4">
                Pipeline Stage Distribution
              </h4>
              <div className="space-y-3">
                {Object.entries(leadData.statusBreakdown || {}).map(([status, count], idx) => {
                  const pct = leadData.totalLeads > 0 ? ((count / leadData.totalLeads) * 100).toFixed(1) : 0;
                  return (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-neutral-50/80 border border-neutral-100">
                      <div className="flex items-center gap-2.5">
                        <StatusBadge status={status} size="sm" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-neutral-900">{count} leads</span>
                        <span className="text-[10px] font-mono font-semibold text-neutral-400 bg-white px-2 py-0.5 rounded-full border border-neutral-200">
                          {pct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
