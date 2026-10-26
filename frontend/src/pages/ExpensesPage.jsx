import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Receipt,
  Plus,
  CheckCircle,
  XCircle,
  TrendingDown,
  Building,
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
import { PageHeader } from '../components/common/PageHeader';
import { FilterBar } from '../components/common/FilterBar';
import { formatDate, formatINR } from '../utils/formatters';

const EXPENSE_CATEGORIES = [
  'Materials',
  'Labor Wages',
  'Equipment & Scaffolding Rental',
  'Transport & Fuel',
  'Food & Refreshments',
  'Site Utilities',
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
    description: '',
    category: 'Materials',
    amount: '',
    projectId: searchParams.get('projectId') || '',
    paymentMethod: 'UPI / GPay',
    vendorName: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const fetchExpenses = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await expensesApi.list({
        page,
        limit: 25,
        search,
        category: categoryFilter,
        projectId: projectFilter || undefined,
        status: approvalFilter,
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
      // Fetch all projects (Planned, Scheduled, In Progress, Delayed, On Hold, etc.)
      const res = await projectsApi.list({ limit: 100 });
      setProjects(res.data || []);
    } catch (err) {
      console.error('Failed to load projects for expenses:', err);
    }
  };

  // Load project sites once on mount
  useEffect(() => {
    loadProjects();
  }, []);

  // Listen to searchParams (e.g. from ProjectDetailPage "Add Expense" link)
  useEffect(() => {
    const action = searchParams.get('action');
    const pid = searchParams.get('projectId');
    if (action === 'new') {
      setIsModalOpen(true);
    }
    if (pid) {
      setProjectFilter(pid);
      setFormData((prev) => ({ ...prev, projectId: pid }));
    }
  }, [searchParams]);

  useEffect(() => {
    fetchExpenses(1);
  }, [categoryFilter, projectFilter, approvalFilter]);

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await expensesApi.create({
        description: formData.description,
        category: formData.category,
        amount: Number(formData.amount) || 0,
        projectId: formData.projectId || undefined,
        paymentMethod: formData.paymentMethod,
        vendorName: formData.vendorName,
        payee: formData.vendorName || formData.description,
        date: formData.date,
        notes: formData.notes,
      });

      addToast('Expense voucher recorded successfully');
      setIsModalOpen(false);
      setFormData({
        description: '',
        category: 'Materials',
        amount: '',
        projectId: '',
        paymentMethod: 'UPI / GPay',
        vendorName: '',
        date: new Date().toISOString().split('T')[0],
        notes: '',
      });
      fetchExpenses(1);
    } catch (err) {
      addToast(err.message || 'Failed to record expense', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApprove = async (expenseId) => {
    try {
      await expensesApi.approve(expenseId);
      addToast('Expense voucher approved');
      fetchExpenses(pagination.page);
    } catch (err) {
      addToast(err.message || 'Failed to approve expense', 'error');
    }
  };

  const columns = [
    {
      header: 'Voucher # & Scope',
      render: (e) => (
        <div>
          <div className="font-bold text-slate-900">
            {e.expenseNumber || e.referenceNumber || `EXP-${e._id?.slice(-6).toUpperCase()}`}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
            {e.description || e.notes || e.payee || 'Expense entry'}
          </div>
        </div>
      ),
    },
    {
      header: 'Category',
      render: (e) => (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
          {e.category}
        </span>
      ),
    },
    {
      header: 'Project Site',
      render: (e) => (
        <div>
          <span className="text-xs font-medium text-slate-800 block">
            {e.projectId?.title || 'General Contractor Overhead'}
          </span>
          {e.projectId?.siteAddress?.area && (
            <span className="text-[10px] text-slate-400">
              {e.projectId.siteAddress.area}, {e.projectId.siteAddress.city || 'Trichy'}
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Payee / Mode',
      render: (e) => (
        <div>
          <div className="text-xs text-slate-800 font-medium">{e.payee || e.vendorName || '-'}</div>
          <div className="text-[10px] text-slate-500">{e.paymentMethod || 'UPI / GPay'}</div>
        </div>
      ),
    },
    {
      header: 'Amount',
      align: 'right',
      render: (e) => (
        <span className="font-bold text-slate-900 text-xs">
          {formatINR(e.amount)}
        </span>
      ),
    },
    {
      header: 'Approval',
      render: (e) => (
        <StatusBadge
          status={e.approvalStatus || (e.isApproved ? 'Approved' : 'Pending Approval')}
          size="xs"
        />
      ),
    },
    {
      header: 'Date',
      render: (e) => (
        <span className="text-slate-600 text-xs">{formatDate(e.date)}</span>
      ),
    },
    {
      header: 'Action',
      align: 'right',
      render: (e) =>
        hasRole('owner') && (e.approvalStatus === 'Pending Approval' || (!e.isApproved && !e.approvalStatus)) ? (
          <Button
            variant="outline"
            size="xs"
            onClick={() => handleApprove(e._id)}
          >
            Approve
          </Button>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Direct Expenses & Purchases"
        subtitle="Track site-specific paint store purchases, scaffolding rentals, sprayer fuel, and operational disbursements."
        breadcrumbs={[{ label: 'Expenses' }]}
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => setIsModalOpen(true)}
          >
            Record Expense
          </Button>
        }
      />

      <FilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          if (val === '') fetchExpenses(1);
        }}
        searchPlaceholder="Search voucher or vendor..."
        statusFilter={categoryFilter}
        onStatusChange={(val) => setCategoryFilter(val === 'all' ? '' : val)}
        statusOptions={[
          { label: 'All Categories', value: 'all' },
          { label: 'Materials', value: 'Materials' },
          { label: 'Labor Wages', value: 'Labor Wages' },
          { label: 'Rental', value: 'Equipment & Scaffolding Rental' },
          { label: 'Fuel & Transport', value: 'Transport & Fuel' },
        ]}
        onReset={() => {
          setSearch('');
          setCategoryFilter('');
          setProjectFilter('');
          fetchExpenses(1);
        }}
      >
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="text-xs rounded-xl border border-slate-200/90 py-2 px-3 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        >
          <option value="">All Project Sites...</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.projectNumber ? `${p.projectNumber} - ` : ''}{p.title} ({p.siteAddress?.area || 'Trichy'})
            </option>
          ))}
        </select>
      </FilterBar>

      <DataTable
        columns={columns}
        data={expenses}
        isLoading={isLoading}
        emptyMessage="No expense vouchers found"
        emptySubtext="Record your first site expenditure voucher using the button above."
        pagination={pagination}
        onPageChange={(page) => fetchExpenses(page)}
      />

      {/* Record Expense Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        maxWidth="max-w-lg"
        title="Record Site Expense Voucher"
        subtitle="Log material purchase, equipment rental, or fuel expense"
      >
        <form onSubmit={handleCreateExpense} className="space-y-4">
          <Input
            label="Expense Description"
            placeholder="e.g. Scaffolding pipe rental for 2 weeks at Thillai Nagar"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Expense Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              options={EXPENSE_CATEGORIES}
              placeholder={false}
              required
            />
            <Input
              label="Total Amount (₹)"
              type="number"
              placeholder="e.g. 4500"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Project Site Allocation"
              value={formData.projectId}
              onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
              placeholder={false}
            >
              <option value="">General Overhead (Not project-specific)</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.projectNumber ? `${p.projectNumber} - ` : ''}{p.title} ({p.siteAddress?.area || p.siteAddress?.city || 'Trichy'}) [{p.status}]
                </option>
              ))}
            </Select>

            <Select
              label="Payment Channel"
              value={formData.paymentMethod}
              onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              options={PAYMENT_METHODS}
              placeholder={false}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Vendor / Store Name"
              placeholder="e.g. Trichy Paint House"
              value={formData.vendorName}
              onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
            />
            <Input
              label="Expense Date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              Record Voucher
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
