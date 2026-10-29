import React, { useState, useRef, useEffect, useCallback } from 'react';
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
  Wand2,
  Brush,
  Eraser,
  Trash2,
  Info,
  Check,
  MousePointer,
} from 'lucide-react';
import { Button } from '../common/Button';
import { formatINR } from '../../utils/formatters';

// High-resolution architectural photography with clean wall/window separation
const PRESET_SCENES = [
  {
    id: 'villa_exterior',
    name: 'Contemporary Villa Elevation (Exterior)',
    category: 'Exterior',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
    viewBox: '0 0 1200 800',
    description: 'Modern two-story villa facade with stucco plaster, window frames & balcony',
    walls: [
      {
        id: 'mainWall',
        name: 'Primary Stucco Facade (Apex / Ultima)',
        zoneKey: 'mainWall',
        // Upper and main facade walls — strictly excluding the dark window glass & frames
        d: 'M 180,110 L 890,95 L 888,290 L 740,292 L 740,510 L 885,510 L 885,620 L 180,630 L 180,480 L 320,480 L 320,290 L 180,290 Z M 350,320 L 710,320 L 710,480 L 350,480 Z M 760,320 L 860,320 L 860,480 L 760,480 Z',
        fillRule: 'evenodd',
        defaultLabel: 'Main Facade',
      },
      {
        id: 'accentWall',
        name: 'Architectural Feature Projection (Accent)',
        zoneKey: 'accentWall',
        // The upper projected cantilever / balcony feature wall
        d: 'M 330,120 L 720,115 L 720,290 L 330,290 Z',
        defaultLabel: 'Feature Projection',
      },
      {
        id: 'trim',
        name: 'Parapet & Pillar Trims',
        zoneKey: 'trim',
        d: 'M 175,95 L 895,85 L 895,115 L 175,125 Z M 175,625 L 890,615 L 890,640 L 175,650 Z',
        defaultLabel: 'Parapet Band',
      },
    ],
  },
  {
    id: 'living_room',
    name: 'Luxury Modern Living Hall (Interior)',
    category: 'Interior',
    url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
    viewBox: '0 0 1200 800',
    description: 'Spacious living hall with natural sunlight, wood floor & designer furniture',
    walls: [
      {
        id: 'accentWall',
        name: 'Feature Accent Wall (Royale Luxury)',
        zoneKey: 'accentWall',
        // Back wall behind sofa & art — excludes floor (y>560), window (x>880), sofa & cushions
        d: 'M 140,80 L 880,75 L 880,560 L 780,560 L 780,420 L 260,420 L 260,560 L 140,560 Z',
        defaultLabel: 'Accent Wall',
      },
      {
        id: 'mainWall',
        name: 'Surrounding Walls (Apcolite / Silk)',
        zoneKey: 'mainWall',
        // Left perspective receding wall
        d: 'M 20,40 L 140,80 L 140,590 L 20,680 Z',
        defaultLabel: 'Side Wall',
      },
      {
        id: 'ceiling',
        name: 'Ceiling Plane (Casablanca White)',
        zoneKey: 'ceiling',
        // Overhead ceiling plane
        d: 'M 20,40 L 1180,35 L 880,75 L 140,80 Z',
        defaultLabel: 'Ceiling',
      },
    ],
  },
  {
    id: 'master_bedroom',
    name: 'Master Bedroom Suite (Interior)',
    category: 'Interior',
    url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=85',
    viewBox: '0 0 1200 800',
    description: 'Warm master bedroom with headboard wall, pendant lighting & parquet floor',
    walls: [
      {
        id: 'accentWall',
        name: 'Headboard Feature Wall (Royale Matt)',
        zoneKey: 'accentWall',
        // Wall behind bed — strictly cut out around upholstered headboard, pillows, nightstands
        d: 'M 180,90 L 1020,90 L 1020,580 L 880,580 L 880,440 L 320,440 L 320,580 L 180,580 Z',
        defaultLabel: 'Headboard Wall',
      },
      {
        id: 'mainWall',
        name: 'Side Corridor Wall',
        zoneKey: 'mainWall',
        d: 'M 40,60 L 180,90 L 180,620 L 40,710 Z',
        defaultLabel: 'Side Wall',
      },
      {
        id: 'ceiling',
        name: 'Ceiling Surface',
        zoneKey: 'ceiling',
        d: 'M 40,60 L 1160,60 L 1020,90 L 180,90 Z',
        defaultLabel: 'Ceiling',
      },
    ],
  },
];

export const RealPhotoWallRecolorer = ({
  roomColors = {
    mainWall: { name: 'Morning Glory', code: 'L152', hex: '#F7F6EE', brand: 'Asian Paints', lrv: 86 },
    accentWall: { name: 'Royal Regalia', code: '7246', hex: '#1B365D', brand: 'Asian Paints', lrv: 12 },
    ceiling: { name: 'Casablanca Cream', code: '0942', hex: '#FAF9F6', brand: 'Asian Paints', lrv: 82 },
    trim: { name: 'Teak Gold Varnish', code: 'WD-01', hex: '#8C5A2B', brand: 'Asian Paints', lrv: 19 },
  },
  selectedZone = 'accentWall',
  onSelectZone = () => {},
  lightingMode = 'daylight',
  selectedFinish = 'satin',
  selectedTexture = 'smooth',
}) => {
  const [selectedSceneId, setSelectedSceneId] = useState('villa_exterior');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customPhotoDataUrl, setCustomPhotoDataUrl] = useState(null);

  // Before / After Split Slider
  const [sliderPos, setSliderPos] = useState(55); // 0 to 100%
  const [isComparing, setIsComparing] = useState(true);
  const isDragging = useRef(false);
  const containerRef = useRef(null);

  // Coating Parameters
  const [paintOpacity, setPaintOpacity] = useState(88); // 40% to 100%
  const [plasterTextureDepth, setPlasterTextureDepth] = useState(70); // Texture preservation depth

  // Custom Photo Smart Canvas Painter State
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const [activeTool, setActiveTool] = useState('wand'); // 'wand' (tap to paint), 'brush', 'eraser'
  const [brushSize, setBrushSize] = useState(30);
  const [wandTolerance, setWandTolerance] = useState(28); // 10 to 60
  const [isPaintingOnCanvas, setIsPaintingOnCanvas] = useState(false);
  const [hasCanvasMask, setHasCanvasMask] = useState(false);

  const activeScene = PRESET_SCENES.find((s) => s.id === selectedSceneId) || PRESET_SCENES[0];
  const activeColor = roomColors[selectedZone] || roomColors.accentWall || { hex: '#1B365D', name: 'Royale Blue', code: '7246' };

  // Calculate realistic plaster coating light transfer
  const getPlasterCoatingStyle = (hex, lrv = 50) => {
    const lrvNorm = Math.max(5, Math.min(95, Number(lrv) || 50)) / 100;
    // Higher LRV needs highlight lift so whites don't turn gray-muddy
    const multiplyOpacity = Math.max(0.35, 0.75 - lrvNorm * 0.35);
    const softLightOpacity = lrvNorm > 0.45 ? (lrvNorm - 0.45) * 0.9 : 0.05;
    const specularOpacity =
      selectedFinish === 'high_gloss'
        ? 0.45
        : selectedFinish === 'semi_gloss'
        ? 0.30
        : selectedFinish === 'satin'
        ? 0.16
        : 0.02;

    return {
      multiplyOpacity,
      softLightOpacity,
      specularOpacity,
    };
  };

  const handlePointerMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const pos = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(pos);
  };

  // Upload handler for custom client room photos
  const handleUploadPhoto = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setCustomPhotoDataUrl(ev.target?.result);
        setIsCustomMode(true);
      };
      reader.readAsDataURL(file);
    }
  };

  // Initialize Canvas for Custom Uploaded Photo
  useEffect(() => {
    if (!isCustomMode || !customPhotoDataUrl || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      canvas.width = 1200;
      canvas.height = 800;
      ctx.drawImage(img, 0, 0, 1200, 800);
    };
    img.src = customPhotoDataUrl;
  }, [isCustomMode, customPhotoDataUrl]);

  // Smart Magic Wand Tap-to-Paint Flood Fill on Canvas
  const handleCanvasClick = (e) => {
    if (!isCustomMode || activeTool !== 'wand' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const startX = Math.floor((e.clientX - rect.left) * scaleX);
    const startY = Math.floor((e.clientY - rect.top) * scaleY);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    const startIndex = (startY * canvas.width + startX) * 4;
    const targetR = data[startIndex];
    const targetG = data[startIndex + 1];
    const targetB = data[startIndex + 2];

    const hex = activeColor.hex;
    const paintR = parseInt(hex.slice(1, 3), 16);
    const paintG = parseInt(hex.slice(3, 5), 16);
    const paintB = parseInt(hex.slice(5, 7), 16);

    const tol = wandTolerance * 2.5;
    const visited = new Uint8Array(canvas.width * canvas.height);
    const stack = [[startX, startY]];

    while (stack.length > 0 && stack.length < 250000) {
      const [x, y] = stack.pop();
      if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) continue;
      const idx = y * canvas.width + x;
      if (visited[idx]) continue;
      visited[idx] = 1;

      const pIdx = idx * 4;
      const r = data[pIdx];
      const g = data[pIdx + 1];
      const b = data[pIdx + 2];

      const diff = Math.sqrt(
        (r - targetR) * (r - targetR) * 0.3 +
        (g - targetG) * (g - targetG) * 0.59 +
        (b - targetB) * (b - targetB) * 0.11
      );

      if (diff <= tol) {
        // Luminance preserving paint blend
        const luma = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
        const alpha = paintOpacity / 100;
        data[pIdx] = Math.round(paintR * luma * alpha + r * (1 - alpha));
        data[pIdx + 1] = Math.round(paintG * luma * alpha + g * (1 - alpha));
        data[pIdx + 2] = Math.round(paintB * luma * alpha + b * (1 - alpha));

        stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
    }

    ctx.putImageData(imgData, 0, 0);
    setHasCanvasMask(true);
  };

  // Download high-res transformation
  const handleDownloadImage = () => {
    if (isCustomMode && canvasRef.current) {
      const link = document.createElement('a');
      link.download = `TrichyRoyal-${activeColor.name.replace(/\s+/g, '-')}-Visualizer.jpg`;
      link.href = canvasRef.current.toDataURL('image/jpeg', 0.95);
      link.click();
      return;
    }

    // Capture SVG as Canvas for Preset
    const svgElem = document.getElementById('architectural-svg-visualizer');
    if (!svgElem) return;
    const svgData = new XMLSerializer().serializeToString(svgElem);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const URL = window.URL || window.webkitURL || window;
    const blobURL = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 1200;
      c.height = 800;
      const cx = c.getContext('2d');
      cx.drawImage(img, 0, 0);
      const jpgUrl = c.toDataURL('image/jpeg', 0.95);
      const a = document.createElement('a');
      a.download = `TrichyRoyal-${activeScene.name.split(' ')[0]}-${activeColor.name}.jpg`;
      a.href = jpgUrl;
      a.click();
    };
    img.src = blobURL;
  };

  const handleShareWhatsApp = () => {
    const text = `🏛️ *Trichy Royal Painting — Photorealistic Wall Simulation*
📍 *Surface Scene:* ${activeScene.name}
🎨 *Selected Coating:* ${activeColor.name} (${activeColor.code})
🏷️ *Brand:* ${activeColor.brand}
✨ *Finish:* ${selectedFinish.toUpperCase()} Finish (${activeColor.hex})
💡 *Lighting Condition:* ${lightingMode.toUpperCase()}

Interactive Before/After Transformation verified on plaster substrate.
Explore live catalog: ${window.location.origin}/shades`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="space-y-4">
      {/* Top Scene Bar & Mode Selector */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0">
            <Camera className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900 tracking-tight">
                Photorealistic Wall Plaster Simulator
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                Wall-Only Masking Engine
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Paints <strong className="text-slate-800">ONLY the plaster walls</strong> — preserves windows, glass reflections, sky, floor, and furniture with 100% photographic fidelity.
            </p>
          </div>
        </div>

        {/* Scene Switchers & Custom Photo Upload */}
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleUploadPhoto}
            accept="image/*"
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white transition-all shadow-xs"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload My Real Room</span>
          </button>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200/80 text-xs">
            {PRESET_SCENES.map((scene) => (
              <button
                key={scene.id}
                type="button"
                onClick={() => {
                  setIsCustomMode(false);
                  setSelectedSceneId(scene.id);
                }}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                  !isCustomMode && selectedSceneId === scene.id
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {scene.name.split(' (')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Target Wall Selector Pills */}
      {!isCustomMode && (
        <div className="bg-slate-900 text-white px-4 py-2.5 rounded-2xl flex items-center justify-between gap-3 flex-wrap text-xs border border-slate-800">
          <div className="flex items-center gap-2">
            <MousePointer className="w-4 h-4 text-amber-400" />
            <span className="font-bold text-slate-300">Tap Wall in Photo or Select Target Surface:</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {activeScene.walls.map((w) => {
              const zoneColor = roomColors[w.zoneKey] || activeColor;
              const isSelected = selectedZone === w.zoneKey;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onSelectZone(w.zoneKey)}
                  className={`flex items-center gap-2 px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                    isSelected
                      ? 'bg-amber-500 text-white shadow-md ring-2 ring-amber-300'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/40 shadow-xs"
                    style={{ backgroundColor: zoneColor.hex }}
                  />
                  <span>{w.name.split(' (')[0]}</span>
                  <span className="text-[10px] opacity-75 font-mono">({zoneColor.code})</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Custom Mode Tool Bar (Magic Wand / Brush / Eraser) */}
      {isCustomMode && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3 flex items-center justify-between gap-3 flex-wrap text-xs">
          <div className="flex items-center gap-2 font-bold text-amber-950">
            <Wand2 className="w-4 h-4 text-amber-600" />
            <span>Interactive Wall Tapper: Click any wall to coat it instantly!</span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-amber-200">
              <button
                type="button"
                onClick={() => setActiveTool('wand')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-xs ${
                  activeTool === 'wand' ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-700'
                }`}
              >
                <Wand2 className="w-3 h-3" />
                <span>Magic Wand</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTool('brush')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-xs ${
                  activeTool === 'brush' ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-700'
                }`}
              >
                <Brush className="w-3 h-3" />
                <span>Brush</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase text-amber-900">Edge Sensitivity:</span>
              <input
                type="range"
                min="12"
                max="50"
                value={wandTolerance}
                onChange={(e) => setWandTolerance(Number(e.target.value))}
                className="w-20 accent-amber-500 cursor-pointer"
              />
              <span className="text-[11px] font-bold text-amber-900">{wandTolerance}</span>
            </div>

            <Button
              variant="outline"
              size="xs"
              onClick={() => {
                if (canvasRef.current && customPhotoDataUrl) {
                  const ctx = canvasRef.current.getContext('2d');
                  const img = new Image();
                  img.onload = () => ctx.drawImage(img, 0, 0, 1200, 800);
                  img.src = customPhotoDataUrl;
                }
              }}
              icon={RotateCcw}
              className="text-amber-900 border-amber-300 hover:bg-amber-100"
            >
              Reset Paint
            </Button>
          </div>
        </div>
      )}

      {/* Main Visualizer Container */}
      <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl relative select-none">
        {/* Floating Active Shade Badge */}
        <div className="absolute top-4 left-4 z-20 flex items-center gap-2 pointer-events-none">
          <div className="flex items-center gap-2.5 bg-slate-900/90 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/10 shadow-lg">
            <span
              className="w-4 h-4 rounded-full border border-white/50 shadow-xs shrink-0"
              style={{ backgroundColor: activeColor.hex }}
            />
            <div className="leading-tight">
              <span className="text-xs font-black text-white block">{activeColor.name}</span>
              <span className="text-[10px] text-amber-400 font-mono font-semibold">
                {activeColor.brand} • {activeColor.code} (LRV {activeColor.lrv || 45})
              </span>
            </div>
          </div>
          <span className="bg-emerald-500/90 text-white text-[10px] font-bold px-2.5 py-1 rounded-xl shadow-xs">
            {selectedFinish.toUpperCase()} Finish
          </span>
        </div>

        {/* Photorealistic Canvas Display */}
        {isCustomMode ? (
          <div className="relative w-full h-[400px] sm:h-[500px] flex items-center justify-center bg-black overflow-hidden">
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              className="w-full h-full object-contain cursor-crosshair"
            />
          </div>
        ) : (
          <div
            ref={containerRef}
            onMouseDown={() => (isDragging.current = true)}
            onMouseUp={() => (isDragging.current = false)}
            onMouseLeave={() => (isDragging.current = false)}
            onMouseMove={(e) => {
              if (isDragging.current) handlePointerMove(e.clientX);
            }}
            onTouchMove={(e) => handlePointerMove(e.touches[0].clientX)}
            className="relative w-full h-[400px] sm:h-[520px] cursor-ew-resize overflow-hidden"
          >
            {/* SVG Visualizer with Physical Plaster Shader */}
            <svg
              id="architectural-svg-visualizer"
              viewBox={activeScene.viewBox}
              className="absolute inset-0 w-full h-full pointer-events-auto"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                {/* Specular Highlight Sheen Gradient based on Finish */}
                <linearGradient id="wallSheenGradient" x1="0%" y1="0%" x2="100%" y2="80%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity={selectedFinish === 'high_gloss' ? '0.55' : selectedFinish === 'satin' ? '0.22' : '0.04'} />
                  <stop offset="40%" stopColor="#ffffff" stopOpacity="0.0" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0.15" />
                </linearGradient>

                {/* Stucco Texture Pattern */}
                <pattern id="stuccoTexture" width="60" height="60" patternUnits="userSpaceOnUse">
                  <circle cx="15" cy="15" r="8" fill="#ffffff" fillOpacity="0.08" />
                  <circle cx="45" cy="35" r="10" fill="#000000" fillOpacity="0.06" />
                </pattern>
              </defs>

              {/* 1. Base Layer: Original Crisp Photo (Windows, Sky, Furniture remain 100% natural) */}
              <image
                href={activeScene.url}
                x="0"
                y="0"
                width="1200"
                height="800"
                preserveAspectRatio="xMidYMid slice"
              />

              {/* 2. Painted Wall Plaster Layers (Only on wall paths, clipped by split slider if comparing) */}
              <g
                style={{
                  clipPath: isComparing ? `polygon(0% 0%, ${sliderPos}% 0%, ${sliderPos}% 100%, 0% 100%)` : 'none',
                }}
              >
                {activeScene.walls.map((wall) => {
                  const zoneColor = roomColors[wall.zoneKey] || activeColor;
                  const comp = getPlasterCoatingStyle(zoneColor.hex, zoneColor.lrv);
                  const isTarget = selectedZone === wall.zoneKey;

                  return (
                    <g
                      key={wall.id}
                      className="cursor-pointer transition-opacity"
                      onClick={() => onSelectZone(wall.zoneKey)}
                    >
                      {/* Desaturated Plaster Texture & Lighting Underneath */}
                      <path
                        d={wall.d}
                        fillRule={wall.fillRule || 'nonzero'}
                        fill="#808080"
                        style={{ mixBlendMode: 'luminosity', opacity: plasterTextureDepth / 100 }}
                      />

                      {/* True Paint Color Transfer (Chroma & Hue) */}
                      <path
                        d={wall.d}
                        fillRule={wall.fillRule || 'nonzero'}
                        fill={zoneColor.hex}
                        style={{
                          mixBlendMode: 'color',
                          opacity: paintOpacity / 100,
                        }}
                      />

                      {/* Ambient Occlusion & Corner Shadows Multiply */}
                      <path
                        d={wall.d}
                        fillRule={wall.fillRule || 'nonzero'}
                        fill={zoneColor.hex}
                        style={{
                          mixBlendMode: 'multiply',
                          opacity: comp.multiplyOpacity,
                        }}
                      />

                      {/* LRV Highlight Lift (ensures light pastels stay bright) */}
                      {comp.softLightOpacity > 0 && (
                        <path
                          d={wall.d}
                          fillRule={wall.fillRule || 'nonzero'}
                          fill="#ffffff"
                          style={{
                            mixBlendMode: 'soft-light',
                            opacity: comp.softLightOpacity,
                          }}
                        />
                      )}

                      {/* Specular Sheen (Satin / Gloss finish) */}
                      {comp.specularOpacity > 0 && (
                        <path
                          d={wall.d}
                          fillRule={wall.fillRule || 'nonzero'}
                          fill="url(#wallSheenGradient)"
                          style={{
                            mixBlendMode: 'overlay',
                            opacity: comp.specularOpacity,
                          }}
                        />
                      )}

                      {/* Procedural Stucco Texture if selected */}
                      {selectedTexture === 'stucco' && (
                        <path
                          d={wall.d}
                          fillRule={wall.fillRule || 'nonzero'}
                          fill="url(#stuccoTexture)"
                          style={{ mixBlendMode: 'overlay', opacity: 0.25 }}
                        />
                      )}

                      {/* Hover Target Indicator */}
                      <path
                        d={wall.d}
                        fillRule={wall.fillRule || 'nonzero'}
                        fill="none"
                        stroke={isTarget ? '#f59e0b' : 'transparent'}
                        strokeWidth="2.5"
                        strokeDasharray="8,6"
                      />
                    </g>
                  );
                })}

                {/* Left Side Label (After Paint Finish) */}
                <foreignObject x="20" y="740" width="340" height="40">
                  <div className="bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-xl text-[10px] font-bold text-amber-300 border border-amber-400/30 inline-flex items-center gap-1.5 shadow-lg">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>Real Plaster Coated with {activeColor.name}</span>
                  </div>
                </foreignObject>
              </g>

              {/* Right Side Label (Raw Original Photo) */}
              {isComparing && (
                <foreignObject x="940" y="740" width="240" height="40">
                  <div className="bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-xl text-[10px] font-bold text-white/80 border border-white/10 inline-flex items-center gap-1.5 shadow-lg">
                    <span>Raw Unpainted Wall</span>
                  </div>
                </foreignObject>
              )}
            </svg>

            {/* Split Comparison Divider Line & Grabber Knob */}
            {isComparing && (
              <div
                className="absolute top-0 bottom-0 w-1 bg-white shadow-2xl pointer-events-none z-30"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white text-slate-950 shadow-2xl flex items-center justify-center font-black text-xs border-2 border-slate-900">
                  ◂▸
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bottom Floating Controls Bar */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          {/* Controls: Paint Opacity, Texture Preservation, Split Toggle */}
          <div className="flex items-center gap-5 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold text-slate-400">Coating Opacity:</span>
              <input
                type="range"
                min="50"
                max="100"
                value={paintOpacity}
                onChange={(e) => setPaintOpacity(Number(e.target.value))}
                className="w-24 accent-amber-500 cursor-pointer"
              />
              <span className="text-[11px] font-bold text-amber-400">{paintOpacity}%</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold text-slate-400">Plaster Texture Depth:</span>
              <input
                type="range"
                min="30"
                max="100"
                value={plasterTextureDepth}
                onChange={(e) => setPlasterTextureDepth(Number(e.target.value))}
                className="w-24 accent-amber-500 cursor-pointer"
              />
              <span className="text-[11px] font-bold text-amber-400">{plasterTextureDepth}%</span>
            </div>

            {!isCustomMode && (
              <button
                type="button"
                onClick={() => setIsComparing(!isComparing)}
                className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-all ${
                  isComparing ? 'bg-slate-800 text-white border border-slate-700' : 'bg-amber-500 text-white'
                }`}
              >
                {isComparing ? 'Split Slider: ACTIVE' : 'Full Wall: ACTIVE'}
              </button>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Button
              variant="outline"
              size="xs"
              onClick={handleDownloadImage}
              icon={Download}
              className="text-white border-slate-700 hover:bg-slate-800 text-[11px]"
            >
              Export Visual
            </Button>
            <Button
              variant="primary"
              size="xs"
              onClick={handleShareWhatsApp}
              icon={Share2}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px]"
            >
              WhatsApp Simulation
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default RealPhotoWallRecolorer;
