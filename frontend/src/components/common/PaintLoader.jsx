import React from 'react';

/**
 * PaintLoader
 * Custom Painting Contractor Loading Widget for Trichy Royal Painting Contractors.
 * Features an animated paint roller sweeping fresh royal paint with wet-edge drips,
 * roller rotation, and liquid droplet splash effects.
 */
export const PaintLoader = ({
  label = 'Loading...',
  sublabel = 'Trichy Royal Painting Contractors',
  size = 'md', // 'sm' | 'md' | 'lg' | 'fullscreen'
  fullScreen = false,
  className = '',
  theme = 'dark', // 'dark' | 'light' | 'auto'
}) => {
  const isFullScreen = fullScreen || size === 'fullscreen';

  // Size mapping
  const scaleMap = {
    sm: 'scale-75',
    md: 'scale-100',
    lg: 'scale-125',
    fullscreen: 'scale-140 sm:scale-160',
  };

  const currentScale = scaleMap[size] || scaleMap.md;

  const content = (
    <div className={`flex flex-col items-center justify-center select-none ${currentScale}`}>
      {/* Animated Paint Roller SVG Stage */}
      <div className="relative w-64 h-36 flex items-center justify-center">
        <svg
          viewBox="0 0 200 120"
          className="w-full h-full overflow-visible"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Paint Gradient */}
            <linearGradient id="paintStrokeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1d4ed8" />
              <stop offset="50%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>

            {/* Roller Sleeve 3D Cylinder Gradient */}
            <linearGradient id="rollerCylinderGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e40af" />
              <stop offset="25%" stopColor="#3b82f6" />
              <stop offset="55%" stopColor="#60a5fa" />
              <stop offset="75%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </linearGradient>

            {/* Metal Rod Gradient */}
            <linearGradient id="metalRodGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="50%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>

            {/* Wet Paint Glow Filter */}
            <filter id="paintGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Wall Background Grid Guide (Subtle) */}
          <line x1="20" y1="42" x2="180" y2="42" stroke="rgba(148, 163, 184, 0.15)" strokeWidth="1" strokeDasharray="4 4" />

          {/* 1. Wet Paint Swatch on the Wall */}
          <g className="paint-swatch-group">
            <path
              d="M 28 32 
                 L 165 32 
                 Q 172 32 172 42 
                 Q 172 52 165 52 
                 L 28 52 
                 Q 20 52 20 42 
                 Q 20 32 28 32 Z"
              fill="url(#paintStrokeGrad)"
              className="paint-stroke-fill"
            />
            {/* Wet paint gloss gleam */}
            <path
              d="M 32 35 L 155 35"
              stroke="rgba(255, 255, 255, 0.45)"
              strokeWidth="2"
              strokeLinecap="round"
              className="paint-gleam"
            />
            {/* Paint Drips Hanging from Wet Wall */}
            <path
              d="M 60 52 Q 62 62 60 68 Q 58 62 60 52"
              fill="#2563eb"
              className="paint-drip drip-1"
            />
            <path
              d="M 105 52 Q 107 64 105 72 Q 103 64 105 52"
              fill="#38bdf8"
              className="paint-drip drip-2"
            />
            <path
              d="M 140 52 Q 142 60 140 65 Q 138 60 140 52"
              fill="#1d4ed8"
              className="paint-drip drip-3"
            />
          </g>

          {/* 2. Paint Roller Assembly (Moves back and forth) */}
          <g className="roller-assembly">
            {/* Handle & Steel Rod */}
            <path
              d="M 100 42 
                 L 115 42 
                 L 115 75 
                 L 100 85 
                 L 100 108"
              fill="none"
              stroke="url(#metalRodGrad)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Ergonomic Textured Handle Grip */}
            <rect
              x="96"
              y="88"
              width="8"
              height="24"
              rx="3"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="1"
            />
            {/* Grip Ribs */}
            <line x1="97" y1="94" x2="103" y2="94" stroke="#475569" strokeWidth="1" />
            <line x1="97" y1="99" x2="103" y2="99" stroke="#475569" strokeWidth="1" />
            <line x1="97" y1="104" x2="103" y2="104" stroke="#475569" strokeWidth="1" />

            {/* Roller Cylinder Sleeve (Rotates / squashes slightly) */}
            <g className="roller-sleeve">
              {/* Main Foam/Nap Cylinder */}
              <rect
                x="82"
                y="26"
                width="34"
                height="32"
                rx="6"
                fill="url(#rollerCylinderGrad)"
                stroke="#1d4ed8"
                strokeWidth="1"
                filter="url(#paintGlow)"
              />
              {/* Cylindrical Highlight */}
              <line
                x1="84"
                y1="34"
                x2="114"
                y2="34"
                stroke="rgba(255, 255, 255, 0.55)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Texture lines on roller */}
              <line x1="88" y1="28" x2="88" y2="56" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1" />
              <line x1="98" y1="28" x2="98" y2="56" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1" />
              <line x1="108" y1="28" x2="108" y2="56" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1" />
              {/* End caps */}
              <circle cx="82" cy="42" r="3" fill="#64748b" />
              <circle cx="116" cy="42" r="3" fill="#64748b" />
            </g>

            {/* Flying Paint Splatter Micro-Droplets */}
            <circle cx="120" cy="24" r="1.5" fill="#38bdf8" className="splatter splatter-1" />
            <circle cx="78" cy="28" r="1.2" fill="#60a5fa" className="splatter splatter-2" />
            <circle cx="122" cy="58" r="1.8" fill="#2563eb" className="splatter splatter-3" />
          </g>
        </svg>

        <style>{`
          /* Roller back-and-forth rolling sweep animation */
          .roller-assembly {
            animation: rollerSweep 2.2s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
            transform-origin: 100px 42px;
          }

          @keyframes rollerSweep {
            0% {
              transform: translateX(-56px) rotate(-3deg);
            }
            48% {
              transform: translateX(54px) rotate(3deg);
            }
            52% {
              transform: translateX(54px) rotate(3deg);
            }
            98% {
              transform: translateX(-56px) rotate(-3deg);
            }
            100% {
              transform: translateX(-56px) rotate(-3deg);
            }
          }

          /* Paint Stroke revealing & wiping */
          .paint-stroke-fill {
            animation: paintReveal 2.2s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
            transform-origin: 20px 42px;
          }

          @keyframes paintReveal {
            0% {
              clip-path: inset(0 80% 0 0 round 6px);
              opacity: 0.85;
            }
            48% {
              clip-path: inset(0 0% 0 0 round 6px);
              opacity: 1;
            }
            52% {
              clip-path: inset(0 0% 0 0 round 6px);
              opacity: 1;
            }
            98% {
              clip-path: inset(0 80% 0 0 round 6px);
              opacity: 0.85;
            }
            100% {
              clip-path: inset(0 80% 0 0 round 6px);
              opacity: 0.85;
            }
          }

          .paint-gleam {
            animation: gleamShimmer 2.2s ease-in-out infinite;
          }

          @keyframes gleamShimmer {
            0%, 100% { opacity: 0.2; }
            50% { opacity: 0.8; }
          }

          /* Drip bounce animations */
          .drip-1 {
            animation: dripBounce 2.2s ease-in-out infinite;
          }
          .drip-2 {
            animation: dripBounce 2.2s ease-in-out 0.2s infinite;
          }
          .drip-3 {
            animation: dripBounce 2.2s ease-in-out 0.4s infinite;
          }

          @keyframes dripBounce {
            0%, 100% { transform: scaleY(0.4); opacity: 0; }
            45%, 55% { transform: scaleY(1.2); opacity: 0.95; }
            80% { transform: scaleY(0.7); opacity: 0.4; }
          }

          /* Splatter micro-dots */
          .splatter-1 {
            animation: splatterPop 2.2s ease-out infinite;
          }
          .splatter-2 {
            animation: splatterPop 2.2s ease-out 0.3s infinite;
          }
          .splatter-3 {
            animation: splatterPop 2.2s ease-out 0.6s infinite;
          }

          @keyframes splatterPop {
            0%, 100% { transform: translate(0, 0) scale(0.5); opacity: 0; }
            40% { transform: translate(4px, -6px) scale(1.2); opacity: 0.9; }
            60% { transform: translate(6px, -4px) scale(0.8); opacity: 0.5; }
            80% { opacity: 0; }
          }

          /* Progress track shimmer */
          @keyframes progressShimmer {
            0% { transform: translateX(-100%); }
            50% { transform: translateX(20%); }
            100% { transform: translateX(100%); }
          }

          .animate-progress-shimmer {
            animation: progressShimmer 1.8s ease-in-out infinite;
          }
        `}</style>
      </div>

      {/* Typography: Site-Specific Brand Labels */}
      <div className="flex flex-col items-center text-center mt-4 space-y-1.5">
        {/* Main Status Label */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
          <p
            className={`text-xs font-mono font-bold tracking-wider uppercase ${
              theme === 'light' ? 'text-blue-900' : 'text-blue-200'
            }`}
          >
            {label}
          </p>
        </div>

        {/* Company Subtitle */}
        {sublabel && (
          <p
            className={`text-[11px] font-mono tracking-widest uppercase font-semibold ${
              theme === 'light' ? 'text-slate-500' : 'text-slate-400'
            }`}
          >
            {sublabel}
          </p>
        )}
      </div>

      {/* Subtle Progress Track Shimmer */}
      <div className="w-44 h-1 bg-slate-800/80 rounded-full overflow-hidden mt-3 border border-slate-700/50">
        <div className="w-full h-full bg-gradient-to-r from-blue-600 via-sky-400 to-blue-600 rounded-full animate-progress-shimmer" />
      </div>
    </div>
  );

  if (isFullScreen) {
    return (
      <div
        className={`min-h-screen h-screen w-screen fixed inset-0 z-50 flex items-center justify-center ${
          theme === 'light'
            ? 'bg-slate-50'
            : 'bg-[#080d1a] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(37,99,235,0.18),rgba(255,255,255,0))]'
        } ${className}`}
      >
        {content}
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center p-6 ${className}`}
    >
      {content}
    </div>
  );
};

export default PaintLoader;
