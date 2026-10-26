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
} from 'lucide-react';
import { quotationsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatDate, formatINR } from '../utils/formatters';

export const QuotationDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const { addToast } = useNotification();

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConverting, setIsConverting] = useState(false);

  const fetchQuotation = async () => {
    setIsLoading(true);
    try {
      const res = await quotationsApi.getById(id);
      setData(res.data);
    } catch (err) {
      addToast(err.message || 'Failed to load quotation', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotation();
  }, [id]);

  const handleUpdateStatus = async (newStatus) => {
    try {
      await quotationsApi.update(id, { status: newStatus });
      addToast(`Quotation status updated to ${newStatus}`);
      fetchQuotation();
    } catch (err) {
      addToast(err.message || 'Failed to update status', 'error');
    }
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

  if (isLoading) {
    return <LoadingSpinner label="Preparing quotation document..." size="lg" className="min-h-[50vh]" />;
  }

  if (!data || !data.quotation) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
        <p className="text-slate-500 font-bold">Quotation not found</p>
        <Link to="/quotations">
          <Button variant="outline" size="sm" className="mt-4">
            Back to Quotations
          </Button>
        </Link>
      </div>
    );
  }

  const { quotation, settings } = data;
  const isAcceptedAndConverted = !!quotation.convertedToProjectId;

  return (
    <div className="space-y-6">
      {/* Top Bar - No Print */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/quotations"
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {quotation.quotationNumber}
              </h1>
              <StatusBadge status={quotation.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Client: <span className="font-semibold text-slate-800">{quotation.customerId?.name}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status selector for authorized users */}
          {hasRole('owner', 'accountant') && !isAcceptedAndConverted && (
            <select
              value={quotation.status}
              onChange={(e) => handleUpdateStatus(e.target.value)}
              className="rounded-lg border border-slate-300 text-xs font-bold text-slate-800 px-3 py-2 bg-white"
            >
              <option value="Draft">Draft</option>
              <option value="Pending Approval">Pending Approval</option>
              <option value="Sent">Sent</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
              <option value="Expired">Expired</option>
            </select>
          )}

          {/* Print button */}
          <Button variant="outline" size="sm" icon={Printer} onClick={() => window.print()}>
            Print / Save PDF
          </Button>

          {/* Convert button */}
          {!isAcceptedAndConverted ? (
            <Button
              variant="primary"
              size="sm"
              icon={Sparkles}
              onClick={handleConvertToProject}
              isLoading={isConverting}
            >
              Accept & Start Project
            </Button>
          ) : (
            <Link to={`/projects/${quotation.convertedToProjectId?._id || quotation.convertedToProjectId}`}>
              <Button variant="secondary" size="sm" icon={Briefcase}>
                View Active Project
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Printable Quotation Sheet */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-12 print-card">
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row justify-between pb-8 border-b border-slate-200 gap-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-brand-600">
              Official Painting Estimate & Work Proposal
            </span>
            <h2 className="text-2xl font-black text-slate-950 tracking-tight mt-1">
              {settings?.businessName || 'Trichy Royal Painting Contractors'}
            </h2>
            <p className="text-xs text-slate-600 mt-1 max-w-sm">
              {settings?.address?.street}, {settings?.address?.area}, {settings?.address?.city} - {settings?.address?.pincode}
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Phone: <span className="font-semibold text-slate-900">{settings?.phone}</span> • Email: {settings?.email}
            </p>
            <p className="text-xs font-semibold text-slate-700 mt-1">
              GSTIN: <span className="text-brand-700">{settings?.gstNumber}</span>
            </p>
          </div>

          <div className="sm:text-right">
            <div className="inline-block p-4 rounded-2xl bg-slate-50 border border-slate-100 text-left sm:text-right">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Estimate Number</p>
              <p className="text-xl font-bold text-slate-900">{quotation.quotationNumber}</p>
              <p className="text-xs text-slate-500 mt-1">Date: {formatDate(quotation.createdAt)}</p>
              <p className="text-xs text-slate-500">Validity: {quotation.validityDays || 30} Days</p>
            </div>
          </div>
        </div>

        {/* Client & Property Information */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 my-8 p-5 rounded-2xl bg-slate-50/70 border border-slate-100 text-xs">
          <div>
            <p className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">Client Details</p>
            <p className="text-base font-bold text-slate-950 mt-1">{quotation.customerId?.name}</p>
            <p className="text-slate-600 mt-1">Phone: {quotation.customerId?.phone}</p>
            {quotation.customerId?.email && <p className="text-slate-600">Email: {quotation.customerId.email}</p>}
          </div>

          <div>
            <p className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">Site & Project Location</p>
            <p className="text-sm font-bold text-slate-900 mt-1">{quotation.propertyType}</p>
            <p className="text-slate-600 mt-1">
              {quotation.siteAddress?.street ? `${quotation.siteAddress.street}, ` : ''}
              {quotation.siteAddress?.area || 'Trichy'}, Tiruchirappalli, Tamil Nadu
            </p>
          </div>
        </div>

        {/* Itemized Line Items Table */}
        <div className="my-8 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-900 text-slate-900 uppercase font-bold tracking-wider">
                <th className="py-3 px-2 w-10">#</th>
                <th className="py-3 px-2">Work Description & Paint Brand</th>
                <th className="py-3 px-2 text-right">Qty / Area</th>
                <th className="py-3 px-2 text-right">Unit Rate</th>
                <th className="py-3 px-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {quotation.lineItems?.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="py-3 px-2 font-bold text-slate-400">{idx + 1}</td>
                  <td className="py-3 px-2">
                    <div className="font-bold text-slate-900 text-sm">{item.description}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Category: <span className="font-medium text-slate-700">{item.category}</span>
                      {item.brand && ` • Brand: ${item.brand}`}
                      {item.product && ` (${item.product})`}
                    </div>
                  </td>
                  <td className="py-3 px-2 text-right font-medium">
                    {item.quantity} {item.unit || 'sq ft'}
                  </td>
                  <td className="py-3 px-2 text-right font-medium">
                    {formatINR(item.unitPrice)}
                  </td>
                  <td className="py-3 px-2 text-right font-bold text-slate-900">
                    {formatINR(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Financial Summary & Tax Calculation */}
        <div className="flex flex-col sm:flex-row justify-between items-start my-8 gap-8 border-t border-slate-200 pt-6">
          {/* Banking / UPI Payment Details */}
          <div className="text-xs text-slate-600 max-w-sm space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <p className="font-bold uppercase tracking-wider text-slate-900 text-[10px]">Payment Information</p>
            <p>Bank: <span className="font-semibold text-slate-800">{settings?.bankDetails?.bankName}</span></p>
            <p>A/C Name: <span className="font-semibold text-slate-800">{settings?.bankDetails?.accountHolder}</span></p>
            <p>A/C No: <span className="font-semibold text-slate-800">{settings?.bankDetails?.accountNumber}</span></p>
            <p>IFSC Code: <span className="font-semibold text-slate-800">{settings?.bankDetails?.ifscCode}</span></p>
            <p>UPI ID: <span className="font-bold text-brand-700">{settings?.bankDetails?.upiId}</span></p>
          </div>

          {/* Numerical Totals */}
          <div className="w-full sm:w-72 space-y-2 text-xs">
            <div className="flex justify-between py-1 text-slate-600">
              <span>Painting Items Subtotal:</span>
              <span className="font-bold text-slate-900">{formatINR(quotation.subtotal)}</span>
            </div>

            {quotation.surfacePrepCost > 0 && (
              <div className="flex justify-between py-1 text-slate-600">
                <span>Surface Preparation:</span>
                <span className="font-semibold text-slate-800">{formatINR(quotation.surfacePrepCost)}</span>
              </div>
            )}

            {quotation.scaffoldingCost > 0 && (
              <div className="flex justify-between py-1 text-slate-600">
                <span>Scaffolding & Rental:</span>
                <span className="font-semibold text-slate-800">{formatINR(quotation.scaffoldingCost)}</span>
              </div>
            )}

            {quotation.discountAmount > 0 && (
              <div className="flex justify-between py-1 text-brand-700 font-semibold">
                <span>Discount ({quotation.discountPercent}%):</span>
                <span>-{formatINR(quotation.discountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between py-1 text-slate-600">
              <span>GST ({quotation.taxRatePercent || 18}%):</span>
              <span className="font-semibold text-slate-800">{formatINR(quotation.taxAmount)}</span>
            </div>

            <div className="flex justify-between py-3 border-t-2 border-slate-900 text-sm font-black text-slate-950">
              <span>Grand Total:</span>
              <span className="text-base text-brand-600">{formatINR(quotation.grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* Terms and Conditions */}
        <div className="my-6 pt-6 border-t border-slate-200 text-[11px] text-slate-500">
          <p className="font-bold uppercase tracking-wider text-slate-800 text-xs mb-1.5">
            Terms & Conditions
          </p>
          <p className="whitespace-pre-line leading-relaxed">{quotation.termsAndConditions}</p>
        </div>

        {/* Signature Blocks */}
        <div className="grid grid-cols-2 gap-8 pt-12 mt-8 border-t border-slate-100 text-xs text-center">
          <div>
            <div className="h-14 border-b border-slate-300 w-48 mx-auto mb-2" />
            <p className="font-bold text-slate-900">Customer Acceptance Signature</p>
            <p className="text-[10px] text-slate-400">Date: _______________</p>
          </div>
          <div>
            <div className="h-14 border-b border-slate-300 w-48 mx-auto mb-2" />
            <p className="font-bold text-slate-900">{settings?.businessName || 'Trichy Royal Painting'}</p>
            <p className="text-[10px] text-slate-400">Authorized Signatory</p>
          </div>
        </div>
      </div>
    </div>
  );
};
