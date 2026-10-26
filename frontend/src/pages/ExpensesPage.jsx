import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Receipt,
  Plus,
  Search,
  CheckCircle,
  XCircle,
  Filter,
  DollarSign,
  TrendingDown,
} from 'lucide-react';
import { expensesApi, projectsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { DataTable } from '../components/common/DataTable';
import { formatDate, formatINR } from '../utils/formatters';

const EXPENSE_CATEGORIES = [
  'Materials',
  'Labor Wages',
  'Equipment & Scaffolding Rental',
  'Transport & Fuel',
  'Food & Refreshments',
  'Site Utilities',
  'Marketing & Sales',
  'Office & Admin',
  'Miscellaneous',
];

const PAYMENT_METHODS = [
  'UPI / GPay',
  'Cash',
  'Bank Transfer (NEFT/IMPS)',
  'Cheque',
];

export const ExpensesPage = () => {
  const [searchParams] = useSearchParams();
  const { addToast } = useNotification();
  const { hasRole } = useAuth();

  const [expenses, setExpenses] = useState([]);
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0 });
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState(searchParams.get('projectId') || '');
  const [approvalFilter, setApprovalFilter] = useState('');
  const [search, setSearch] = useState('');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    projectId: searchParams.get('projectId') || '',
    category: 'Materials',
    amount: '',
    payee: '',
    paymentMethod: 'UPI / GPay',
    referenceNumber: '',
    notes: '',
  });

  const fetchExpenses = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await expensesApi.list({
        page,
        limit: 25,
        category: categoryFilter,
        projectId: projectFilter,
        approvalStatus: approvalFilter,
        search,
      });
      setExpenses(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 25, total: 0 });
    } catch (err) {
      addToast(err.message || 'Failed to load expenses', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadProjects = async () => {
    try {
      const res = await projectsApi.list({ limit: 100 });
      setProjects(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchExpenses(1);
    loadProjects();
  }, [categoryFilter, projectFilter, approvalFilter]);

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await expensesApi.create({
        ...formData,
        amount: Number(formData.amount),
        projectId: formData.projectId || undefined,
      });
      addToast('Expense recorded successfully');
      setIsModalOpen(false);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        projectId: '',
        category: 'Materials',
        amount: '',
        payee: '',
        paymentMethod: 'UPI / GPay',
        referenceNumber: '',
        notes: '',
      });
      fetchExpenses(1);
    } catch (err) {
      addToast(err.message || 'Failed to record expense', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApprove = async (id, approvalStatus) => {
    try {
      await expensesApi.update(id, { approvalStatus });
      addToast(`Expense marked as ${approvalStatus}`);
      fetchExpenses(pagination.page);
    } catch (err) {
      addToast(err.message || 'Failed to update expense approval', 'error');
    }
  };

  const columns = [
    {
      header: 'Date & Category',
      render: (e) => (
        <div>
          <span className="font-bold text-slate-900">{formatDate(e.date)}</span>
          <div className="text-xs text-brand-700 font-semibold mt-0.5">{e.category}</div>
        </div>
      ),
    },
    {
      header: 'Payee / Supplier',
      render: (e) => (
        <div className="text-xs">
          <span className="font-bold text-slate-900 block">{e.payee}</span>
          <span className="text-slate-400">Ref: {e.referenceNumber || 'N/A'}</span>
        </div>
      ),
    },
    {
      header: 'Site Attribution',
      render: (e) => (
        <span className="text-xs text-slate-700">
          {e.projectId?.title || 'General Contractor Overhead'}
        </span>
      ),
    },
    {
      header: 'Payment Method',
      accessor: 'paymentMethod',
      cellClassName: 'text-xs text-slate-600',
    },
    {
      header: 'Amount',
      render: (e) => (
        <span className="font-black text-sm text-slate-950">{formatINR(e.amount)}</span>
      ),
    },
    {
      header: 'Approval',
      render: (e) => <StatusBadge status={e.approvalStatus} />,
    },
    {
      header: 'Action',
      render: (e) => (
        <div>
          {hasRole('owner') && e.approvalStatus === 'Pending Approval' ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleApprove(e._id, 'Approved')}
                className="px-2 py-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-[11px]"
              >
                Approve
              </button>
              <button
                onClick={() => handleApprove(e._id, 'Rejected')}
                className="px-2 py-1 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-[11px]"
              >
                Reject
              </button>
            </div>
          ) : (
            <span className="text-xs text-slate-400">—</span>
          )}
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
            Expenses & Outflow Accounting
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track site material purchases, daily labor wage disbursements, equipment rentals, and overheads
          </p>
        </div>

        <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsModalOpen(true)}>
          Record Expense
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchExpenses(1);
          }}
          className="flex-1 min-w-[240px] flex items-center gap-2"
        >
          <Input
            placeholder="Search payee or voucher reference..."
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
            placeholder="All Categories"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={EXPENSE_CATEGORIES}
          />
        </div>

        <div className="w-52">
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-800 bg-white"
          >
            <option value="">All Project Sites</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        <div className="w-40">
          <Select
            placeholder="All Approvals"
            value={approvalFilter}
            onChange={(e) => setApprovalFilter(e.target.value)}
            options={['Pending Approval', 'Approved', 'Rejected']}
          />
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={expenses}
        isLoading={isLoading}
        pagination={pagination}
        onPageChange={(p) => fetchExpenses(p)}
        emptyMessage="No expenses found matching filters."
      />

      {/* Record Expense Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Project / Business Expense"
        subtitle="Log bill payment, wage disbursement, or material purchase voucher"
      >
        <form onSubmit={handleCreateExpense} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Expense Date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
            <Input
              label="Amount (₹)"
              type="number"
              placeholder="e.g. 15000"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Expense Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              options={EXPENSE_CATEGORIES}
              required
            />
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Related Painting Project Site
              </label>
              <select
                value={formData.projectId}
                onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-800 bg-white"
              >
                <option value="">General Overhead / Godown</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title} ({p.siteAddress?.area || 'Trichy'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Payee / Supplier Name"
              placeholder="e.g. Asian Paints Dealership / Tempo Rental"
              value={formData.payee}
              onChange={(e) => setFormData({ ...formData, payee: e.target.value })}
              required
            />
            <Select
              label="Payment Method"
              value={formData.paymentMethod}
              onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              options={PAYMENT_METHODS}
              required
            />
          </div>

          <Input
            label="Transaction Reference / Voucher #"
            placeholder="e.g. UPI UTR or Cash Voucher #091"
            value={formData.referenceNumber}
            onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
          />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Expense Notes
            </label>
            <textarea
              rows={2}
              className="w-full rounded-lg border border-slate-300 p-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="e.g. 50 liters Apex Ultima delivered to site..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Record Expense
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
