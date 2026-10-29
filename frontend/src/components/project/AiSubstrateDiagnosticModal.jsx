import React, { useState } from 'react';
import {
  Wand2,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Share2,
  Copy,
  Sparkles,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useNotification } from '../../context/NotificationContext';
import { formatINR } from '../../utils/formatters';

const DEFECT_PRESETS = [
  {
    id: 'efflorescence',
    name: 'White Powdery Salt Leaching (Efflorescence)',
    defaultMoisture: 18,
    diagnosis: 'Hydrostatic Efflorescence (Salt Leaching & Carbonation)',
    rootCause: 'Capillary water suction through porous brickwork or adjacent bathroom/tile joint seepage, evaporating on wall surface and depositing calcium carbonate/sulfate salts.',
    chemicalProtocol: [
      'Step 1: Scrape existing damaged paint and loose plaster down to bare masonry.',
      'Step 2: Neutralize active alkaline salts using dilute muriatic acid wash (1 part acid to 3 parts water). Allow 24h dry.',
      'Step 3: Apply 2 coats of Asian Paints SmartCare Damp Block 2K (polymer modified crystalline coating).',
      'Step 4: Allow 72 hours curing before applying Birla White Levelplast / Wall Putty.',
    ],
    recommendedProduct: 'Asian Paints SmartCare Damp Block 2K + SmartCare Vitalia',
    curingHours: 72,
    severity: 'High',
  },
  {
    id: 'blistering',
    name: 'Paint Bubbling, Blistering & Peeling in Sheets',
    defaultMoisture: 22,
    diagnosis: 'Hydrostatic Blistering & Inter-Coat Adhesion Failure',
    rootCause: 'Moisture trapped behind non-breathable emulsion film expanding due to heat or internal pipe seepage, breaking the primer-putty bond.',
    chemicalProtocol: [
      'Step 1: Thoroughly scrape all bubbling paint using 2-inch putty blade until tight plaster boundary is reached.',
      'Step 2: Check concealed plumbing pipes for micro-leakages.',
      'Step 3: Apply 1 coat of Asian Paints SmartCare Hydroloc penetrating sealer to lock moisture.',
      'Step 4: Apply 1 coat of SmartCare Damp Sheath undercoat prior to putty application.',
    ],
    recommendedProduct: 'Asian Paints SmartCare Hydroloc + Damp Sheath',
    curingHours: 48,
    severity: 'Critical',
  },
  {
    id: 'mildew',
    name: 'Black / Green Mold Spots & Fungal Mildew',
    defaultMoisture: 16,
    diagnosis: 'Organic Fungal Infestation (Microbial Spore Colony)',
    rootCause: 'Persistent high relative humidity (>80%) combined with poor room ventilation, condensation on cold walls, and organic paint binders.',
    chemicalProtocol: [
      'Step 1: Scrub affected zone with Asian Paints SmartCare Bio-Wash (fungicidal solution) using wire brush.',
      'Step 2: Wash with clean water and allow complete 24-hour drying.',
      'Step 3: Apply 1 coat anti-fungal Decoprime Water Thinnable Primer with added bio-cide.',
      'Step 4: Finish with 2 coats Royale Aspira with Teflon surface protector (anti-bacterial).',
    ],
    recommendedProduct: 'Asian Paints SmartCare Bio-Wash + Royale Aspira Anti-Fungal',
    curingHours: 24,
    severity: 'Moderate',
  },
  {
    id: 'hairline_cracks',
    name: 'Spiderweb Plaster Hairline Cracks (< 3mm)',
    defaultMoisture: 10,
    diagnosis: 'Plaster Thermal Shrinkage & Settlement Hairline Cracking',
    rootCause: 'Rapid moisture loss during plaster curing, thermal expansion, or minor structural settling.',
    chemicalProtocol: [
      'Step 1: V-groove cracks slightly using scraper to create clean bonding surface.',
      'Step 2: Clean dust with damp sponge.',
      'Step 3: Press Asian Paints SmartCare Crack Seal / Dr. Fixit Crack-X Paste firmly into joints.',
      'Step 4: Allow 6 hours drying, then apply acrylic primer over the filled seam.',
    ],
    recommendedProduct: 'Asian Paints SmartCare Crack Seal Paste',
    curingHours: 6,
    severity: 'Low',
  },
  {
    id: 'exterior_seepage',
    name: 'Exterior Rainwater Ingress & Terrace Parapet Dampness',
    defaultMoisture: 25,
    diagnosis: 'Elastomeric Membrane Failure on Roof / Parapet Joint',
    rootCause: 'Cracks in terrace parapet wall, clogged rainwater downspouts, or weathering of parapet plaster under harsh UV rays.',
    chemicalProtocol: [
      'Step 1: Clean terrace perimeter joint with pressure washer.',
      'Step 2: Embed polyester fiberglass mesh into first coat of SmartCare Damp Proof.',
      'Step 3: Apply 2 heavy coats of SmartCare Damp Proof (providing up to 10-year waterproofing warranty).',
      'Step 4: Apply 2 coats Apex Ultima Protek anti-algal exterior coating on parapet facade.',
    ],
    recommendedProduct: 'Asian Paints SmartCare Damp Proof + Fiber Mesh',
    curingHours: 96,
    severity: 'Critical',
  },
];

export const AiSubstrateDiagnosticModal = ({
  isOpen,
  onClose,
  project,
  onSaveReading,
}) => {
  const { addToast } = useNotification();
  const [selectedDefectId, setSelectedDefectId] = useState('efflorescence');
  const [location, setLocation] = useState('Living Room North Wall');
  const [surfaceType, setSurfaceType] = useState('Bathroom Adjacent Wall');
  const [moisturePct, setMoisturePct] = useState(18);

  const activeDefect = DEFECT_PRESETS.find((d) => d.id === selectedDefectId) || DEFECT_PRESETS[0];

  const handleSelectDefect = (def) => {
    setSelectedDefectId(def.id);
    setMoisturePct(def.defaultMoisture);
  };

  const handleLogToProject = () => {
    if (!location.trim()) {
      addToast('Please enter room / wall location', 'warning');
      return;
    }

    const readingData = {
      location: location.trim(),
      surfaceType,
      moisturePercentage: Number(moisturePct),
      riskLevel: activeDefect.severity === 'Critical' ? 'Critical' : activeDefect.severity === 'High' ? 'Critical' : 'Caution',
      recommendedTreatment: `${activeDefect.diagnosis}: ${activeDefect.recommendedProduct}. Requires ${activeDefect.curingHours}h curing.`,
      notes: `AI Diagnosis: ${activeDefect.rootCause}`,
      inspectedAt: new Date(),
      inspectedBy: 'AI SmartCare Assistant',
    };

    onSaveReading(readingData);
    addToast('AI Diagnostic record saved directly to project moisture log!', 'success');
    onClose();
  };

  const handleShareWhatsApp = () => {
    const customer = project?.customerId || {};
    let cleanPhone = (customer?.phone || '').replace(/[^\d]/g, '');
    if (cleanPhone.length === 10) cleanPhone = '91' + cleanPhone;

    const text = `🏛️ *TRICHY ROYAL PAINTING — SUBSTRATE TECHNICAL NOTICE*
📍 *Project:* ${project?.title || 'Painting Contract'}
👤 *Prepared For:* ${customer.name || 'Valued Homeowner'}
🔍 *Wall Location:* ${location} (${surfaceType})
💧 *Surface Moisture:* ${moisturePct}% (${activeDefect.severity} Risk)

🔬 *AI Pathology Diagnosis:*
*${activeDefect.diagnosis}*

⚠️ *Why Painting Over This Will Fail:*
${activeDefect.rootCause}

✅ *Mandatory Chemical Rectification Protocol:*
${activeDefect.chemicalProtocol.join('\n')}

🛡️ *Certified Chemical System:* ${activeDefect.recommendedProduct}
⏱️ *Required Curing Time:* ${activeDefect.curingHours} Hours before finish coat

Applying this treatment now protects your home against paint peeling and bubbling for years.
📞 *Contractor Office:* +91 98424 56789`;

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-3xl"
      title="🤖 AI Substrate & Dampness Diagnostic Assistant"
      subtitle="Identifies wall dampness root causes and prescribes certified Asian Paints SmartCare chemical repair protocols."
    >
      <div className="space-y-5">
        {/* Defect selector chips */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block mb-2">
            1. Select Observed Wall Defect / Symptom
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DEFECT_PRESETS.map((def) => {
              const isSelected = selectedDefectId === def.id;
              return (
                <button
                  key={def.id}
                  type="button"
                  onClick={() => handleSelectDefect(def)}
                  className={`text-left p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-amber-500/10 border-amber-500 text-amber-950 font-bold shadow-2xs'
                      : 'bg-white border-neutral-200 text-neutral-700 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{def.name}</span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                        def.severity === 'Critical'
                          ? 'bg-rose-100 text-rose-800'
                          : def.severity === 'High'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {def.severity}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inputs: Location & Moisture % */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block mb-1">
              Wall / Room Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Living Hall North Wall"
              className="w-full text-xs font-bold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block mb-1">
              Substrate Type
            </label>
            <select
              value={surfaceType}
              onChange={(e) => setSurfaceType(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none"
            >
              <option value="Interior Plaster">Interior Plaster</option>
              <option value="Bathroom Adjacent Wall">Bathroom Adjacent Wall</option>
              <option value="Exterior Plaster">Exterior Plaster</option>
              <option value="Terrace Slab">Terrace Slab</option>
              <option value="Ceiling">Ceiling Plane</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                Moisture Meter (%)
              </label>
              <span className={`text-xs font-black ${moisturePct > 15 ? 'text-rose-600' : 'text-amber-600'}`}>
                {moisturePct}%
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="40"
              step="0.5"
              value={moisturePct}
              onChange={(e) => setMoisturePct(e.target.value)}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>
        </div>

        {/* AI Prescriptive Card */}
        <div className="bg-neutral-900 text-white rounded-2xl p-4 sm:p-5 border border-neutral-800 space-y-3.5 shadow-lg">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold text-amber-300">
                Pathology Diagnosis: {activeDefect.diagnosis}
              </span>
            </div>
            <span className="text-[10px] font-bold bg-amber-400 text-neutral-950 px-2 py-0.5 rounded-full">
              {activeDefect.curingHours}h Required Curing
            </span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-neutral-400 block mb-0.5">Underlying Root Cause</span>
            <p className="text-xs text-neutral-200 font-medium leading-relaxed">
              {activeDefect.rootCause}
            </p>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-amber-400 block mb-1">
              Certified Asian Paints SmartCare Chemical Protocol
            </span>
            <div className="space-y-1 text-xs text-neutral-300">
              {activeDefect.chemicalProtocol.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold shrink-0">•</span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-neutral-400">
            <span>Recommended Stock: <strong className="text-white">{activeDefect.recommendedProduct}</strong></span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-neutral-100 flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleShareWhatsApp}
            icon={Share2}
            className="text-emerald-700 border-emerald-300 hover:bg-emerald-50 text-xs font-bold"
          >
            Send Technical Notice via WhatsApp
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleLogToProject}
              icon={Plus}
              className="bg-neutral-950 text-white font-bold text-xs"
            >
              Log to Project Moisture Record
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
export default AiSubstrateDiagnosticModal;

