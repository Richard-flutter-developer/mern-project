import React from 'react';
import {
  Sparkles,
  Check,
  Shield,
  Layers,
  ArrowRight,
  Share2,
  Paintbrush,
  Clock,
  Star,
  Award,
} from 'lucide-react';
import { formatINR } from '../../utils/formatters';
import { Button } from '../common/Button';

export const GoodBetterBestTiersCard = ({
  totalSqFt = 1500,
  baseGrandTotal = 50000,
  selectedTier = 'standard',
  onSelectTier,
  onShareWhatsApp,
  customerPhone = '',
  customerName = 'Valued Homeowner',
  siteArea = 'Trichy',
}) => {
  // Production-accurate tiered rate calculations for Tamil Nadu painting contracts
  const tiers = [
    {
      key: 'economy',
      name: 'Economy Refresh',
      tagline: 'Cost-Effective Rental / Quick Refresh',
      badge: 'Budget Friendly',
      badgeColor: 'bg-neutral-100 text-neutral-700 border-neutral-300',
      borderClass: selectedTier === 'economy' ? 'ring-2 ring-neutral-900 shadow-md' : 'border-neutral-200',
      bgHeader: 'bg-neutral-100 text-neutral-900',
      brand: 'Asian Paints Tractor Acrylic Emulsion',
      ratePerSqFt: 24,
      totalAmount: Math.round(totalSqFt * 24),
      warrantyYears: 1,
      durability: '1 - 2 Years',
      coats: '1 Primer + 2 Finish Coats',
      features: [
        'Surface dusting & sandpaper leveling',
        'Spot putty touchup on visible cracks',
        '1 Coat Water-thinnable Primer',
        '2 Coats Asian Paints Tractor Acrylic',
        'Basic floor sheet masking',
        '1-Year color consistency guarantee',
      ],
      recommendedFor: 'Rental apartments, quick property flips, tenants moving in.',
    },
    {
      key: 'standard',
      name: 'Standard Premium',
      tagline: 'Durable Everyday Luxury (Most Popular)',
      badge: '⭐ Most Popular',
      badgeColor: 'bg-brand-600 text-white border-brand-700 shadow-xs',
      borderClass: selectedTier === 'standard' ? 'ring-2 ring-amber-500 shadow-lg border-amber-300' : 'border-neutral-200',
      bgHeader: 'bg-gradient-to-r from-neutral-900 to-neutral-800 text-white',
      brand: 'Asian Paints Apcolite Premium / Berger Easy Clean',
      ratePerSqFt: 38,
      totalAmount: Math.round(totalSqFt * 38),
      warrantyYears: 3,
      durability: '3 - 5 Years (Washable)',
      coats: '1 Putty Leveling + 1 Primer + 2 Satin Finish Coats',
      popular: true,
      features: [
        'Extensive mechanical surface sanding',
        'Full 1-Coat Acrylic Putty crack leveling',
        '1 Coat Asian Paints Decoprime Primer',
        '2 Coats Apcolite Premium Emulsion (Smooth Satin)',
        'Full masking of switchboards, floors, windows',
        'Spot scrubbable / washable surface',
        '3-Year durability & peeling warranty',
      ],
      recommendedFor: 'Family homes, modern apartments, durable long-term living.',
    },
    {
      key: 'luxury',
      name: 'Royale Luxury Signature',
      tagline: 'Architectural Teflon-Finish + Accent Wall',
      badge: '👑 Royal Signature',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300 font-bold',
      borderClass: selectedTier === 'luxury' ? 'ring-2 ring-amber-600 shadow-xl border-amber-400' : 'border-neutral-200',
      bgHeader: 'bg-gradient-to-r from-[#18191B] via-neutral-900 to-amber-950 text-amber-200',
      brand: 'Asian Paints Royale Aspira / Luxury Matte + Royale Play',
      ratePerSqFt: 62,
      totalAmount: Math.round(totalSqFt * 62),
      warrantyYears: 5,
      durability: '7+ Years (Teflon Surface Protection)',
      coats: '2 Birla Putty + Decoprime + 2 Royale Luxury + 1 Feature Wall',
      features: [
        '2 Coats Birla White Wall Putty with machine sanding',
        '1 Coat Decoprime Advanced Solvent Primer',
        '2 Coats Asian Paints Royale Aspira (Anti-Bacterial)',
        '1 Feature Accent Wall with Royale Play Texture Design',
        'High sheen Teflon surface protection (High stain washability)',
        'Comprehensive 5-Year Master Warranty Certificate',
        'Complimentary touch-up jar & post-move inspection',
      ],
      recommendedFor: 'Villas, bungalows, master bedrooms, premium show homes.',
    },
  ];

  const handleWhatsAppShareTiers = (specificTier = null) => {
    let clean = (customerPhone || '').replace(/[^\d]/g, '');
    if (clean.length === 10) clean = '91' + clean;

    let text = `🎨 *Trichy Royal Painting Contractors*\n`;
    text += `Vanakkam ${customerName}!\n`;
    text += `Here is your customized *Good / Better / Best* 3-Tier Painting Proposal for your site in *${siteArea}* (Estimated Area: ~${totalSqFt} sq.ft):\n\n`;

    tiers.forEach((t) => {
      text += `━━━━━━━━━━━━━━━━━━━━━\n`;
      text += `${t.key === 'luxury' ? '👑' : t.key === 'standard' ? '⭐' : '📋'} *${t.name.toUpperCase()}*\n`;
      text += `• *Coating System:* ${t.brand}\n`;
      text += `• *Scope:* ${t.coats}\n`;
      text += `• *Warranty:* ${t.warrantyYears} Year(s) Guarantee\n`;
      text += `• *Rate:* ₹${t.ratePerSqFt}/sq.ft\n`;
      text += `• *Total Investment:* *${formatINR(t.totalAmount)}*\n\n`;
    });

    text += `━━━━━━━━━━━━━━━━━━━━━\n`;
    text += `✅ *All packages include complete floor masking, zero-dust prep & post-job cleaning.*\n`;
    text += `📞 Call or WhatsApp +91 98424 56789 to confirm your preferred package!`;

    window.open(`https://wa.me/${clean}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-card-clean p-6 sm:p-8 my-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-100">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h3 className="text-base sm:text-lg font-black text-neutral-900 tracking-tight">
              Good • Better • Best Tiered Proposals
            </h3>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              PaintScout Framework
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Present clients 3 curated durability packages for transparent decision-making (~{totalSqFt} sq ft calculated)
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          icon={Share2}
          onClick={() => handleWhatsAppShareTiers()}
          className="text-emerald-700 border-emerald-300 hover:bg-emerald-50 shrink-0 self-start sm:self-auto"
        >
          Send 3 Tiers via WhatsApp
        </Button>
      </div>

      {/* 3 Columns Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 items-stretch">
        {tiers.map((tier) => {
          const isSelected = selectedTier === tier.key;

          return (
            <div
              key={tier.key}
              className={`rounded-2xl border transition-all duration-300 flex flex-col justify-between overflow-hidden relative ${tier.borderClass} ${
                tier.popular ? 'bg-gradient-to-b from-amber-50/20 to-white' : 'bg-white'
              }`}
            >
              {tier.popular && (
                <div className="bg-amber-500 text-neutral-950 font-black text-[10px] uppercase tracking-wider text-center py-1">
                  ⭐ Contractor Recommended
                </div>
              )}

              <div className="p-5 sm:p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${tier.badgeColor}`}>
                    {tier.badge}
                  </span>
                  <span className="text-xs text-neutral-400 font-mono font-medium">
                    {tier.warrantyYears}-Yr Warranty
                  </span>
                </div>

                <h4 className="text-base font-black text-neutral-900 tracking-tight">
                  {tier.name}
                </h4>
                <p className="text-xs text-neutral-500 mt-0.5 leading-snug min-h-[32px]">
                  {tier.tagline}
                </p>

                {/* Price Display */}
                <div className="my-4 p-3.5 rounded-2xl bg-neutral-50 border border-neutral-100">
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-black text-neutral-900 tracking-tight">
                      {formatINR(tier.totalAmount)}
                    </span>
                    <span className="text-xs font-semibold text-neutral-500 font-mono">
                      ₹{tier.ratePerSqFt}/sq.ft
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-400 mt-0.5">
                    Net tax-free investment for ~{totalSqFt} sq ft
                  </p>
                </div>

                {/* Coating System Specification */}
                <div className="space-y-2 py-2 border-y border-neutral-100 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-neutral-400 block">Paint Brand:</span>
                    <span className="font-semibold text-neutral-800">{tier.brand}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-neutral-400 block">Coating Depth:</span>
                    <span className="font-medium text-neutral-700">{tier.coats}</span>
                  </div>
                </div>

                {/* Feature Checklist */}
                <div className="my-4 space-y-2 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                    Included in this tier:
                  </span>
                  {tier.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2 text-xs text-neutral-700 leading-snug">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                {/* Recommended For Pill */}
                <p className="text-[11px] text-neutral-500 italic bg-neutral-50 p-2.5 rounded-xl border border-neutral-100 mb-4">
                  💡 {tier.recommendedFor}
                </p>
              </div>

              {/* Bottom Select Action */}
              <div className="p-4 bg-neutral-50/80 border-t border-neutral-100">
                <Button
                  variant={isSelected ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => onSelectTier && onSelectTier(tier.key, tier)}
                  className={`w-full justify-center text-xs font-bold py-2.5 rounded-xl ${
                    isSelected ? 'bg-neutral-900 text-white' : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {isSelected ? '✓ Selected for Contract' : `Select ${tier.name}`}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

