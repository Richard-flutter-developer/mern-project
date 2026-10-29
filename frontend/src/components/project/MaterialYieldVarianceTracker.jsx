import React, { useState } from 'react';
import {
  Package,
  Layers,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  ShieldAlert,
  Info,
  Scale,
  Sparkles,
  Wand2,
  Share2,
} from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export const MaterialYieldVarianceTracker = ({
  materialMovements = [],
  totalSqFt = 2000,
  projectAgreedAmount = 0,
  projectName = 'Current Painting Site',
  supervisorName = 'Site Supervisor',
  supervisorPhone = '',
}) => {
  // Aggregate actual stock issued to this project by category
  const actualUsage = {
    paintLitres: 0,
    primerLitres: 0,
    puttyKg: 0,
  };

  materialMovements.forEach((mov) => {
    const mat = mov.materialId || {};
    const cat = mat.category || '';
    const qty = Number(mov.quantity) || 0;

    if (cat === 'Paint' || cat === 'Enamel & Luster' || cat === 'Distemper') {
      actualUsage.paintLitres += qty;
    } else if (cat === 'Primer') {
      actualUsage.primerLitres += qty;
    } else if (cat === 'Wall Putty') {
      actualUsage.puttyKg += qty;
    }
  });

  // Theoretical standard consumption rates for high-spec Indian residential painting
  const safeSqFt = Math.max(100, Number(totalSqFt) || 2000);
  // 1L paint covers ~65 sq.ft (2 finish coats)
  const theoreticalPaintL = Math.round(safeSqFt / 65);
  // 1L primer covers ~120 sq.ft (1 coat)
  const theoreticalPrimerL = Math.round(safeSqFt / 120);
  // 1kg putty covers ~14 sq.ft (2 coats leveling)
  const theoreticalPuttyKg = Math.round(safeSqFt / 14);

  const calculateVariance = (actual, theoretical) => {
    if (theoretical === 0) return { pct: 0, diff: 0, status: 'normal' };
    const diff = actual - theoretical;
    const pct = Math.round((diff / theoretical) * 100);

    if (pct > 20) {
      return {
        pct,
        diff,
        status: 'excess',
        badge: 'High Overconsumption',
        color: 'text-rose-600 bg-rose-50 border-rose-200',
        note: 'Inspect site for can leakage, over-thickness, or unrecorded material removal.',
      };
    }
    if (pct < -25 && actual > 0) {
      return {
        pct,
        diff,
        status: 'under',
        badge: 'Severe Under-Application',
        color: 'text-amber-600 bg-amber-50 border-amber-200',
        note: 'Risk of opacity compromise or over-dilution with water by applicators.',
      };
    }
    return {
      pct,
      diff,
      status: 'normal',
      badge: 'Within Standard Tolerances',
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      note: 'Optimal material yield adhering to manufacturer technical specifications.',
    };
  };

  const paintVar = calculateVariance(actualUsage.paintLitres, theoreticalPaintL);
  const primerVar = calculateVariance(actualUsage.primerLitres, theoreticalPrimerL);
  const puttyVar = calculateVariance(actualUsage.puttyKg, theoreticalPuttyKg);

  // AI Anomaly Assessment Engine
  const anomalies = [];
  if (paintVar.status === 'excess') {
    anomalies.push({
      item: 'Finish Paint Emulsion',
      variance: `+${paintVar.pct}% (${paintVar.diff} Liters excess)`,
      risk: 'Paint leakage, excessive roller application thickness, or paint cans removed from site.',
      action: 'Audit empty Asian Paints containers on site and inspect wet film thickness with comb gauge.',
    });
  } else if (paintVar.status === 'under') {
    anomalies.push({
      item: 'Finish Paint Emulsion',
      variance: `${paintVar.pct}% (${paintVar.diff} Liters deficit)`,
      risk: 'Painters heavily over-thinning paint with excess water; opacity and durability compromised.',
      action: 'Check water dilution ratio (maximum 350ml water per liter for Royale/Apex).',
    });
  }

  if (puttyVar.status === 'excess') {
    anomalies.push({
      item: 'Birla White Wall Putty',
      variance: `+${puttyVar.pct}% (${puttyVar.diff} kg excess)`,
      risk: 'Heavy surface undulations or excessive putty sanding waste discarded on floor.',
      action: 'Verify if wall required extra leveling or if workers are mixing more than 2-hour pot life.',
    });
  }

  const handleSendSupervisorAlert = () => {
    let clean = (supervisorPhone || '').replace(/[^\d]/g, '');
    if (clean.length === 10) clean = '91' + clean;

    const alertLines = anomalies
      .map(
        (a, i) =>
          `⚠️ *Anomaly ${i + 1}: ${a.item} (${a.variance})*\n• *Risk:* ${a.risk}\n• *Required Action:* ${a.action}`
      )
      .join('\n\n');

    const msg = `🚨 *TRICHY ROYAL PAINTING — MATERIAL YIELD AUDIT ALERT*
📍 *Project Site:* ${projectName}
👤 *Supervisor:* ${supervisorName}
📐 *Scope Base:* ~${totalSqFt.toLocaleString()} sq.ft

Our AI Material Yield audit has identified variance anomalies between theoretical coverage formulas and actual stock issued to your site:

${alertLines}

Please conduct a physical can reconciliation today before issuing further stock from godown.

Trichy Royal Command • Material Audit System`;

    const url = clean ? `https://wa.me/${clean}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="bg-white rounded-3xl border border-neutral-100/90 shadow-card-clean p-6 sm:p-8 my-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-600 shadow-2xs">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-neutral-900 tracking-tight">
                Material Theoretical vs. Actual Consumption Audit
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-mono">
                Yield Audit
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-0.5">
              Audits site consumption against theoretical coverage formulas to detect over-thinning or site pilferage
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
            Coated Scope Base
          </span>
          <span className="text-sm font-black text-neutral-900 font-mono">
            ~{totalSqFt.toLocaleString()} sq.ft
          </span>
        </div>
      </div>

      {/* Variance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6">
        {/* 1. Finish Paint Emulsion */}
        <div className="p-4 rounded-2xl bg-neutral-50/70 border border-neutral-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-900">Finish Paint Emulsion</span>
            <span className="text-[10px] font-mono text-neutral-400">Formula: 65 sq.ft/L</span>
          </div>

          <div className="flex items-baseline justify-between text-xs pt-1">
            <span className="text-neutral-500">Theoretical Need:</span>
            <span className="font-mono font-bold text-neutral-900">{theoreticalPaintL} Liters</span>
          </div>
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-neutral-500">Actual Issued to Site:</span>
            <span className="font-mono font-black text-neutral-900 text-sm">
              {actualUsage.paintLitres} Liters
            </span>
          </div>

          <div className="pt-2 border-t border-neutral-200/60">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-neutral-600">Variance:</span>
              <span className={`text-xs font-mono font-bold ${paintVar.pct > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {paintVar.pct > 0 ? `+${paintVar.pct}%` : `${paintVar.pct}%`} ({paintVar.diff > 0 ? `+${paintVar.diff}L` : `${paintVar.diff}L`})
              </span>
            </div>
            <span className={`text-[10px] font-semibold block px-2 py-0.5 rounded-full border ${paintVar.color}`}>
              {paintVar.badge}
            </span>
            <p className="text-[10px] text-neutral-500 mt-1.5 leading-relaxed">
              {paintVar.note}
            </p>
          </div>
        </div>

        {/* 2. Decoprime / Wall Primer */}
        <div className="p-4 rounded-2xl bg-neutral-50/70 border border-neutral-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-900">Decoprime Wall Primer</span>
            <span className="text-[10px] font-mono text-neutral-400">Formula: 120 sq.ft/L</span>
          </div>

          <div className="flex items-baseline justify-between text-xs pt-1">
            <span className="text-neutral-500">Theoretical Need:</span>
            <span className="font-mono font-bold text-neutral-900">{theoreticalPrimerL} Liters</span>
          </div>
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-neutral-500">Actual Issued to Site:</span>
            <span className="font-mono font-black text-neutral-900 text-sm">
              {actualUsage.primerLitres} Liters
            </span>
          </div>

          <div className="pt-2 border-t border-neutral-200/60">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-neutral-600">Variance:</span>
              <span className={`text-xs font-mono font-bold ${primerVar.pct > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {primerVar.pct > 0 ? `+${primerVar.pct}%` : `${primerVar.pct}%`} ({primerVar.diff > 0 ? `+${primerVar.diff}L` : `${primerVar.diff}L`})
              </span>
            </div>
            <span className={`text-[10px] font-semibold block px-2 py-0.5 rounded-full border ${primerVar.color}`}>
              {primerVar.badge}
            </span>
            <p className="text-[10px] text-neutral-500 mt-1.5 leading-relaxed">
              {primerVar.note}
            </p>
          </div>
        </div>

        {/* 3. Birla White Wall Putty */}
        <div className="p-4 rounded-2xl bg-neutral-50/70 border border-neutral-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-900">Birla White Wall Putty</span>
            <span className="text-[10px] font-mono text-neutral-400">Formula: 14 sq.ft/kg</span>
          </div>

          <div className="flex items-baseline justify-between text-xs pt-1">
            <span className="text-neutral-500">Theoretical Need:</span>
            <span className="font-mono font-bold text-neutral-900">{theoreticalPuttyKg} kg</span>
          </div>
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-neutral-500">Actual Issued to Site:</span>
            <span className="font-mono font-black text-neutral-900 text-sm">
              {actualUsage.puttyKg} kg
            </span>
          </div>

          <div className="pt-2 border-t border-neutral-200/60">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-neutral-600">Variance:</span>
              <span className={`text-xs font-mono font-bold ${puttyVar.pct > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {puttyVar.pct > 0 ? `+${puttyVar.pct}%` : `${puttyVar.pct}%`} ({puttyVar.diff > 0 ? `+${puttyVar.diff}kg` : `${puttyVar.diff}kg`})
              </span>
            </div>
            <span className={`text-[10px] font-semibold block px-2 py-0.5 rounded-full border ${puttyVar.color}`}>
              {puttyVar.badge}
            </span>
            <p className="text-[10px] text-neutral-500 mt-1.5 leading-relaxed">
              {puttyVar.note}
            </p>
          </div>
        </div>
      </div>

      {/* AI Yield Anomaly Diagnostic Strip */}
      {anomalies.length > 0 ? (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 border border-rose-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in duration-200">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs text-rose-950">
                  AI Yield Variance Alert ({anomalies.length} Anomaly Detected)
                </span>
                <span className="text-[9px] bg-rose-200/70 text-rose-800 px-2 py-0.5 rounded-full font-bold">
                  Site Audit Required
                </span>
              </div>
              <p className="text-[11px] text-rose-800/90 mt-0.5 leading-relaxed">
                {anomalies.map((a) => `${a.item} (${a.variance})`).join(' • ')} exceeds theoretical standard thresholds.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSendSupervisorAlert}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shrink-0 self-start sm:self-auto shadow-xs transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Alert Supervisor on WhatsApp</span>
          </button>
        </div>
      ) : (
        <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/60 flex items-center justify-between text-xs text-emerald-800">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium text-[11px]">
              <strong>AI Material Yield Audit:</strong> Issued paint & putty consumption is adhering to Indian architectural coverage standards. No pilferage or over-dilution anomalies detected.
            </span>
          </div>
          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold font-mono shrink-0">
            100% Nominal Yield
          </span>
        </div>
      )}
    </div>
  );
};

