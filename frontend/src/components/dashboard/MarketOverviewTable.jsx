import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, Star } from 'lucide-react';

export const MarketOverviewTable = ({ projects = [] }) => {
  const navigate = useNavigate();
  const [starredRows, setStarredRows] = useState({ 0: true, 2: true });

  const toggleStar = (e, index) => {
    e.stopPropagation();
    setStarredRows((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  // Default demo items matching the reference image closely, mapping to active project contracts
  const defaultItems = [
    {
      symbol: 'B',
      name: 'Band Protocol',
      code: 'BAND',
      price: '$2.42',
      change: '+13.38%',
      marketCap: '$399.8M',
      projectId: projects[0]?._id,
    },
    {
      symbol: 'V',
      name: 'VeChain',
      code: 'VET',
      price: '$7.48',
      change: '+11.19%',
      marketCap: '$152.5M',
      projectId: projects[1]?._id,
    },
    {
      symbol: 'A',
      name: 'Aave',
      code: 'AAVE',
      price: '$0.0184',
      change: '+7.57%',
      marketCap: '$1.2B',
      projectId: projects[2]?._id,
    },
    {
      symbol: '◆',
      name: 'Waves',
      code: 'WAVES',
      price: '$30.68',
      change: '+6.80%',
      marketCap: '$399.8M',
      projectId: projects[3]?._id,
    },
  ];

  const handleRowClick = (item) => {
    if (item.projectId) {
      navigate(`/projects/${item.projectId}`);
    } else {
      navigate('/projects');
    }
  };

  return (
    <div className="bg-white rounded-[1.75rem] border border-neutral-100 p-6 flex flex-col justify-between shadow-xs">
      {/* Header with Heading & Filter Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <h3 className="text-xl font-bold text-neutral-900 tracking-tight">
          Market is down 0.80%
        </h3>

        {/* Dropdown filter pills matching reference */}
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-bold text-neutral-800 transition-colors shadow-2xs">
            <span>24h</span>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-500 stroke-[2.5]" />
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-bold text-neutral-800 transition-colors shadow-2xs">
            <span>Top gainers</span>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-500 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-neutral-400 font-semibold border-b border-neutral-100 pb-2">
              <th className="pb-3 font-semibold">Name</th>
              <th className="pb-3 font-semibold">Price</th>
              <th className="pb-3 font-semibold">Change</th>
              <th className="pb-3 font-semibold">Market Cap</th>
              <th className="pb-3 font-semibold text-right pr-2">Watch</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-50">
            {defaultItems.map((item, idx) => (
              <tr
                key={idx}
                onClick={() => handleRowClick(item)}
                className="hover:bg-neutral-50/80 cursor-pointer transition-colors group"
              >
                {/* Name Column with Dark Squircle Icon */}
                <td className="py-3.5 pr-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#18191B] text-white flex items-center justify-center font-black text-sm shrink-0 shadow-xs">
                      {item.symbol}
                    </div>
                    <div>
                      <p className="font-bold text-neutral-900 leading-none group-hover:text-neutral-950">
                        {item.name}
                      </p>
                      <p className="text-[10px] font-bold text-neutral-400 mt-1 uppercase">
                        {item.code}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Price Column */}
                <td className="py-3.5 pr-4 font-bold text-neutral-900">
                  {item.price}
                </td>

                {/* Change Column (Green Gain) */}
                <td className="py-3.5 pr-4">
                  <span className="text-emerald-600 font-bold">
                    {item.change}
                  </span>
                </td>

                {/* Market Cap Column */}
                <td className="py-3.5 pr-4 font-bold text-neutral-800">
                  {item.marketCap}
                </td>

                {/* Watch / Star Column */}
                <td className="py-3.5 text-right pr-2">
                  <button
                    onClick={(e) => toggleStar(e, idx)}
                    className="p-1 text-neutral-300 hover:text-amber-400 transition-colors"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        starredRows[idx]
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-neutral-300 stroke-[1.8]'
                      }`}
                    />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
