import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Plus,
  Coins,
  ArrowRight,
  Eye,
  AlertCircle,
  Building,
  Edit2,
  Trash2,
} from 'lucide-react';
import { invoicesApi, paymentsApi, projectsApi, customersApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { ActionMenu } from '../components/common/ActionMenu';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { DataTable } from '../components/common/DataTable';
import { PageHeader } from '../components/common/PageHeader';
import { FilterBar } from '../components/common/FilterBar';
import { formatDate, formatINR } from '../utils/formatters';

export const InvoicesPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const { hasRole } = useAuth();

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

  // Modal 3: Edit Invoice
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [isEditInvoiceModalOpen, setIsEditInvoiceModalOpen] = useState(false);
  const [isUpdatingInvoice, setIsUpdatingInvoice] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState(null);
  const [editInvoiceForm, setEditInvoiceForm] = useState({
    dueDate: '',
    status: 'Sent',
    notes: '',
    termsAndConditions: '',
  });

  const openEditInvoiceModal = (inv) => {
    setEditingInvoice(inv);
    setEditInvoiceForm({
      dueDate: inv.dueDate ? new Date(inv.dueDate).toISOString().split('T')[0] : '',
      status: inv.status || 'Sent',
      notes: inv.notes || '',
      termsAndConditions: inv.termsAndConditions || '',
    });
    setIsEditInvoiceModalOpen(true);
  };

  const handleUpdateInvoice = async (e) => {
    e.preventDefault();
    if (!editingInvoice) return;
    setIsUpdatingInvoice(true);
    try {
      await invoicesApi.update(editingInvoice._id, {
        dueDate: editInvoiceForm.dueDate,
        status: editInvoiceForm.status,
        notes: editInvoiceForm.notes,
        termsAndConditions: editInvoiceForm.termsAndConditions,
      });
      addToast(`Invoice ${editingInvoice.invoiceNumber} updated successfully`);
      setIsEditInvoiceModalOpen(false);
      setEditingInvoice(null);
      fetchInvoices(pagination.page || 1);
    } catch (err) {
      addToast(err.message || 'Failed to update invoice', 'error');
    } finally {
      setIsUpdatingInvoice(false);
    }
  };

  const handleDeleteInvoice = async (inv) => {
    if (!window.confirm(`Are you sure you want to delete invoice ${inv.invoiceNumber} (₹${inv.totalAmount})?`)) {
      return;
    }
    setIsDeletingId(inv._id);
    try {
      await invoicesApi.delete(inv._id);
      addToast(`Invoice ${inv.invoiceNumber} deleted successfully`);
      fetchInvoices(pagination.page || 1);
    } catch (err) {
      addToast(err.message || 'Failed to delete invoice', 'error');
    } finally {
      setIsDeletingId(null);
    }
  };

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
    if (!invoiceForm.customerId) {
      addToast('Please select a customer', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const subtotal = Number(invoiceForm.amount) || 0;
      const taxRate = Number(invoiceForm.taxRatePercent) || 18;
      const taxAmount = (subtotal * taxRate) / 100;
      const totalAmount = subtotal + taxAmount;

      await invoicesApi.create({
        customerId: invoiceForm.customerId,
        projectId: invoiceForm.projectId || undefined,
        dueDate: invoiceForm.dueDate,
        items: [
          {
            description: invoiceForm.description,
            amount: subtotal,
          },
        ],
        subtotal,
        taxAmount,
        totalAmount,
        notes: invoiceForm.notes,
      });

      addToast('Milestone tax invoice issued');
      setIsInvoiceModalOpen(false);
      fetchInvoices(1);
    } catch (err) {
      addToast(err.message || 'Failed to issue invoice', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openPaymentModal = (invoice) => {
    setSelectedInvoice(invoice);
    setPaymentForm({
      amount: String(invoice.balanceDue > 0 ? invoice.balanceDue : invoice.totalAmount),
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'UPI / GPay',
      transactionReference: '',
      notes: '',
    });
    setIsPaymentModalOpen(true);
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    setIsSubmitting(true);
    try {
      await paymentsApi.record({
        invoiceId: selectedInvoice._id,
        amount: Number(paymentForm.amount) || 0,
        paymentDate: paymentForm.date,
        paymentMethod: paymentForm.paymentMethod,
        transactionReference: paymentForm.transactionReference,
        notes: paymentForm.notes,
      });

      addToast('Client payment recorded and applied to invoice');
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
      header: 'Invoice # & Description',
      render: (inv) => (
        <div>
          <Link
            to={`/invoices/${inv._id}`}
            className="font-bold text-slate-900 hover:text-brand-600 transition-colors inline-flex items-center gap-1 group/inv"
            title="Click to view tax invoice details & printable copy"
          >
            <span className="group-hover/inv:underline">{inv.invoiceNumber}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover/inv:text-brand-600 group-hover/inv:translate-x-0.5 transition-all shrink-0" />
          </Link>
          <div className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[240px]">
            {inv.items?.[0]?.description || 'Milestone Stage Payment'}
          </div>
        </div>
      ),
    },
    {
      header: 'Customer & Site',
      render: (inv) => (
        <div>
          <div className="font-semibold text-slate-800 text-xs">
            {inv.customerId?.name || 'Customer'}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {inv.projectId?.title || 'Contract Site'}
          </div>
        </div>
      ),
    },
    {
      header: 'Status',
      render: (inv) => <StatusBadge status={inv.status} size="xs" />,
    },
    {
      header: 'Total Billed',
      align: 'right',
      render: (inv) => (
        <span className="font-bold text-slate-900 text-xs">
          {formatINR(inv.totalAmount)}
        </span>
      ),
    },
    {
      header: 'Balance Due',
      align: 'right',
      render: (inv) => {
        const bal = inv.balanceDue ?? (inv.totalAmount - (inv.paidAmount || 0));
        return (
          <span
            className={`font-bold text-xs ${
              bal > 0 ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {formatINR(bal)}
          </span>
        );
      },
    },
    {
      header: 'Due Date',
      render: (inv) => {
        const isPast =
          inv.status !== 'Paid' &&
          new Date(inv.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));
        return (
          <div className={isPast ? 'text-rose-600 font-bold text-xs' : 'text-slate-600 text-xs'}>
            {formatDate(inv.dueDate)}
            {isPast && <span className="block text-[10px] text-rose-500">Overdue</span>}
          </div>
        );
      },
    },
    {
      header: 'Action',
      align: 'right',
      render: (inv) => {
        const bal = inv.balanceDue ?? (inv.totalAmount - (inv.paidAmount || 0));
        const menuItems = [
          {
            label: 'View / Print Invoice',
            icon: Eye,
            onClick: () => navigate(`/invoices/${inv._id}`),
          },
        ];

        if (bal > 0) {
          menuItems.push({
            label: 'Collect Payment',
            icon: Coins,
            onClick: () => openPaymentModal(inv),
          });
        }

        if (hasRole('owner', 'accountant')) {
          menuItems.push({
            label: 'Edit Invoice',
            icon: Edit2,
            onClick: () => openEditInvoiceModal(inv),
          });
        }

        if (hasRole('owner')) {
          menuItems.push(
            { divider: true },
            {
              label: isDeletingId === inv._id ? 'Deleting...' : 'Delete Invoice',
              icon: Trash2,
              variant: 'danger',
              disabled: isDeletingId === inv._id,
              onClick: () => handleDeleteInvoice(inv),
            }
          );
        }

        return (
          <div className="flex items-center justify-end">
            <ActionMenu items={menuItems} />
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing, Invoices & Client Receipts"
        subtitle="Generate milestone billing invoices, collect GPay/NEFT client receipts, and manage outstanding receivable balances."
        breadcrumbs={[{ label: 'Invoices' }]}
        actions={
          hasRole('owner', 'accountant') && (
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => setIsInvoiceModalOpen(true)}
            >
              Issue Invoice
            </Button>
          )
        }
      />

      <FilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          if (val === '') fetchInvoices(1);
        }}
        searchPlaceholder="Search invoice # or customer..."
        statusFilter={statusFilter}
        onStatusChange={(val) => setStatusFilter(val === 'all' ? '' : val)}
        statusOptions={[
          { label: 'All Invoices', value: 'all' },
          { label: 'Unpaid', value: 'Issued' },
          { label: 'Partially Paid', value: 'Partially Paid' },
          { label: 'Paid in Full', value: 'Paid' },
        ]}
        onReset={() => {
          setSearch('');
          setStatusFilter('');
          setOverdueOnly(false);
          fetchInvoices(1);
        }}
      >
        <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer ml-1 select-none">
          <input
            type="checkbox"
            checked={overdueOnly}
            onChange={(e) => setOverdueOnly(e.target.checked)}
            className="rounded text-neutral-900 focus:ring-neutral-900/20"
          />
          <span className="font-semibold text-rose-600">Overdue Payments</span>
        </label>
      </FilterBar>

      <DataTable
        columns={columns}
        data={invoices}
        isLoading={isLoading}
        emptyMessage="No billing invoices found"
        emptySubtext="Issue your first milestone billing invoice using the button above."
        pagination={pagination}
        onPageChange={(page) => fetchInvoices(page)}
        onRowClick={(inv) => navigate(`/invoices/${inv._id}`)}
      />

      {/* Modal 1: Create Milestone Invoice */}
      <Modal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        maxWidth="max-w-lg"
        title="Issue Milestone Billing Invoice"
        subtitle="Generate milestone billing invoice against painting project stage (Tax-Free • No GST)"
      >
        <form onSubmit={handleCreateInvoice} className="space-y-4">
          <Select
            label="Select Customer"
            value={invoiceForm.customerId}
            onChange={(e) => setInvoiceForm({ ...invoiceForm, customerId: e.target.value })}
            required
          >
            <option value="">Choose client...</option>
            {customers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.phone})
              </option>
            ))}
          </Select>

          <Select
            label="Associated Project Site"
            value={invoiceForm.projectId}
            onChange={(e) => setInvoiceForm({ ...invoiceForm, projectId: e.target.value })}
          >
            <option value="">Select contract site...</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title} ({p.siteAddress?.area || 'Trichy'})
              </option>
            ))}
          </Select>

          <Input
            label="Milestone Billing Description"
            placeholder="e.g. Stage 1 Advance (40%) on commencement"
            value={invoiceForm.description}
            onChange={(e) => setInvoiceForm({ ...invoiceForm, description: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Invoice Amount (₹)"
              type="number"
              placeholder="e.g. 100000"
              value={invoiceForm.amount}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, amount: e.target.value })}
              required
            />
            <Input
              label="Due Date"
              type="date"
              value={invoiceForm.dueDate}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })}
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsInvoiceModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              Issue Invoice
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Collect Payment */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        maxWidth="max-w-md"
        title="Record Client Payment Receipt"
        subtitle={`Apply payment to Invoice ${selectedInvoice?.invoiceNumber}`}
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <Input
            label="Payment Amount Received (₹)"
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
            label="Transaction Ref / Cheque No."
            placeholder="e.g. UPI Ref 3284910284"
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
              Verify & Record Payment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal 3: Edit Invoice */}
      {editingInvoice && (
        <Modal
          isOpen={isEditInvoiceModalOpen}
          onClose={() => {
            setIsEditInvoiceModalOpen(false);
            setEditingInvoice(null);
          }}
          maxWidth="max-w-md"
          title={`Edit Invoice: ${editingInvoice.invoiceNumber}`}
          subtitle="Update invoice due date, settlement status, or billing notes"
        >
          <form onSubmit={handleUpdateInvoice} className="space-y-4">
            <Input
              label="Due Date"
              type="date"
              value={editInvoiceForm.dueDate}
              onChange={(e) =>
                setEditInvoiceForm({ ...editInvoiceForm, dueDate: e.target.value })
              }
              required
            />

            <Select
              label="Invoice Status"
              value={editInvoiceForm.status}
              onChange={(e) =>
                setEditInvoiceForm({ ...editInvoiceForm, status: e.target.value })
              }
              options={['Draft', 'Sent', 'Partially Paid', 'Paid', 'Overdue', 'Cancelled']}
              required
            />

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Invoice Notes / Payment Instructions
              </label>
              <textarea
                rows={2}
                value={editInvoiceForm.notes}
                onChange={(e) =>
                  setEditInvoiceForm({ ...editInvoiceForm, notes: e.target.value })
                }
                className="w-full text-xs rounded-xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Terms and Conditions
              </label>
              <textarea
                rows={2}
                value={editInvoiceForm.termsAndConditions}
                onChange={(e) =>
                  setEditInvoiceForm({
                    ...editInvoiceForm,
                    termsAndConditions: e.target.value,
                  })
                }
                className="w-full text-xs rounded-xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsEditInvoiceModalOpen(false);
                  setEditingInvoice(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={isUpdatingInvoice}>
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
