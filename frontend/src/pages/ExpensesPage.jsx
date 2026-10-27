import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Receipt,
  Plus,
  CheckCircle,
  XCircle,
  TrendingDown,
  Building,
  Edit2,
  Trash2,
  ArrowRight,
  Eye,
} from 'lucide-react';
import { expensesApi, projectsApi } from '../services/api';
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

  // Add Modal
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

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [editFormData, setEditFormData] = useState({
    description: '',
    category: 'Materials',
    amount: '',
    projectId: '',
    paymentMethod: 'UPI / GPay',
    vendorName: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState(null);
  const [viewingExpense, setViewingExpense] = useState(null);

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

  const openEditModal = (expense) => {
    setEditingExpense(expense);
    setEditFormData({
      description: expense.description || '',
      category: expense.category || 'Materials',
      amount: String(expense.amount || ''),
      projectId: expense.projectId?._id || expense.projectId || '',
      paymentMethod: expense.paymentMethod || 'UPI / GPay',
      vendorName: expense.payee || expense.vendorName || '',
      date: expense.date ? new Date(expense.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      notes: expense.notes || '',
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateExpense = async (e) => {
    e.preventDefault();
    if (!editingExpense) return;
    setIsUpdating(true);
    try {
      await expensesApi.update(editingExpense._id, {
        description: editFormData.description,
        category: editFormData.category,
        amount: Number(editFormData.amount) || 0,
        projectId: editFormData.projectId || undefined,
        paymentMethod: editFormData.paymentMethod,
        vendorName: editFormData.vendorName,
        payee: editFormData.vendorName || editFormData.description,
        date: editFormData.date,
        notes: editFormData.notes,
      });

      addToast('Expense voucher updated successfully');
      setIsEditModalOpen(false);
      setEditingExpense(null);
      fetchExpenses(pagination.page);
    } catch (err) {
      addToast(err.message || 'Failed to update expense', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteExpense = async (expense) => {
    if (!window.confirm(`Are you sure you want to delete this expense voucher of ₹${expense.amount} (${expense.category})?`)) {
      return;
    }
    setIsDeletingId(expense._id);
    try {
      await expensesApi.delete(expense._id);
      addToast('Expense voucher deleted successfully');
      fetchExpenses(pagination.page);
    } catch (err) {
      addToast(err.message || 'Failed to delete expense', 'error');
    } finally {
      setIsDeletingId(null);
    }
  };

  const columns = [
    {
      header: 'Voucher # & Scope',
      render: (e) => (
        <div
          onClick={() => setViewingExpense(e)}
          className="cursor-pointer group/voucher"
          title="Click to view full voucher breakdown"
        >
          <div className="font-bold text-slate-900 group-hover/voucher:text-brand-600 transition-colors inline-flex items-center gap-1">
            <span className="group-hover/voucher:underline">
              {e.expenseNumber || e.referenceNumber || `EXP-${e._id?.slice(-6).toUpperCase()}`}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover/voucher:text-brand-600 group-hover/voucher:translate-x-0.5 transition-all shrink-0" />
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
      render: (e) => {
        const isPending =
          e.approvalStatus === 'Pending Approval' || (!e.isApproved && !e.approvalStatus);

        const menuItems = [
          {
            label: 'View Voucher Details',
            icon: Eye,
            onClick: () => {
              setSelectedExpense(e);
              setIsDetailsModalOpen(true);
            },
          },
        ];

        if (hasRole('owner') && isPending) {
          menuItems.push({
            label: 'Approve Expense',
            icon: CheckCircle,
            onClick: () => handleApprove(e._id),
          });
        }

        if (hasRole('owner', 'accountant')) {
          menuItems.push({
            label: 'Edit Expense',
            icon: Edit2,
            onClick: () => openEditModal(e),
          });
        }

        if (hasRole('owner')) {
          menuItems.push(
            { divider: true },
            {
              label: isDeletingId === e._id ? 'Deleting...' : 'Delete Expense',
              icon: Trash2,
              variant: 'danger',
              disabled: isDeletingId === e._id,
              onClick: () => handleDeleteExpense(e),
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
        title="Direct Expenses & Purchases"
        subtitle="Track site-specific paint store purchases, scaffolding rentals, sprayer fuel, and operational disbursements."
        breadcrumbs={[{ label: 'Expenses' }]}
        actions={
          hasRole('owner', 'supervisor', 'accountant') && (
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => setIsModalOpen(true)}
            >
              Record Expense
            </Button>
          )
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
        onRowClick={(e) => setViewingExpense(e)}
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

      {/* Edit Expense Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingExpense(null);
        }}
        maxWidth="max-w-lg"
        title="Edit Expense Voucher"
        subtitle={`Update disbursement details for ${editingExpense?.expenseNumber || 'voucher'}`}
      >
        <form onSubmit={handleUpdateExpense} className="space-y-4">
          <Input
            label="Expense Description / Scope"
            placeholder="e.g. 50L Asian Paints TruCare Primer for living room"
            value={editFormData.description}
            onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Expense Category"
              value={editFormData.category}
              onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
              options={EXPENSE_CATEGORIES}
              placeholder={false}
              required
            />
            <Input
              label="Disbursement Amount (₹)"
              type="number"
              placeholder="e.g. 4500"
              value={editFormData.amount}
              onChange={(e) => setEditFormData({ ...editFormData, amount: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Associated Project Site"
              value={editFormData.projectId}
              onChange={(e) => setEditFormData({ ...editFormData, projectId: e.target.value })}
            >
              <option value="">General Overhead (No Site)</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title} ({p.siteAddress?.area || 'Trichy'})
                </option>
              ))}
            </Select>

            <Select
              label="Payment Method"
              value={editFormData.paymentMethod}
              onChange={(e) => setEditFormData({ ...editFormData, paymentMethod: e.target.value })}
              options={PAYMENT_METHODS}
              placeholder={false}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Vendor / Payee Name"
              placeholder="e.g. Trichy Paint House"
              value={editFormData.vendorName}
              onChange={(e) => setEditFormData({ ...editFormData, vendorName: e.target.value })}
            />
            <Input
              label="Expense Date"
              type="date"
              value={editFormData.date}
              onChange={(e) => setEditFormData({ ...editFormData, date: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Receipt Reference / Notes
            </label>
            <textarea
              rows={2}
              value={editFormData.notes}
              onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
              placeholder="Bill number, UPI UTR reference number..."
              className="w-full text-xs rounded-xl border border-slate-200/90 p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIsEditModalOpen(false);
                setEditingExpense(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isUpdating}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Expense Voucher Details Modal */}
      {viewingExpense && (
        <Modal
          isOpen={Boolean(viewingExpense)}
          onClose={() => setViewingExpense(null)}
          maxWidth="max-w-md"
          title={`Voucher Details: ${viewingExpense.expenseNumber || viewingExpense.referenceNumber || 'Expense'}`}
          subtitle="Direct site execution cost & audit breakdown"
        >
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase">Amount</span>
                <div className="text-2xl font-bold text-slate-900">{formatINR(viewingExpense.amount)}</div>
              </div>
              <StatusBadge
                status={viewingExpense.approvalStatus || (viewingExpense.isApproved ? 'Approved' : 'Pending Approval')}
                size="sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Category</span>
                <span className="font-semibold text-slate-800">{viewingExpense.category}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Payment Mode</span>
                <span className="font-semibold text-slate-800">{viewingExpense.paymentMethod || 'UPI / GPay'}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Date</span>
                <span className="font-semibold text-slate-800">{formatDate(viewingExpense.date)}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Payee / Vendor</span>
                <span className="font-semibold text-slate-800">{viewingExpense.payee || viewingExpense.vendorName || '—'}</span>
              </div>
            </div>

            <div className="p-3 bg-white rounded-xl border border-slate-100 text-xs">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Project Site</span>
              <span className="font-semibold text-slate-800 block">
                {viewingExpense.projectId?.title || 'General Contractor Overhead'}
              </span>
              {viewingExpense.projectId?.siteAddress?.area && (
                <span className="text-[11px] text-slate-500">
                  {viewingExpense.projectId.siteAddress.area}, Trichy
                </span>
              )}
            </div>

            {viewingExpense.description && (
              <div className="p-3 bg-white rounded-xl border border-slate-100 text-xs">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Description</span>
                <span className="text-slate-700">{viewingExpense.description}</span>
              </div>
            )}

            {viewingExpense.notes && (
              <div className="p-3 bg-white rounded-xl border border-slate-100 text-xs">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Audit Notes</span>
                <span className="text-slate-700">{viewingExpense.notes}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewingExpense(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
