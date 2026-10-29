import React, { useState } from 'react';
import {
  ShieldCheck,
  Award,
  Calendar,
  CheckCircle2,
  Printer,
  Download,
  Building,
  Paintbrush,
  Sparkles,
  QrCode,
  X,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { formatDate } from '../../utils/formatters';

export const WarrantyCertificateModal = ({
  isOpen,
  onClose,
  project,
  customer,
}) => {
  const [warrantyYears, setWarrantyYears] = useState(project?.warranty?.warrantyYears || 5);
  const [warrantyType, setWarrantyType] = useState(
    project?.warranty?.warrantyType || 'Royale Luxury Interior & Weatherproof Exterior Warranty'
  );
  const [coveredSurfaces, setCoveredSurfaces] = useState(
    'All interior living areas, master bedrooms, ceiling plaster, and exterior facade surfaces treated with certified Asian Paints & Berger coating systems.'
  );

  const certNumber = project?.warranty?.certificateNumber || `TRP-WTY-${new Date().getFullYear()}-${String(project?.projectNumber || '001').replace(/[^\d]/g, '').slice(-4).padStart(4, '0')}`;
  const issueDate = new Date();
  const validUntil = new Date(issueDate.getFullYear() + Number(warrantyYears), issueDate.getMonth(), issueDate.getDate());

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Official Durability & Quality Warranty Certificate"
      size="xl"
    >
      <div className="space-y-6">
        {/* Certificate Configuration Controls (Hidden during print) */}
        <div className="no-print p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="font-bold text-neutral-700 block mb-1">Warranty Term</label>
            <select
              value={warrantyYears}
              onChange={(e) => setWarrantyYears(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-white border border-neutral-300 text-neutral-800 font-semibold focus:outline-none"
            >
              <option value={1}>1 Year (Tractor Rental Refresh)</option>
              <option value={3}>3 Years (Apcolite / Berger Easy Clean)</option>
              <option value={5}>5 Years (Royale Luxury / Apex Ultima)</option>
              <option value={10}>10 Years (SmartCare Comprehensive Waterproofing)</option>
            </select>
          </div>

          <div>
            <label className="font-bold text-neutral-700 block mb-1">Certificate Coverage Type</label>
            <input
              type="text"
              value={warrantyType}
              onChange={(e) => setWarrantyType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-neutral-300 text-neutral-800 text-xs focus:outline-none"
            />
          </div>

          <div className="flex items-end">
            <Button
              variant="primary"
              icon={Printer}
              onClick={() => window.print()}
              className="w-full justify-center bg-neutral-900 text-white font-bold py-2 rounded-xl"
            >
              Print / Save PDF
            </Button>
          </div>
        </div>

        {/* Branded Official Certificate Sheet */}
        <div className="p-8 sm:p-12 rounded-3xl border-4 border-amber-600/30 bg-gradient-to-b from-[#FAF7EE] via-white to-[#F5EEDC] text-neutral-950 relative overflow-hidden shadow-xl print:m-0 print:border-4 print:border-amber-700">
          {/* Watermark Crest */}
          <div className="absolute right-6 -bottom-10 opacity-5 pointer-events-none select-none">
            <Award className="w-80 h-80 text-neutral-950" />
          </div>

          {/* Top Crest & Issuer Branding */}
          <div className="text-center pb-6 border-b-2 border-amber-600/20 relative">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-b from-[#18191B] to-neutral-900 text-amber-300 flex items-center justify-center shadow-md mb-3 ring-2 ring-amber-500/30">
              <ShieldCheck className="w-9 h-9" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-neutral-950 tracking-tight font-serif uppercase">
              Trichy Royal Painting Contractors
            </h1>
            <p className="text-xs font-bold text-amber-800 uppercase tracking-widest mt-1 font-mono">
              Certified Professional Applicator & Quality Assurance Bureau
            </p>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              Thillai Nagar, Tiruchirappalli – 620018 • Reg. AP-TN-TRY-4092
            </p>
          </div>

          {/* Certificate Title */}
          <div className="text-center my-6">
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-700 font-mono bg-amber-100/80 px-3 py-1 rounded-full border border-amber-300/60 inline-block mb-2">
              Certificate No: {certNumber}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-neutral-900 tracking-tight font-serif">
              OFFICIAL CERTIFICATE OF WORKMANSHIP & DURABILITY
            </h2>
            <p className="text-xs text-neutral-600 mt-1 max-w-xl mx-auto">
              This document certifies that the premises detailed below has been prepared and coated strictly adhering to manufacturer technical specifications with zero dilution adulteration.
            </p>
          </div>

          {/* Client & Property Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-white/70 border border-amber-600/20 text-xs my-6">
            <div>
              <span className="text-[10px] uppercase font-bold text-neutral-400 block">Client Name</span>
              <span className="font-bold text-neutral-900 text-sm">{customer?.name || 'Homeowner'}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-neutral-400 block">Project Reference</span>
              <span className="font-mono font-bold text-neutral-900">{project?.projectNumber}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-neutral-400 block">Site Location</span>
              <span className="font-medium text-neutral-800">{project?.siteAddress?.area || 'Trichy'}, Tamil Nadu</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-neutral-400 block">Coverage Duration</span>
              <span className="font-bold text-amber-700 text-sm">{warrantyYears} Year Guarantee</span>
            </div>
          </div>

          {/* Scope & Standards Guaranteed */}
          <div className="space-y-3 text-xs leading-relaxed text-neutral-800 my-6">
            <h4 className="font-black text-neutral-950 uppercase tracking-wide text-[11px] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Certified Quality Standards & Scope Covered
            </h4>
            <p className="text-neutral-700 pl-5">
              {coveredSurfaces}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-5 pt-1 text-[11px] text-neutral-700">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Anti-Peeling & Flaking Protection</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Zero Efflorescence / Salt Deposit guarantee</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Anti-Fungal & Algae Resistance</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Color Retention & Uniform Sheen</span>
              </div>
            </div>
          </div>

          {/* Signatures & Seal */}
          <div className="flex items-end justify-between pt-8 border-t-2 border-amber-600/20 text-xs">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-neutral-400 block">Date of Issue</span>
              <span className="font-mono font-semibold text-neutral-900">{formatDate(issueDate)}</span>
              <span className="text-[10px] text-neutral-500 block">Valid Until: {formatDate(validUntil)}</span>
            </div>

            {/* Official Digital Seal Stamp */}
            <div className="w-24 h-24 rounded-full border-2 border-dashed border-amber-700/60 flex flex-col items-center justify-center text-center p-1 bg-amber-50/50 shadow-inner rotate-3">
              <Award className="w-6 h-6 text-amber-700 mb-0.5" />
              <span className="text-[8px] font-black uppercase tracking-tighter text-amber-900 leading-none">
                TRICHY ROYAL
              </span>
              <span className="text-[7px] font-bold text-amber-700 uppercase tracking-widest mt-0.5">
                OFFICIAL SEAL
              </span>
            </div>

            <div className="text-right space-y-1">
              <span className="text-[10px] uppercase font-bold text-neutral-400 block">Authorized Signatory</span>
              <p className="font-serif italic text-base font-bold text-neutral-950 underline decoration-amber-500">
                Er. R. Richard
              </p>
              <span className="text-[10px] font-medium text-neutral-500 block">Managing Contractor & Principal</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

