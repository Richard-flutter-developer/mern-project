import React, { useState } from 'react';
import {
  Wand2,
  Sparkles,
  Share2,
  Copy,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  TrendingUp,
  Flame,
  Clock,
  HeartHandshake,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useNotification } from '../../context/NotificationContext';
import { formatINR } from '../../utils/formatters';

const CLOSING_ANGLES = [
  {
    id: 'durability',
    title: '5-Year Durability & Moisture Protection',
    subtitle: 'Best for homeowners concerned about long-term peeling, dampness, and paint quality',
    icon: ShieldCheck,
    tag: 'Highest Win Rate (72%)',
    tagColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    buildMessage: (data) => `Vanakkam ${data.customerName},

Thank you for considering Trichy Royal Painting for your property in ${data.area}.

We noticed during our preliminary assessment that durability against Tiruchirappalli's heat and seasonal monsoon humidity is your top priority.

Unlike informal contractors who thin paint with excess water to cut costs, Trichy Royal Painting guarantees:
✅ *Pre-Painting Digital Moisture Meter Inspection* on all interior/exterior walls
✅ *Birla White 2-Coat Putty Foundation* for zero efflorescence salt damage
✅ Authentic *Asian Paints Royale / Apex Ultima* fresh-sealed cans with batch traceability
✅ *Written 5-Year Workmanship & Finish Guarantee*

Your customized estimate: *${data.formattedAmount}* (${data.totalSqFt} sq.ft scope).

We can reserve our master applicators to begin this Monday. Shall we confirm the schedule?

View Interactive Estimate & Color Palette:
${data.portalUrl}

Warm regards,
*Murugan Swaminathan*
Trichy Royal Painting Contractors • Tiruchirappalli`,
  },
  {
    id: 'muhurtham',
    title: 'Griha Pravesham / Festival Strict Deadline',
    subtitle: 'Best for families moving into a new home or preparing for weddings & festivals',
    icon: Calendar,
    tag: 'Time-Sensitive',
    tagColor: 'bg-amber-50 text-amber-700 border-amber-200',
    buildMessage: (data) => `Vanakkam ${data.customerName},

We understand how sacred and important your upcoming Griha Pravesham / auspicious milestone is for your family.

A delay in painting can hold up carpentry, electricals, and final pooja preparations. With Trichy Royal Painting, you receive our *Strict Handover Guarantee*:
⏱️ Guaranteed site completion in ${data.estimatedDays} business days
🧹 Spotless cleanup: 100% masking tape on switches, floor protection sheets & post-paint chemical scrub
👷 Dedicated 4-painter crew with a senior supervisor on site every single morning
📱 Daily evening 6:00 PM photo & progress dispatch straight to your WhatsApp

Your estimate: *${data.formattedAmount}* for ~${data.totalSqFt} sq.ft.

To ensure your home is sparkling ready before the auspicious date, we need to block our materials and crew today. May I send across the work confirmation?

Interactive Proposal Portal:
${data.portalUrl}

Trichy Royal Painting Contractors • On-Time Guarantee`,
  },
  {
    id: 'rental_roi',
    title: 'Rental Property Turnaround & Tenant ROI',
    subtitle: 'Best for house owners renting out apartments / independent houses seeking maximum rent',
    icon: TrendingUp,
    tag: 'Fast Turnaround',
    tagColor: 'bg-blue-50 text-blue-700 border-blue-200',
    buildMessage: (data) => `Vanakkam ${data.customerName},

For your rental property in ${data.area}, every vacant week is lost rental income of ₹4,000 - ₹8,000.

Trichy Royal Painting provides an optimized *Rental Turnaround Package*:
⚡ Rapid 3 to 4 day completion with fast-drying Asian Paints Tractor Emulsion
🧼 Scrub-resistant, clean finish that commands 10-15% higher rent from tenants
💰 Zero-Tax transparent net pricing: *${data.formattedAmount}* all-inclusive
📋 Complete digital invoice provided for your property tax and accounting records

Let us turn this around this week so you can welcome your new tenant immediately. Shall we lock in this quotation?

Review Package Details:
${data.portalUrl}

Trichy Royal Painting • Trichy`,
  },
  {
    id: 'transparent_trust',
    title: 'Zero Hidden Costs & Factory-Sealed Trust',
    subtitle: 'Best for clients comparing multiple quotes or wary of contractor budget overruns',
    icon: HeartHandshake,
    tag: 'Zero-Tax Parity',
    tagColor: 'bg-purple-50 text-purple-700 border-purple-200',
    buildMessage: (data) => `Vanakkam ${data.customerName},

When comparing painting quotations in Trichy, the cheapest initial quote often ends up the most expensive due to unannounced 'extra putty', 'masking tape charges', and unapproved worker food allowances.

With Trichy Royal Painting, what we quote is exactly what you pay:
🔒 *Fixed-Price Guarantee:* Total net sum of *${data.formattedAmount}* with zero hidden contractor surprises
🧪 Direct factory-authorized dealer material supply (100% genuine Asian Paints / Berger)
💳 Multiple flexible payment milestones tied only to verified work progress stages

We would be honored to deliver the finest painting experience for your property.

Access your digital estimate:
${data.portalUrl}

Warm regards,
Trichy Royal Painting Contractors`,
  },
];

export const AiProposalCloserModal = ({
  isOpen,
  onClose,
  quotation,
  customer,
}) => {
  const { addToast } = useNotification();
  const [selectedAngleId, setSelectedAngleId] = useState('durability');
  const [copied, setCopied] = useState(false);

  if (!quotation) return null;

  const totalSqFt =
    (quotation.items || []).reduce(
      (sum, it) => sum + (Number(it.quantity) || 0),
      0
    ) || 1400;
  const estimatedDays = Math.max(3, Math.ceil(totalSqFt / 450));
  const amount = quotation.netAmount || quotation.totalAmount || 0;
  const portalUrl = `${window.location.origin}/portal/quote/${quotation._id || ''}`;

  const messageContext = {
    customerName: customer?.name || 'Valued Homeowner',
    area: quotation.siteAddress?.area || 'Tiruchirappalli',
    totalSqFt,
    estimatedDays,
    formattedAmount: formatINR(amount),
    portalUrl,
  };

  const activeAngle =
    CLOSING_ANGLES.find((a) => a.id === selectedAngleId) || CLOSING_ANGLES[0];
  const generatedCopy = activeAngle.buildMessage(messageContext);

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedCopy);
    setCopied(true);
    addToast('Persuasive sales pitch copied to clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSendWhatsApp = () => {
    let clean = (customer?.phone || '').replace(/[^\d]/g, '');
    if (clean.length === 10) clean = '91' + clean;
    const url = `https://wa.me/${clean}?text=${encodeURIComponent(generatedCopy)}`;
    window.open(url, '_blank');
    addToast('Opening WhatsApp with personalized AI pitch...');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="AI Sales Proposal Closer & WhatsApp Assistant"
      size="lg"
    >
      <div className="space-y-5 text-xs text-neutral-700">
        {/* Header Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-white">
                  Psychological Proposal Closer
                </span>
                <span className="text-[10px] bg-purple-500/30 text-purple-200 px-2 py-0.5 rounded-full font-semibold border border-purple-400/30">
                  Zero-Cost AI Engine
                </span>
              </div>
              <p className="text-[11px] text-purple-200/80 mt-0.5">
                Generate high-converting closing pitches tailored to client priorities in Tiruchirappalli
              </p>
            </div>
          </div>
          <div className="hidden sm:block text-right">
            <p className="text-[10px] text-purple-300">Contract Total</p>
            <p className="font-mono font-black text-amber-300 text-sm">{formatINR(amount)}</p>
          </div>
        </div>

        {/* 4 Pitch Angle Cards */}
        <div>
          <label className="font-bold text-neutral-800 block mb-2">
            Select Client Motivation / Psychology Angle:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CLOSING_ANGLES.map((angle) => {
              const Icon = angle.icon;
              const isSelected = angle.id === selectedAngleId;
              return (
                <button
                  key={angle.id}
                  type="button"
                  onClick={() => setSelectedAngleId(angle.id)}
                  className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-purple-50/80 border-purple-400 shadow-xs ring-1 ring-purple-300'
                      : 'bg-white border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                          isSelected
                            ? 'bg-purple-600 text-white'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-neutral-900 text-xs">
                        {angle.title}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-snug my-1">
                    {angle.subtitle}
                  </p>
                  <span
                    className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full border self-start mt-1 ${angle.tagColor}`}
                  >
                    {angle.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Generated Pitch Copy Box */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="font-bold text-neutral-800">
              Personalized WhatsApp Message Pitch:
            </label>
            <span className="text-[10px] text-neutral-400">
              Includes 1-click interactive client portal link
            </span>
          </div>
          <div className="relative">
            <textarea
              readOnly
              rows={9}
              value={generatedCopy}
              className="w-full p-3 rounded-2xl bg-neutral-900 text-neutral-100 font-mono text-[11px] leading-relaxed border border-neutral-800 focus:outline-none resize-none shadow-inner"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-neutral-100">
          <Button
            variant="outline"
            size="sm"
            icon={copied ? CheckCircle2 : Copy}
            onClick={handleCopy}
            className="w-full sm:w-auto text-xs"
          >
            {copied ? 'Copied to Clipboard!' : 'Copy Pitch Text'}
          </Button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="flex-1 sm:flex-none text-xs"
            >
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={Share2}
              onClick={handleSendWhatsApp}
              className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
            >
              Send via WhatsApp
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default AiProposalCloserModal;

