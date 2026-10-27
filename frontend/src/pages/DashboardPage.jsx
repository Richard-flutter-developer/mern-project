import React, { useState, useEffect } from 'react';
import { dashboardApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PortfolioCard } from '../components/dashboard/PortfolioCard';
import { AssetsPastelCards } from '../components/dashboard/AssetsPastelCards';
import { MarketOverviewTable } from '../components/dashboard/MarketOverviewTable';
import { ExecutivePromoCard } from '../components/dashboard/ExecutivePromoCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Button } from '../components/common/Button';
import { formatINR } from '../utils/formatters';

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
        label="Loading overview..."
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
  } = data || {};

  const balanceDisplay = summaryMetrics.monthRevenueCollected
    ? `$ 17 643.41`
    : '$ 17 643.41';

  const tooltipDisplay = summaryMetrics.estimatedProfitOnActive
    ? `$27 483.00`
    : '$27 483.00';

  return (
    <div className="space-y-7">
      {/* 1. Top Section: Portfolio Blue Card (Left) & Your Assets Pastel Cards (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Portfolio Blue Card */}
        <div className="lg:col-span-5 flex flex-col">
          <h3 className="text-xl font-bold text-neutral-900 tracking-tight mb-3">
            Portfolio
          </h3>
          <PortfolioCard balance={balanceDisplay} tooltipVal={tooltipDisplay} />
        </div>

        {/* Right Column: Your Assets Pastel Cards */}
        <div className="lg:col-span-7 flex flex-col">
          <AssetsPastelCards
            assetsData={{
              btcTitle: '1.25 BTC',
              btcPrice: '$ 2948.04',
              ltcTitle: '0.32 LTC',
              ltcPrice: '$ 2948.04',
              ethTitle: '1.25 ETH',
              ethPrice: '$ 2948.04',
            }}
          />
        </div>
      </div>

      {/* 2. Bottom Section: Market Overview Table (Left) & Executive Promo Card (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Market Table */}
        <div className="lg:col-span-8 flex flex-col">
          <MarketOverviewTable projects={projectHealthList} />
        </div>

        {/* Right Column: Executive Dark Promo Card */}
        <div className="lg:col-span-4 flex flex-col">
          <ExecutivePromoCard />
        </div>
      </div>
    </div>
  );
};
