import React from 'react';
import { useNavigate } from 'react-router-dom';

export const ExecutivePromoCard = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-[#18191B] rounded-[1.75rem] p-7 text-white relative overflow-hidden flex flex-col justify-between shadow-card min-h-[300px]">
      {/* Top Headline with outlined keyword pill */}
      <div className="relative z-10 space-y-3">
        <h3 className="text-2xl sm:text-[26px] font-black leading-tight tracking-tight text-white">
          Earn{' '}
          <span className="border border-white/50 rounded-full px-2.5 py-0.5 text-xs font-bold inline-block mx-0.5 align-middle">
            free
          </span>{' '}
          crypto with Coinview Earn!
        </h3>

        <p className="text-xs text-neutral-300/90 leading-relaxed max-w-[260px]">
          Learn about different cryptocurrencies and earn them for free!
        </p>
      </div>

      {/* Bottom CTA Button */}
      <div className="relative z-10 pt-6">
        <button
          onClick={() => navigate('/projects')}
          className="bg-[#A2C7FE] hover:bg-[#8ebbfe] text-neutral-950 font-black px-6 py-2.5 rounded-full text-xs sm:text-sm transition-all duration-150 shadow-md hover:scale-[1.02] active:scale-[0.98]"
        >
          Earn Now
        </button>
      </div>

      {/* Abstract Geometric 3D Wireframe Vector Graphic in Bottom-Right Corner */}
      <svg
        viewBox="0 0 200 200"
        className="absolute -right-6 -bottom-6 w-52 h-52 pointer-events-none select-none"
        fill="none"
      >
        <path
          d="M 50,150 L 140,80 L 190,120 L 100,190 Z"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1.8"
        />
        <path
          d="M 70,165 L 160,95 L 210,135 L 120,205 Z"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1.5"
        />
        <path
          d="M 30,135 L 120,65 L 170,105 L 80,175 Z"
          stroke="rgba(255,255,255,0.10)"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
};
