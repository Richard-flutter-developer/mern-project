import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Printer,
  Coins,
  CheckCircle,
  Clock,
  Building,
  Calendar,
  CreditCard,
} from 'lucide-react';
import { invoicesApi, paymentsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { formatDate, formatDateTime, formatINR } from '../utils/formatters';

export const InvoiceDetailPage = () => {
  const { id } = useParams();
  const { addToast } = useNotification();

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Collect Payment Modal
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'UPI / GPay',
    transactionReference: '',
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchInvoice = async () => {
    setIsLoading(true);
    try {
      const res = await invoicesApi.getById(id);
      setData(res.data);
      if (res.data?.invoice) {
        setPaymentForm((prev) => ({
          ...prev,
          amount: res.data.invoice.balanceDue > 0 ? res.data.invoice.balanceDue : res.data.invoice.totalAmount,
        }));
      }
    } catch (err) {
      addToast(err.message || 'Failed to load invoice', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!data?.invoice) return;

    setIsSubmitting(true);
    try {
      await paymentsApi.record({
        paymentType: 'Customer Inflow',
        customerId: data.invoice.customerId?._id || data.invoice.customerId,
        projectId: data.invoice.projectId?._id || data.invoice.projectId,
        invoiceId: data.invoice._id,
        amount: Number(paymentForm.amount),
        date: paymentForm.date,
        paymentMethod: paymentForm.paymentMethod,
        transactionReference: paymentForm.transactionReference,
        notes: paymentForm.notes,
      });

      addToast('Payment applied successfully');
      setIsPaymentModalOpen(false);
      fetchInvoice();
    } catch (err) {
      addToast(err.message || 'Failed to apply payment', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner label="Preparing tax invoice..." size="lg" className="min-h-[50vh]" />;
  }

  if (!data || !data.invoice) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
        <p className="text-slate-500 font-bold">Invoice not found</p>
        <Link to="/invoices">
          <Button variant="outline" size="sm" className="mt-4">
            Back to Invoices
          </Button>
        </Link>
      </div>
    );
  }

  const { invoice, payments = [], settings } = data;

  return (
    <div className="space-y-6">
      {/* Action Bar - Hidden in print */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/invoices"
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {invoice.invoiceNumber}
              </h1>
              <StatusBadge status={invoice.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Client: <span className="font-semibold text-slate-800">{invoice.customerId?.name}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {invoice.balanceDue > 0 && (
            <Button
              variant="primary"
              size="sm"
              icon={Coins}
              onClick={() => setIsPaymentModalOpen(true)}
            >
              Collect Payment ({formatINR(invoice.balanceDue)})
            </Button>
          )}

          <Button variant="outline" size="sm" icon={Printer} onClick={() => window.print()}>
            Print / Save PDF
          </Button>
        </div>
      </div>

      {/* Tax Invoice Printable Document */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-12 print-card">
        {/* Invoice Header */}
        <div className="flex flex-col sm:flex-row justify-between pb-8 border-b border-slate-200 gap-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-brand-600">
              Tax Invoice / Bill of Supply
            </span>
            <h2 className="text-2xl font-black text-slate-950 tracking-tight mt-1">
              {settings?.businessName || 'Trichy Royal Painting Contractors'}
            </h2>
            <p className="text-xs text-slate-600 mt-1 max-w-sm">
              {settings?.address?.street}, {settings?.address?.area}, {settings?.address?.city} - {settings?.address?.pincode}
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Phone: {settings?.phone} • Email: {settings?.email}
            </p>
            <p className="text-xs font-semibold text-slate-700 mt-1">
              GSTIN: <span className="text-brand-700">{settings?.gstNumber}</span>
            </p>
          </div>

          <div className="sm:text-right">
            <div className="inline-block p-4 rounded-2xl bg-slate-50 border border-slate-100 text-left sm:text-right">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Invoice Number</p>
              <p className="text-xl font-bold text-slate-900">{invoice.invoiceNumber}</p>
              <p className="text-xs text-slate-500 mt-1">Date of Issue: {formatDate(invoice.issueDate)}</p>
              <p className="text-xs font-semibold text-rose-600">Payment Due: {formatDate(invoice.dueDate)}</p>
            </div>
          </div>
        </div>

        {/* Client & Project Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 my-8 p-5 rounded-2xl bg-slate-50/70 border border-slate-100 text-xs">
          <div>
            <p className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">Billed To (Customer)</p>
            <p className="text-base font-bold text-slate-950 mt-1">{invoice.customerId?.name}</p>
            <p className="text-slate-600 mt-1">Phone: {invoice.customerId?.phone}</p>
            {invoice.customerId?.email && <p className="text-slate-600">Email: {invoice.customerId.email}</p>}
          </div>

          <div>
            <p className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">Project Work Site</p>
            <p className="text-sm font-bold text-slate-900 mt-1">{invoice.projectId?.title}</p>
            <p className="text-slate-600 mt-1">
              {invoice.projectId?.siteAddress?.street ? `${invoice.projectId.siteAddress.street}, ` : ''}
              {invoice.projectId?.siteAddress?.area || 'Trichy'}, Trichy, Tamil Nadu
            </p>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="my-8 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-900 text-slate-900 uppercase font-bold tracking-wider">
                <th className="py-3 px-2 w-10">#</th>
                <th className="py-3 px-2">Milestone / Work Description</th>
                <th className="py-3 px-2 text-right">Qty</th>
                <th className="py-3 px-2 text-right">Rate</th>
                <th className="py-3 px-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {invoice.lineItems?.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="py-3 px-2 font-bold text-slate-400">{idx + 1}</td>
                  <td className="py-3 px-2">
                    <div className="font-bold text-slate-900 text-sm">{item.description}</div>
                  </td>
                  <td className="py-3 px-2 text-right font-medium">
                    {item.quantity} {item.unit || 'Milestone'}
                  </td>
                  <td className="py-3 px-2 text-right font-medium">{formatINR(item.unitPrice)}</td>
                  <td className="py-3 px-2 text-right font-bold text-slate-900">{formatINR(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Financial Summary */}
        <div className="flex flex-col sm:flex-row justify-between items-start my-8 gap-8 border-t border-slate-200 pt-6">
          {/* Bank / UPI Details */}
          <div className="text-xs text-slate-600 max-w-sm space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <p className="font-bold uppercase tracking-wider text-slate-900 text-[10px]">Bank Transfer Details</p>
            <p>Bank: <span className="font-semibold text-slate-800">{settings?.bankDetails?.bankName}</span></p>
            <p>A/C Name: <span className="font-semibold text-slate-800">{settings?.bankDetails?.accountHolder}</span></p>
            <p>A/C No: <span className="font-semibold text-slate-800">{settings?.bankDetails?.accountNumber}</span></p>
            <p>IFSC: <span className="font-semibold text-slate-800">{settings?.bankDetails?.ifscCode}</span></p>
            <p>UPI ID: <span className="font-bold text-brand-700">{settings?.bankDetails?.upiId}</span></p>
          </div>

          {/* Totals */}
          <div className="w-full sm:w-72 space-y-2 text-xs">
            <div className="flex justify-between py-1 text-slate-600">
              <span>Subtotal:</span>
              <span className="font-bold text-slate-900">{formatINR(invoice.subtotal)}</span>
            </div>

            <div className="flex justify-between py-1 text-slate-600">
              <span>GST ({invoice.taxRatePercent || 18}%):</span>
              <span className="font-semibold text-slate-800">{formatINR(invoice.taxAmount)}</span>
            </div>

            <div className="flex justify-between py-2 border-t-2 border-slate-900 text-sm font-black text-slate-950">
              <span>Total Invoice Amount:</span>
              <span className="text-base text-brand-600">{formatINR(invoice.totalAmount)}</span>
            </div>

            <div className="flex justify-between py-1 text-emerald-700 font-bold">
              <span>Amount Paid:</span>
              <span>{formatINR(invoice.amountPaid)}</span>
            </div>

            <div className="flex justify-between py-2 border-t border-slate-200 text-sm font-black text-rose-600">
              <span>Balance Due:</span>
              <span>{formatINR(invoice.balanceDue)}</span>
            </div>
          </div>
        </div>

        {/* Payments History */}
        {payments.length > 0 && (
          <div className="my-6 pt-6 border-t border-slate-200">
            <h4 className="font-bold uppercase tracking-wider text-slate-900 text-xs mb-3">
              Payment Receipts Applied to this Invoice
            </h4>
            <div className="space-y-2">
              {payments.map((p) => (
                <div key={p._id} className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{p.paymentNumber}</span>
                    <span className="text-slate-500 ml-2">
                      {p.paymentMethod} • Ref: {p.transactionReference || 'N/A'} • {formatDate(p.date)}
                    </span>
                  </div>
                  <span className="font-bold text-emerald-800 text-sm">+{formatINR(p.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Terms */}
        <div className="my-6 pt-6 border-t border-slate-200 text-[11px] text-slate-500">
          <p className="font-bold uppercase tracking-wider text-slate-800 text-xs mb-1">Terms</p>
          <p>{invoice.terms || settings?.terms?.invoice}</p>
        </div>

        {/* Authorized Signatory */}
        <div className="pt-12 mt-8 border-t border-slate-100 text-right text-xs">
          <div className="h-12 border-b border-slate-300 w-48 ml-auto mb-2" />
          <p className="font-bold text-slate-900">{settings?.businessName || 'Trichy Royal Painting Contractors'}</p>
          <p className="text-[10px] text-slate-400">Authorized Signatory</p>
        </div>
      </div>

      {/* Collect Payment Modal */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title={`Collect Payment: ${invoice.invoiceNumber}`}
        subtitle={`Remaining balance due: ${formatINR(invoice.balanceDue)}`}
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Collection Amount (₹)"
              type="number"
              value={paymentForm.amount}
              onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
              required
            />
            <Input
              label="Payment Date"
              type="date"
              value={paymentForm.date}
              onChange={(e) => setPaymentForm({ ...paymentForm, date: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Payment Method"
              value={paymentForm.paymentMethod}
              onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
              options={['UPI / GPay', 'Bank Transfer (NEFT/IMPS)', 'Cash', 'Cheque']}
              required
            />
            <Input
              label="Transaction UTR / Reference #"
              placeholder="e.g. UPI Ref / Cheque No"
              value={paymentForm.transactionReference}
              onChange={(e) => setPaymentForm({ ...paymentForm, transactionReference: e.target.value })}
            />
          </div>

          <Input
            label="Notes"
            value={paymentForm.notes}
            onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsPaymentModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Apply Payment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
