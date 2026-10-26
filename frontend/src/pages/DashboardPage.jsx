import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  RefreshCw,
  Plus,
  Package,
  PhoneCall,
  ArrowUpRight,
  Calendar,
} from 'lucide-react';
import { dashboardApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { MetricsGrid } from '../components/dashboard/MetricsGrid';
import { AttentionAlerts } from '../components/dashboard/AttentionAlerts';
import { ProjectHealthTable } from '../components/dashboard/ProjectHealthTable';
import { WorkforceCard } from '../components/dashboard/WorkforceCard';
import { RevenueCostChart } from '../components/dashboard/RevenueCostChart';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Button } from '../components/common/Button';
import { PageHeader } from '../components/common/PageHeader';
import { formatPhone } from '../utils/formatters';

export const DashboardPage = () => {
  const { user } = useAuth();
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
    return (
      <LoadingSpinner
        label="Aggregating live contractor metrics from MongoDB..."
        size="lg"
        className="min-h-[60vh]"
      />
    );
  }

  if (error) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center text-rose-800 max-w-lg mx-auto my-12">
        <p className="font-bold">Error loading dashboard</p>
        <p className="text-xs mt-1 text-rose-600 leading-relaxed">{error}</p>
        <Button onClick={() => loadDashboard()} size="sm" variant="outline" className="mt-4">
          Retry Aggregation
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
  } = data || {};

  return (
    <div className="space-y-6">
      {/* Executive Command Header */}
      <PageHeader
        title={`Welcome back, ${user?.name || 'Director'}`}
        subtitle="Real-time operational command center tracking active painting sites, workforce attendance, cashflow, and material stock across Trichy."
        badge={
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-50 text-brand-700 border border-brand-200/80">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-600 animate-pulse" />
            Live Database Sync
          </span>
        }
        actions={
          <>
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
                New Lead
              </Button>
            </Link>
          </>
        }
      />

      {/* 1. Immediate Attention Feed */}
      <AttentionAlerts items={attentionItems} />

      {/* 2. Executive KPI Grid */}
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
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-sky-50 border border-sky-200/60 flex items-center justify-center text-sky-700">
                  <PhoneCall className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    Follow-Ups Due Today
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Client enquiries scheduled for contact
                  </p>
                </div>
              </div>
              <Link
                to="/leads"
                className="text-xs font-semibold text-brand-700 hover:text-brand-800 flex items-center gap-1"
              >
                <span>CRM</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="mt-3.5 space-y-2">
              {followUpsDueToday.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">
                  No lead follow-ups due today.
                </p>
              ) : (
                followUpsDueToday.map((lead) => (
                  <Link
                    key={lead._id}
                    to={`/leads/${lead._id}`}
                    className="block p-3 rounded-xl bg-slate-50/70 hover:bg-brand-50/30 border border-slate-100 hover:border-brand-200/60 transition-all text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 truncate">
                        {lead.customerName}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60">
                        {lead.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
                      <span>{lead.siteAddress?.area || 'Trichy'}</span>
                      <span className="font-medium text-slate-700">
                        {formatPhone(lead.phone)}
                      </span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Low Stock Material Warnings */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200/60 flex items-center justify-center text-rose-700">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    Low Stock Godown Materials
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Items below reorder threshold
                  </p>
                </div>
              </div>
              <Link
                to="/inventory"
                className="text-xs font-semibold text-brand-700 hover:text-brand-800 flex items-center gap-1"
              >
                <span>Stock</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="mt-3.5 space-y-2">
              {lowStockMaterials.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">
                  Godown inventory levels healthy.
                </p>
              ) : (
                lowStockMaterials.map((mat) => (
                  <div
                    key={mat._id}
                    className="p-3 rounded-xl bg-rose-50/40 border border-rose-200/70 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 truncate max-w-[170px]">
                        {mat.name}
                      </span>
                      <span className="font-bold text-rose-700">
                        {mat.currentStock} {mat.unit}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
                      <span>Brand: {mat.brand}</span>
                      <span className="text-slate-400">
                        Reorder: {mat.reorderLevel} {mat.unit}
                      </span>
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
