import React, { useState, useMemo } from 'react';
import {
  Calculator,
  Plus,
  Trash2,
  Share2,
  Copy,
  Layers,
  Sparkles,
  ArrowRight,
  Paintbrush,
  Sliders,
  DollarSign,
  Building,
  CheckCircle2,
  ShieldAlert,
  Percent,
  FileSpreadsheet,
  Ruler,
  Home,
  Printer,
  Download,
  Check,
  FileDown,
} from 'lucide-react';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { formatINR } from '../../utils/formatters';
import { useNotification } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { GoodBetterBestTiersCard } from './GoodBetterBestTiersCard';

// Comprehensive Surface Treatment Specification Presets (Fully Customizable by Contractor)
export const SURFACE_PRESETS = [
  {
    id: 'fresh_interior',
    name: 'Fresh Plaster / New Construction (Interior)',
    category: 'Interior',
    sublabel: 'Birla White Putty (2 Coats) + Decoprime Primer (1 Coat) + Asian Paints Royale (2 Coats)',
    materialRate: 34,
    laborRate: 18,
    puttyCoats: 2,
    primerCoats: 1,
    finishCoats: 2,
    puttyCoverageKgPerSqFt: 14, // 1kg covers 14 sq ft for 2 coats
    primerCoverageLPerSqFt: 120, // 1L covers 120 sq ft for 1 coat
    paintCoverageLPerSqFt: 65,  // 1L covers 65 sq ft for 2 coats
  },
  {
    id: 'smooth_repaint',
    name: 'Premium Repaint & Touchup (Interior)',
    category: 'Interior',
    sublabel: 'Spot Putty Leveling + 1 Coat Water Primer + 2 Coats Royale Luxury / Silk Glamor',
    materialRate: 26,
    laborRate: 14,
    puttyCoats: 1,
    primerCoats: 1,
    finishCoats: 2,
    puttyCoverageKgPerSqFt: 28,
    primerCoverageLPerSqFt: 130,
    paintCoverageLPerSqFt: 70,
  },
  {
    id: 'economy_tractor',
    name: 'Economy Rental Refresh (Tractor Acrylic)',
    category: 'Interior',
    sublabel: 'Surface Sanding + 1 Coat Primer + 2 Coats Tractor Acrylic Emulsion',
    materialRate: 16,
    laborRate: 11,
    puttyCoats: 0,
    primerCoats: 1,
    finishCoats: 2,
    puttyCoverageKgPerSqFt: 999,
    primerCoverageLPerSqFt: 135,
    paintCoverageLPerSqFt: 80,
  },
  {
    id: 'apex_exterior',
    name: 'Apex Weatherproof Coating (Exterior)',
    category: 'Exterior',
    sublabel: 'Damp Proof Undercoat Primer + 2 Coats Asian Paints Apex Weatherproof',
    materialRate: 32,
    laborRate: 15,
    puttyCoats: 0,
    primerCoats: 1,
    finishCoats: 2,
    puttyCoverageKgPerSqFt: 999,
    primerCoverageLPerSqFt: 110,
    paintCoverageLPerSqFt: 60,
  },
  {
    id: 'ultima_protek',
    name: 'Apex Ultima Protek Anti-Algal (Exterior Heavy Duty)',
    category: 'Exterior',
    sublabel: 'Silicon Basecoat UV Shield + 2 Coats Apex Ultima Protek (10-Yr Warranty Spec)',
    materialRate: 46,
    laborRate: 19,
    puttyCoats: 0,
    primerCoats: 1,
    finishCoats: 2,
    puttyCoverageKgPerSqFt: 999,
    primerCoverageLPerSqFt: 100,
    paintCoverageLPerSqFt: 50,
  },
  {
    id: 'wood_polish',
    name: 'Wood Polish & PU Finish (Doors & Frames)',
    category: 'Wood & PU',
    sublabel: 'Machine Sanding + 1 Coat Sanding Sealer + 2 Coats Melamyne / PU Gloss/Matte',
    materialRate: 55,
    laborRate: 35,
    puttyCoats: 0,
    primerCoats: 1,
    finishCoats: 2,
    puttyCoverageKgPerSqFt: 999,
    primerCoverageLPerSqFt: 90,
    paintCoverageLPerSqFt: 45,
  },
  {
    id: 'metal_enamel',
    name: 'Metal & Grille Enamel Coating',
    category: 'Metal',
    sublabel: 'Rust Removal + 1 Coat Red Oxide Zinc Chromate Primer + 2 Coats High Gloss Synthetic Enamel',
    materialRate: 22,
    laborRate: 16,
    puttyCoats: 0,
    primerCoats: 1,
    finishCoats: 2,
    puttyCoverageKgPerSqFt: 999,
    primerCoverageLPerSqFt: 110,
    paintCoverageLPerSqFt: 75,
  },
  {
    id: 'dampproof_waterproofing',
    name: 'SmartCare Damp Proof (Terrace & Parapet)',
    category: 'Waterproofing',
    sublabel: 'Fiberglass Mesh Reinforcement + 3 Coats Elastomeric Waterproofing Compound',
    materialRate: 48,
    laborRate: 18,
    puttyCoats: 0,
    primerCoats: 1,
    finishCoats: 2,
    puttyCoverageKgPerSqFt: 999,
    primerCoverageLPerSqFt: 90,
    paintCoverageLPerSqFt: 40,
  },
  {
    id: 'texture_stencil',
    name: 'Royale Play Designer Texture / Accent Wall',
    category: 'Designer',
    sublabel: 'Putty Base + 1 Coat Primer + 2 Coats Royale Luxury + 1 Coat Special Effects Metallic Stencil',
    materialRate: 65,
    laborRate: 30,
    puttyCoats: 2,
    primerCoats: 1,
    finishCoats: 2,
    puttyCoverageKgPerSqFt: 14,
    primerCoverageLPerSqFt: 120,
    paintCoverageLPerSqFt: 50,
  },
  {
    id: 'custom_system',
    name: 'Custom Contractor Specification',
    category: 'Custom',
    sublabel: 'Custom tailored material & labour rates defined directly by contractor',
    materialRate: 30,
    laborRate: 15,
    puttyCoats: 1,
    primerCoats: 1,
    finishCoats: 2,
    puttyCoverageKgPerSqFt: 20,
    primerCoverageLPerSqFt: 120,
    paintCoverageLPerSqFt: 65,
  },
];

const ROOM_TYPE_OPTIONS = [
  'Living Hall & Foyer',
  'Master Bedroom',
  'Second Bedroom',
  'Children Bedroom',
  'Kitchen & Utility',
  'Dining Area',
  'Pooja Room',
  'Balcony & Sit-out',
  'Exterior Front Elevation',
  'Exterior Side & Rear Walls',
  'Compound Wall & Gates',
  'Doors & Wooden Frames',
  'Terrace / Parapet Waterproofing',
  'Custom Area Zone',
];

const BRAND_OPTIONS = [
  'Asian Paints (Royale / Apcolite / Apex)',
  'Berger Paints (Silk Glamor / WeatherCoat)',
  'Dulux (Velvet Touch / Promise)',
  'Nippon Paint (Bodelac / Spotless)',
  'Birla Opus / Indigo Paints',
];

// Pre-configured Indian Floorplan Blueprints for instant 1-Click Takeoff
export const FLOORPLAN_TEMPLATES = [
  {
    id: '1bhk',
    name: '1 BHK Rental Refresh',
    description: 'Living room, bedroom, kitchen & utility',
    approxSqFt: 750,
    rooms: [
      { id: 1, name: 'Living Hall & Dining', length: 14, width: 11, height: 10, includeCeiling: true, doors: 2, windows: 2, customDeduction: 0, systemId: 'economy_tractor', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 16, laborRate: 11, isCustomRate: false },
      { id: 2, name: 'Master Bedroom', length: 12, width: 10, height: 10, includeCeiling: true, doors: 1, windows: 1, customDeduction: 0, systemId: 'economy_tractor', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 16, laborRate: 11, isCustomRate: false },
      { id: 3, name: 'Kitchen & Utility', length: 10, width: 8, height: 10, includeCeiling: true, doors: 1, windows: 1, customDeduction: 0, systemId: 'smooth_repaint', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 26, laborRate: 14, isCustomRate: false },
    ],
  },
  {
    id: '2bhk',
    name: '2 BHK Family Home',
    description: 'Living foyer, master bed, second bed, kitchen & balcony',
    approxSqFt: 1600,
    rooms: [
      { id: 1, name: 'Living Hall & Foyer', length: 18, width: 13, height: 10, includeCeiling: true, doors: 2, windows: 3, customDeduction: 0, systemId: 'fresh_interior', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 34, laborRate: 18, isCustomRate: false },
      { id: 2, name: 'Master Bedroom', length: 14, width: 12, height: 10, includeCeiling: true, doors: 1, windows: 2, customDeduction: 0, systemId: 'smooth_repaint', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 26, laborRate: 14, isCustomRate: false },
      { id: 3, name: 'Children Bedroom', length: 12, width: 11, height: 10, includeCeiling: true, doors: 1, windows: 2, customDeduction: 0, systemId: 'smooth_repaint', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 26, laborRate: 14, isCustomRate: false },
      { id: 4, name: 'Kitchen & Utility', length: 12, width: 9, height: 10, includeCeiling: true, doors: 1, windows: 1, customDeduction: 0, systemId: 'smooth_repaint', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 26, laborRate: 14, isCustomRate: false },
      { id: 5, name: 'Balcony & Sit-out', length: 10, width: 5, height: 10, includeCeiling: true, doors: 1, windows: 0, customDeduction: 0, systemId: 'apex_exterior', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 32, laborRate: 15, isCustomRate: false },
    ],
  },
  {
    id: '3bhk',
    name: '3 BHK Luxury Flat',
    description: 'Foyer, living hall, accent feature wall, 3 bedrooms & kitchen',
    approxSqFt: 2400,
    rooms: [
      { id: 1, name: 'Grand Living Hall & Foyer', length: 22, width: 15, height: 10, includeCeiling: true, doors: 2, windows: 3, customDeduction: 0, systemId: 'fresh_interior', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 34, laborRate: 18, isCustomRate: false },
      { id: 2, name: 'Living Accent Wall (Royale Play)', length: 15, width: 1, height: 10, includeCeiling: false, doors: 0, windows: 0, customDeduction: 0, systemId: 'texture_stencil', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 65, laborRate: 30, isCustomRate: false },
      { id: 3, name: 'Master Suite Bedroom', length: 16, width: 14, height: 10, includeCeiling: true, doors: 1, windows: 2, customDeduction: 0, systemId: 'fresh_interior', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 34, laborRate: 18, isCustomRate: false },
      { id: 4, name: 'Guest Bedroom', length: 13, width: 12, height: 10, includeCeiling: true, doors: 1, windows: 2, customDeduction: 0, systemId: 'smooth_repaint', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 26, laborRate: 14, isCustomRate: false },
      { id: 5, name: 'Children Bedroom', length: 13, width: 11, height: 10, includeCeiling: true, doors: 1, windows: 1, customDeduction: 0, systemId: 'smooth_repaint', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 26, laborRate: 14, isCustomRate: false },
      { id: 6, name: 'Kitchen & Pooja Room', length: 12, width: 10, height: 10, includeCeiling: true, doors: 1, windows: 1, customDeduction: 0, systemId: 'smooth_repaint', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 26, laborRate: 14, isCustomRate: false },
    ],
  },
  {
    id: 'duplex_villa',
    name: 'Independent Duplex Villa',
    description: 'GF hall & bed, FF lounge & 2 beds, exterior elevation & terrace',
    approxSqFt: 3800,
    rooms: [
      { id: 1, name: 'GF Living Hall & Dining', length: 24, width: 16, height: 11, includeCeiling: true, doors: 2, windows: 4, customDeduction: 0, systemId: 'fresh_interior', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 34, laborRate: 18, isCustomRate: false },
      { id: 2, name: 'GF Master Bedroom', length: 16, width: 14, height: 11, includeCeiling: true, doors: 1, windows: 2, customDeduction: 0, systemId: 'fresh_interior', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 34, laborRate: 18, isCustomRate: false },
      { id: 3, name: 'FF Family Lounge & 2 Beds', length: 28, width: 14, height: 10, includeCeiling: true, doors: 3, windows: 4, customDeduction: 0, systemId: 'smooth_repaint', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 26, laborRate: 14, isCustomRate: false },
      { id: 4, name: 'Exterior Elevation & Facade', length: 42, width: 12, height: 22, includeCeiling: false, doors: 1, windows: 5, customDeduction: 0, systemId: 'ultima_protek', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 46, laborRate: 19, isCustomRate: false },
      { id: 5, name: 'Terrace & Parapet Waterproofing', length: 30, width: 20, height: 4, includeCeiling: false, doors: 0, windows: 0, customDeduction: 0, systemId: 'dampproof_waterproofing', brand: 'Asian Paints (Royale / Apcolite / Apex)', materialRate: 48, laborRate: 18, isCustomRate: false },
    ],
  },
];

export const AreaPaintEstimator = ({ onApplyToQuotation, initialRooms }) => {
  const { addToast } = useNotification();
  const navigate = useNavigate();

  // Client Details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [siteLocation, setSiteLocation] = useState('Thillai Nagar, Trichy');

  // Overall Adjustments
  const [scaffoldingTransportCost, setScaffoldingTransportCost] = useState('0');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [isTakeoffModalOpen, setIsTakeoffModalOpen] = useState(false);

  const applyFloorplanTemplate = (tmpl) => {
    setRooms(tmpl.rooms.map((r, i) => ({ ...r, id: i + 1 })));
    addToast(`Loaded ${tmpl.name} blueprint with ${tmpl.rooms.length} zones!`, 'success');
  };

  // Room Zones (Fully Customizable)
  const [rooms, setRooms] = useState(
    initialRooms || [
      {
        id: 1,
        name: 'Living Hall & Foyer',
        length: 18,
        width: 14,
        height: 10,
        includeCeiling: true,
        doors: 2,
        windows: 3,
        customDeduction: 0,
        systemId: 'fresh_interior',
        brand: 'Asian Paints (Royale / Apcolite / Apex)',
        materialRate: 34,
        laborRate: 18,
        isCustomRate: false,
      },
      {
        id: 2,
        name: 'Master Bedroom',
        length: 15,
        width: 12,
        height: 10,
        includeCeiling: true,
        doors: 1,
        windows: 2,
        customDeduction: 0,
        systemId: 'smooth_repaint',
        brand: 'Asian Paints (Royale / Apcolite / Apex)',
        materialRate: 26,
        laborRate: 14,
        isCustomRate: false,
      },
      {
        id: 3,
        name: 'Exterior Elevation',
        length: 30,
        width: 10,
        height: 12,
        includeCeiling: false,
        doors: 1,
        windows: 2,
        customDeduction: 0,
        systemId: 'apex_exterior',
        brand: 'Asian Paints (Royale / Apcolite / Apex)',
        materialRate: 32,
        laborRate: 15,
        isCustomRate: false,
      },
    ]
  );

  // Add Room Zone
  const addRoom = (presetName = 'Living Hall & Foyer') => {
    const nextId = rooms.length > 0 ? Math.max(...rooms.map((r) => r.id)) + 1 : 1;
    const defaultSys = SURFACE_PRESETS[1]; // Smooth repaint
    setRooms([
      ...rooms,
      {
        id: nextId,
        name: `${presetName} #${nextId}`,
        length: 14,
        width: 11,
        height: 10,
        includeCeiling: true,
        doors: 1,
        windows: 1,
        customDeduction: 0,
        systemId: defaultSys.id,
        brand: 'Asian Paints (Royale / Apcolite / Apex)',
        materialRate: defaultSys.materialRate,
        laborRate: defaultSys.laborRate,
        isCustomRate: false,
      },
    ]);
  };

  // Remove Room Zone
  const removeRoom = (id) => {
    if (rooms.length === 1) {
      addToast('At least one room or surface zone is required in estimate', 'warning');
      return;
    }
    setRooms(rooms.filter((r) => r.id !== id));
  };

  // Update Room Field
  const updateRoom = (id, field, value) => {
    setRooms(
      rooms.map((r) => {
        if (r.id !== id) return r;

        // When systemId changes and user has not locked custom rate, auto-fill default rates
        if (field === 'systemId') {
          const sys = SURFACE_PRESETS.find((s) => s.id === value) || SURFACE_PRESETS[0];
          return {
            ...r,
            systemId: value,
            materialRate: r.isCustomRate ? r.materialRate : sys.materialRate,
            laborRate: r.isCustomRate ? r.laborRate : sys.laborRate,
          };
        }

        return { ...r, [field]: value };
      })
    );
  };

  // Calculations: Surface Area, Theoretical Coverage, and Non-GST Financial Totals
  const calculatedData = useMemo(() => {
    let totalGrossArea = 0;
    let totalDeductions = 0;
    let totalDoorDeductions = 0;
    let totalWindowDeductions = 0;
    let totalCustomDeductions = 0;
    let totalNetArea = 0;
    let totalMaterialCost = 0;
    let totalLaborCost = 0;
    let totalPuttyKg = 0;
    let totalPrimerLiters = 0;
    let totalPaintLiters = 0;

    const roomResults = rooms.map((r) => {
      const length = Math.max(0, Number(r.length) || 0);
      const width = Math.max(0, Number(r.width) || 0);
      const height = Math.max(0, Number(r.height) || 0);

      // 4 walls = 2 * (L + W) * H
      const wallArea = 2 * (length + width) * height;
      const ceilingArea = r.includeCeiling ? length * width : 0;
      const grossArea = wallArea + ceilingArea;

      // Standard Door: 21 sq ft (3 x 7 ft), Window: 16 sq ft (4 x 4 ft)
      const doorArea = (Math.max(0, Number(r.doors) || 0)) * 21;
      const windowArea = (Math.max(0, Number(r.windows) || 0)) * 16;
      const customDed = Math.max(0, Number(r.customDeduction) || 0);
      const totalDed = doorArea + windowArea + customDed;

      const netArea = Math.max(0, grossArea - totalDed);

      const sys = SURFACE_PRESETS.find((s) => s.id === r.systemId) || SURFACE_PRESETS[0];

      // Material Quantities based on system coverage coefficients
      const puttyKg = sys.puttyCoats > 0 ? Math.ceil(netArea / sys.puttyCoverageKgPerSqFt) : 0;
      const primerL = sys.primerCoats > 0 ? Math.ceil(netArea / sys.primerCoverageLPerSqFt) : 0;
      const paintL = sys.finishCoats > 0 ? Math.ceil(netArea / sys.paintCoverageLPerSqFt) : 0;

      // Contractor Unit Rates
      const matRate = Number(r.materialRate) >= 0 ? Number(r.materialRate) : sys.materialRate;
      const labRate = Number(r.laborRate) >= 0 ? Number(r.laborRate) : sys.laborRate;
      const combinedSqFtRate = matRate + labRate;

      const matCost = Math.round(netArea * matRate);
      const labCost = Math.round(netArea * labRate);
      const roomTotal = matCost + labCost;

      totalGrossArea += grossArea;
      totalDeductions += totalDed;
      totalDoorDeductions += doorArea;
      totalWindowDeductions += windowArea;
      totalCustomDeductions += customDed;
      totalNetArea += netArea;
      totalMaterialCost += matCost;
      totalLaborCost += labCost;
      totalPuttyKg += puttyKg;
      totalPrimerLiters += primerL;
      totalPaintLiters += paintL;

      return {
        ...r,
        wallArea,
        ceilingArea,
        grossArea,
        doorArea,
        windowArea,
        netArea,
        puttyKg,
        primerL,
        paintL,
        matRate,
        labRate,
        combinedSqFtRate,
        matCost,
        labCost,
        roomTotal,
        systemName: sys.name,
      };
    });

    const surfaceSubtotal = totalMaterialCost + totalLaborCost;
    const overheads = Math.max(0, Number(scaffoldingTransportCost) || 0);
    const rawTotal = surfaceSubtotal + overheads;

    // Discount Calculation
    const discPct = Math.min(100, Math.max(0, Number(discountPercent) || 0));
    const discountAmount = Math.round((rawTotal * discPct) / 100);

    // TAX-FREE / NO GST: Grand Total is Pure Subtotal minus discount
    const grandTotal = Math.max(0, rawTotal - discountAmount);

    // Packaging estimates for paint store purchase
    const puttyBags40kg = Math.ceil(totalPuttyKg / 40);
    const primerBuckets20L = Math.floor(totalPrimerLiters / 20);
    const primerCans4L = Math.ceil((totalPrimerLiters % 20) / 4);
    const paintBuckets20L = Math.floor(totalPaintLiters / 20);
    const paintCans4L = Math.ceil((totalPaintLiters % 20) / 4);

    const avgSqFtRate = totalNetArea > 0 ? Math.round(surfaceSubtotal / totalNetArea) : 45;
    const deductionSavingsEst = Math.round(totalDeductions * avgSqFtRate);

    return {
      roomResults,
      totalGrossArea,
      totalDeductions,
      totalDoorDeductions,
      totalWindowDeductions,
      totalCustomDeductions,
      deductionSavingsEst,
      avgSqFtRate,
      totalSqFt: totalNetArea,
      totalNetArea,
      totalMaterialCost,
      totalLaborCost,
      surfaceSubtotal,
      overheads,
      discountAmount,
      grandTotal,
      totalPuttyKg,
      totalPrimerLiters,
      totalPaintLiters,
      puttyBags40kg,
      primerBuckets20L,
      primerCans4L,
      paintBuckets20L,
      paintCans4L,
    };
  }, [rooms, scaffoldingTransportCost, discountPercent]);

  // WhatsApp Share Message (Clean Tax-Free / Non-GST format)
  const handleShareWhatsApp = () => {
    let cleanPhone = customerPhone.replace(/[^\d]/g, '');
    if (cleanPhone.length === 10) cleanPhone = '91' + cleanPhone;

    const summaryText = `🎨 *Trichy Royal Painting Contractors — Surface & Area Estimate*
📍 *Site Location:* ${siteLocation}
👤 *Prepared For:* ${customerName || 'Valued Homeowner'}

📐 *Area Breakdown:*
• Net Paintable Area: *${calculatedData.totalNetArea} sq ft* across ${rooms.length} room zones

📦 *Material Procurement Breakdown:*
• Wall Putty: *${calculatedData.puttyBags40kg} Bags (40kg)*
• Primer Undercoat: *${calculatedData.totalPrimerLiters} Liters* (${calculatedData.primerBuckets20L}x 20L + ${calculatedData.primerCans4L}x 4L)
• Finish Paint: *${calculatedData.totalPaintLiters} Liters* (${calculatedData.paintBuckets20L}x 20L + ${calculatedData.paintCans4L}x 4L)

💰 *Estimated Investment (Tax-Free • No GST):*
• Material Cost: ${formatINR(calculatedData.totalMaterialCost)}
• Skilled Labor & Sanding: ${formatINR(calculatedData.totalLaborCost)}
${calculatedData.overheads > 0 ? `• Scaffolding / Transport: ${formatINR(calculatedData.overheads)}\n` : ''}${calculatedData.discountAmount > 0 ? `• Contractor Discount: -${formatINR(calculatedData.discountAmount)}\n` : ''}─────────────────────
*Total Estimate:* *${formatINR(calculatedData.grandTotal)}*
─────────────────────

📞 *Trichy Royal Office:* +91 98424 56789
*Office:* 14, Salai Road, Thillai Nagar, Tiruchirappalli`;

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(summaryText)}`;
    window.open(url, '_blank');
  };

  const handleCopyToClipboard = () => {
    const text = `Trichy Royal Painting Estimate: ${calculatedData.totalNetArea} sq ft | Putty: ${calculatedData.puttyBags40kg} bags | Primer: ${calculatedData.totalPrimerLiters}L | Paint: ${calculatedData.totalPaintLiters}L | Total: ${formatINR(calculatedData.grandTotal)} (Tax-Free)`;
    navigator.clipboard.writeText(text);
    addToast('Estimate summary copied to clipboard!');
  };

  return (
    <div className="space-y-7">
      {/* Top Banner Card */}
      <div className="bg-white rounded-3xl border border-neutral-200/90 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-700 flex items-center justify-center shrink-0">
            <Calculator className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-neutral-900 tracking-tight">
                Customizable Painting & Surface Area Estimator
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                100% Tax-Free • No GST
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              Customize surface dimensions, edit material/labour rates per sq ft, deduct doors/windows, and generate instant contractor quotes.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyToClipboard}
            icon={Copy}
          >
            Copy Summary
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleShareWhatsApp}
            icon={Share2}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            Share on WhatsApp
          </Button>
        </div>
      </div>

      {/* Client & Site Header */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 bg-white p-4 sm:p-5 rounded-2xl border border-neutral-200/90 shadow-2xs">
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
            Client Name
          </label>
          <input
            type="text"
            placeholder="e.g. Dr. S. Ramanathan"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="mt-1 w-full text-xs font-semibold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900"
          />
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
            Client Phone (WhatsApp)
          </label>
          <input
            type="text"
            placeholder="e.g. 9842456789"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="mt-1 w-full text-xs font-semibold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900"
          />
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
            Site Location in Trichy
          </label>
          <input
            type="text"
            placeholder="e.g. Thillai Nagar, KK Nagar, Srirangam"
            value={siteLocation}
            onChange={(e) => setSiteLocation(e.target.value)}
            className="mt-1 w-full text-xs font-semibold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900"
          />
        </div>
      </div>

      {/* Main Grid: Room Cards (Left 7 Cols) & Requisition/Bill (Right 5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Room Measurement Cards */}
        <div className="lg:col-span-7 space-y-4">
          {/* Quick Floorplan Import Presets */}
          <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span className="text-xs font-bold text-neutral-900">1-Click Floorplan Takeoff Blueprints</span>
              </div>
              <span className="text-[10px] text-amber-800 font-semibold bg-amber-100/80 px-2 py-0.5 rounded-full border border-amber-300/40">
                Auto-sizes rooms & deductions
              </span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {FLOORPLAN_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.id}
                  type="button"
                  onClick={() => applyFloorplanTemplate(tmpl)}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-white text-neutral-800 border border-neutral-200 hover:border-amber-500 hover:bg-amber-500 hover:text-white transition-all shadow-2xs flex items-center gap-1.5"
                  title={`${tmpl.description} (~${tmpl.approxSqFt} sq ft)`}
                >
                  <Home className="w-3 h-3 opacity-60" />
                  <span>{tmpl.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-500" />
              <span>Room Dimensions & Surface Systems ({rooms.length} Zones)</span>
            </h3>

            {/* Quick Add & Takeoff Schedule Modal Trigger */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <Button
                variant="outline"
                size="xs"
                onClick={() => setIsTakeoffModalOpen(true)}
                icon={Ruler}
                className="text-amber-800 border-amber-300 hover:bg-amber-50 font-bold"
              >
                Takeoff Schedule & Deductions
              </Button>
              <Button
                variant="outline"
                size="xs"
                onClick={() => addRoom('Interior Zone')}
                icon={Plus}
              >
                Add Room Zone
              </Button>
            </div>
          </div>

          {rooms.map((room, idx) => {
            const roomRes = calculatedData.roomResults.find((r) => r.id === room.id);
            return (
              <div
                key={room.id}
                className="bg-white rounded-2xl border border-neutral-200/90 p-5 shadow-xs space-y-4 transition-all hover:border-neutral-300"
              >
                {/* Room Top Bar */}
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-neutral-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={room.name}
                      onChange={(e) => updateRoom(room.id, 'name', e.target.value)}
                      className="text-sm font-bold text-neutral-900 bg-transparent border-b border-transparent hover:border-neutral-300 focus:border-neutral-900 focus:outline-none px-1 w-full max-w-xs"
                      placeholder="Room / Surface Zone Name"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-neutral-900 bg-neutral-100 px-2.5 py-1 rounded-lg">
                      {roomRes?.netArea || 0} sq ft
                    </span>
                    <button
                      onClick={() => removeRoom(room.id)}
                      className="p-1.5 text-neutral-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                      title="Remove this room zone"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Dimensions Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Length (ft)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={room.length}
                      onChange={(e) => updateRoom(room.id, 'length', e.target.value)}
                      className="w-full mt-1 text-sm font-bold px-3 py-1.5 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Width (ft)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={room.width}
                      onChange={(e) => updateRoom(room.id, 'width', e.target.value)}
                      className="w-full mt-1 text-sm font-bold px-3 py-1.5 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Height (ft)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={room.height}
                      onChange={(e) => updateRoom(room.id, 'height', e.target.value)}
                      className="w-full mt-1 text-sm font-bold px-3 py-1.5 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>
                  <div className="flex flex-col justify-end">
                    <label className="flex items-center gap-2 cursor-pointer pb-2 select-none">
                      <input
                        type="checkbox"
                        checked={room.includeCeiling}
                        onChange={(e) => updateRoom(room.id, 'includeCeiling', e.target.checked)}
                        className="rounded text-neutral-900 focus:ring-neutral-900"
                      />
                      <span className="text-xs font-semibold text-neutral-800">Paint Ceiling</span>
                    </label>
                  </div>
                </div>

                {/* Deductions: Doors & Windows */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 bg-neutral-50/70 p-3 rounded-xl border border-neutral-100 text-xs">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-neutral-500 block">
                      Doors (21 sq ft ea)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={room.doors}
                      onChange={(e) => updateRoom(room.id, 'doors', e.target.value)}
                      className="w-full mt-0.5 text-xs font-bold px-2.5 py-1 bg-white rounded-lg border border-neutral-200 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-neutral-500 block">
                      Windows (16 sq ft ea)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={room.windows}
                      onChange={(e) => updateRoom(room.id, 'windows', e.target.value)}
                      className="w-full mt-0.5 text-xs font-bold px-2.5 py-1 bg-white rounded-lg border border-neutral-200 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-neutral-500 block">
                      Cutouts / Openings (sq ft)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={room.customDeduction}
                      onChange={(e) => updateRoom(room.id, 'customDeduction', e.target.value)}
                      className="w-full mt-0.5 text-xs font-bold px-2.5 py-1 bg-white rounded-lg border border-neutral-200 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Surface Preset Selector & Paint Brand */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1 block">
                      Coating Specification Preset
                    </label>
                    <select
                      value={room.systemId}
                      onChange={(e) => updateRoom(room.id, 'systemId', e.target.value)}
                      className="w-full text-xs font-semibold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900 cursor-pointer"
                    >
                      {SURFACE_PRESETS.map((sys) => (
                        <option key={sys.id} value={sys.id}>
                          [{sys.category}] {sys.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1 block">
                      Preferred Paint Brand
                    </label>
                    <select
                      value={room.brand}
                      onChange={(e) => updateRoom(room.id, 'brand', e.target.value)}
                      className="w-full text-xs font-semibold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900 cursor-pointer"
                    >
                      {BRAND_OPTIONS.map((brand) => (
                        <option key={brand} value={brand}>
                          {brand}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* CUSTOMIZABLE RATES SECTION (The key upgrade requested) */}
                <div className="bg-amber-50/50 border border-amber-200/80 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-amber-900 flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-amber-700" />
                      Custom Square-Foot Rates for this Room
                    </span>
                    <span className="text-[11px] font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md">
                      Rate: ₹{roomRes?.combinedSqFtRate || 0} / sq ft
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-amber-800 block">
                        Material Rate (₹ / sq ft)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={room.materialRate}
                        onChange={(e) => {
                          updateRoom(room.id, 'isCustomRate', true);
                          updateRoom(room.id, 'materialRate', e.target.value);
                        }}
                        className="w-full mt-1 text-xs font-bold px-3 py-1.5 bg-white rounded-lg border border-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-500"
                        placeholder="Material ₹"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-amber-800 block">
                        Labour & Sanding Rate (₹ / sq ft)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={room.laborRate}
                        onChange={(e) => {
                          updateRoom(room.id, 'isCustomRate', true);
                          updateRoom(room.id, 'laborRate', e.target.value);
                        }}
                        className="w-full mt-1 text-xs font-bold px-3 py-1.5 bg-white rounded-lg border border-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-500"
                        placeholder="Labour ₹"
                      />
                    </div>
                  </div>
                </div>

                {/* Room Sub-Calculation Pill */}
                {roomRes && (
                  <div className="flex items-center justify-between pt-2 border-t border-neutral-100 text-xs">
                    <span className="text-neutral-500">
                      Materials: <strong>{formatINR(roomRes.matCost)}</strong> • Labour: <strong>{formatINR(roomRes.labCost)}</strong>
                    </span>
                    <span className="font-extrabold text-neutral-900 text-sm">
                      Room Total: {formatINR(roomRes.roomTotal)}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Column: Live Material Cans & Financial Summary */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-6">
          {/* Executive Bill Card */}
          <div className="bg-[#141517] text-white rounded-3xl p-6 shadow-xl space-y-5 border border-white/[0.08]">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Paintbrush className="w-5 h-5 text-amber-400" />
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                  Material Procurement & Bill
                </h4>
              </div>
              <span className="px-2.5 py-1 bg-white/10 text-neutral-300 rounded-full text-[10px] font-bold">
                {calculatedData.totalNetArea} SQ FT NET
              </span>
            </div>

            {/* Material Pack Breakdown Chips */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
                <p className="text-[10px] font-bold text-neutral-400 uppercase">Wall Putty</p>
                <p className="text-xl font-black text-amber-400 mt-1">
                  {calculatedData.puttyBags40kg}
                </p>
                <p className="text-[10px] text-neutral-400">40kg Bags</p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
                <p className="text-[10px] font-bold text-neutral-400 uppercase">Primer</p>
                <p className="text-xl font-black text-white mt-1">
                  {calculatedData.totalPrimerLiters}L
                </p>
                <p className="text-[10px] text-neutral-400">
                  {calculatedData.primerBuckets20L}x 20L + {calculatedData.primerCans4L}x 4L
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
                <p className="text-[10px] font-bold text-neutral-400 uppercase">Finish Paint</p>
                <p className="text-xl font-black text-emerald-400 mt-1">
                  {calculatedData.totalPaintLiters}L
                </p>
                <p className="text-[10px] text-neutral-400">
                  {calculatedData.paintBuckets20L}x 20L + {calculatedData.paintCans4L}x 4L
                </p>
              </div>
            </div>

            {/* Overheads & Discount Adjustments */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <label className="text-neutral-300 font-medium">Scaffolding & Travel Overheads (₹):</label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={scaffoldingTransportCost}
                  onChange={(e) => setScaffoldingTransportCost(e.target.value)}
                  className="w-24 px-2 py-1 bg-black/40 border border-white/20 rounded-lg text-right font-bold text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <label className="text-neutral-300 font-medium">Contractor Discount (%):</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.target.value)}
                  className="w-24 px-2 py-1 bg-black/40 border border-white/20 rounded-lg text-right font-bold text-emerald-400 focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            {/* Financial Breakdown (TAX-FREE) */}
            <div className="space-y-2.5 pt-1 text-xs">
              <div className="flex items-center justify-between text-neutral-300">
                <span>Material Cost (Paints, Putty, Primer)</span>
                <span className="font-bold text-white">{formatINR(calculatedData.totalMaterialCost)}</span>
              </div>
              <div className="flex items-center justify-between text-neutral-300">
                <span>Labor & Prep Charges</span>
                <span className="font-bold text-white">{formatINR(calculatedData.totalLaborCost)}</span>
              </div>
              {calculatedData.overheads > 0 && (
                <div className="flex items-center justify-between text-neutral-300">
                  <span>Scaffolding / Travel Overheads</span>
                  <span className="font-bold text-white">{formatINR(calculatedData.overheads)}</span>
                </div>
              )}
              {calculatedData.discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-400 font-semibold">
                  <span>Contractor Discount ({discountPercent}%)</span>
                  <span>-{formatINR(calculatedData.discountAmount)}</span>
                </div>
              )}

              {/* Tax Notice Pill */}
              <div className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-white/[0.04] text-[11px] text-neutral-400 border border-white/[0.06]">
                <span>Tax Status (GST):</span>
                <span className="font-bold text-emerald-400">0% Tax-Free (Non-GST Business)</span>
              </div>

              {/* Grand Total */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-xs text-neutral-400 font-bold block">ESTIMATED TOTAL</span>
                  <span className="text-[10px] text-amber-400">Pure Net Investment (Tax-Free)</span>
                </div>
                <span className="text-2xl font-black text-white">
                  {formatINR(calculatedData.grandTotal)}
                </span>
              </div>
            </div>

            {/* Bottom 1-Click Action */}
            <div className="pt-2">
              <Button
                variant="primary"
                onClick={() => {
                  addToast('Exporting customized estimate into Quotation...');
                  navigate('/quotations');
                }}
                className="w-full justify-center bg-amber-400 hover:bg-amber-300 text-neutral-950 font-black py-3 rounded-2xl text-xs"
                icon={ArrowRight}
              >
                Create Formal Quotation
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* PaintScout Style Good / Better / Best 3-Tier Option Generator */}
      <div className="mt-8">
        <GoodBetterBestTiersCard
          totalSqFt={calculatedData.totalSqFt || 1500}
          baseGrandTotal={calculatedData.grandTotal || 50000}
          onSelectTier={(key, tier) => {
            addToast(`Selected ${tier.name} package (~${formatINR(tier.totalAmount)})`);
          }}
          siteArea="Tiruchirappalli Project"
        />
      </div>

      {/* Architectural Room-by-Room Takeoff & Deductions Schedule Modal */}
      <Modal
        isOpen={isTakeoffModalOpen}
        onClose={() => setIsTakeoffModalOpen(false)}
        title="📐 Architectural Takeoff & Openings Deduction Schedule"
        subtitle={`Itemized surface measurements, door/window deductions, and net paintable areas for ${customerName || 'Trichy Project'}.`}
        maxWidth="max-w-4xl"
      >
        <div className="space-y-6">
          {/* Audit Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-neutral-50 rounded-2xl p-3.5 border border-neutral-200">
              <span className="text-[10px] uppercase font-bold text-neutral-400 block">Gross Surface Area</span>
              <span className="text-lg font-black text-neutral-900 mt-0.5 block">{calculatedData.totalGrossArea} sq ft</span>
              <span className="text-[10px] text-neutral-500 font-semibold">Walls + Ceilings</span>
            </div>
            <div className="bg-amber-50 rounded-2xl p-3.5 border border-amber-200">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Openings Deducted</span>
              <span className="text-lg font-black text-amber-900 mt-0.5 block">-{calculatedData.totalDeductions} sq ft</span>
              <span className="text-[10px] text-amber-700/80 font-semibold">{calculatedData.totalDoorDeductions} sqft doors • {calculatedData.totalWindowDeductions} sqft windows</span>
            </div>
            <div className="bg-emerald-50 rounded-2xl p-3.5 border border-emerald-200">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Client Cost Saved</span>
              <span className="text-lg font-black text-emerald-900 mt-0.5 block">{formatINR(calculatedData.deductionSavingsEst)}</span>
              <span className="text-[10px] text-emerald-700/80 font-semibold">Deduction efficiency saving</span>
            </div>
            <div className="bg-neutral-900 text-white rounded-2xl p-3.5 border border-neutral-800">
              <span className="text-[10px] uppercase font-bold text-amber-400 block">Net Paintable Area</span>
              <span className="text-lg font-black text-white mt-0.5 block">{calculatedData.totalNetArea} sq ft</span>
              <span className="text-[10px] text-neutral-300 font-semibold">Billable Surface</span>
            </div>
          </div>

          {/* Itemized Room Takeoff Table */}
          <div className="border border-neutral-200 rounded-2xl overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-100/90 text-neutral-700 font-bold border-b border-neutral-200 text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Room / Surface Zone</th>
                    <th className="py-2.5 px-3">Dimensions (L×W×H)</th>
                    <th className="py-2.5 px-3">Ceiling</th>
                    <th className="py-2.5 px-3 text-right">Gross (sq ft)</th>
                    <th className="py-2.5 px-3 text-right">Deductions</th>
                    <th className="py-2.5 px-3 text-right font-black text-neutral-900">Net (sq ft)</th>
                    <th className="py-2.5 px-3">Coating Specification</th>
                    <th className="py-2.5 px-3 text-right">Estimated Paint</th>
                    <th className="py-2.5 px-3 text-right font-bold">Room Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {calculatedData.roomResults.map((r, i) => (
                    <tr key={r.id} className="hover:bg-neutral-50/70 transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-neutral-400">{i + 1}</td>
                      <td className="py-2.5 px-3 font-bold text-neutral-900">{r.name}</td>
                      <td className="py-2.5 px-3 text-neutral-600 font-medium">{r.length}' × {r.width}' × {r.height}'</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${r.includeCeiling ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-100 text-neutral-500'}`}>
                          {r.includeCeiling ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-medium text-neutral-600">{r.grossArea}</td>
                      <td className="py-2.5 px-3 text-right text-rose-600 font-semibold">
                        -{r.doorArea + r.windowArea + (Number(r.customDeduction) || 0)}
                        <span className="block text-[9px] text-neutral-400 font-normal">
                          {r.doors > 0 ? `${r.doors}D ` : ''}{r.windows > 0 ? `${r.windows}W ` : ''}{r.customDeduction > 0 ? `+${r.customDeduction}` : ''}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-black text-neutral-900 bg-neutral-50/50">{r.netArea}</td>
                      <td className="py-2.5 px-3 text-neutral-600 text-[11px] truncate max-w-[140px]" title={r.systemName}>
                        {r.systemName}
                      </td>
                      <td className="py-2.5 px-3 text-right text-neutral-800 font-semibold">{r.paintL} Litres</td>
                      <td className="py-2.5 px-3 text-right font-bold text-neutral-900">{formatINR(r.roomTotal)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-neutral-100 text-neutral-900 font-black border-t border-neutral-200">
                  <tr>
                    <td colSpan="4" className="py-3 px-3 uppercase tracking-wider text-[11px]">Total Project Schedule</td>
                    <td className="py-3 px-3 text-right">{calculatedData.totalGrossArea} sq ft</td>
                    <td className="py-3 px-3 text-right text-rose-600">-{calculatedData.totalDeductions} sq ft</td>
                    <td className="py-3 px-3 text-right bg-neutral-200/60">{calculatedData.totalNetArea} sq ft</td>
                    <td className="py-3 px-3 text-neutral-600 text-[10px]">Pure Tax-Free Schedule</td>
                    <td className="py-3 px-3 text-right">{calculatedData.totalPaintLiters} L</td>
                    <td className="py-3 px-3 text-right text-amber-700">{formatINR(calculatedData.surfaceSubtotal)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Modal Action Buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-neutral-100 flex-wrap gap-2">
            <span className="text-[11px] text-neutral-500 font-medium">
              💡 Standard door deduction = 21 sq ft (3×7 ft). Standard window deduction = 16 sq ft (4×4 ft).
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const summaryText = calculatedData.roomResults.map((r, i) => `${i + 1}. ${r.name}: ${r.length}x${r.width}x${r.height}ft | Gross: ${r.grossArea} sqft | Deductions: -${r.doorArea + r.windowArea} sqft | Net: ${r.netArea} sqft | Total: ${formatINR(r.roomTotal)}`).join('\n');
                  navigator.clipboard.writeText(`📐 TRICHY ROYAL PAINTING TAKEOFF SCHEDULE\nSite: ${siteLocation}\nCustomer: ${customerName || 'Valued Client'}\nTotal Net Surface Area: ${calculatedData.totalNetArea} sq ft\nGross: ${calculatedData.totalGrossArea} sq ft (Deductions: -${calculatedData.totalDeductions} sq ft)\n\n${summaryText}\n\nEstimated Investment: ${formatINR(calculatedData.grandTotal)} (Tax-Free)`);
                  addToast('Takeoff schedule copied to clipboard!');
                }}
                icon={Copy}
              >
                Copy Schedule
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                icon={Printer}
              >
                Print Schedule
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsTakeoffModalOpen(false)}
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AreaPaintEstimator;
