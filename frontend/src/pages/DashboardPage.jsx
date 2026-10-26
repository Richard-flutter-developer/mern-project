import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  RefreshCw,
  Plus,
  AlertTriangle,
  Package,
  CalendarCheck2,
  PhoneCall,
  ArrowUpRight,
} from 'lucide-react';
import { dashboardApi } from '../services/api';
import { MetricsGrid } from '../components/dashboard/MetricsGrid';
import { AttentionAlerts } from '../components/dashboard/AttentionAlerts';
import { ProjectHealthTable } from '../components/dashboard/ProjectHealthTable';
import { WorkforceCard } from '../components/dashboard/WorkforceCard';
import { RevenueCostChart } from '../components/dashboard/RevenueCostChart';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Button } from '../components/common/Button';
import { formatDate, formatINR } from '../utils/formatters';

export const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadDashboard = async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    setError(null);

    try {
      const res = await dashboardApi.getOverview();
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard operational data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (isLoading) {
    return <LoadingSpinner label="Aggregating live contractor metrics..." size="lg" className="min-h-[60vh]" />;
  }

  if (error) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center text-rose-800">
        <p className="font-bold">Error loading dashboard</p>
        <p className="text-xs mt-1 text-rose-600">{error}</p>
        <Button onClick={() => loadDashboard()} size="sm" variant="outline" className="mt-4">
          Retry
        </Button>
      </div>
    );
  }

  const {
    summaryMetrics = {},
    attentionItems = [],
    projectHealthList = [],
    workforceMonitoring = {},
    lowStockMaterials = [],
    followUpsDueToday = [],
    todayReports = [],
  } = data || {};

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Centralized Operations & Monitoring
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real-time status of painting sites, workforce attendance, finances, and material stocks in Trichy
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadDashboard(true)}
            isLoading={isRefreshing}
            icon={RefreshCw}
          >
            Refresh
          </Button>

          <Link to="/leads?action=new">
            <Button variant="primary" size="sm" icon={Plus}>
              New Enquiry
            </Button>
          </Link>
        </div>
      </div>

      {/* 1. Attention items banner */}
      <AttentionAlerts items={attentionItems} />

      {/* 2. Top Metric Cards */}
      <MetricsGrid metrics={summaryMetrics} />

      {/* 3. Main Operational Sections (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols wide on desktop) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Liquidity Chart */}
          <RevenueCostChart
            revenue={summaryMetrics.monthRevenueCollected || 0}
            expenses={summaryMetrics.monthExpenses || 0}
            receivables={summaryMetrics.outstandingReceivables || 0}
          />

          {/* Active Projects Table */}
          <ProjectHealthTable projects={projectHealthList} />
        </div>

        {/* Right Column (1 Col wide on desktop) */}
        <div className="space-y-6">
          {/* Workforce & Deployment */}
          <WorkforceCard workforce={workforceMonitoring} />

          {/* Follow-ups Due Today */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-brand-600" />
                <h3 className="text-sm font-bold text-slate-900">Follow-Ups Due Today</h3>
              </div>
              <Link to="/leads" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                <span>View CRM</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="mt-3 space-y-2.5">
              {followUpsDueToday.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">No follow-ups due today.</p>
              ) : (
                followUpsDueToday.map((lead) => (
                  <Link
                    key={lead._id}
                    to={`/leads/${lead._id}`}
                    className="block p-3 rounded-xl bg-slate-50 hover:bg-brand-50/50 border border-slate-100 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{lead.customerName}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                        {lead.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
                      <span>{lead.siteAddress?.area || 'Trichy'}</span>
                      <span className="font-semibold text-slate-700">{lead.phone}</span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Low Stock Material Warnings */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-rose-600" />
                <h3 className="text-sm font-bold text-slate-900">Low Stock Inventory</h3>
              </div>
              <Link to="/inventory" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                <span>Inventory</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="mt-3 space-y-2.5">
              {lowStockMaterials.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">Stock levels healthy.</p>
              ) : (
                lowStockMaterials.map((mat) => (
                  <div key={mat._id} className="p-3 rounded-xl bg-rose-50/50 border border-rose-100 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 truncate max-w-[180px]">{mat.name}</span>
                      <span className="font-bold text-rose-700">
                        {mat.currentStock} {mat.unit}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
                      <span>Brand: {mat.brand}</span>
                      <span className="text-slate-400">Reorder at: {mat.reorderLevel} {mat.unit}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
