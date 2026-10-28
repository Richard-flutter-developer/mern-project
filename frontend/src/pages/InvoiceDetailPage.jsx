import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Printer,
  Coins,
  CheckCircle,
  Clock,
  Building,
  Calendar,
  CreditCard,
  Paintbrush,
  MapPin,
  Phone,
  Mail,
  Edit2,
  Trash2,
  Share2,
} from 'lucide-react';
import { invoicesApi, paymentsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { PageHeader } from '../components/common/PageHeader';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { formatDate, formatDateTime, formatINR, formatPhone } from '../utils/formatters';

export const InvoiceDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const { hasRole } = useAuth();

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

  // Edit Invoice Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    dueDate: '',
    notes: '',
    termsAndConditions: '',
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchInvoice = async () => {
    setIsLoading(true);
    try {
      const res = await invoicesApi.getById(id);
      setData(res.data);
      const inv = res.data?.invoice;
      if (inv) {
        setPaymentForm((prev) => ({
          ...prev,
          amount:
            inv.balanceDue > 0
              ? inv.balanceDue
              : inv.totalAmount,
        }));
        setEditForm({
          dueDate: inv.dueDate ? new Date(inv.dueDate).toISOString().split('T')[0] : '',
          notes: inv.notes || '',
          termsAndConditions: inv.termsAndConditions || '',
        });
      }
    } catch (err) {
      addToast(err.message || 'Failed to load invoice', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateInvoice = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      await invoicesApi.update(id, {
        dueDate: editForm.dueDate || undefined,
        notes: editForm.notes,
        termsAndConditions: editForm.termsAndConditions,
      });
      addToast('Tax invoice details updated successfully');
      setIsEditModalOpen(false);
      fetchInvoice();
    } catch (err) {
      addToast(err.message || 'Failed to update invoice', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteInvoice = async () => {
    if (!window.confirm(`Are you sure you want to permanently delete invoice ${data?.invoice?.invoiceNumber}?`)) {
      return;
    }
    setIsDeleting(true);
    try {
      await invoicesApi.delete(id);
      addToast('Invoice deleted successfully');
      navigate('/invoices');
    } catch (err) {
      addToast(err.message || 'Failed to delete invoice', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleShareWhatsApp = () => {
    let clean = (customer?.phone || '').replace(/[^\d]/g, '');
    if (clean.length === 10) clean = '91' + clean;

    const upiLink = `upi://pay?pa=trichypainting@okhdfcbank&pn=Trichy%20Royal%20Painting&am=${balanceDue}&cu=INR&tn=Invoice_${invoice?.invoiceNumber}`;

    const text = `🎨 *Trichy Royal Painting Contractors*
*Milestone Billing Invoice:* ${invoice?.invoiceNumber}

Vanakkam ${customer?.name || 'Sir/Madam'},
Here is your milestone payment summary for: *${project?.title || 'Painting Contract'}*.

📋 *Invoice Breakdown:*
• Invoice Amount: ${formatINR(invoice?.subtotal || invoice?.totalAmount)}
• Total Invoice: *${formatINR(invoice?.totalAmount || invoice?.subtotal)}*
• Paid to date: ${formatINR(invoice?.paidAmount || 0)}
───────────────
*Balance Due:* *${formatINR(balanceDue)}*
*Due Date:* ${formatDate(invoice?.dueDate)}
───────────────

💳 *Instant UPI Payment:*
• UPI VPA: trichypainting@okhdfcbank
• Pay Direct Link: ${upiLink}

Thank you for choosing Trichy Royal Painting Contractors!
Helpline: +91 98424 56789`;

    window.open(`https://wa.me/${clean}?text=${encodeURIComponent(text)}`, '_blank');
  };

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await paymentsApi.record({
        invoiceId: id,
        amount: Number(paymentForm.amount) || 0,
        paymentDate: paymentForm.date,
        paymentMethod: paymentForm.paymentMethod,
        transactionReference: paymentForm.transactionReference,
        notes: paymentForm.notes,
      });

      addToast('Client payment recorded successfully');
      setIsPaymentModalOpen(false);
      fetchInvoice();
    } catch (err) {
      addToast(err.message || 'Failed to record payment', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <LoadingSpinner
        label="Rendering formal GST tax invoice..."
        size="lg"
        className="min-h-[60vh]"
      />
    );
  }

  const { invoice, customer, project, payments = [] } = data || {};

  if (!invoice) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12">
        <p className="text-slate-800 font-bold text-sm">Invoice Not Found</p>
        <Link to="/invoices" className="inline-block mt-4">
          <Button variant="outline" size="sm" icon={ArrowLeft}>
            Back to Invoices
          </Button>
        </Link>
      </div>
    );
  }

  const balanceDue = invoice.balanceDue ?? (invoice.totalAmount - (invoice.paidAmount || 0));

  return (
    <div className="space-y-6">
      {/* Top Header - Hidden in Print */}
      <div className="no-print">
        <PageHeader
          title={invoice.invoiceNumber}
          subtitle={`Milestone Tax Invoice for ${customer?.name || 'Customer'} • Issued on ${formatDate(invoice.createdAt)}`}
          breadcrumbs={[{ label: 'Invoices', to: '/invoices' }, { label: invoice.invoiceNumber }]}
          badge={<StatusBadge status={invoice.status} size="sm" />}
          actions={
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={Printer}
                onClick={() => window.print()}
              >
                Print / PDF
              </Button>

              <Button
                variant="outline"
                size="sm"
                className="text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                icon={Share2}
                onClick={handleShareWhatsApp}
              >
                WhatsApp Invoice
              </Button>

              {hasRole('owner', 'accountant') && (
                <Button
                  variant="outline"
                  size="sm"
                  icon={Edit2}
                  onClick={() => setIsEditModalOpen(true)}
                >
                  Edit Invoice
                </Button>
              )}

              {hasRole('owner', 'accountant') && balanceDue > 0 && (
                <Button
                  variant="primary"
                  size="sm"
                  icon={Coins}
                  onClick={() => setIsPaymentModalOpen(true)}
                >
                  Record Payment
                </Button>
              )}

              {hasRole('owner', 'accountant') && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                  icon={Trash2}
                  isLoading={isDeleting}
                  onClick={handleDeleteInvoice}
                >
                  Delete
                </Button>
              )}
            </div>
          }
        />
      </div>

      {/* Formal Printable GST Tax Invoice Document */}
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
                  Milestone Billing Invoice / Bill of Supply (Tax-Free)
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-3 leading-relaxed max-w-md">
              No. 42, 10th Cross East, Thillai Nagar, Tiruchirappalli – 620018, Tamil Nadu
              <br />
              Phone: +91 98424 56789 • Email: billing@trichypainting.in
            </p>
          </div>

          <div className="text-left sm:text-right bg-slate-50 p-4 rounded-xl border border-slate-100 sm:min-w-[200px]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Original For Recipient
            </span>
            <p className="text-lg font-bold text-slate-900 mt-0.5">
              {invoice.invoiceNumber}
            </p>
            <div className="text-xs text-slate-600 mt-2 space-y-0.5">
              <p>Invoice Date: {formatDate(invoice.createdAt)}</p>
              <p>Payment Due: {formatDate(invoice.dueDate)}</p>
            </div>
          </div>
        </div>

        {/* Client & Contract Context */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-slate-200 text-xs">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Billed To Customer
            </p>
            <p className="text-sm font-bold text-slate-900">{customer?.name || 'Customer'}</p>
            <p className="text-slate-600 mt-0.5">{formatPhone(customer?.phone)}</p>
            {customer?.email && <p className="text-slate-500">{customer.email}</p>}
            <p className="text-slate-600 mt-1">
              {customer?.address?.street ? `${customer.address.street}, ` : ''}
              {customer?.address?.area || 'Trichy'}
            </p>
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Painting Contract Site
            </p>
            <p className="text-sm font-bold text-slate-900">{project?.title || 'Painting Site'}</p>
            <p className="text-slate-600 mt-0.5">
              Contract Ref: {project?.projectNumber || 'PRJ-XXXX'}
            </p>
            <p className="text-slate-500">
              Site: {project?.siteAddress?.area || 'Trichy, Tamil Nadu'}
            </p>
          </div>
        </div>

        {/* Milestone Schedule Table */}
        <div className="py-6">
          <table className="w-full text-left text-xs border border-neutral-200">
            <thead className="bg-[#18191B] text-[11px] font-bold text-white uppercase tracking-wider border-b border-neutral-800">
              <tr>
                <th className="px-3.5 py-3 w-14 text-center text-white font-bold">S.No</th>
                <th className="px-4 py-3 text-white font-bold">Milestone Description & Work Scope</th>
                <th className="px-4 py-3 text-right text-white font-bold">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(invoice.items || []).map((item, idx) => (
                <tr key={idx}>
                  <td className="px-3.5 py-3 text-center text-slate-400 font-semibold">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{item.description}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900">
                    {formatINR(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals & Bank Account Details */}
        <div className="flex flex-col sm:flex-row justify-between gap-6 pt-4 border-t border-slate-200 text-xs">
          {/* Bank Transfer Details */}
          <div className="flex-1 space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Bank Payment Instructions
            </p>
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-slate-700 leading-relaxed text-[11px]">
              <p><strong>Bank:</strong> HDFC Bank, Thillai Nagar Branch, Trichy</p>
              <p><strong>Account Name:</strong> Trichy Royal Painting Contractors</p>
              <p><strong>Current A/C No:</strong> 50200012345678</p>
              <p><strong>IFSC Code:</strong> HDFC0001234</p>
              <p className="mt-1 text-slate-500">GPay / PhonePe: +91 98424 56789 (trichypainting@hdfcbank)</p>
            </div>
          </div>

          {/* Totals Summary */}
          <div className="sm:w-72 bg-slate-50 p-4 rounded-xl border border-slate-200/90 space-y-2">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span className="font-semibold text-slate-900">
                {formatINR(invoice.subtotal || invoice.totalAmount)}
              </span>
            </div>

            <div className="flex justify-between text-neutral-500 text-[11px]">
              <span>Tax (GST):</span>
              <span className="font-semibold text-emerald-600">Tax-Free (0%)</span>
            </div>

            <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
              <span>Invoice Total:</span>
              <span className="text-slate-900">{formatINR(invoice.totalAmount || invoice.subtotal)}</span>
            </div>

            <div className="flex justify-between text-xs font-semibold text-emerald-700">
              <span>Amount Paid:</span>
              <span>{formatINR(invoice.paidAmount || 0)}</span>
            </div>

            <div className="flex justify-between text-sm font-bold pt-1.5 border-t border-slate-300">
              <span className={balanceDue > 0 ? 'text-amber-800' : 'text-emerald-800'}>
                Balance Due:
              </span>
              <span className={balanceDue > 0 ? 'text-amber-800' : 'text-emerald-800'}>
                {formatINR(balanceDue)}
              </span>
            </div>
          </div>
        </div>

        {/* Payment History Log */}
        {payments.length > 0 && (
          <div className="mt-8 pt-6 border-t border-slate-200 text-xs">
            <h4 className="font-bold text-slate-900 uppercase tracking-wide mb-3">
              Payment Receipts Applied to this Invoice
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-neutral-200">
                <thead className="bg-[#18191B] text-[10px] font-bold text-white uppercase tracking-wider border-b border-neutral-800">
                  <tr>
                    <th className="px-3 py-2.5 text-center text-white font-bold w-14">S.No</th>
                    <th className="px-3 py-2.5 text-white font-bold">Receipt #</th>
                    <th className="px-3 py-2.5 text-white font-bold">Date</th>
                    <th className="px-3 py-2.5 text-white font-bold">Channel</th>
                    <th className="px-3 py-2.5 text-white font-bold">Transaction Ref</th>
                    <th className="px-3 py-2.5 text-right text-white font-bold">Amount Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p, idx) => (
                    <tr key={p._id}>
                      <td className="px-3 py-2 text-center font-mono text-neutral-500 font-semibold text-[11px] w-14">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-2 font-bold text-slate-800">
                        {p.paymentNumber}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {formatDate(p.paymentDate)}
                      </td>
                      <td className="px-3 py-2 text-slate-700">{p.paymentMethod}</td>
                      <td className="px-3 py-2 text-slate-500">
                        {p.transactionReference || 'Cash Receipt'}
                      </td>
                      <td className="px-3 py-2 text-right font-bold text-emerald-700">
                        {formatINR(p.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Collect Payment Modal */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        maxWidth="max-w-md"
        title="Record Payment Receipt"
        subtitle={`Apply client payment to Invoice ${invoice.invoiceNumber}`}
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <Input
            label="Amount Received (₹)"
            type="number"
            value={paymentForm.amount}
            onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Payment Channel"
              value={paymentForm.paymentMethod}
              onChange={(e) =>
                setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })
              }
              options={['UPI / GPay', 'Cash', 'Bank Transfer (NEFT/IMPS)', 'Cheque']}
            />
            <Input
              label="Payment Date"
              type="date"
              value={paymentForm.date}
              onChange={(e) => setPaymentForm({ ...paymentForm, date: e.target.value })}
              required
            />
          </div>

          <Input
            label="Transaction Reference / Cheque No."
            placeholder="e.g. UPI 4209124019"
            value={paymentForm.transactionReference}
            onChange={(e) =>
              setPaymentForm({ ...paymentForm, transactionReference: e.target.value })
            }
          />

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsPaymentModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              Apply Payment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Invoice Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        maxWidth="max-w-md"
        title="Edit Tax Invoice Details"
        subtitle={`Update due date and billing remarks for ${invoice.invoiceNumber}`}
      >
        <form onSubmit={handleUpdateInvoice} className="space-y-4">
          <Input
            label="Payment Due Date"
            type="date"
            value={editForm.dueDate}
            onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Invoice Remarks / Bank Transfer Notes
            </label>
            <textarea
              rows={3}
              value={editForm.notes}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
              placeholder="e.g. Please transfer via NEFT/IMPS with Invoice number as reference..."
              className="w-full text-xs rounded-xl border border-slate-200/90 p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Terms & Conditions
            </label>
            <textarea
              rows={3}
              value={editForm.termsAndConditions}
              onChange={(e) => setEditForm({ ...editForm, termsAndConditions: e.target.value })}
              placeholder="e.g. Interest @ 18% p.a. applicable on overdue balance after due date..."
              className="w-full text-xs rounded-xl border border-slate-200/90 p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isUpdating}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
