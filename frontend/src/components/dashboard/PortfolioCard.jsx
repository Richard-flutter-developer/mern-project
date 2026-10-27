import React, { useState } from 'react';
import { MoreVertical } from 'lucide-react';

export const PortfolioCard = ({ balance = '₹ 17,64,340', tooltipVal = '₹2,74,483.00' }) => {
  const [activeRange, setActiveRange] = useState('1W');
  const ranges = ['1H', '24H', '1W', '1M', '1Y', 'ALL'];

  return (
    <div className="bg-[#EDF5FF] border border-[#D5E5FE] rounded-[1.75rem] p-6 flex flex-col justify-between shadow-xs relative overflow-hidden min-h-[290px]">
      {/* Top Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-2xl sm:text-3xl font-black text-neutral-900 tracking-tight leading-none font-sans">
            {balance}
          </h3>
          <p className="text-xs font-semibold text-neutral-500 mt-1">
            Portfolio balance
          </p>
        </div>
        <button
          className="p-1 text-neutral-400 hover:text-neutral-700 rounded-lg transition-colors"
          title="More options"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>

      {/* SVG Interactive Sparkline with Active Point and Tooltip */}
      <div className="relative my-4 w-full h-32 flex items-center justify-center">
        {/* Tooltip Capsule pointing down to the active point */}
        <div className="absolute top-1 left-[60%] -translate-x-1/2 z-10 flex flex-col items-center">
          <div className="bg-[#18191B] text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md whitespace-nowrap">
            {tooltipVal}
          </div>
          <div className="w-1.5 h-1.5 bg-[#18191B] rotate-45 -mt-0.5" />
        </div>

        {/* Chart SVG */}
        <svg
          viewBox="0 0 400 120"
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="portfolioBlueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#A4CDFE" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#EDF5FF" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Smooth area fill */}
          <path
            d="M 0,85 
               C 30,80 50,86 80,82 
               C 110,78 140,84 170,80 
               C 200,76 220,82 240,70 
               L 240,105 
               C 245,108 250,90 255,88 
               C 270,85 285,100 300,95 
               C 330,90 360,94 400,92 
               L 400,120 L 0,120 Z"
            fill="url(#portfolioBlueGradient)"
          />

          {/* Stroke Line */}
          <path
            d="M 0,85 
               C 30,80 50,86 80,82 
               C 110,78 140,84 170,80 
               C 200,76 220,82 240,70 
               L 240,105 
               C 245,108 250,90 255,88 
               C 270,85 285,100 300,95 
               C 330,90 360,94 400,92"
            fill="none"
            stroke="#7CB5FC"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Dotted Vertical Line to Active Point */}
          <line
            x1="240"
            y1="25"
            x2="240"
            y2="70"
            stroke="#A3C6F7"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />

          {/* Active Circle Dot */}
          <circle cx="240" cy="70" r="4.5" fill="#7CB5FC" stroke="#ffffff" strokeWidth="2" />
        </svg>
      </div>

      {/* Time Range Pills matching reference image */}
      <div className="flex items-center gap-1.5 pt-1 border-t border-[#DDE8F8]/60">
        {ranges.map((range) => (
          <button
            key={range}
            onClick={() => setActiveRange(range)}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors ${
              activeRange === range
                ? 'text-neutral-900 bg-white/60 shadow-xs'
                : 'text-neutral-400 hover:text-neutral-700'
            }`}
          >
            {range}
          </button>
        ))}
      </div>
    </div>
  );
};
