import React, { useState, useEffect } from 'react';
import { dashboardApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Button } from '../components/common/Button';
import { AttentionAlerts } from '../components/dashboard/AttentionAlerts';
import { ModuleLaunchpad } from '../components/dashboard/ModuleLaunchpad';
import { MetricsGrid } from '../components/dashboard/MetricsGrid';
import { WeatherForecastCard } from '../components/dashboard/WeatherForecastCard';
import { ProjectHealthTable } from '../components/dashboard/ProjectHealthTable';
import { WorkforceCard } from '../components/dashboard/WorkforceCard';
import { RevenueCostChart } from '../components/dashboard/RevenueCostChart';
import { QuotationsFeedCard } from '../components/dashboard/QuotationsFeedCard';
import { DailyWorkFeedCard } from '../components/dashboard/DailyWorkFeedCard';
import { InventoryAlertsCard } from '../components/dashboard/InventoryAlertsCard';
import { LeadsPipelineCard } from '../components/dashboard/LeadsPipelineCard';
import { ExpensesFeedCard } from '../components/dashboard/ExpensesFeedCard';
import {
  RotateCcw,
  Sparkles,
  Layers,
  Briefcase,
  Wrench,
  TrendingUp,
  Clock,
  ShieldCheck,
} from 'lucide-react';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastRefreshedAt, setLastRefreshedAt] = useState(new Date());
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'core' | 'operations' | 'commercial'

  const loadDashboard = async (isManual = false) => {
    if (isManual) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);
    try {
      const res = await dashboardApi.getOverview();
      setData(res.data);
      setLastRefreshedAt(new Date());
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
        label="Aggregating operational command metrics across all painting modules..."
        size="lg"
        className="min-h-[60vh]"
      />
    );
  }

  if (error) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-3xl p-8 text-center text-rose-800 max-w-lg mx-auto my-12 shadow-xs">
        <p className="text-base font-bold">Error Aggregating Dashboard Data</p>
        <p className="text-xs mt-2 text-rose-600 leading-relaxed">{error}</p>
        <Button onClick={() => loadDashboard()} size="sm" variant="outline" className="mt-5">
          Retry Aggregation
        </Button>
      </div>
    );
  }

  const {
    summaryMetrics = {},
    projectHealthList = [],
    workforceMonitoring = {},
    quotationsData = {},
    dailyReportsData = {},
    inventoryData = {},
    leadsData = {},
    financeData = {},
    attentionItems = [],
  } = data || {};

  const tabs = [
    { id: 'all', label: 'All Modules Overview', icon: Layers, count: null },
    { id: 'core', label: 'Core Projects & Scope', icon: Briefcase, count: summaryMetrics.activeProjects || 0 },
    { id: 'operations', label: 'Site Operations & Labour', icon: Wrench, count: workforceMonitoring.workersDeployedToday || 0 },
    { id: 'commercial', label: 'Commercial & Cashflow', icon: TrendingUp, count: quotationsData.pendingQuotesCount || 0 },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Executive Operations Header */}
      <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-neutral-900 text-white tracking-wider uppercase font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live DB Command
            </span>
            <span className="text-[11px] font-semibold text-neutral-400">
              Tiruchirappalli Operations HQ
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight mt-1.5">
            Welcome back, {user?.name || 'Richard'}
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Real-time business status across Contracts, Site Work, Supplies, Labour & Finance
          </p>
        </div>

        {/* Header Controls: Live status & Refresh */}
        <div className="flex items-center gap-3 self-start md:self-auto flex-wrap">
          <div className="text-right hidden sm:block">
            <span className="text-[10px] font-semibold text-neutral-400 block uppercase tracking-wider">
              Last Synced
            </span>
            <span className="text-xs font-mono font-bold text-neutral-700">
              {lastRefreshedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>

          <button
            onClick={() => loadDashboard(true)}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-semibold rounded-xl border border-neutral-200 transition-all cursor-pointer shadow-2xs disabled:opacity-60"
            title="Refresh dashboard database aggregations"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-neutral-900' : ''}`} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* 2. Immediate Owner Attention Alerts Feed */}
      <AttentionAlerts items={attentionItems} />

      {/* 3. Panel Modules 6-Pillar KPI Ribbon */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-neutral-900 tracking-tight uppercase tracking-wider">
            Key Operational & Financial Indicators
          </h2>
          <span className="text-xs text-neutral-400 font-medium">
            0% Tax-Free Standard • Tiruchirappalli Hub
          </span>
        </div>
        <MetricsGrid metrics={summaryMetrics} workforce={workforceMonitoring} />
      </div>

      {/* 4. Panel Modules Quick Launchpad */}
      <ModuleLaunchpad />

      {/* 5. Interactive Module Navigation Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto touch-pan-x scrollbar-none pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-neutral-900 text-white shadow-xs'
                  : 'bg-white hover:bg-neutral-50 text-neutral-600 border border-neutral-200/80'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  isActive ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-700'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 6. Module Views: Render based on activeTab */}
      {/* Tab: ALL or CORE */}
      {(activeTab === 'all' || activeTab === 'core') && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 7 Cols: Active Painting Contracts Delivery Health */}
            <div className="lg:col-span-7 flex flex-col">
              <ProjectHealthTable projects={projectHealthList} />
            </div>

            {/* Right 5 Cols: Quotations & Proposals Pipeline */}
            <div className="lg:col-span-5 flex flex-col">
              <QuotationsFeedCard quotationsData={quotationsData} />
            </div>
          </div>
        </div>
      )}

      {/* Tab: ALL or OPERATIONS */}
      {(activeTab === 'all' || activeTab === 'operations') && (
        <div className="space-y-6">
          {/* Operations & Weather Advisory Strip */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 6 Cols: Daily Work Reports Feed */}
            <div className="lg:col-span-6 flex flex-col">
              <DailyWorkFeedCard dailyReportsData={dailyReportsData} />
            </div>

            {/* Right 6 Cols: Site Workforce & Saturday Payroll */}
            <div className="lg:col-span-6 flex flex-col">
              <WorkforceCard workforce={workforceMonitoring} />
            </div>
          </div>

          {/* Exterior Painting Coating Weather Forecast & Safety */}
          <div>
            <WeatherForecastCard />
          </div>
        </div>
      )}

      {/* Tab: ALL or COMMERCIAL */}
      {(activeTab === 'all' || activeTab === 'commercial') && (
        <div className="space-y-6">
          {/* Leads CRM & Godown Supplies Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 6 Cols: Leads Pipeline & Follow-ups */}
            <div className="lg:col-span-6 flex flex-col">
              <LeadsPipelineCard leadsData={leadsData} />
            </div>

            {/* Right 6 Cols: Godown Inventory & Low Stock Alerts */}
            <div className="lg:col-span-6 flex flex-col">
              <InventoryAlertsCard inventoryData={inventoryData} />
            </div>
          </div>

          {/* Cashflow, Site Expenses & Liquidity Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 6 Cols: Site Expenses Vouchers Feed */}
            <div className="lg:col-span-6 flex flex-col">
              <ExpensesFeedCard financeData={financeData} />
            </div>

            {/* Right 6 Cols: Financial Liquidity Bar Chart */}
            <div className="lg:col-span-6 flex flex-col">
              <RevenueCostChart
                revenue={summaryMetrics.monthRevenueCollected || 0}
                expenses={summaryMetrics.monthExpenses || 0}
                receivables={summaryMetrics.outstandingReceivables || 0}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
