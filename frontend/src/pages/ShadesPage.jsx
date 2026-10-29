import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Palette,
  Search,
  Filter,
  Check,
  Copy,
  Share2,
  Bookmark,
  Layers,
  Building,
  ArrowRight,
  Eye,
  SlidersHorizontal,
  Sun,
  Moon,
  Sunset,
  Lamp,
  Home,
  Bed,
  Building2,
  Flame,
  CheckCircle2,
  Maximize2,
  Download,
  Info,
  ArrowUpDown,
  Shuffle,
  ShieldCheck,
  Sparkle,
  Columns2,
  Printer,
  FileDown,
  Pipette,
  Calculator,
  Save,
  Trash2,
  Wand2,
  Plus,
  RotateCcw,
  Box,
  Layout,
} from 'lucide-react';
import ThreeRoomVisualizer from '../components/ThreeRoomVisualizer';
import {
  PAINT_SHADES,
  SHADE_CATEGORIES,
  PAINT_BRANDS,
  COLOR_FAMILIES,
  CURATED_DESIGNER_PRESETS,
  BRAND_DIRECTORY,
  WALL_FINISHES,
  DESIGNER_TEXTURES,
  calculateTintRecipe,
} from '../data/paintShadesData';

// Color Harmony Calculations
function hexToHsl(hex) {
  let c = (hex || '#808080').replace('#', '');
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  const r = parseInt(c.substr(0, 2), 16) / 255;
  const g = parseInt(c.substr(2, 2), 16) / 255;
  const b = parseInt(c.substr(4, 2), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0,
    g = 0,
    b = 0;

  if (0 <= h && h < 60) {
    r = c;
    g = x;
    b = 0;
  } else if (60 <= h && h < 120) {
    r = x;
    g = c;
    b = 0;
  } else if (120 <= h && h < 180) {
    r = 0;
    g = c;
    b = x;
  } else if (180 <= h && h < 240) {
    r = 0;
    g = x;
    b = c;
  } else if (240 <= h && h < 300) {
    r = x;
    g = 0;
    b = c;
  } else if (300 <= h && h < 360) {
    r = c;
    g = 0;
    b = x;
  }

  const toHex = (val) => Math.round((val + m) * 255).toString(16).padStart(2, '0');
  return '#' + toHex(r) + toHex(g) + toHex(b);
}

function getShadeHarmonies(hex) {
  const [h, s, l] = hexToHsl(hex);
  return {
    complementary: hslToHex(h + 180, s, l),
    analogousWarm: hslToHex(h + 30, s, l),
    analogousCool: hslToHex(h - 30, s, l),
    triadicA: hslToHex(h + 120, s, l),
    triadicB: hslToHex(h + 240, s, l),
    monochromaticLight: hslToHex(h, Math.max(10, s - 20), Math.min(96, l + 26)),
    monochromaticDark: hslToHex(h, Math.min(100, s + 10), Math.max(8, l - 24)),
  };
}

function generate603010HarmoniousPalette(baseShade) {
  const [h, s, l] = hexToHsl(baseShade.hex || '#1B365D');

  const accent = {
    name: baseShade.name || 'Signature Accent',
    code: baseShade.code || 'ACC-30',
    hex: baseShade.hex || '#1B365D',
    brand: baseShade.brand || 'Asian Paints',
    lrv: baseShade.lrv || Math.round(l),
  };

  const neutralWallHex = hslToHex(h, Math.min(18, Math.max(6, Math.round(s * 0.22))), 91);
  const mainWall = {
    name: `${(baseShade.name || 'Tone').split(' ')[0]} Whisper Off-White`,
    code: 'AI-60-NEUTRAL',
    hex: neutralWallHex,
    brand: baseShade.brand || 'Asian Paints',
    lrv: 86,
  };

  const ceilingHex = hslToHex(h, 8, 97);
  const ceiling = {
    name: `${(baseShade.name || 'Tone').split(' ')[0]} Ambient Ceiling White`,
    code: 'AI-10-CEILING',
    hex: ceilingHex,
    brand: baseShade.brand || 'Asian Paints',
    lrv: 92,
  };

  const trimHex = l > 50 ? hslToHex(h, 45, 22) : hslToHex(h + 25, 55, 30);
  const trim = {
    name: `${(baseShade.name || 'Tone').split(' ')[0]} Architectural Trim`,
    code: 'AI-TRIM',
    hex: trimHex,
    brand: baseShade.brand || 'Asian Paints',
    lrv: 20,
  };

  return { mainWall, accentWall: accent, ceiling, trim };
}
import { PageHeader } from '../components/common/PageHeader';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { projectsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

export const ShadesPage = () => {
  const { addToast } = useNotification();
  const { hasRole } = useAuth();

  // Search & Filters
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedBrand, setSelectedBrand] = useState('All Brands');
  const [selectedFamily, setSelectedFamily] = useState('All Families');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popularity'); // 'popularity', 'lrv-desc', 'lrv-asc', 'alpha', 'code'

  // Architectural Scene & Lighting
  const [activeScene, setActiveScene] = useState('living'); // 'living', 'bedroom', 'exterior', 'pooja'
  const [lightingMode, setLightingMode] = useState('daylight'); // 'daylight', 'warm', 'golden', 'night'
  const [viewMode, setViewMode] = useState('3d'); // '3d' Realistic Studio | '2d' Architectural Plan

  // Interactive Target Zone: 'accentWall', 'mainWall', 'ceiling', 'trim'
  const [selectedZone, setSelectedZone] = useState('accentWall');

  // Room Colors Palette
  const [roomColors, setRoomColors] = useState({
    mainWall: { name: 'Morning Glory', code: 'L152', hex: '#F7F6EE', brand: 'Asian Paints', lrv: 86 },
    accentWall: { name: 'Royal Regalia', code: '7246', hex: '#1B365D', brand: 'Asian Paints', lrv: 12 },
    ceiling: { name: 'Casablanca Cream', code: '0942', hex: '#FAF9F6', brand: 'Asian Paints', lrv: 82 },
    trim: { name: 'Teak Gold Varnish', code: 'WD-01', hex: '#8C5A2B', brand: 'Asian Paints', lrv: 19 },
  });

  // Detailed shade inspector modal
  const [inspectedShade, setInspectedShade] = useState(null);

  // Side-by-side shade comparator modal
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [compareShadeA, setCompareShadeA] = useState(PAINT_SHADES[0] || null);
  const [compareShadeB, setCompareShadeB] = useState(PAINT_SHADES[1] || null);
  const [compareSearchA, setCompareSearchA] = useState('');
  const [compareSearchB, setCompareSearchB] = useState('');

  // Architectural Spec Sheet modal
  const [isSpecSheetModalOpen, setIsSpecSheetModalOpen] = useState(false);

  // Custom Tint Mixer inline state
  const [isCustomTintOpen, setIsCustomTintOpen] = useState(false);
  const [customTintHex, setCustomTintHex] = useState('#2D5A7B');
  const [customTintName, setCustomTintName] = useState('Custom Royal Teal');
  const [customTintBrand, setCustomTintBrand] = useState('Architect Custom Spec');

  // Surface Finish / Sheen state
  const [selectedFinish, setSelectedFinish] = useState('eggshell'); // 'matte', 'eggshell', 'satin', 'semi_gloss', 'high_gloss', 'metallic'

  // Designer Texture Overlay state
  const [selectedTexture, setSelectedTexture] = useState('smooth'); // 'smooth', 'stucco', 'dune', 'metallic_glaze', 'concrete', 'chettinad_lime'

  // Quick Room Paint Estimator drawer state
  const [isEstimatorOpen, setIsEstimatorOpen] = useState(false);
  const [roomLength, setRoomLength] = useState(16);
  const [roomWidth, setRoomWidth] = useState(12);
  const [ceilingHeight, setCeilingHeight] = useState(10);

  // AI 60-30-10 Harmonizer (Zero-Cost Architectural Balance)
  const handleAiHarmonize603010 = () => {
    const currentBase = roomColors[selectedZone] || roomColors.accentWall;
    const balanced = generate603010HarmoniousPalette(currentBase);
    setRoomColors(balanced);
    addToast(
      `🤖 AI 60-30-10 Balanced: 60% ${balanced.mainWall.name}, 30% ${balanced.accentWall.name}, 10% ${balanced.ceiling.name}!`,
      'success'
    );
  };

  // Custom Saved Palettes (Studio)
  const [savedPalettes, setSavedPalettes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('saved_custom_palettes') || '[]');
    } catch {
      return [];
    }
  });
  const [isSavePaletteModalOpen, setIsSavePaletteModalOpen] = useState(false);
  const [newPaletteName, setNewPaletteName] = useState('');

  // Project attach modal state
  const [isAttachModalOpen, setIsAttachModalOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await projectsApi.list({ limit: 50 });
        setProjects(res.data || []);
        if (res.data && res.data.length > 0) {
          setSelectedProjectId(res.data[0]._id);
        }
      } catch (err) {
        // quiet fallback
      }
    };
    fetchProjects();
  }, []);

  // Compute Brand Counts
  const brandCounts = useMemo(() => {
    const counts = { 'All Brands': PAINT_SHADES.length };
    PAINT_BRANDS.forEach((brand) => {
      if (brand !== 'All Brands') {
        counts[brand] = PAINT_SHADES.filter((s) => s.brand === brand).length;
      }
    });
    return counts;
  }, []);

  // Compute Family Counts
  const familyCounts = useMemo(() => {
    const counts = { 'All Families': PAINT_SHADES.length };
    COLOR_FAMILIES.forEach((fam) => {
      if (fam !== 'All Families') {
        counts[fam] = PAINT_SHADES.filter((s) => s.family === fam).length;
      }
    });
    return counts;
  }, []);

  // Filtered & Sorted Shades List
  const filteredShades = useMemo(() => {
    const list = PAINT_SHADES.filter((shade) => {
      if (selectedCategory !== 'all' && shade.category !== selectedCategory) {
        return false;
      }
      if (selectedBrand !== 'All Brands' && shade.brand !== selectedBrand) {
        return false;
      }
      if (selectedFamily !== 'All Families' && shade.family !== selectedFamily) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = shade.name.toLowerCase().includes(q);
        const matchCode = shade.code.toLowerCase().includes(q);
        const matchBrand = shade.brand.toLowerCase().includes(q);
        const matchFamily = shade.family.toLowerCase().includes(q);
        const matchDesc = shade.desc?.toLowerCase().includes(q);
        if (!matchName && !matchCode && !matchBrand && !matchFamily && !matchDesc) return false;
      }
      return true;
    });

    // Sorting
    list.sort((a, b) => {
      if (sortBy === 'popularity') return (b.popularity || 0) - (a.popularity || 0);
      if (sortBy === 'lrv-desc') return (b.lrv || 0) - (a.lrv || 0);
      if (sortBy === 'lrv-asc') return (a.lrv || 0) - (b.lrv || 0);
      if (sortBy === 'alpha') return a.name.localeCompare(b.name);
      if (sortBy === 'code') return a.code.localeCompare(b.code);
      return 0;
    });

    return list;
  }, [selectedCategory, selectedBrand, selectedFamily, searchQuery, sortBy]);

  const applyShadeToZone = (shade, targetZone = selectedZone) => {
    setRoomColors((prev) => ({
      ...prev,
      [targetZone]: {
        name: shade.name,
        code: shade.code,
        hex: shade.hex,
        brand: shade.brand,
        lrv: shade.lrv || 50,
      },
    }));
    const zoneName =
      targetZone === 'accentWall'
        ? (activeScene === 'exterior' ? 'Highlight Pillar' : 'Accent Wall')
        : targetZone === 'mainWall'
        ? (activeScene === 'exterior' ? 'Main Body Wall' : 'Main Walls')
        : targetZone === 'ceiling'
        ? (activeScene === 'exterior' ? 'Roof Parapet' : 'Ceiling')
        : (activeScene === 'exterior' ? 'Frames / Grilles' : 'Woodwork / Trim');
    addToast(`Applied ${shade.name} (${shade.code} • ${shade.brand}) to ${zoneName}`);
  };

  const handleApplyPreset = (preset) => {
    setRoomColors(preset.palette);
    if (preset.roomType) {
      setActiveScene(preset.roomType);
    }
    addToast(`Loaded "${preset.name}" designer palette!`);
  };

  // Paint Quantity Calculation
  const paintEstimates = useMemo(() => {
    const perimeter = 2 * (Number(roomLength || 16) + Number(roomWidth || 12));
    const grossWallArea = perimeter * Number(ceilingHeight || 10);
    const deductions = 50; // standard 2 doors + 2 windows (~50 sq ft)
    const netWallArea = Math.max(0, grossWallArea - deductions);
    const ceilingArea = Number(roomLength || 16) * Number(roomWidth || 12);

    const accentWallArea = Math.round(netWallArea * 0.25);
    const mainWallArea = Math.round(netWallArea * 0.75);

    // Standard coverage: 130-150 sq ft / liter for 2 coats
    const primerLiters = Math.max(1, Math.ceil((netWallArea + ceilingArea) / 130));
    const accentPaintLiters = Math.max(1, Math.ceil(accentWallArea / 70));
    const mainPaintLiters = Math.max(2, Math.ceil(mainWallArea / 70));
    const ceilingPaintLiters = Math.max(1, Math.ceil(ceilingArea / 75));

    // Approx price: ₹580/L luxury emulsion + ₹185/L primer + ₹380/L ceiling
    const approxCost =
      primerLiters * 185 +
      (accentPaintLiters + mainPaintLiters) * 580 +
      ceilingPaintLiters * 380;

    return {
      netWallArea,
      ceilingArea,
      accentWallArea,
      mainWallArea,
      primerLiters,
      accentPaintLiters,
      mainPaintLiters,
      ceilingPaintLiters,
      approxCost,
    };
  }, [roomLength, roomWidth, ceilingHeight]);

  const handleSavePalette = () => {
    if (!newPaletteName.trim()) {
      addToast('Please enter a name for your custom palette', 'warning');
      return;
    }
    const newEntry = {
      id: 'custom_' + Date.now(),
      name: newPaletteName.trim(),
      date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }),
      palette: { ...roomColors },
      scene: activeScene,
      finish: selectedFinish,
      texture: selectedTexture,
    };
    const updated = [newEntry, ...savedPalettes];
    setSavedPalettes(updated);
    try {
      localStorage.setItem('saved_custom_palettes', JSON.stringify(updated));
    } catch {}
    addToast(`Saved palette "${newPaletteName}" to your studio!`);
    setNewPaletteName('');
    setIsSavePaletteModalOpen(false);
  };

  const handleDeleteSavedPalette = (id) => {
    const updated = savedPalettes.filter((p) => p.id !== id);
    setSavedPalettes(updated);
    try {
      localStorage.setItem('saved_custom_palettes', JSON.stringify(updated));
    } catch {}
    addToast('Palette removed from saved studio');
  };

  const handleLoadSavedPalette = (p) => {
    setRoomColors(p.palette);
    if (p.scene) setActiveScene(p.scene);
    if (p.finish) setSelectedFinish(p.finish);
    if (p.texture) setSelectedTexture(p.texture);
    addToast(`Loaded saved palette "${p.name}"`);
  };

  const handleCopyCode = (code, name) => {
    navigator.clipboard.writeText(`${name} (${code})`);
    addToast(`Copied ${name} (${code}) to clipboard`);
  };

  const handleCopyHex = (hex, name) => {
    navigator.clipboard.writeText(hex);
    addToast(`Copied ${hex} for ${name}`);
  };

  const handleRandomizeHarmoniousPalette = () => {
    // Pick a random popular accent
    const accents = PAINT_SHADES.filter((s) => (s.lrv || 50) < 30);
    const whites = PAINT_SHADES.filter((s) => (s.lrv || 50) > 80);
    const trims = PAINT_SHADES.filter((s) => s.category === 'wood_metal');

    const randomAccent = accents[Math.floor(Math.random() * accents.length)];
    const randomMain = whites[Math.floor(Math.random() * whites.length)];
    const randomCeiling = whites[Math.floor(Math.random() * whites.length)];
    const randomTrim = trims[Math.floor(Math.random() * trims.length)];

    if (randomAccent && randomMain && randomCeiling && randomTrim) {
      setRoomColors({
        accentWall: { name: randomAccent.name, code: randomAccent.code, hex: randomAccent.hex, brand: randomAccent.brand, lrv: randomAccent.lrv },
        mainWall: { name: randomMain.name, code: randomMain.code, hex: randomMain.hex, brand: randomMain.brand, lrv: randomMain.lrv },
        ceiling: { name: randomCeiling.name, code: randomCeiling.code, hex: randomCeiling.hex, brand: randomCeiling.brand, lrv: randomCeiling.lrv },
        trim: { name: randomTrim.name, code: randomTrim.code, hex: randomTrim.hex, brand: randomTrim.brand, lrv: randomTrim.lrv },
      });
      addToast('Generated fresh architectural color harmony!');
    }
  };

  const handleAttachToProject = async () => {
    if (!selectedProjectId) {
      addToast('Please select an active project', 'warning');
      return;
    }
    setIsSubmitting(true);
    try {
      const roomTitle =
        activeScene === 'living'
          ? 'Living Hall'
          : activeScene === 'bedroom'
          ? 'Master Bedroom'
          : activeScene === 'exterior'
          ? 'Exterior Elevation'
          : 'Pooja Room';

      const shadePayload = [
        {
          room: roomTitle,
          surface: activeScene === 'exterior' ? 'Highlight Pillar' : 'Accent Wall',
          brand: roomColors.accentWall.brand,
          shadeCode: roomColors.accentWall.code,
          shadeName: roomColors.accentWall.name,
          hexColor: roomColors.accentWall.hex,
        },
        {
          room: roomTitle,
          surface: activeScene === 'exterior' ? 'Main Body Wall' : 'Main Wall',
          brand: roomColors.mainWall.brand,
          shadeCode: roomColors.mainWall.code,
          shadeName: roomColors.mainWall.name,
          hexColor: roomColors.mainWall.hex,
        },
        {
          room: roomTitle,
          surface: activeScene === 'exterior' ? 'Roof Fascia' : 'Ceiling',
          brand: roomColors.ceiling.brand,
          shadeCode: roomColors.ceiling.code,
          shadeName: roomColors.ceiling.name,
          hexColor: roomColors.ceiling.hex,
        },
        {
          room: roomTitle,
          surface: activeScene === 'exterior' ? 'Frames / Grilles' : 'Wood / Door Polish',
          brand: roomColors.trim.brand,
          shadeCode: roomColors.trim.code,
          shadeName: roomColors.trim.name,
          hexColor: roomColors.trim.hex,
        },
      ];
      await projectsApi.updateShades(selectedProjectId, { shadeSelection: shadePayload });
      addToast('Palette successfully attached to project contract!');
      setIsAttachModalOpen(false);
    } catch (err) {
      addToast(err.message || 'Failed to attach palette', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const sharePaletteWhatsApp = () => {
    const text = `🎨 *Trichy Royal Painting — Complete Architectural Color Specification*
*Scene Concept:* ${activeScene === 'living' ? 'Living Room' : activeScene === 'bedroom' ? 'Master Bedroom' : activeScene === 'exterior' ? 'Exterior Villa Elevation' : 'Pooja Room Mandapam'}

• *Accent Feature:* ${roomColors.accentWall.name} (${roomColors.accentWall.code} • ${roomColors.accentWall.brand} • LRV ${roomColors.accentWall.lrv}%)
• *Surrounding Walls:* ${roomColors.mainWall.name} (${roomColors.mainWall.code} • ${roomColors.mainWall.brand} • LRV ${roomColors.mainWall.lrv}%)
• *Ceiling / Roof:* ${roomColors.ceiling.name} (${roomColors.ceiling.code} • ${roomColors.ceiling.brand} • LRV ${roomColors.ceiling.lrv}%)
• *Wood / Trim:* ${roomColors.trim.name} (${roomColors.trim.code} • ${roomColors.trim.brand} • LRV ${roomColors.trim.lrv}%)

Verified dealer tinting formulas for Trichy Royal Painting Contractors.
Helpline: +91 98424 56789`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  // Lighting overlay config
  const lightingFilters = {
    daylight: {
      overlayColor: '#FFFFFF',
      opacity: 0.05,
      filter: 'brightness(1.02) contrast(1.02)',
      label: 'Daylight (6500K)',
      icon: Sun,
    },
    warm: {
      overlayColor: '#FFA726',
      opacity: 0.14,
      filter: 'brightness(0.98) sepia(0.12)',
      label: 'Warm White (3000K)',
      icon: Lamp,
    },
    golden: {
      overlayColor: '#FF7043',
      opacity: 0.22,
      filter: 'brightness(0.95) saturate(1.15)',
      label: 'Golden Hour (2400K)',
      icon: Sunset,
    },
    night: {
      overlayColor: '#1A237E',
      opacity: 0.35,
      filter: 'brightness(0.85) contrast(1.1)',
      label: 'Night Ambient',
      icon: Moon,
    },
  };

  // Average Light Reflectance
  const avgLRV = Math.round(
    ((roomColors.mainWall.lrv || 60) * 0.5 +
      (roomColors.accentWall.lrv || 25) * 0.25 +
      (roomColors.ceiling.lrv || 85) * 0.25)
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Master Paint Shade & Texture Palette (All Famous Brands)"
        subtitle="Explore 319 authentic shades across 12 legendary brands: Asian Paints, Berger, Nerolac, Dulux, Birla Opus, Nippon, Indigo, JSW, British Paints, Shalimar, Sherwin-Williams & Benjamin Moore with finish, texture & tint simulation."
        breadcrumbs={[{ label: 'Shades & Textures' }]}
        action={
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsSavePaletteModalOpen(true)}
              icon={Save}
              title="Save current custom room palette to studio"
            >
              Save Palette
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEstimatorOpen(!isEstimatorOpen)}
              icon={Calculator}
              title="Quick Paint & Primer Can Estimator"
              className={isEstimatorOpen ? 'bg-brand-50 text-brand-700 border-brand-300' : ''}
            >
              Paint Estimator
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCompareModalOpen(true)}
              icon={Columns2}
              title="Compare 2 shades side-by-side"
            >
              Compare Shades
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsSpecSheetModalOpen(true)}
              icon={FileDown}
              title="View & Print Architectural Paint Specification Schedule"
            >
              Spec Sheet
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRandomizeHarmoniousPalette}
              icon={Shuffle}
              title="Generate Random Harmonious Combination"
            >
              Shuffle Harmony
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={sharePaletteWhatsApp}
              icon={Share2}
            >
              Share WhatsApp
            </Button>
            {hasRole('owner', 'supervisor') && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAttachModalOpen(true)}
                icon={Bookmark}
              >
                Attach to Contract
              </Button>
            )}
          </div>
        }
      />

      {/* 0. User Saved Studio Palettes (if any) */}
      {savedPalettes.length > 0 && (
        <div className="bg-amber-50/60 border border-amber-200/90 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-amber-200/60">
            <div className="flex items-center gap-2">
              <Save className="w-4 h-4 text-amber-700" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-950">
                My Saved Studio Palettes ({savedPalettes.length})
              </h3>
            </div>
            <span className="text-[11px] text-amber-800/80 font-medium hidden sm:inline">
              Saved client schemes stored in browser studio
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {savedPalettes.map((p) => (
              <div
                key={p.id}
                className="group bg-white rounded-xl border border-amber-200 p-2 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex h-5 rounded-md overflow-hidden border border-black/10 mb-1.5">
                    <div className="flex-1" style={{ backgroundColor: p.palette.accentWall.hex }} title={p.palette.accentWall.name} />
                    <div className="flex-1" style={{ backgroundColor: p.palette.mainWall.hex }} title={p.palette.mainWall.name} />
                    <div className="flex-1" style={{ backgroundColor: p.palette.ceiling.hex }} title={p.palette.ceiling.name} />
                    <div className="w-2" style={{ backgroundColor: p.palette.trim.hex }} title={p.palette.trim.name} />
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 truncate" title={p.name}>
                    {p.name}
                  </h4>
                  <span className="text-[10px] text-slate-400 block truncate">{p.date}</span>
                </div>
                <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100">
                  <button
                    onClick={() => handleLoadSavedPalette(p)}
                    className="text-[10px] font-bold text-brand-600 hover:text-brand-800"
                  >
                    Load Palette
                  </button>
                  <button
                    onClick={() => handleDeleteSavedPalette(p.id)}
                    className="text-slate-400 hover:text-rose-600 transition-colors p-0.5"
                    title="Delete saved palette"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 1. Interactive Multi-Scene Architectural 3D / 2D Room Studio Visualizer */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
        {/* Top Control Bar: Scene Switcher & Lighting Modes */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          {/* Scene Selector */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl overflow-x-auto scrollbar-none touch-pan-x max-w-full">
            {[
              { id: 'living', label: 'Living Hall', icon: Home },
              { id: 'bedroom', label: 'Master Bedroom', icon: Bed },
              { id: 'exterior', label: 'Villa Elevation (Apex / Weathershield)', icon: Building2 },
              { id: 'pooja', label: 'Pooja Mandapam', icon: Flame },
            ].map((scene) => {
              const Icon = scene.icon;
              return (
                <button
                  key={scene.id}
                  onClick={() => setActiveScene(scene.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    activeScene === scene.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{scene.label}</span>
                </button>
              );
            })}
          </div>

          {/* View Mode (3D / 2D) & Lighting Mode Switcher */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* View Mode Toggle: 3D Model Studio vs 2D Plan */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200/60 shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  viewMode === '3d'
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Interactive 3D WebGL Room Studio with 360° Orbit, Lighting & Physical Finish"
              >
                <Box className="w-3.5 h-3.5" />
                <span>3D Model Studio</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('2d')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  viewMode === '2d'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="2D Perspective Architectural Plan View"
              >
                <Layout className="w-3.5 h-3.5" />
                <span>2D Plan</span>
              </button>
            </div>

            {/* Lighting Mode Switcher */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl">
              {Object.entries(lightingFilters).map(([key, config]) => {
                const Icon = config.icon;
                return (
                  <button
                    key={key}
                    onClick={() => setLightingMode(key)}
                    title={config.label}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      lightingMode === key
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 text-amber-500" />
                    <span className="hidden sm:inline text-[11px]">{config.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Surface Selector Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Select Target Surface:
            </span>
            <span className="text-xs font-medium text-slate-600">
              (Swatches tapped below will apply to this zone)
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {[
              { id: 'accentWall', label: activeScene === 'exterior' ? 'Highlight Pillar' : 'Accent Wall', color: roomColors.accentWall },
              { id: 'mainWall', label: activeScene === 'exterior' ? 'Main Body Wall' : 'Main Walls', color: roomColors.mainWall },
              { id: 'ceiling', label: activeScene === 'exterior' ? 'Roof Parapet' : 'Ceiling', color: roomColors.ceiling },
              { id: 'trim', label: activeScene === 'exterior' ? 'Frames / Grilles' : 'Wood Trim', color: roomColors.trim },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedZone(tab.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  selectedZone === tab.id
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0 shadow-xs"
                  style={{ backgroundColor: tab.color.hex }}
                />
                <span>{tab.label}</span>
                <span className="text-[10px] opacity-75 font-normal truncate max-w-[90px]">
                  ({tab.color.name})
                </span>
              </button>
            ))}

            <button
              onClick={() => setIsCustomTintOpen(!isCustomTintOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                isCustomTintOpen
                  ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                  : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
              }`}
              title="Mix or type a custom hex color code"
            >
              <Pipette className="w-3.5 h-3.5" />
              <span>Custom Tint</span>
            </button>

            <button
              onClick={handleAiHarmonize603010}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-xs"
              title="AI 60-30-10 Harmonizer: Automatically balance 60% main wall, 30% accent wall, and 10% ceiling with matching undertones"
            >
              <Wand2 className="w-3.5 h-3.5 text-purple-200" />
              <span>AI 60-30-10 Harmonizer</span>
            </button>
          </div>
        </div>

        {/* Custom Tint Inline Mixer Drawer */}
        {isCustomTintOpen && (
          <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3 my-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-bold text-amber-950 flex items-center gap-1.5">
                <Pipette className="w-4 h-4 text-amber-600" />
                Custom Color Tint Mixer:
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={customTintHex}
                  onChange={(e) => setCustomTintHex(e.target.value)}
                  className="w-7 h-7 rounded-lg cursor-pointer border border-black/20 p-0"
                  title="Pick custom color"
                />
                <input
                  type="text"
                  value={customTintHex}
                  onChange={(e) => setCustomTintHex(e.target.value)}
                  placeholder="#HexCode"
                  className="w-24 px-2 py-1 bg-white rounded-lg border border-amber-200 font-mono text-xs uppercase font-bold text-slate-800"
                />
                <input
                  type="text"
                  value={customTintName}
                  onChange={(e) => setCustomTintName(e.target.value)}
                  placeholder="Tint Name"
                  className="w-44 px-2 py-1 bg-white rounded-lg border border-amber-200 text-xs font-medium text-slate-800"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  applyShadeToZone({
                    name: customTintName || 'Custom Tint',
                    code: 'CUSTOM-HEX',
                    hex: customTintHex,
                    brand: customTintBrand || 'Custom Mix',
                    lrv: 45,
                  });
                }}
              >
                Apply to {selectedZone === 'accentWall' ? 'Accent' : selectedZone === 'mainWall' ? 'Main Wall' : selectedZone === 'ceiling' ? 'Ceiling' : 'Trim'}
              </Button>
            </div>
          </div>
        )}


        {/* Quick Room Paint Estimator Drawer (when open) */}
        {isEstimatorOpen && (
          <div className="bg-brand-50/70 border border-brand-200 rounded-2xl p-4 my-2 text-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-brand-200/60">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-brand-700" />
                <span className="font-bold text-brand-950 uppercase tracking-wide">
                  Interactive Room Paint & Material Can Estimator
                </span>
              </div>
              <span className="text-[11px] text-brand-800 font-semibold">
                Auto-calculated for 2 Coats over 1 Coat Primer
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Room Length (ft)</label>
                <input
                  type="number"
                  min="6"
                  max="60"
                  value={roomLength}
                  onChange={(e) => setRoomLength(Number(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 bg-white rounded-xl border border-brand-200 font-mono font-bold text-slate-800 focus:outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Room Width (ft)</label>
                <input
                  type="number"
                  min="6"
                  max="60"
                  value={roomWidth}
                  onChange={(e) => setRoomWidth(Number(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 bg-white rounded-xl border border-brand-200 font-mono font-bold text-slate-800 focus:outline-none focus:border-brand-600"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Ceiling Height (ft)</label>
                <input
                  type="number"
                  min="8"
                  max="20"
                  value={ceilingHeight}
                  onChange={(e) => setCeilingHeight(Number(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 bg-white rounded-xl border border-brand-200 font-mono font-bold text-slate-800 focus:outline-none focus:border-brand-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
              <div className="bg-white p-2.5 rounded-xl border border-brand-100">
                <span className="text-[10px] text-slate-400 block font-bold">Net Wall Area</span>
                <span className="text-sm font-black text-slate-900">{paintEstimates.netWallArea} sq ft</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-brand-100">
                <span className="text-[10px] text-slate-400 block font-bold">Ceiling Area</span>
                <span className="text-sm font-black text-slate-900">{paintEstimates.ceilingArea} sq ft</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-brand-100">
                <span className="text-[10px] text-amber-600 block font-bold">Wall Primer</span>
                <span className="text-sm font-black text-amber-700">{paintEstimates.primerLiters} Liters</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-brand-100">
                <span className="text-[10px] text-brand-600 block font-bold">Accent Paint</span>
                <span className="text-sm font-black text-brand-700">{paintEstimates.accentPaintLiters} Liters</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-brand-100">
                <span className="text-[10px] text-blue-600 block font-bold">Main Wall Paint</span>
                <span className="text-sm font-black text-blue-700">{paintEstimates.mainPaintLiters} Liters</span>
              </div>
              <div className="bg-brand-900 text-white p-2.5 rounded-xl border border-brand-950">
                <span className="text-[10px] text-amber-300 block font-bold">Approx Material</span>
                <span className="text-sm font-black text-white">₹{paintEstimates.approxCost.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        )}

        {/* Visualizer Display: 3D Realistic Room Studio vs 2D Perspective Plan */}
        {viewMode === '3d' ? (
          <div className="mt-4">
            <ErrorBoundary
              title="3D Room Studio Display Warning"
              message="The 3D WebGL Studio encountered a GPU or browser display limitation. You can view the full 2D Architectural Plan."
              fallback={() => (
                <div className="relative mt-4 w-full h-[420px] rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 p-8 flex flex-col items-center justify-center text-center text-white shadow-xl">
                  <p className="text-sm font-semibold mb-3">3D Studio fallback engaged</p>
                  <button
                    onClick={() => setViewMode('2d')}
                    className="px-4 py-2 bg-brand-600 rounded-xl text-xs font-bold text-white shadow-md hover:bg-brand-500"
                  >
                    Switch to 2D Plan
                  </button>
                </div>
              )}
            >
              <ThreeRoomVisualizer
                roomColors={roomColors}
                activeScene={activeScene}
                lightingMode={lightingMode}
                selectedFinish={selectedFinish}
                selectedTexture={selectedTexture}
                selectedZone={selectedZone}
                onSelectZone={(zone) => setSelectedZone(zone)}
                onFallbackTo2D={() => setViewMode('2d')}
              />
            </ErrorBoundary>
          </div>
        ) : (
          <div className="relative mt-4 w-full h-80 sm:h-[420px] rounded-2xl overflow-hidden bg-slate-900 shadow-inner flex items-center justify-center select-none border border-slate-800">
            <svg
            viewBox="0 0 900 500"
            className="w-full h-full transition-all duration-500"
            preserveAspectRatio="xMidYMid meet"
            style={{ filter: lightingFilters[lightingMode].filter }}
          >
            <defs>
              <radialGradient id="ceilingLight" cx="50%" cy="10%" r="60%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.1" />
              </radialGradient>
              <linearGradient id="wallShadowLeft" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="wallShadowRight" x1="100%" y1="0%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.0" />
              </linearGradient>

              {/* Texture Patterns */}
              <pattern id="stuccoPattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <circle cx="10" cy="10" r="8" fill="#ffffff" fillOpacity="0.15" />
                <circle cx="30" cy="25" r="10" fill="#000000" fillOpacity="0.08" />
                <circle cx="20" cy="35" r="6" fill="#ffffff" fillOpacity="0.12" />
              </pattern>
              <pattern id="dunePattern" width="20" height="20" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="20" y2="20" stroke="#ffffff" strokeWidth="2" strokeOpacity="0.18" />
                <line x1="0" y1="10" x2="10" y2="20" stroke="#000000" strokeWidth="1" strokeOpacity="0.08" />
              </pattern>
              <pattern id="glazePattern" width="30" height="30" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="30" y2="30" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.2" />
                <line x1="30" y1="0" x2="0" y2="30" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.2" />
              </pattern>
              <pattern id="concretePattern" width="50" height="15" patternUnits="userSpaceOnUse">
                <line x1="0" y1="5" x2="50" y2="5" stroke="#000000" strokeWidth="1.5" strokeOpacity="0.1" />
                <line x1="10" y1="12" x2="45" y2="12" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.12" />
              </pattern>

              {/* Specular Sheen Gradient */}
              <radialGradient id="sheenHighlight" cx="50%" cy="30%" r="55%">
                <stop
                  offset="0%"
                  stopColor="#ffffff"
                  stopOpacity={
                    selectedFinish === 'matte'
                      ? '0.02'
                      : selectedFinish === 'eggshell'
                      ? '0.12'
                      : selectedFinish === 'satin'
                      ? '0.24'
                      : selectedFinish === 'semi_gloss'
                      ? '0.40'
                      : selectedFinish === 'high_gloss'
                      ? '0.62'
                      : '0.75'
                  }
                />
                <stop offset="60%" stopColor="#ffffff" stopOpacity="0.0" />
              </radialGradient>
            </defs>

            {/* SCENE 1: LIVING ROOM */}
            {activeScene === 'living' && (
              <g id="scene-living">
                {/* Ceiling */}
                <polygon
                  points="0,0 900,0 720,100 180,100"
                  fill={roomColors.ceiling.hex}
                  className="cursor-pointer transition-colors duration-300 hover:opacity-90"
                  onClick={() => setSelectedZone('ceiling')}
                />
                <polygon points="0,0 900,0 720,100 180,100" fill="url(#ceilingLight)" pointerEvents="none" />

                {/* Left Main Wall */}
                <polygon
                  points="0,0 180,100 180,410 0,500"
                  fill={roomColors.mainWall.hex}
                  className="cursor-pointer transition-colors duration-300 hover:opacity-90"
                  onClick={() => setSelectedZone('mainWall')}
                />
                <polygon points="0,0 180,100 180,410 0,500" fill="url(#wallShadowLeft)" pointerEvents="none" />

                {/* Right Main Wall */}
                <polygon
                  points="900,0 720,100 720,410 900,500"
                  fill={roomColors.mainWall.hex}
                  className="cursor-pointer transition-colors duration-300 hover:opacity-90"
                  onClick={() => setSelectedZone('mainWall')}
                />
                <polygon points="900,0 720,100 720,410 900,500" fill="url(#wallShadowRight)" pointerEvents="none" />

                {/* Center Focal / Accent Wall */}
                <polygon
                  points="180,100 720,100 720,410 180,410"
                  fill={roomColors.accentWall.hex}
                  className="cursor-pointer transition-colors duration-300 hover:opacity-95"
                  onClick={() => setSelectedZone('accentWall')}
                />

                {/* Designer Texture Pattern Layer */}
                {selectedTexture !== 'smooth' && (
                  <polygon
                    points="180,100 720,100 720,410 180,410"
                    fill={
                      selectedTexture === 'stucco'
                        ? 'url(#stuccoPattern)'
                        : selectedTexture === 'dune'
                        ? 'url(#dunePattern)'
                        : selectedTexture === 'metallic_glaze'
                        ? 'url(#glazePattern)'
                        : selectedTexture === 'concrete'
                        ? 'url(#concretePattern)'
                        : 'url(#stuccoPattern)'
                    }
                    pointerEvents="none"
                    opacity="0.5"
                  />
                )}

                {/* Surface Sheen Specular Layer */}
                <polygon
                  points="180,100 720,100 720,410 180,410"
                  fill="url(#sheenHighlight)"
                  pointerEvents="none"
                />

                {/* Floor (Italian Marble Tile) */}
                <polygon points="0,500 180,410 720,410 900,500" fill="#D8CFBE" pointerEvents="none" />

                {/* Baseboard Skirting Trim */}
                <polygon
                  points="180,404 720,404 720,410 180,410"
                  fill={roomColors.trim.hex}
                  className="cursor-pointer transition-colors duration-300 hover:opacity-80"
                  onClick={() => setSelectedZone('trim')}
                />

                {/* Window Frame Architectural Trim */}
                <rect
                  x="360"
                  y="150"
                  width="180"
                  height="190"
                  rx="90"
                  ry="90"
                  fill="none"
                  stroke={roomColors.trim.hex}
                  strokeWidth="10"
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('trim')}
                />
                <circle cx="450" cy="245" r="75" fill="#FAF7EE" fillOpacity="0.2" pointerEvents="none" />
                <line x1="450" y1="170" x2="450" y2="340" stroke={roomColors.trim.hex} strokeWidth="4" />
                <line x1="365" y1="245" x2="535" y2="245" stroke={roomColors.trim.hex} strokeWidth="4" />

                {/* Recessed Cove Light Glow on Ceiling */}
                <rect x="220" y="80" width="460" height="8" rx="4" fill="#FFE082" fillOpacity="0.6" pointerEvents="none" />
              </g>
            )}

            {/* SCENE 2: MASTER BEDROOM */}
            {activeScene === 'bedroom' && (
              <g id="scene-bedroom">
                {/* Ceiling */}
                <polygon
                  points="0,0 900,0 740,90 160,90"
                  fill={roomColors.ceiling.hex}
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('ceiling')}
                />
                {/* Left Wall */}
                <polygon
                  points="0,0 160,90 160,420 0,500"
                  fill={roomColors.mainWall.hex}
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('mainWall')}
                />
                {/* Right Wall */}
                <polygon
                  points="900,0 740,90 740,420 900,500"
                  fill={roomColors.mainWall.hex}
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('mainWall')}
                />
                {/* Headboard Feature Wall */}
                <polygon
                  points="160,90 740,90 740,420 160,420"
                  fill={roomColors.accentWall.hex}
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('accentWall')}
                />
                {selectedTexture !== 'smooth' && (
                  <polygon
                    points="160,90 740,90 740,420 160,420"
                    fill={
                      selectedTexture === 'stucco'
                        ? 'url(#stuccoPattern)'
                        : selectedTexture === 'dune'
                        ? 'url(#dunePattern)'
                        : selectedTexture === 'metallic_glaze'
                        ? 'url(#glazePattern)'
                        : selectedTexture === 'concrete'
                        ? 'url(#concretePattern)'
                        : 'url(#stuccoPattern)'
                    }
                    pointerEvents="none"
                    opacity="0.5"
                  />
                )}
                <polygon
                  points="160,90 740,90 740,420 160,420"
                  fill="url(#sheenHighlight)"
                  pointerEvents="none"
                />
                {/* Floor */}
                <polygon points="0,500 160,420 740,420 900,500" fill="#C9BA9B" pointerEvents="none" />
                {/* Skirting Trim */}
                <polygon
                  points="160,414 740,414 740,420 160,420"
                  fill={roomColors.trim.hex}
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('trim')}
                />
                {/* Luxury Bed Headboard Panel */}
                <rect
                  x="280"
                  y="220"
                  width="340"
                  height="194"
                  rx="14"
                  fill={roomColors.trim.hex}
                  className="cursor-pointer shadow-md"
                  onClick={() => setSelectedZone('trim')}
                />
                <rect x="300" y="240" width="300" height="150" rx="10" fill="#2E3440" fillOpacity="0.4" pointerEvents="none" />
                {/* Sconce Wall Lights */}
                <circle cx="230" cy="220" r="14" fill="#FFE082" />
                <circle cx="670" cy="220" r="14" fill="#FFE082" />
              </g>
            )}

            {/* SCENE 3: VILLA FACADE (EXTERIOR APEX / WEATHERSHIELD) */}
            {activeScene === 'exterior' && (
              <g id="scene-exterior">
                {/* Sky Backdrop */}
                <rect x="0" y="0" width="900" height="500" fill="#B3E5FC" fillOpacity="0.3" />
                {/* Ground / Driveway */}
                <polygon points="0,420 900,420 900,500 0,500" fill="#78909C" />
                {/* Roof Fascia & Parapet */}
                <rect
                  x="140"
                  y="60"
                  width="620"
                  height="45"
                  rx="6"
                  fill={roomColors.ceiling.hex}
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('ceiling')}
                />
                {/* Main 2-Story Body Wall */}
                <rect
                  x="180"
                  y="105"
                  width="540"
                  height="315"
                  fill={roomColors.mainWall.hex}
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('mainWall')}
                />
                {/* Modern Architectural Highlight Pillar / Projection */}
                <rect
                  x="230"
                  y="85"
                  width="170"
                  height="335"
                  rx="4"
                  fill={roomColors.accentWall.hex}
                  className="cursor-pointer shadow-lg"
                  onClick={() => setSelectedZone('accentWall')}
                />
                {/* Contemporary Windows with Wood / Aluminum Trim */}
                <rect
                  x="460"
                  y="140"
                  width="180"
                  height="110"
                  rx="6"
                  fill="#CFD8DC"
                  stroke={roomColors.trim.hex}
                  strokeWidth="8"
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('trim')}
                />
                {/* Ground Floor Entrance Door */}
                <rect
                  x="480"
                  y="290"
                  width="100"
                  height="130"
                  rx="4"
                  fill={roomColors.trim.hex}
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('trim')}
                />
              </g>
            )}

            {/* SCENE 4: POOJA MANDAPAM */}
            {activeScene === 'pooja' && (
              <g id="scene-pooja">
                {/* Ceiling Dome */}
                <polygon
                  points="0,0 900,0 700,90 200,90"
                  fill={roomColors.ceiling.hex}
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('ceiling')}
                />
                {/* Surrounding Walls */}
                <polygon
                  points="0,0 200,90 200,430 0,500"
                  fill={roomColors.mainWall.hex}
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('mainWall')}
                />
                <polygon
                  points="900,0 700,90 700,430 900,500"
                  fill={roomColors.mainWall.hex}
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('mainWall')}
                />
                {/* Central Sanctum Backdrop Wall */}
                <polygon
                  points="200,90 700,90 700,430 200,430"
                  fill={roomColors.accentWall.hex}
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('accentWall')}
                />
                {/* Granite Floor */}
                <polygon points="0,500 200,430 700,430 900,500" fill="#2E2E2E" />
                {/* Teak Carved Arch Frame */}
                <path
                  d="M 280,430 L 280,240 Q 450,110 620,240 L 620,430"
                  fill="none"
                  stroke={roomColors.trim.hex}
                  strokeWidth="16"
                  className="cursor-pointer"
                  onClick={() => setSelectedZone('trim')}
                />
                {/* Traditional Brass Hanging Lamp (Diya) */}
                <circle cx="450" cy="270" r="28" fill="#FFB300" />
                <line x1="450" y1="90" x2="450" y2="242" stroke="#FFB300" strokeWidth="4" />
              </g>
            )}

            {/* Lighting Atmosphere Color Tint Overlay */}
            <rect
              x="0"
              y="0"
              width="900"
              height="500"
              fill={lightingFilters[lightingMode].overlayColor}
              fillOpacity={lightingFilters[lightingMode].opacity}
              pointerEvents="none"
            />
          </svg>

          {/* Floating Live Palette Badge */}
          <div className="absolute bottom-3 left-4 bg-slate-900/85 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 text-white text-xs shadow-lg max-w-sm">
            <div className="flex items-center justify-between gap-3 mb-1">
              <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">
                Live Room Palette
              </span>
              <span className="text-[10px] text-slate-300 bg-white/10 px-2 py-0.5 rounded-full font-mono">
                Avg LRV: {avgLRV}% ({avgLRV > 70 ? 'Bright & Airy' : avgLRV > 40 ? 'Balanced' : 'Moody & Cozy'})
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[11px] text-slate-200">
              <p className="truncate">
                Accent: <strong className="text-white">{roomColors.accentWall.name}</strong> <span className="text-[9px] text-slate-400">({roomColors.accentWall.brand})</span>
              </p>
              <p className="truncate">
                Walls: <strong className="text-white">{roomColors.mainWall.name}</strong> <span className="text-[9px] text-slate-400">({roomColors.mainWall.brand})</span>
              </p>
              <p className="truncate">
                Ceiling: <strong className="text-white">{roomColors.ceiling.name}</strong> <span className="text-[9px] text-slate-400">({roomColors.ceiling.brand})</span>
              </p>
              <p className="truncate">
                Trim: <strong className="text-white">{roomColors.trim.name}</strong> <span className="text-[9px] text-slate-400">({roomColors.trim.brand})</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>

      {/* 2. Curated Designer Presets Carousel (1-Click Apply to 3D Studio) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Curated Designer Brand Palettes (1-Click Apply to 3D Studio)
            </h3>
          </div>
          <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
            Verified architectural combinations across Asian Paints, Nerolac, Berger, Dulux & Sherwin
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {CURATED_DESIGNER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => handleApplyPreset(preset)}
              className="group text-left p-2.5 rounded-xl border border-slate-200 hover:border-brand-500 hover:shadow-xs transition-all bg-slate-50/50 hover:bg-white flex flex-col justify-between"
            >
              <div>
                {/* 4-Color Strip */}
                <div className="flex h-5 rounded-lg overflow-hidden border border-black/10 shadow-inner mb-2">
                  <div
                    className="flex-1"
                    style={{ backgroundColor: preset.palette.accentWall.hex }}
                    title={`Accent: ${preset.palette.accentWall.name}`}
                  />
                  <div
                    className="flex-1"
                    style={{ backgroundColor: preset.palette.mainWall.hex }}
                    title={`Main: ${preset.palette.mainWall.name}`}
                  />
                  <div
                    className="flex-1"
                    style={{ backgroundColor: preset.palette.ceiling.hex }}
                    title={`Ceiling: ${preset.palette.ceiling.name}`}
                  />
                  <div
                    className="w-2.5"
                    style={{ backgroundColor: preset.palette.trim.hex }}
                    title={`Trim: ${preset.palette.trim.name}`}
                  />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wider text-brand-700 block truncate">
                  {preset.brand}
                </span>
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-brand-600 truncate transition-colors">
                  {preset.name}
                </h4>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Famous Paint Brands Showcase Selector */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-600" />
            <span>Select Brand Catalogue ({PAINT_BRANDS.length - 1} Famous Brands):</span>
          </span>
          <span className="text-xs text-slate-400 font-semibold">
            {filteredShades.length} shades displayed
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {PAINT_BRANDS.map((brand) => (
            <button
              key={brand}
              onClick={() => setSelectedBrand(brand)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                selectedBrand === brand
                  ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              <span>{brand}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  selectedBrand === brand ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {brandCounts[brand] || 0}
              </span>
            </button>
          ))}
        </div>

        {/* Dynamic Brand Profile & Heritage Banner */}
        {selectedBrand !== 'All Brands' ? (
          (() => {
            const brandInfo = BRAND_DIRECTORY.find((b) => b.name === selectedBrand);
            if (!brandInfo) return null;
            return (
              <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-brand-950 text-white rounded-2xl p-4 border border-slate-700/60 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-black text-white">{brandInfo.name}</span>
                    <span className="text-[10px] bg-brand-500/30 text-brand-300 border border-brand-400/30 px-2 py-0.5 rounded-full font-bold">
                      {brandInfo.badge}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Origin: <strong>{brandInfo.country}</strong> • Established {brandInfo.established}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 italic">"{brandInfo.tagline}"</p>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Flagship Coating Lines:</span>
                  {brandInfo.primaryProducts.map((prod, i) => (
                    <span
                      key={i}
                      className="text-[10px] bg-white/10 hover:bg-white/20 text-slate-200 px-2 py-0.5 rounded-md font-medium transition-colors border border-white/5"
                    >
                      {prod}
                    </span>
                  ))}
                </div>
              </div>
            );
          })()
        ) : (
          <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-600 shrink-0" />
              <span>
                Master Architectural Coatings Archive: <strong>{PAINT_SHADES.length}</strong> official paint shades from <strong>12 renowned manufacturers</strong>: Asian Paints, Berger, Nerolac, Dulux, Birla Opus, Nippon, Indigo, JSW, British Paints, Shalimar, Sherwin-Williams & Benjamin Moore.
              </span>
            </div>
            <span className="text-[11px] text-brand-700 font-semibold whitespace-nowrap">Dealer tint formulas verified</span>
          </div>
        )}
      </div>

      {/* 4. Search, Category, Family & Sorting Filters */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search across all brands by code (e.g. L152, SW-6244, NER-0101, DL-512) or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs font-semibold pl-10 pr-4 py-2.5 bg-white rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 shadow-xs"
            />
          </div>

          {/* Color Family & Sort Selector */}
          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={selectedFamily}
              onChange={(e) => setSelectedFamily(e.target.value)}
              className="text-xs font-semibold px-3 py-2 bg-white rounded-xl border border-slate-200 text-slate-700 focus:outline-none focus:border-brand-600 shadow-xs"
            >
              {COLOR_FAMILIES.map((fam) => (
                <option key={fam} value={fam}>
                  {fam} ({familyCounts[fam] || 0})
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 bg-white px-2.5 py-1.5 rounded-xl border border-slate-200 shadow-xs text-xs font-semibold text-slate-600">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent focus:outline-none text-slate-800 text-xs font-semibold cursor-pointer"
              >
                <option value="popularity">Sort: Most Popular</option>
                <option value="lrv-desc">Sort: Lightest (High LRV)</option>
                <option value="lrv-asc">Sort: Darkest (Low LRV)</option>
                <option value="alpha">Sort: Name (A-Z)</option>
                <option value="code">Sort: Code</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {SHADE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-400'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* 5. Shade Swatches Catalogue (Cards with Quick Apply & Inspector) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <span>Showing <strong>{filteredShades.length}</strong> verified paint shades across <strong>{selectedBrand}</strong></span>
          <span className="text-[11px] text-slate-400">
            Click any swatch to apply to active zone: <strong className="text-slate-800">{selectedZone}</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {filteredShades.map((shade, idx) => (
            <div
              key={idx}
              className="group bg-white rounded-2xl border border-slate-200/90 p-2.5 shadow-xs hover:shadow-card hover:-translate-y-0.5 transition-all flex flex-col justify-between"
            >
              {/* Swatch preview */}
              <div
                onClick={() => applyShadeToZone(shade)}
                className="w-full h-28 rounded-xl shadow-inner border border-black/5 relative overflow-hidden cursor-pointer"
                style={{ backgroundColor: shade.hex }}
              >
                {shade.isPopular && (
                  <span className="absolute top-1.5 left-1.5 bg-slate-900/85 backdrop-blur-xs text-amber-300 text-[9px] font-black px-1.5 py-0.5 rounded-md">
                    POPULAR
                  </span>
                )}

                {shade.lrv && (
                  <span className="absolute top-1.5 right-1.5 bg-white/90 backdrop-blur-xs text-slate-700 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-md shadow-xs">
                    LRV {shade.lrv}%
                  </span>
                )}

                {/* Hover overlay hint */}
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[11px] font-bold">
                  Tap to Apply
                </div>
              </div>

              {/* Shade Details */}
              <div className="pt-2">
                <div className="flex items-start justify-between gap-1">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">
                    {shade.code}
                  </span>
                  <span className="text-[9px] font-bold text-brand-700 truncate">
                    {shade.brand}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1 mt-0.5">
                  <h4
                    onClick={() => applyShadeToZone(shade)}
                    className="text-xs font-bold text-slate-900 truncate group-hover:text-brand-600 transition-colors cursor-pointer"
                    title={shade.name}
                  >
                    {shade.name}
                  </h4>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setInspectedShade(shade);
                    }}
                    className="text-slate-400 hover:text-slate-700 shrink-0"
                    title="View Color Formula Details"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-[10px] text-slate-400 truncate mt-0.5" title={shade.finish}>
                  {shade.finish}
                </p>

                {/* Quick actions strip */}
                <div className="flex items-center justify-between gap-1 mt-2.5 pt-2 border-t border-slate-100 text-[10px]">
                  <button
                    onClick={() => handleCopyHex(shade.hex, shade.name)}
                    className="text-slate-500 hover:text-slate-800 font-mono text-[9px]"
                    title="Copy Hex"
                  >
                    {shade.hex}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => applyShadeToZone(shade, 'accentWall')}
                      title="Set as Accent Wall"
                      className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-900 hover:text-white text-[9px] font-bold transition-colors"
                    >
                      Accent
                    </button>
                    <button
                      onClick={() => applyShadeToZone(shade, 'mainWall')}
                      title="Set as Main Wall"
                      className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-900 hover:text-white text-[9px] font-bold transition-colors"
                    >
                      Wall
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal: Detailed Color Spec & Tint Formula Inspector */}
      {inspectedShade && (
        <Modal
          isOpen={!!inspectedShade}
          onClose={() => setInspectedShade(null)}
          title={`${inspectedShade.name} — Color Specification`}
          maxWidth="max-w-lg"
        >
          <div className="space-y-4">
            {/* Color Swatch Header Block */}
            <div
              className="w-full h-32 rounded-2xl shadow-inner border border-black/10 relative flex items-end p-4 text-white"
              style={{ backgroundColor: inspectedShade.hex }}
            >
              <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20">
                <span className="text-[10px] text-amber-300 font-mono font-bold block">
                  {inspectedShade.code}
                </span>
                <span className="text-sm font-bold text-white">{inspectedShade.name}</span>
              </div>

              {inspectedShade.lrv && (
                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-xl text-slate-800 text-xs font-mono font-bold shadow-md">
                  LRV: {inspectedShade.lrv}%
                </div>
              )}
            </div>

            {/* Specifications Matrix */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Manufacturer</span>
                <span className="font-bold text-slate-900 text-sm mt-0.5 block">{inspectedShade.brand}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Hex Value</span>
                <span className="font-mono font-bold text-slate-900 text-sm mt-0.5 block">{inspectedShade.hex}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Product Finish</span>
                <span className="font-semibold text-slate-800 mt-0.5 block">{inspectedShade.finish}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Color Family</span>
                <span className="font-semibold text-slate-800 mt-0.5 block">{inspectedShade.family}</span>
              </div>
            </div>

            {/* Description & Application Guidance */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Contractor Architectural Advice
              </span>
              <p className="text-slate-700 leading-relaxed">{inspectedShade.desc}</p>
            </div>

            {/* Computerized Tint Machine Formula */}
            {(() => {
              const recipe = calculateTintRecipe(inspectedShade.hex, inspectedShade.lrv);
              return (
                <div className="bg-slate-900 text-white p-3.5 rounded-xl border border-slate-800 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-amber-400 uppercase font-black tracking-wider">
                      Computerized Tint Machine Formula (1L Formulation)
                    </span>
                    <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-md font-mono text-slate-300">
                      Base: {recipe.baseType}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-1">
                    {recipe.colorants.map((c, i) => (
                      <div key={i} className="bg-white/5 rounded-lg p-1.5 text-center border border-white/5">
                        <span className="text-[9px] text-slate-400 block truncate">{c.name.split(' ')[0]}</span>
                        <span className="font-mono font-bold text-amber-300 text-xs">{c.ml} ml</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/10">
                    <span>Water Dilution: {recipe.dilutionWater}</span>
                    <span>Coverage: {recipe.coverageSqFtPerLiter}</span>
                  </div>
                </div>
              );
            })()}

            {/* Calculated Color Harmonies */}
            {(() => {
              const harmonies = getShadeHarmonies(inspectedShade.hex);
              return (
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-2">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">
                    Architectural Color Harmonies (Click to Apply as Wall Pair)
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      onClick={() => {
                        setRoomColors((prev) => ({
                          ...prev,
                          accentWall: { name: inspectedShade.name, code: inspectedShade.code, hex: inspectedShade.hex, brand: inspectedShade.brand, lrv: inspectedShade.lrv || 50 },
                          mainWall: { name: `${inspectedShade.name} Complement`, code: 'HARMONY-COMP', hex: harmonies.complementary, brand: inspectedShade.brand, lrv: 60 },
                        }));
                        addToast(`Paired ${inspectedShade.name} with Complementary tone!`);
                        setInspectedShade(null);
                      }}
                      className="p-2 rounded-xl border border-slate-200 hover:border-brand-500 bg-white text-center transition-all group"
                    >
                      <div className="w-full h-8 rounded-lg mb-1 shadow-xs border border-black/10" style={{ backgroundColor: harmonies.complementary }} />
                      <span className="text-[9px] font-bold text-slate-700 block truncate">Complementary</span>
                      <span className="text-[9px] font-mono text-slate-400">{harmonies.complementary}</span>
                    </button>

                    <button
                      onClick={() => {
                        setRoomColors((prev) => ({
                          ...prev,
                          accentWall: { name: inspectedShade.name, code: inspectedShade.code, hex: inspectedShade.hex, brand: inspectedShade.brand, lrv: inspectedShade.lrv || 50 },
                          mainWall: { name: `${inspectedShade.name} Tint`, code: 'HARMONY-MONO-LT', hex: harmonies.monochromaticLight, brand: inspectedShade.brand, lrv: 85 },
                        }));
                        addToast(`Paired ${inspectedShade.name} with Monochromatic Soft Tint!`);
                        setInspectedShade(null);
                      }}
                      className="p-2 rounded-xl border border-slate-200 hover:border-brand-500 bg-white text-center transition-all group"
                    >
                      <div className="w-full h-8 rounded-lg mb-1 shadow-xs border border-black/10" style={{ backgroundColor: harmonies.monochromaticLight }} />
                      <span className="text-[9px] font-bold text-slate-700 block truncate">Mono Light</span>
                      <span className="text-[9px] font-mono text-slate-400">{harmonies.monochromaticLight}</span>
                    </button>

                    <button
                      onClick={() => {
                        setRoomColors((prev) => ({
                          ...prev,
                          accentWall: { name: inspectedShade.name, code: inspectedShade.code, hex: inspectedShade.hex, brand: inspectedShade.brand, lrv: inspectedShade.lrv || 50 },
                          mainWall: { name: `${inspectedShade.name} Warm`, code: 'HARMONY-ANALOG-W', hex: harmonies.analogousWarm, brand: inspectedShade.brand, lrv: 55 },
                        }));
                        addToast(`Paired ${inspectedShade.name} with Analogous Warm tone!`);
                        setInspectedShade(null);
                      }}
                      className="p-2 rounded-xl border border-slate-200 hover:border-brand-500 bg-white text-center transition-all group"
                    >
                      <div className="w-full h-8 rounded-lg mb-1 shadow-xs border border-black/10" style={{ backgroundColor: harmonies.analogousWarm }} />
                      <span className="text-[9px] font-bold text-slate-700 block truncate">Analogous Warm</span>
                      <span className="text-[9px] font-mono text-slate-400">{harmonies.analogousWarm}</span>
                    </button>

                    <button
                      onClick={() => {
                        setRoomColors((prev) => ({
                          ...prev,
                          accentWall: { name: `${inspectedShade.name} Deep`, code: 'HARMONY-MONO-DK', hex: harmonies.monochromaticDark, brand: inspectedShade.brand, lrv: 15 },
                          mainWall: { name: inspectedShade.name, code: inspectedShade.code, hex: inspectedShade.hex, brand: inspectedShade.brand, lrv: inspectedShade.lrv || 50 },
                        }));
                        addToast(`Paired ${inspectedShade.name} with Monochromatic Deep Accent!`);
                        setInspectedShade(null);
                      }}
                      className="p-2 rounded-xl border border-slate-200 hover:border-brand-500 bg-white text-center transition-all group"
                    >
                      <div className="w-full h-8 rounded-lg mb-1 shadow-xs border border-black/10" style={{ backgroundColor: harmonies.monochromaticDark }} />
                      <span className="text-[9px] font-bold text-slate-700 block truncate">Mono Deep</span>
                      <span className="text-[9px] font-mono text-slate-400">{harmonies.monochromaticDark}</span>
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Quick Apply Buttons */}
            <div>
              <span className="text-xs font-bold text-slate-700 block mb-2">Apply this shade to room:</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    applyShadeToZone(inspectedShade, 'accentWall');
                    setInspectedShade(null);
                  }}
                >
                  Accent Wall
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    applyShadeToZone(inspectedShade, 'mainWall');
                    setInspectedShade(null);
                  }}
                >
                  Main Walls
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    applyShadeToZone(inspectedShade, 'ceiling');
                    setInspectedShade(null);
                  }}
                >
                  Ceiling
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    applyShadeToZone(inspectedShade, 'trim');
                    setInspectedShade(null);
                  }}
                >
                  Wood Trim
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal: Attach Palette to Active Contract */}
      <Modal
        isOpen={isAttachModalOpen}
        onClose={() => setIsAttachModalOpen(false)}
        title="Attach Color Palette to Project Contract"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-500 leading-relaxed">
            This will lock the current 4-zone architectural color specification directly into the project contract, ensuring warehouse dispatches pick the exact tint formula cans.
          </p>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Select Active Painting Project
            </label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2.5 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-600"
            >
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.projectNumber} — {p.title} ({p.siteAddress?.area || 'Trichy'})
                </option>
              ))}
            </select>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/90 text-xs space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Specifications to be locked:
            </span>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Accent Feature:</span>
              <span className="font-bold text-slate-900">{roomColors.accentWall.name} ({roomColors.accentWall.code} • {roomColors.accentWall.brand})</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Main Walls:</span>
              <span className="font-bold text-slate-900">{roomColors.mainWall.name} ({roomColors.mainWall.code} • {roomColors.mainWall.brand})</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Ceiling / Parapet:</span>
              <span className="font-bold text-slate-900">{roomColors.ceiling.name} ({roomColors.ceiling.code} • {roomColors.ceiling.brand})</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Wood / Trim:</span>
              <span className="font-bold text-slate-900">{roomColors.trim.name} ({roomColors.trim.code} • {roomColors.trim.brand})</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={() => setIsAttachModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleAttachToProject}
              isLoading={isSubmitting}
            >
              Confirm & Lock Shades
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal: Side-by-Side Shade Comparator */}
      {isCompareModalOpen && (
        <Modal
          isOpen={isCompareModalOpen}
          onClose={() => setIsCompareModalOpen(false)}
          title="Architectural Shade Comparator (Side-by-Side)"
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-500">
              Evaluate color contrast, Light Reflectance Value (LRV) difference, and undertone harmonies between any two shades across all famous brands.
            </p>

            {/* Selectors for Shade A and Shade B */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Select Shade A (Left)
                </label>
                <select
                  value={compareShadeA?.code || ''}
                  onChange={(e) => {
                    const found = PAINT_SHADES.find((s) => s.code === e.target.value);
                    if (found) setCompareShadeA(found);
                  }}
                  className="w-full text-xs font-semibold px-2.5 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-600"
                >
                  {PAINT_SHADES.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.name} ({s.code} • {s.brand})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Select Shade B (Right)
                </label>
                <select
                  value={compareShadeB?.code || ''}
                  onChange={(e) => {
                    const found = PAINT_SHADES.find((s) => s.code === e.target.value);
                    if (found) setCompareShadeB(found);
                  }}
                  className="w-full text-xs font-semibold px-2.5 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-600"
                >
                  {PAINT_SHADES.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.name} ({s.code} • {s.brand})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Side-by-Side Visual Comparison Cards */}
            {compareShadeA && compareShadeB && (
              (() => {
                const deltaLRV = Math.abs((compareShadeA.lrv || 50) - (compareShadeB.lrv || 50));
                const contrastVerdict =
                  deltaLRV >= 35
                    ? 'High Visual Contrast — Ideal pairing for dramatic focal accent wall against bright neutral walls.'
                    : deltaLRV >= 15
                    ? 'Balanced Harmonic Contrast — Excellent for adjacent rooms or soft architectural zoning.'
                    : 'Subtle Monochromatic Harmony — Minimal contrast, perfect for seamless minimalist transitions and trims.';

                return (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      {/* Left Swatch */}
                      <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs space-y-2">
                        <div
                          className="w-full h-32 rounded-xl shadow-inner border border-black/10 flex items-end p-2.5"
                          style={{ backgroundColor: compareShadeA.hex }}
                        >
                          <span className="text-[10px] font-mono font-bold bg-white/90 text-slate-900 px-2 py-0.5 rounded-md shadow-xs">
                            {compareShadeA.hex}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-brand-700 block">
                            {compareShadeA.brand}
                          </span>
                          <h4 className="text-sm font-black text-slate-900">{compareShadeA.name}</h4>
                          <span className="text-xs font-mono text-slate-500 block">Code: {compareShadeA.code}</span>
                          <span className="text-[11px] text-slate-600 block mt-1">LRV: <strong>{compareShadeA.lrv}%</strong></span>
                          <span className="text-[11px] text-slate-500 block truncate">{compareShadeA.finish}</span>
                        </div>
                        <Button
                          size="xs"
                          variant="outline"
                          className="w-full"
                          onClick={() => {
                            applyShadeToZone(compareShadeA);
                            addToast(`Applied ${compareShadeA.name} to ${selectedZone}`);
                          }}
                        >
                          Apply to {selectedZone}
                        </Button>
                      </div>

                      {/* Right Swatch */}
                      <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs space-y-2">
                        <div
                          className="w-full h-32 rounded-xl shadow-inner border border-black/10 flex items-end p-2.5"
                          style={{ backgroundColor: compareShadeB.hex }}
                        >
                          <span className="text-[10px] font-mono font-bold bg-white/90 text-slate-900 px-2 py-0.5 rounded-md shadow-xs">
                            {compareShadeB.hex}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-brand-700 block">
                            {compareShadeB.brand}
                          </span>
                          <h4 className="text-sm font-black text-slate-900">{compareShadeB.name}</h4>
                          <span className="text-xs font-mono text-slate-500 block">Code: {compareShadeB.code}</span>
                          <span className="text-[11px] text-slate-600 block mt-1">LRV: <strong>{compareShadeB.lrv}%</strong></span>
                          <span className="text-[11px] text-slate-500 block truncate">{compareShadeB.finish}</span>
                        </div>
                        <Button
                          size="xs"
                          variant="outline"
                          className="w-full"
                          onClick={() => {
                            applyShadeToZone(compareShadeB);
                            addToast(`Applied ${compareShadeB.name} to ${selectedZone}`);
                          }}
                        >
                          Apply to {selectedZone}
                        </Button>
                      </div>
                    </div>

                    {/* Architectural Contrast Analysis */}
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/90 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">Light Reflectance Contrast (ΔLRV):</span>
                        <span className="font-mono font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md">
                          Δ {deltaLRV}%
                        </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{contrastVerdict}</p>
                    </div>

                    {/* Quick Pair Action */}
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setRoomColors((prev) => ({
                            ...prev,
                            accentWall: {
                              name: compareShadeA.name,
                              code: compareShadeA.code,
                              hex: compareShadeA.hex,
                              brand: compareShadeA.brand,
                              lrv: compareShadeA.lrv || 50,
                            },
                            mainWall: {
                              name: compareShadeB.name,
                              code: compareShadeB.code,
                              hex: compareShadeB.hex,
                              brand: compareShadeB.brand,
                              lrv: compareShadeB.lrv || 50,
                            },
                          }));
                          addToast(`Set ${compareShadeA.name} as Accent & ${compareShadeB.name} as Main Wall!`);
                          setIsCompareModalOpen(false);
                        }}
                      >
                        Pair (A as Accent & B as Main Wall)
                      </Button>
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </Modal>
      )}

      {/* Modal: Architectural Paint Specification & Schedule */}
      {isSpecSheetModalOpen && (
        <Modal
          isOpen={isSpecSheetModalOpen}
          onClose={() => setIsSpecSheetModalOpen(false)}
          title="Architectural Paint Specification & Schedule"
        >
          <div className="space-y-4">
            <div className="bg-slate-900 text-white p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
              <div>
                <span className="text-[10px] text-amber-400 uppercase font-black tracking-wider block">
                  Trichy Royal Painting Contractors
                </span>
                <h4 className="text-sm font-bold text-white">
                  Formal Color Schedule: {activeScene === 'living' ? 'Living Room' : activeScene === 'bedroom' ? 'Master Bedroom' : activeScene === 'exterior' ? 'Villa Elevation' : 'Pooja Mandapam'}
                </h4>
                <p className="text-xs text-slate-300">
                  Lighting Simulation: {lightingFilters[lightingMode]?.label || 'Daylight'}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="bg-white/10 hover:bg-white/20 text-white border-white/20"
                onClick={() => window.print()}
                icon={Printer}
              >
                Print Schedule
              </Button>
            </div>

            {/* Detailed 4-Zone Specification Table */}
            <div className="overflow-x-auto border border-neutral-200 rounded-2xl overflow-hidden">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-[#18191B] text-white font-bold border-b border-neutral-800 text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-3.5 text-center text-white font-bold w-12">S.No</th>
                    <th className="py-3 px-3.5 text-white font-bold">Surface</th>
                    <th className="py-3 px-3.5 text-white font-bold">Swatch</th>
                    <th className="py-3 px-3.5 text-white font-bold">Brand & Code</th>
                    <th className="py-3 px-3.5 text-white font-bold">Shade Name</th>
                    <th className="py-3 px-3.5 text-white font-bold">LRV %</th>
                    <th className="py-3 px-3.5 text-white font-bold">Standard Coating Specs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {[
                    { zone: activeScene === 'exterior' ? 'Highlight Pillar' : 'Accent Wall', item: roomColors.accentWall, spec: '1 Coat Interior Wall Primer + 2 Coats Luxury Emulsion Matte' },
                    { zone: activeScene === 'exterior' ? 'Main Body Wall' : 'Main Walls', item: roomColors.mainWall, spec: '2 Coats Acrylic Wall Putty + 1 Coat Primer + 2 Coats Silk Emulsion' },
                    { zone: activeScene === 'exterior' ? 'Roof Parapet' : 'Ceiling', item: roomColors.ceiling, spec: '1 Coat Anti-Bacterial Primer + 2 Coats High Reflectance Ceiling White' },
                    { zone: activeScene === 'exterior' ? 'Frames / Grilles' : 'Wood Trim / Grilles', item: roomColors.trim, spec: 'Sandpaper Sanding + 1 Coat Red Oxide / Wood Primer + 2 Coats PU Gloss' },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3 text-center font-mono text-neutral-500 font-semibold text-[11px] w-12">
                        {i + 1}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{row.zone}</td>
                      <td className="py-2.5 px-3">
                        <div
                          className="w-8 h-8 rounded-lg shadow-inner border border-black/15"
                          style={{ backgroundColor: row.item.hex }}
                        />
                      </td>
                      <td className="py-2.5 px-3 font-mono">
                        <span className="font-bold text-brand-700 block">{row.item.brand}</span>
                        <span className="text-slate-500">{row.item.code}</span>
                      </td>
                      <td className="py-2.5 px-3 font-bold">{row.item.name}</td>
                      <td className="py-2.5 px-3 font-mono">{row.item.lrv}%</td>
                      <td className="py-2.5 px-3 text-slate-500 text-[11px]">{row.spec}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Procurement Guidance:</strong> All codes correspond to genuine computerized tinting machines at registered paint dealers in Trichy (Thillai Nagar, Cantonment, Srirangam). Batch variance is kept below Delta E &lt; 0.5.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Button size="sm" variant="outline" onClick={() => setIsSpecSheetModalOpen(false)}>
                Close
              </Button>
              <Button size="sm" variant="primary" onClick={sharePaletteWhatsApp} icon={Share2}>
                Send to WhatsApp
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal: Save Custom Palette to Studio */}
      {isSavePaletteModalOpen && (
        <Modal
          isOpen={isSavePaletteModalOpen}
          onClose={() => setIsSavePaletteModalOpen(false)}
          title="Save Custom Color Palette to Studio"
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-500">
              Save your current 4-zone architectural scheme ({roomColors.accentWall.name}, {roomColors.mainWall.name}, {roomColors.ceiling.name}, {roomColors.trim.name}) directly to your browser studio for client proposals and rapid retrieval.
            </p>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Custom Palette Name
              </label>
              <input
                type="text"
                placeholder="e.g. Modern Villa Master Bed, Srirangam Heritage Hall..."
                value={newPaletteName}
                onChange={(e) => setNewPaletteName(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2.5 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-600"
                autoFocus
              />
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Colors to be stored:</span>
              <div className="flex h-7 rounded-lg overflow-hidden border border-black/10 shadow-inner">
                <div className="flex-1" style={{ backgroundColor: roomColors.accentWall.hex }} title={`Accent: ${roomColors.accentWall.name}`} />
                <div className="flex-1" style={{ backgroundColor: roomColors.mainWall.hex }} title={`Main: ${roomColors.mainWall.name}`} />
                <div className="flex-1" style={{ backgroundColor: roomColors.ceiling.hex }} title={`Ceiling: ${roomColors.ceiling.name}`} />
                <div className="w-5" style={{ backgroundColor: roomColors.trim.hex }} title={`Trim: ${roomColors.trim.name}`} />
              </div>
              <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-600 pt-1">
                <span className="truncate">Accent: <strong>{roomColors.accentWall.name}</strong></span>
                <span className="truncate">Walls: <strong>{roomColors.mainWall.name}</strong></span>
                <span className="truncate">Ceiling: <strong>{roomColors.ceiling.name}</strong></span>
                <span className="truncate">Trim: <strong>{roomColors.trim.name}</strong></span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Button size="sm" variant="outline" onClick={() => setIsSavePaletteModalOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" variant="primary" onClick={handleSavePalette} icon={Save}>
                Save to Studio
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ShadesPage;
