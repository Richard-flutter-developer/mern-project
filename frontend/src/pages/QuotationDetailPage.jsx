import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Printer,
  Sparkles,
  CheckCircle,
  Building,
  Mail,
  Phone,
  Calendar,
  Briefcase,
  FileCheck,
  Paintbrush,
  Trash2,
  Share2,
  Wand2,
} from 'lucide-react';
import { quotationsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { PageHeader } from '../components/common/PageHeader';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { GoodBetterBestTiersCard } from '../components/estimator/GoodBetterBestTiersCard';
import { AiProposalCloserModal } from '../components/quotation/AiProposalCloserModal';
import { formatDate, formatINR, formatPhone } from '../utils/formatters';

export const QuotationDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const { addToast } = useNotification();

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAiCloserOpen, setIsAiCloserOpen] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [selectedTier, setSelectedTier] = useState('standard');

  const fetchQuotation = async () => {
    setIsLoading(true);
    try {
      const res = await quotationsApi.getById(id);
      setData(res.data);
      if (res.data?.quotation?.selectedTier) {
        setSelectedTier(res.data.quotation.selectedTier);
      }
    } catch (err) {
      addToast(err.message || 'Failed to load quotation', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotation();
  }, [id]);

  const handleSelectTier = async (tierKey, tierObj) => {
    setSelectedTier(tierKey);
    try {
      await quotationsApi.update(id, { selectedTier: tierKey });
      addToast(`Contract tier switched to: ${tierObj.name}`);
    } catch (err) {
      // Non-blocking toast
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    try {
      await quotationsApi.update(id, { status: newStatus });
      addToast(`Quotation status updated to ${newStatus}`);
      fetchQuotation();
    } catch (err) {
      addToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleShareWhatsApp = () => {
    let clean = (customer?.phone || '').replace(/[^\d]/g, '');
    if (clean.length === 10) clean = '91' + clean;

    const totalSqFt = (quotation.items || []).reduce((sum, it) => sum + (Number(it.quantity) || 0), 0) || 1400;

    const economyAmt = Math.round(totalSqFt * 24);
    const standardAmt = Math.round(totalSqFt * 38);
    const luxuryAmt = Math.round(totalSqFt * 62);

    const text = `🎨 *TRICHY ROYAL PAINTING CONTRACTORS*
*Quotation Ref:* ${quotation.quotationNumber}

Vanakkam ${customer?.name || 'Valued Client'},
Thank you for inviting us to estimate your property in ${quotation.siteAddress?.area || 'Trichy'} (~${totalSqFt} sq ft).

We are delighted to provide our *Good • Better • Best 3-Tier Option Packages* so you can choose the finish and durability that best suits your home:

━━━━━━━━━━━━━━━━━━━━━
📋 *1. ECONOMY REFRESH (Budget / Rental)*
• Brand: Asian Paints Tractor Acrylic Emulsion
• Scope: Sanding + 1 Primer + 2 Finish Coats
• Durability: 1 - 2 Years
• Rate: ₹24/sq.ft  |  *Total: ${formatINR(economyAmt)}*

⭐ *2. STANDARD PREMIUM (Most Popular - Durable)*
• Brand: Asian Paints Apcolite / Berger Easy Clean
• Scope: Putty Leveling + Decoprime + 2 Washable Satin Coats
• Durability: 3 - 5 Years (3-Yr Warranty)
• Rate: ₹38/sq.ft  |  *Total: ${formatINR(standardAmt)}*

👑 *3. ROYALE LUXURY SIGNATURE (Architectural)*
• Brand: Asian Paints Royale Aspira + 1 Royale Play Accent Wall
• Scope: 2 Birla Putty + Decoprime + 2 Royale Luxury + Texture Wall
• Durability: 7+ Years (5-Yr Master Warranty Certificate)
• Rate: ₹62/sq.ft  |  *Total: ${formatINR(luxuryAmt)}*
━━━━━━━━━━━━━━━━━━━━━

✅ *Contractor Standard:*
• 100% masking of flooring, switches, and woodwork
• Pure net investment — 0% Tax (Tax-Free)
• Mechanized dust-free sanding

📞 Reply to this message or call +91 98424 56789 to select your package and lock your commencement dates!`;

    window.open(`https://wa.me/${clean}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleConvertToProject = async () => {
    setIsConverting(true);
    try {
      const res = await quotationsApi.convertToProject(id, {});
      addToast('Quotation accepted and converted to an active Project!');
      navigate(`/projects/${res.data.project._id}`);
    } catch (err) {
      addToast(err.message || 'Failed to convert quotation', 'error');
    } finally {
      setIsConverting(false);
    }
  };

  const handleDeleteQuotation = async () => {
    if (!window.confirm(`Are you sure you want to delete quotation ${data?.quotation?.quotationNumber}? This action cannot be undone.`)) {
      return;
    }
    setIsDeleting(true);
    try {
      await quotationsApi.delete(id);
      addToast('Quotation deleted successfully');
      navigate('/quotations');
    } catch (err) {
      addToast(err.message || 'Failed to delete quotation', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <LoadingSpinner
        label="Rendering commercial estimation document..."
        size="lg"
        className="min-h-[60vh]"
      />
    );
  }

  const { quotation, customer } = data || {};

  if (!quotation) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12">
        <p className="text-slate-800 font-bold text-sm">Quotation Not Found</p>
        <p className="text-xs text-slate-500 mt-1">This estimate may have been archived or removed.</p>
        <Link to="/quotations" className="inline-block mt-4">
          <Button variant="outline" size="sm" icon={ArrowLeft}>
            Back to Quotations
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header - Hidden in Print */}
      <div className="no-print">
        <PageHeader
          title={quotation.quotationNumber}
          subtitle={`Commercial painting estimate for ${customer?.name || 'Client'} • Prepared on ${formatDate(quotation.createdAt)}`}
          breadcrumbs={[{ label: 'Quotations', to: '/quotations' }, { label: quotation.quotationNumber }]}
          badge={<StatusBadge status={quotation.status} size="sm" />}
          actions={
            <div className="flex items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                icon={Wand2}
                onClick={() => setIsAiCloserOpen(true)}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold shadow-xs text-xs"
              >
                🤖 AI Sales Closer
              </Button>

              <Button
                variant="outline"
                size="sm"
                icon={Share2}
                onClick={handleShareWhatsApp}
                className="text-emerald-700 border-emerald-300 hover:bg-emerald-50"
              >
                Send via WhatsApp
              </Button>

              <Button
                variant="outline"
                size="sm"
                icon={Printer}
                onClick={() => window.print()}
              >
                Print / PDF
              </Button>

              {hasRole('owner', 'supervisor', 'accountant') && quotation.status === 'Draft' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUpdateStatus('Sent')}
                >
                  Mark Sent
                </Button>
              )}

              {hasRole('owner', 'supervisor', 'accountant') && quotation.status === 'Sent' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUpdateStatus('Accepted')}
                >
                  Mark Accepted
                </Button>
              )}

              {hasRole('owner', 'supervisor', 'accountant') && quotation.status === 'Accepted' && !quotation.projectId && (
                <Button
                  variant="primary"
                  size="sm"
                  icon={Briefcase}
                  isLoading={isConverting}
                  onClick={handleConvertToProject}
                >
                  Convert to Project
                </Button>
              )}

              {quotation.projectId && (
                <Link to={`/projects/${quotation.projectId._id || quotation.projectId}`}>
                  <Button variant="primary" size="sm" icon={Briefcase}>
                    Open Project Workspace
                  </Button>
                </Link>
              )}

              {hasRole('owner') && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                  icon={Trash2}
                  isLoading={isDeleting}
                  onClick={handleDeleteQuotation}
                >
                  Delete
                </Button>
              )}
            </div>
          }
        />
      </div>

      {/* Interactive Good / Better / Best 3-Tier Presentation (PaintScout Style) */}
      <div className="no-print max-w-4xl mx-auto">
        <GoodBetterBestTiersCard
          totalSqFt={(quotation.items || []).reduce((sum, it) => sum + (Number(it.quantity) || 0), 0) || 1400}
          baseGrandTotal={quotation.grandTotal || quotation.subtotal || 45000}
          selectedTier={selectedTier}
          onSelectTier={handleSelectTier}
          customerPhone={customer?.phone}
          customerName={customer?.name}
          siteArea={quotation.siteAddress?.area}
        />
      </div>

      {/* Formal Printable Quotation Sheet */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 sm:p-10 max-w-4xl mx-auto print:border-none print:shadow-none print:p-0 print:max-w-full">
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white shrink-0">
                <Paintbrush className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <h1 className="text-base font-bold text-slate-900 tracking-tight leading-none">
                  TRICHY ROYAL PAINTING CONTRACTORS
                </h1>
                <p className="text-[11px] font-semibold text-brand-700 tracking-wider uppercase mt-1">
                  Residential, Commercial & Heritage Painting Specialists
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-3 leading-relaxed max-w-md">
              No. 42, 10th Cross East, Thillai Nagar, Tiruchirappalli – 620018, Tamil Nadu
              <br />
              Phone: +91 98424 56789 • Email: info@trichypainting.in
            </p>
          </div>

          <div className="text-left sm:text-right bg-slate-50 p-4 rounded-xl border border-slate-100 sm:min-w-[200px]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Commercial Estimate
            </span>
            <p className="text-lg font-bold text-slate-900 mt-0.5">
              {quotation.quotationNumber}
            </p>
            <div className="text-xs text-slate-600 mt-2 space-y-0.5">
              <p>Date: {formatDate(quotation.createdAt)}</p>
              <p>Valid Until: {formatDate(quotation.validUntil)}</p>
            </div>
          </div>
        </div>

        {/* Client & Site Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-slate-200 text-xs">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Estimate Prepared For
            </p>
            <p className="text-sm font-bold text-slate-900">{customer?.name || 'Customer'}</p>
            <p className="text-slate-600 mt-0.5">{formatPhone(customer?.phone)}</p>
            {customer?.email && <p className="text-slate-500">{customer.email}</p>}
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Painting Site Location
            </p>
            <p className="text-sm font-bold text-slate-900">{quotation.projectTitle}</p>
            <p className="text-slate-600 mt-0.5">
              {quotation.siteAddress?.street ? `${quotation.siteAddress.street}, ` : ''}
              {quotation.siteAddress?.area || 'Trichy'}
            </p>
            <p className="text-slate-500">Tiruchirappalli, Tamil Nadu</p>
          </div>
        </div>

        {/* Itemized Surface Painting Schedule */}
        <div className="py-6">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-3">
            Itemized Scope of Work & Material Specifications
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-neutral-200">
              <thead className="bg-[#18191B] text-[11px] font-bold text-white uppercase tracking-wider border-b border-neutral-800">
                <tr>
                  <th className="px-3.5 py-3 w-14 text-center text-white font-bold">S.No</th>
                  <th className="px-4 py-3 text-white font-bold">Scope Description & Coating System</th>
                  <th className="px-3 py-3 text-white font-bold">Brand & Product</th>
                  <th className="px-3 py-3 text-right text-white font-bold">Area (Sq Ft)</th>
                  <th className="px-3 py-3 text-right text-white font-bold">Rate / Sq Ft</th>
                  <th className="px-4 py-3 text-right text-white font-bold">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(quotation.items || []).map((item, idx) => {
                  const lineTotal =
                    (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
                  return (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="px-3.5 py-3 text-center text-slate-400 font-semibold">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{item.description}</div>
                        <div className="text-[11px] text-slate-500">{item.category}</div>
                      </td>
                      <td className="px-3 py-3 text-slate-700">
                        <span className="font-semibold">{item.brand}</span>
                        {item.product && (
                          <span className="block text-[11px] text-slate-500">{item.product}</span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-medium text-slate-800">
                        {item.quantity} {item.unit || 'sq ft'}
                      </td>
                      <td className="px-3 py-3 text-right text-slate-700">
                        ₹{item.unitPrice}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-slate-900">
                        {formatINR(lineTotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Financial Calculation Summary */}
        <div className="flex flex-col sm:flex-row justify-between gap-6 pt-4 border-t border-slate-200 text-xs">
          {/* Terms & Payment Conditions */}
          <div className="flex-1 space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Payment Milestones & Commercial Terms
            </p>
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-slate-600 leading-relaxed whitespace-pre-line text-[11px]">
              {quotation.termsAndConditions ||
                '1. 40% advance on signing work order.\n2. 40% on completion of primer and wall putty.\n3. 20% on final coat completion and handover.\n4. Scaffolding, water, and power to be facilitated at site.'}
            </div>
          </div>

          {/* Totals Table */}
          <div className="sm:w-72 bg-slate-50 p-4 rounded-xl border border-slate-200/90 space-y-2">
            <div className="flex justify-between text-slate-600">
              <span>Items Subtotal:</span>
              <span className="font-semibold text-slate-900">
                {formatINR(quotation.subtotal || quotation.totalBeforeTax)}
              </span>
            </div>

            {Number(quotation.surfacePrepCost) > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Surface Prep:</span>
                <span className="font-semibold text-slate-900">
                  {formatINR(quotation.surfacePrepCost)}
                </span>
              </div>
            )}

            {Number(quotation.scaffoldingCost) > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Scaffolding / Access:</span>
                <span className="font-semibold text-slate-900">
                  {formatINR(quotation.scaffoldingCost)}
                </span>
              </div>
            )}

            {Number(quotation.discountAmount) > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Discount Applied:</span>
                <span>-{formatINR(quotation.discountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t-2 border-slate-900">
              <span>Total Contract Amount:</span>
              <span className="text-brand-800">{formatINR(quotation.grandTotal || quotation.subtotal)}</span>
            </div>
            <p className="text-[10px] text-emerald-600 font-medium text-right">Tax-Free • No GST applicable</p>
          </div>
        </div>

        {/* Signature Blocks */}
        <div className="grid grid-cols-2 gap-12 pt-16 text-center text-xs text-slate-600">
          <div className="border-t border-slate-300 pt-2">
            <p className="font-bold text-slate-900">{customer?.name || 'Customer'}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Client Signature & Acceptance</p>
          </div>
          <div className="border-t border-slate-300 pt-2">
            <p className="font-bold text-slate-900">For Trichy Royal Painting Contractors</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Authorized Signatory</p>
          </div>
        </div>
      </div>

      {/* AI Sales Proposal Closer Modal */}
      {isAiCloserOpen && (
        <AiProposalCloserModal
          isOpen={isAiCloserOpen}
          onClose={() => setIsAiCloserOpen(false)}
          quotation={quotation}
          customer={customer}
        />
      )}
    </div>
  );
};
