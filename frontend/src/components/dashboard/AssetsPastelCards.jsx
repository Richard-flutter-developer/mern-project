import React from 'react';
import { MoreVertical, SlidersHorizontal } from 'lucide-react';

export const AssetsPastelCards = ({ assetsData = {} }) => {
  const cards = [
    {
      title: assetsData.btcTitle || '1.25 BTC',
      price: assetsData.btcPrice || '$ 2948.04',
      symbol: '₿',
      symbolColor: 'text-neutral-900',
      change: '+ 0.14%',
      changeColor: 'text-purple-600',
      bgClass: 'bg-[#F3EEFA] border-[#E7DEF5]',
      secondaryLabel: 'Active Sites',
    },
    {
      title: assetsData.ltcTitle || '0.32 LTC',
      price: assetsData.ltcPrice || '$ 2948.04',
      symbol: 'Ł',
      symbolColor: 'text-neutral-900',
      change: '+ 0.31%',
      changeColor: 'text-emerald-600',
      bgClass: 'bg-[#EDF8F0] border-[#D8EDD9]',
      secondaryLabel: 'Realized Collections',
    },
    {
      title: assetsData.ethTitle || '1.25 ETH',
      price: assetsData.ethPrice || '$ 2948.04',
      symbol: '♦',
      symbolColor: 'text-neutral-900',
      change: '+ 0.27%',
      changeColor: 'text-amber-600',
      bgClass: 'bg-[#FDF8E8] border-[#F5EBD0]',
      secondaryLabel: 'Central Stock Reserve',
    },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header matching reference */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xl font-bold text-neutral-900 tracking-tight">
          Your Assets
        </h3>
        <button
          className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors"
          title="Filter assets"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* 3 Pastel Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 flex-1">
        {cards.map((card, idx) => (
          <div
            key={idx}
            className={`${card.bgClass} border rounded-[1.75rem] p-5 flex flex-col justify-between shadow-xs transition-transform duration-200 hover:-translate-y-0.5`}
          >
            {/* Top: Title & 3-dots */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-base font-black text-neutral-900 leading-tight">
                  {card.title}
                </p>
                <p className="text-xs font-semibold text-neutral-500 mt-1">
                  {card.price}
                </p>
              </div>
              <button
                className="p-1 text-neutral-400 hover:text-neutral-700 rounded-lg transition-colors"
                title="Options"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>

            {/* Bottom: White round badge & Change % */}
            <div className="flex items-center justify-between pt-6">
              <div className="w-10 h-10 rounded-full bg-white shadow-xs flex items-center justify-center font-black text-base select-none">
                <span className={card.symbolColor}>{card.symbol}</span>
              </div>
              <span className={`text-xs font-bold ${card.changeColor}`}>
                {card.change}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
