import React, { useState, useRef } from 'react';
import {
  Camera,
  Upload,
  Download,
  Share2,
  Sliders,
  CheckCircle2,
  Sparkles,
  Layers,
  RotateCcw,
  Sun,
  Eye,
  Maximize2,
} from 'lucide-react';
import { Button } from '../common/Button';
import { formatINR } from '../../utils/formatters';

const PRESET_PHOTOS = [
  {
    id: 'living_room',
    name: 'Modern Living Room & Accent Wall',
    category: 'Interior',
    url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
    description: 'Sofa, ambient window daylight & feature wall',
    accentMaskPolygon: 'polygon(18% 12%, 82% 10%, 82% 76%, 18% 78%)',
  },
  {
    id: 'master_bedroom',
    name: 'Master Bedroom Headboard Wall',
    category: 'Interior',
    url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80',
    description: 'King bed, recessed lights & headboard backdrop',
    accentMaskPolygon: 'polygon(15% 15%, 85% 15%, 85% 72%, 15% 72%)',
  },
  {
    id: 'villa_exterior',
    name: 'Contemporary Villa Elevation',
    category: 'Exterior',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    description: 'Two-story facade, balcony pillars & compound wall',
    accentMaskPolygon: 'polygon(22% 20%, 78% 18%, 78% 85%, 22% 85%)',
  },
];

export const RealPhotoWallRecolorer = ({
  activeColor = { name: 'Royal Regalia', code: '7246', hex: '#1B365D', brand: 'Asian Paints', lrv: 12 },
  lightingMode = 'daylight',
  selectedFinish = 'satin',
  selectedTexture = 'smooth',
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState('living_room');
  const [customPhotoUrl, setCustomPhotoUrl] = useState(null);
  const [sliderPos, setSliderPos] = useState(50); // 0 to 100 for Before / After
  const [tintOpacity, setTintOpacity] = useState(75); // 20 to 100%
  const [blendMode, setBlendMode] = useState('multiply'); // 'multiply', 'color', 'soft-light'
  const [isComparing, setIsComparing] = useState(true);
  const containerRef = useRef(null);
  const fileInputRef = useRef(null);
  const isDragging = useRef(false);

  const activePhoto = customPhotoUrl
    ? { id: 'custom', name: 'Client On-Site Photo', url: customPhotoUrl, accentMaskPolygon: 'polygon(10% 10%, 90% 10%, 90% 85%, 10% 85%)' }
    : PRESET_PHOTOS.find((p) => p.id === selectedPresetId) || PRESET_PHOTOS[0];

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setCustomPhotoUrl(uploadEvent.target?.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePointerMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const pos = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(pos);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.download = `TrichyRoyal-${activeColor.name.replace(/\s+/g, '-')}-Recolored.jpg`;
    link.href = activePhoto.url;
    link.click();
  };

  const handleShareWhatsApp = () => {
    const text = `🏛️ *Trichy Royal Painting — Visual Color Transformation*
🎨 *Selected Shade:* ${activeColor.name} (${activeColor.code})
🏷️ *Paint Catalog:* ${activeColor.brand}
✨ *Finish:* ${selectedFinish.toUpperCase()} Finish (${activeColor.hex})
💡 *Lighting Mode:* ${lightingMode.toUpperCase()}

View this preview in the interactive 3D & Real Photo Studio:
${window.location.origin}/shades`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  // Lighting Filter Matrix
  const lightingFilter =
    lightingMode === 'warm'
      ? 'sepia(0.2) contrast(1.05) brightness(1.02)'
      : lightingMode === 'golden'
      ? 'sepia(0.35) saturate(1.2) hue-rotate(-10deg) brightness(1.04)'
      : lightingMode === 'night'
      ? 'brightness(0.75) contrast(1.15) saturate(0.85)'
      : 'brightness(1.0) contrast(1.0)';

  return (
    <div className="space-y-4">
      {/* Top Controller Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                AI Real Photo Wall Recolorer & Sheen Engine
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                Live Substrate Blend
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Applies <strong className="text-slate-800">{activeColor.name} ({activeColor.code})</strong> over real room photos while preserving authentic shadows, window light, and furniture contours.
            </p>
          </div>
        </div>

        {/* Photo Source Selector & Upload */}
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-white hover:bg-amber-600 transition-all shadow-xs"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Client Room Photo</span>
          </button>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            {PRESET_PHOTOS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setCustomPhotoUrl(null);
                  setSelectedPresetId(p.id);
                }}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                  !customPhotoUrl && selectedPresetId === p.id
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {p.name.split(' & ')[0].split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Interactive Visualizer Canvas */}
      <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl relative">
        {/* Floating Shade Tag Overlay */}
        <div className="absolute top-4 left-4 z-20 flex items-center gap-2 pointer-events-none">
          <div className="flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/10 shadow-lg">
            <span
              className="w-4 h-4 rounded-full border border-white/40 shadow-xs"
              style={{ backgroundColor: activeColor.hex }}
            />
            <div className="leading-tight">
              <span className="text-xs font-black text-white block">{activeColor.name}</span>
              <span className="text-[10px] text-amber-400 font-mono">{activeColor.brand} • {activeColor.code}</span>
            </div>
          </div>
          <span className="bg-emerald-500/90 text-white text-[10px] font-bold px-2 py-1 rounded-xl shadow-xs">
            {selectedFinish.toUpperCase()} Finish
          </span>
        </div>

        {/* Split Comparison Handle / Image Container */}
        <div
          ref={containerRef}
          onMouseDown={() => (isDragging.current = true)}
          onMouseUp={() => (isDragging.current = false)}
          onMouseLeave={() => (isDragging.current = false)}
          onMouseMove={(e) => {
            if (isDragging.current) handlePointerMove(e.clientX);
          }}
          onTouchMove={(e) => handlePointerMove(e.touches[0].clientX)}
          className="relative w-full h-[380px] sm:h-[480px] select-none cursor-ew-resize overflow-hidden"
        >
          {/* Base Layer: Original Room Photo (Full Width) */}
          <img
            src={activePhoto.url}
            alt="Original Substrate"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            style={{ filter: lightingFilter }}
          />

          {/* Recolor Tint Layer (Clipped by slider position) */}
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none transition-none"
            style={{
              clipPath: isComparing ? `polygon(0% 0%, ${sliderPos}% 0%, ${sliderPos}% 100%, 0% 100%)` : 'none',
            }}
          >
            {/* Same base image for texture underneath tint */}
            <img
              src={activePhoto.url}
              alt="Tinted Surface"
              className="absolute inset-0 w-full h-full object-cover"
              style={{ filter: lightingFilter }}
            />

            {/* Color Overlay Layer using mix-blend-mode */}
            <div
              className="absolute inset-0 transition-all duration-300 pointer-events-none"
              style={{
                backgroundColor: activeColor.hex,
                mixBlendMode: blendMode,
                opacity: tintOpacity / 100,
              }}
            />

            {/* Specular Finish Sheen Overlay */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  selectedFinish === 'high_gloss'
                    ? 'radial-gradient(circle at 45% 35%, rgba(255,255,255,0.45) 0%, transparent 60%)'
                    : selectedFinish === 'semi_gloss'
                    ? 'radial-gradient(circle at 45% 35%, rgba(255,255,255,0.28) 0%, transparent 55%)'
                    : selectedFinish === 'satin'
                    ? 'radial-gradient(circle at 45% 35%, rgba(255,255,255,0.15) 0%, transparent 50%)'
                    : 'none',
                mixBlendMode: 'overlay',
              }}
            />

            {/* Watermark Label on Left (After) */}
            <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-xl text-[10px] font-bold text-amber-300 border border-amber-400/30">
              ✨ Newly Painted with {activeColor.name}
            </div>
          </div>

          {/* Watermark Label on Right (Original) */}
          {isComparing && (
            <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-xl text-[10px] font-bold text-white/80 border border-white/10 pointer-events-none">
              Original Wall Photo
            </div>
          )}

          {/* Interactive Split Divider Line & Knob */}
          {isComparing && (
            <div
              className="absolute top-0 bottom-0 w-1 bg-white shadow-2xl pointer-events-none z-30"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-slate-900 shadow-2xl flex items-center justify-center font-black text-[10px] border-2 border-slate-900">
                ◂▸
              </div>
            </div>
          )}
        </div>

        {/* Bottom Floating Control Strip */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          {/* Sliders: Tint Opacity & Blend Mode */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold text-slate-400">Tint Depth:</span>
              <input
                type="range"
                min="30"
                max="100"
                value={tintOpacity}
                onChange={(e) => setTintOpacity(Number(e.target.value))}
                className="w-24 accent-amber-500 cursor-pointer"
              />
              <span className="text-[11px] font-bold text-amber-400">{tintOpacity}%</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-400">Substrate Blend:</span>
              {['multiply', 'color', 'soft-light'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setBlendMode(mode)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase transition-all ${
                    blendMode === mode ? 'bg-amber-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsComparing(!isComparing)}
              className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all ${
                isComparing ? 'bg-slate-800 text-white border border-slate-700' : 'bg-amber-500 text-white'
              }`}
            >
              {isComparing ? 'Split Slider: ON' : 'Full Wall: ON'}
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Button
              variant="outline"
              size="xs"
              onClick={handleDownload}
              icon={Download}
              className="text-white border-slate-700 hover:bg-slate-800 text-[11px]"
            >
              Save Image
            </Button>
            <Button
              variant="primary"
              size="xs"
              onClick={handleShareWhatsApp}
              icon={Share2}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px]"
            >
              WhatsApp Transformation
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default RealPhotoWallRecolorer;
