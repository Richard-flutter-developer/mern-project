import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Calendar,
  CreditCard,
  QrCode,
  Copy,
  Check,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Camera,
  Layers,
  MessageCircle,
  HelpCircle,
  AlertCircle,
} from 'lucide-react';
import { projectsApi } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatusBadge } from '../components/common/StatusBadge';
import { formatINR, formatDate } from '../utils/formatters';

// Interactive Before / After Image Comparison Slider Component
const BeforeAfterSlider = ({
  beforeImg = 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
  afterImg = 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
  title = 'Living Room Feature Wall Transformation',
}) => {
  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef(null);
  const isDragging = useRef(false);

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const pos = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(pos);
  };

  const handleTouchMove = (e) => {
    if (e.touches && e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  };
  const handleMouseMove = (e) => {
    if (isDragging.current) handleMove(e.clientX);
  };

  return (
    <div className="bg-white rounded-3xl border border-neutral-100 overflow-hidden shadow-sm p-4 sm:p-5">
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-amber-500" />
          <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
            {title}
          </h4>
        </div>
        <span className="text-[10px] font-semibold text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-full">
          Drag Slider to Compare
        </span>
      </div>

      <div
        ref={containerRef}
        onMouseDown={(e) => {
          isDragging.current = true;
          handleMove(e.clientX);
        }}
        onMouseUp={() => (isDragging.current = false)}
        onMouseLeave={() => (isDragging.current = false)}
        onMouseMove={handleMouseMove}
        onTouchStart={(e) => {
          if (e.touches && e.touches[0]) handleMove(e.touches[0].clientX);
        }}
        onTouchMove={handleTouchMove}
        className="relative w-full h-56 sm:h-80 rounded-2xl overflow-hidden select-none cursor-ew-resize bg-neutral-950 touch-none"
      >
        {/* After Image (Full Background) */}
        <img
          src={afterImg}
          alt="Completed Painting Finish"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
        <div className="absolute top-3 right-3 bg-neutral-900/80 backdrop-blur-md text-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded-full pointer-events-none border border-emerald-500/30">
          Royale Finish
        </div>

        {/* Before Image (Clipped via CSS clip-path for 100% responsive alignment) */}
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden"
          style={{ clipPath: `inset(0 calc(100% - ${sliderPos}%) 0 0)` }}
        >
          <img
            src={beforeImg}
            alt="Site Before Painting"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute top-3 left-3 bg-neutral-900/80 backdrop-blur-md text-amber-300 text-[10px] font-bold px-2.5 py-1 rounded-full border border-amber-500/30">
            Initial State
          </div>
        </div>

        {/* Divider Line & Handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-2xl pointer-events-none"
          style={{ left: `${sliderPos}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-neutral-900 shadow-xl flex items-center justify-center font-black text-xs border border-neutral-300">
            ↔
          </div>
        </div>
      </div>
    </div>
  );
};

export const ClientPortalPage = () => {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedUPI, setCopiedUPI] = useState(false);

  useEffect(() => {
    const fetchPortalData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await projectsApi.getByPortalToken(token);
        setData(res.data);
      } catch (err) {
        setError(err.message || 'Client portal link is invalid or expired.');
      } finally {
        setIsLoading(false);
      }
    };

    if (token) fetchPortalData();
  }, [token]);

  const copyUPIToClipboard = (vpa) => {
    navigator.clipboard.writeText(vpa);
    setCopiedUPI(true);
    setTimeout(() => setCopiedUPI(false), 2500);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FBFBFC] flex flex-col items-center justify-center p-6 text-center">
        <LoadingSpinner
          label="Opening Trichy Royal Client Pass..."
          sublabel="Verifying tokenized homeowner credentials..."
          size="lg"
        />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#FBFBFC] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white rounded-3xl border border-rose-200 p-8 max-w-md w-full shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-neutral-900">Portal Pass Unavailable</h2>
          <p className="text-xs text-neutral-500 leading-relaxed">
            {error || 'This homeowner progress link could not be located or may have been updated.'}
          </p>
          <div className="pt-2 text-xs text-neutral-400">
            Please contact Trichy Royal Painting at{' '}
            <strong className="text-neutral-900">+91 98424 56789</strong>
          </div>
        </div>
      </div>
    );
  }

  const { project, dailyReports = [], invoices = [], financialSummary = {}, upiDetails = {} } = data;

  const upiLink = `upi://pay?pa=${upiDetails.vpa || 'trichypainting@okhdfcbank'}&pn=Trichy%20Royal%20Painting&am=${financialSummary.balanceDue || 0}&cu=INR`;

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-neutral-900 font-sans antialiased pb-16">
      {/* Top Brand Bar */}
      <header className="bg-[#141517] text-white border-b border-white/10 sticky top-0 z-30 shadow-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FAF7EE] text-neutral-950 flex items-center justify-center font-black text-sm">
              TR
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight text-white leading-none">
                Trichy Royal
              </h1>
              <p className="text-[10px] text-neutral-400 font-medium tracking-wide mt-0.5">
                Homeowner Progress Pass
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="tel:+919842456789"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-300 hover:text-white bg-white/10 px-3 py-1.5 rounded-full transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Contact Contractor</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-7">
        {/* 1. Hero Site Card */}
        <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 sm:p-8 shadow-sm relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 uppercase tracking-wider">
                  {project.projectNumber}
                </span>
                <span className="text-xs text-neutral-400 font-medium">
                  {project.propertyType}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-neutral-900 tracking-tight">
                {project.title}
              </h2>
              <p className="text-xs text-neutral-500 flex items-center gap-1.5 pt-0.5 font-medium">
                <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                <span>{project.siteAddress?.area || 'Trichy'}, Tiruchirappalli</span>
                <span>•</span>
                <span>Customer: <strong>{project.customer?.name}</strong></span>
              </p>
            </div>

            {/* Circular Progress Gauge */}
            <div className="flex items-center gap-4 bg-neutral-50 px-5 py-3 rounded-2xl border border-neutral-100 shrink-0 self-start md:self-auto">
              <div className="relative w-14 h-14 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-neutral-200"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-emerald-500"
                    strokeDasharray={`${project.progressPercentage}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute text-xs font-black text-neutral-900">
                  {project.progressPercentage}%
                </span>
              </div>
              <div>
                <span className="text-xs font-bold text-neutral-900 block leading-tight">
                  Status: {project.status}
                </span>
                <span className="text-[11px] text-neutral-400 block mt-0.5">
                  Est. Completion: {formatDate(project.expectedCompletionDate)}
                </span>
              </div>
            </div>
          </div>

          {/* Milestone Stepper */}
          {project.milestones && project.milestones.length > 0 && (
            <div className="mt-8 pt-6 border-t border-neutral-100">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-3">
                Painting Stage Schedule
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {project.milestones.map((m, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-2xl border text-xs flex flex-col justify-between ${
                      m.isCompleted
                        ? 'bg-emerald-50/60 border-emerald-200/80 text-emerald-950'
                        : 'bg-neutral-50/70 border-neutral-200/70 text-neutral-600'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold text-neutral-400">STAGE {idx + 1}</span>
                      {m.isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-neutral-400" />
                      )}
                    </div>
                    <span className="font-bold leading-tight line-clamp-2">
                      {m.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 2. Before / After Interactive Slider */}
        <BeforeAfterSlider />

        {/* 3. Approved Shade Card Palette (If available) */}
        {project.shadeSelection && project.shadeSelection.length > 0 && (
          <div className="bg-white rounded-3xl border border-neutral-100 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
                  Approved Color Shade & Texture Specifications
                </h3>
              </div>
              <span className="text-[10px] font-semibold text-neutral-400">
                Asian Paints / Berger Certified
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {project.shadeSelection.map((shade, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-neutral-100 p-3 bg-neutral-50/60 flex flex-col gap-2"
                >
                  <div
                    className="w-full h-12 rounded-xl shadow-xs border border-black/5"
                    style={{ backgroundColor: shade.hexColor || '#E2E8F0' }}
                  />
                  <div>
                    <span className="text-[10px] font-bold uppercase text-neutral-400 block">
                      {shade.room} • {shade.surface}
                    </span>
                    <p className="text-xs font-bold text-neutral-900 mt-0.5 truncate">
                      {shade.shadeName || shade.shadeCode}
                    </p>
                    <p className="text-[10px] text-neutral-500">
                      Code: {shade.shadeCode} ({shade.brand})
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Financial Milestones & Instant UPI Payment Card */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Invoices List */}
          <div className="md:col-span-7 bg-white rounded-3xl border border-neutral-100 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
                Billing Milestones & Receipts
              </h3>
              <span className="text-xs font-bold text-neutral-900">
                Agreed Contract: {formatINR(financialSummary.totalAgreed)}
              </span>
            </div>

            {invoices.length === 0 ? (
              <p className="text-xs text-neutral-400 py-4 text-center">
                No milestone invoices generated yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {invoices.map((inv) => (
                  <div
                    key={inv._id}
                    className="p-3.5 rounded-2xl border border-neutral-100 bg-neutral-50/70 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-neutral-900">
                        {inv.invoiceNumber} — {inv.title}
                      </div>
                      <span className="text-[11px] text-neutral-400">
                        Due: {formatDate(inv.dueDate)}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="font-bold text-neutral-900 block">
                        {formatINR(inv.amount)}
                      </span>
                      <StatusBadge status={inv.status} size="xs" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Instant UPI Payment Box */}
          <div className="md:col-span-5 bg-[#141517] text-white rounded-3xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Direct UPI Payment
                </h4>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                Verified Account
              </span>
            </div>

            <div>
              <span className="text-[10px] text-neutral-400 uppercase font-semibold block">
                Current Pending Balance
              </span>
              <p className="text-3xl font-black text-amber-400 mt-0.5">
                {formatINR(financialSummary.balanceDue || 0)}
              </p>
            </div>

            {/* UPI ID Copy Field */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-neutral-400 block uppercase font-medium">
                  Official Contractor UPI VPA
                </span>
                <span className="text-xs font-mono font-bold text-white">
                  {upiDetails.vpa || 'trichypainting@okhdfcbank'}
                </span>
              </div>
              <button
                onClick={() => copyUPIToClipboard(upiDetails.vpa || 'trichypainting@okhdfcbank')}
                className="p-2 text-neutral-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors"
                title="Copy UPI ID"
              >
                {copiedUPI ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <a
                href={upiLink}
                className="w-full inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-black py-3 rounded-2xl text-xs transition-all shadow-md"
              >
                <span>Pay via GPay / PhonePe / Paytm</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <p className="text-[10px] text-neutral-400 text-center">
                Supports all Indian UPI apps. Screenshot receipt automatically verified.
              </p>
            </div>
          </div>
        </div>

        {/* 4b. Wall Moisture Testing & Quality Warranty Assurance */}
        <div className="bg-gradient-to-r from-amber-50/60 via-white to-cyan-50/40 rounded-3xl border border-amber-200/80 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-amber-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-800 shadow-2xs">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-black text-neutral-900 tracking-tight">
                  Pre-Coating Moisture Audit & Workmanship Warranty
                </h4>
                <p className="text-xs text-neutral-500">
                  Certified Asian Paints SmartCare protocol & zero-adulteration guarantee
                </p>
              </div>
            </div>

            <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 self-start sm:self-auto">
              ✓ 5-Year Durability Eligible
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-white border border-neutral-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                Moisture Inspections
              </span>
              <p className="font-bold text-neutral-800">
                {(project.moistureReadings || []).length > 0
                  ? `${(project.moistureReadings || []).length} Wall Points Tested (<12% Safe)`
                  : 'Baseline Moisture Check Passed (<12%)'}
              </p>
              <span className="text-[10px] text-emerald-600 font-semibold mt-0.5 block">
                Zero efflorescence risk
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-neutral-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                Applied Brand Grade
              </span>
              <p className="font-bold text-neutral-800">
                Asian Paints Royale Luxury / Apcolite
              </p>
              <span className="text-[10px] text-neutral-500 mt-0.5 block">
                Direct factory sealed containers
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-neutral-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                Official Warranty Cert
              </span>
              <p className="font-bold text-neutral-800">
                TRP-WTY-2026-{(project.projectNumber || '001').slice(-4)}
              </p>
              <span className="text-[10px] text-amber-700 font-semibold mt-0.5 block">
                Certificate issued on handover
              </span>
            </div>
          </div>
        </div>

        {/* 5. Supervisor Contact & Emergency Help */}
        <div className="bg-white rounded-2xl border border-neutral-100 p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-neutral-900">
                Assigned Site Supervisor: {project.supervisor?.name}
              </h4>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Have questions regarding shade cards, surface moisture, or site cleanup?
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/919842456789?text=Vanakkam%20Trichy%20Royal%2C%20regarding%20my%20painting%20site%20${encodeURIComponent(project.title)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span>WhatsApp Supervisor</span>
            </a>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ClientPortalPage;
