import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CreditCard,
  Plus,
  Search,
  Printer,
  Calendar,
  AlertCircle,
  Coins,
  ArrowRight,
} from 'lucide-react';
import { invoicesApi, paymentsApi, projectsApi, customersApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { DataTable } from '../components/common/DataTable';
import { formatDate, formatINR } from '../utils/formatters';

export const InvoicesPage = () => {
  const [searchParams] = useSearchParams();
  const { addToast } = useNotification();

  const [invoices, setInvoices] = useState([]);
  const [projects, setProjects] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [overdueOnly, setOverdueOnly] = useState(false);

  // Modal 1: Create Invoice
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invoiceForm, setInvoiceForm] = useState({
    customerId: '',
    projectId: '',
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    description: 'Stage 1 Advance / Surface Preparation Milestone',
    amount: '120000',
    taxRatePercent: '18',
    notes: '',
  });

  // Modal 2: Record Payment
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'UPI / GPay',
    transactionReference: '',
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchInvoices = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await invoicesApi.list({
        page,
        limit: 20,
        search,
        status: statusFilter,
        overdueOnly,
      });
      setInvoices(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 20, total: 0 });
    } catch (err) {
      addToast(err.message || 'Failed to load invoices', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadDependencies = async () => {
    try {
      const [pRes, cRes] = await Promise.all([
        projectsApi.list({ limit: 100 }),
        customersApi.list({ limit: 100 }),
      ]);
      setProjects(pRes.data || []);
      setCustomers(cRes.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchInvoices(1);
    loadDependencies();
  }, [statusFilter, overdueOnly]);

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!invoiceForm.customerId || !invoiceForm.projectId) {
      addToast('Please select both a customer and project', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const amount = Number(invoiceForm.amount) || 0;
      await invoicesApi.create({
        customerId: invoiceForm.customerId,
        projectId: invoiceForm.projectId,
        dueDate: invoiceForm.dueDate,
        lineItems: [
          {
            description: invoiceForm.description,
            quantity: 1,
            unit: 'Milestone',
            unitPrice: amount,
            amount,
          },
        ],
        taxRatePercent: Number(invoiceForm.taxRatePercent) || 18,
        notes: invoiceForm.notes,
      });

      addToast('Invoice created and balance initialized');
      setIsInvoiceModalOpen(false);
      fetchInvoices(1);
    } catch (err) {
      addToast(err.message || 'Failed to create invoice', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenPaymentModal = (invoice) => {
    setSelectedInvoice(invoice);
    setPaymentForm({
      amount: invoice.balanceDue > 0 ? invoice.balanceDue : invoice.totalAmount,
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'UPI / GPay',
      transactionReference: '',
      notes: `Settlement for Invoice #${invoice.invoiceNumber}`,
    });
    setIsPaymentModalOpen(true);
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    setIsSubmitting(true);
    try {
      await paymentsApi.record({
        paymentType: 'Customer Inflow',
        customerId: selectedInvoice.customerId?._id || selectedInvoice.customerId,
        projectId: selectedInvoice.projectId?._id || selectedInvoice.projectId,
        invoiceId: selectedInvoice._id,
        amount: Number(paymentForm.amount),
        date: paymentForm.date,
        paymentMethod: paymentForm.paymentMethod,
        transactionReference: paymentForm.transactionReference,
        notes: paymentForm.notes,
      });

      addToast(`Payment of ₹${paymentForm.amount} collected and applied to Invoice #${selectedInvoice.invoiceNumber}`);
      setIsPaymentModalOpen(false);
      fetchInvoices(pagination.page);
    } catch (err) {
      addToast(err.message || 'Failed to record payment', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Invoice #',
      render: (inv) => (
        <div>
          <Link to={`/invoices/${inv._id}`} className="font-bold text-brand-600 hover:underline">
            {inv.invoiceNumber}
          </Link>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Issued: {formatDate(inv.issueDate)}
          </div>
        </div>
      ),
    },
    {
      header: 'Customer / Project',
      render: (inv) => (
        <div>
          <span className="font-bold text-slate-900 block">{inv.customerId?.name || 'Customer'}</span>
          <span className="text-xs text-slate-500">{inv.projectId?.title || 'Painting Site'}</span>
        </div>
      ),
    },
    {
      header: 'Due Date',
      render: (inv) => {
        const isPast = new Date(inv.dueDate) < new Date() && inv.balanceDue > 0;
        return (
          <div className={`text-xs ${isPast ? 'text-rose-600 font-bold' : 'text-slate-600'}`}>
            {formatDate(inv.dueDate)}
            {isPast && <span className="block text-[10px] text-rose-500">Overdue</span>}
          </div>
        );
      },
    },
    {
      header: 'Total Bill',
      render: (inv) => (
        <span className="font-bold text-slate-900 text-xs">
          {formatINR(inv.totalAmount)}
        </span>
      ),
    },
    {
      header: 'Amount Paid',
      render: (inv) => (
        <span className="text-xs font-semibold text-emerald-700">
          {formatINR(inv.amountPaid)}
        </span>
      ),
    },
    {
      header: 'Balance Due',
      render: (inv) => (
        <span className={`text-xs font-bold ${inv.balanceDue > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
          {formatINR(inv.balanceDue)}
        </span>
      ),
    },
    {
      header: 'Status',
      render: (inv) => <StatusBadge status={inv.status} />,
    },
    {
      header: 'Actions',
      render: (inv) => (
        <div className="flex items-center gap-2">
          {inv.balanceDue > 0 && (
            <button
              onClick={() => handleOpenPaymentModal(inv)}
              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-bold text-xs flex items-center gap-1 border border-emerald-200"
            >
              <Coins className="w-3.5 h-3.5 text-emerald-600" />
              <span>Collect</span>
            </button>
          )}
          <Link
            to={`/invoices/${inv._id}`}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            title="View & Print"
          >
            <Printer className="w-3.5 h-3.5" />
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Invoices, Collections & Payments
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Issue GST tax invoices to clients, log milestone payments, track overdue receivables, and print receipts
          </p>
        </div>

        <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsInvoiceModalOpen(true)}>
          Generate Invoice
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchInvoices(1);
          }}
          className="flex-1 min-w-[240px] flex items-center gap-2"
        >
          <Input
            placeholder="Search by invoice number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={Search}
          />
          <Button type="submit" variant="secondary" size="md">
            Search
          </Button>
        </form>

        <div className="w-48">
          <Select
            placeholder="All Statuses"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={['Issued', 'Partially Paid', 'Paid', 'Overdue', 'Draft', 'Cancelled']}
          />
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={overdueOnly}
            onChange={(e) => setOverdueOnly(e.target.checked)}
            className="w-4 h-4 text-rose-600 rounded border-slate-300 focus:ring-rose-500"
          />
          <span className="text-rose-700 font-bold">Overdue Invoices Only</span>
        </label>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={invoices}
        isLoading={isLoading}
        pagination={pagination}
        onPageChange={(p) => fetchInvoices(p)}
        emptyMessage="No customer invoices found."
      />

      {/* Generate Invoice Modal */}
      <Modal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        title="Generate Milestone Tax Invoice"
        subtitle="Prepare GST billing document for customer milestone collection"
      >
        <form onSubmit={handleCreateInvoice} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Customer <span className="text-rose-500">*</span>
              </label>
              <select
                value={invoiceForm.customerId}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, customerId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-800 bg-white"
                required
              >
                <option value="">Select Customer...</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Project Site <span className="text-rose-500">*</span>
              </label>
              <select
                value={invoiceForm.projectId}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, projectId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-800 bg-white"
                required
              >
                <option value="">Select Project Site...</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title} ({p.siteAddress?.area || 'Trichy'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Input
            label="Milestone Billing Description"
            placeholder="e.g. Stage 2 Primer & First Coat Milestone (50%)"
            value={invoiceForm.description}
            onChange={(e) => setInvoiceForm({ ...invoiceForm, description: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Milestone Amount (₹)"
              type="number"
              placeholder="e.g. 120000"
              value={invoiceForm.amount}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, amount: e.target.value })}
              required
            />
            <Input
              label="GST Tax Rate (%)"
              type="number"
              value={invoiceForm.taxRatePercent}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, taxRatePercent: e.target.value })}
              required
            />
            <Input
              label="Payment Due Date"
              type="date"
              value={invoiceForm.dueDate}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })}
              required
            />
          </div>

          <Input
            label="Special Billing Notes"
            placeholder="e.g. Please transfer to SBI account or scan UPI QR code on invoice..."
            value={invoiceForm.notes}
            onChange={(e) => setInvoiceForm({ ...invoiceForm, notes: e.target.value })}
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsInvoiceModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Issue Invoice
            </Button>
          </div>
        </form>
      </Modal>

      {/* Collect Payment Modal */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title={`Collect Payment: Invoice #${selectedInvoice?.invoiceNumber}`}
        subtitle={`Remaining balance due: ${formatINR(selectedInvoice?.balanceDue)}`}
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
              label="Receipt Date"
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
              placeholder="e.g. UPI Ref ID / Cheque No"
              value={paymentForm.transactionReference}
              onChange={(e) => setPaymentForm({ ...paymentForm, transactionReference: e.target.value })}
            />
          </div>

          <Input
            label="Payment Notes"
            value={paymentForm.notes}
            onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsPaymentModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Verify & Apply Payment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
