import React, { useState, useEffect } from 'react';
import { dashboardApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Button } from '../components/common/Button';
import { AttentionAlerts } from '../components/dashboard/AttentionAlerts';
import { QuickActionStrip } from '../components/dashboard/QuickActionStrip';
import { MetricsGrid } from '../components/dashboard/MetricsGrid';
import { WeatherForecastCard } from '../components/dashboard/WeatherForecastCard';
import { ProjectHealthTable } from '../components/dashboard/ProjectHealthTable';
import { WorkforceCard } from '../components/dashboard/WorkforceCard';
import { RevenueCostChart } from '../components/dashboard/RevenueCostChart';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await dashboardApi.getOverview();
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard operational data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (isLoading) {
    return (
      <LoadingSpinner
        label="Loading operational overview..."
        size="lg"
        className="min-h-[60vh]"
      />
    );
  }

  if (error) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-center text-rose-800 max-w-lg mx-auto my-12">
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
    projectHealthList = [],
    workforceMonitoring = {},
    attentionItems = [],
  } = data || {};

  return (
    <div className="space-y-6">
      {/* 1. Immediate Owner Attention Alerts (Delays, Low Stock, Unreviewed Reports) */}
      <AttentionAlerts items={attentionItems} />

      {/* 2. Quick Action Operational Strip */}
      <QuickActionStrip />

      {/* 2b. Site Weather & Exterior Painting Coating Safety Advisory */}
      <WeatherForecastCard />

      {/* 3. Operational Performance & P&L Metrics in INR */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-neutral-900 tracking-tight">
            Key Operational & Financial Indicators
          </h2>
          <span className="text-xs text-neutral-400 font-medium">
            Live database aggregations for Tiruchirappalli operations
          </span>
        </div>
        <MetricsGrid metrics={summaryMetrics} />
      </div>

      {/* 4. Active Project Delivery Health & Site Workforce Muster Roll */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Active Contracts & Delivery Health */}
        <div className="lg:col-span-8 flex flex-col">
          <ProjectHealthTable projects={projectHealthList} />
        </div>

        {/* Right Column: Site Workforce & Daily Deployments */}
        <div className="lg:col-span-4 flex flex-col">
          <WorkforceCard workforce={workforceMonitoring} />
        </div>
      </div>

      {/* 5. Financial Liquidity, Expenses & Working Capital */}
      <div>
        <RevenueCostChart
          revenue={summaryMetrics.monthRevenueCollected || 0}
          expenses={summaryMetrics.monthExpenses || 0}
          receivables={summaryMetrics.outstandingReceivables || 0}
        />
      </div>
    </div>
  );
};

export default DashboardPage;
