import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Briefcase,
  AlertTriangle,
  Clock,
  ArrowRight,
  Kanban,
  Table as TableIcon,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { projectsApi, customersApi, authApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { DataTable } from '../components/common/DataTable';
import { formatDate, formatINR, TRICHY_AREAS } from '../utils/formatters';

const PROJECT_STATUSES = [
  'Planned',
  'Scheduled',
  'In Progress',
  'On Hold',
  'Delayed',
  'Completed',
  'Cancelled',
];

export const ProjectsPage = () => {
  const [searchParams] = useSearchParams();
  const { addToast } = useNotification();

  const [projects, setProjects] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table');

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [delayedOnly, setDelayedOnly] = useState(searchParams.get('delayedOnly') === 'true');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(searchParams.get('action') === 'new');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    customerId: searchParams.get('customerId') || '',
    propertyType: 'Residential Independent House',
    area: 'Thillai Nagar',
    street: '',
    startDate: new Date().toISOString().split('T')[0],
    expectedCompletionDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    agreedAmount: '',
    budgetAmount: '',
    priority: 'Medium',
    supervisorId: '',
    notes: '',
  });

  const fetchProjects = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await projectsApi.list({
        page,
        limit: 30,
        search,
        status: statusFilter,
        delayedOnly,
      });
      setProjects(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 30, total: 0 });
    } catch (err) {
      addToast(err.message || 'Failed to load projects', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadDependencies = async () => {
    try {
      const [cRes, uRes] = await Promise.all([
        customersApi.list({ limit: 100 }),
        authApi.listUsers().catch(() => ({ data: [] })),
      ]);
      setCustomers(cRes.data || []);
      setSupervisors((uRes.data || []).filter((u) => u.role === 'supervisor' || u.role === 'owner'));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProjects(1);
    loadDependencies();
  }, [statusFilter, delayedOnly]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!formData.customerId) {
      addToast('Please select a customer for this project', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        title: formData.title,
        customerId: formData.customerId,
        propertyType: formData.propertyType,
        siteAddress: {
          area: formData.area,
          street: formData.street,
          city: 'Trichy',
          state: 'Tamil Nadu',
        },
        startDate: formData.startDate,
        expectedCompletionDate: formData.expectedCompletionDate,
        agreedAmount: Number(formData.agreedAmount) || 0,
        budgetAmount: Number(formData.budgetAmount) || 0,
        priority: formData.priority,
        supervisorId: formData.supervisorId || undefined,
        notes: formData.notes,
        status: 'Planned',
      };

      await projectsApi.create(payload);
      addToast('Painting project work order created successfully');
      setIsModalOpen(false);
      fetchProjects(1);
    } catch (err) {
      addToast(err.message || 'Failed to create project', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Project / Site',
      render: (p) => (
        <div>
          <Link
            to={`/projects/${p._id}`}
            className="font-bold text-slate-900 hover:text-brand-600 transition-colors"
          >
            {p.title}
          </Link>
          <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
            <span className="font-semibold text-slate-700">{p.projectNumber}</span>
            <span>•</span>
            <span>{p.siteAddress?.area || 'Trichy'}</span>
            <span>•</span>
            <span>Client: {p.customerId?.name || 'Customer'}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Status',
      render: (p) => <StatusBadge status={p.status} />,
    },
    {
      header: 'Progress',
      render: (p) => (
        <div className="w-28">
          <div className="flex justify-between text-[11px] font-bold text-slate-700 mb-1">
            <span>{p.progressPercentage || 0}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                p.status === 'Delayed'
                  ? 'bg-rose-500'
                  : p.progressPercentage >= 80
                  ? 'bg-emerald-500'
                  : 'bg-brand-500'
              }`}
              style={{ width: `${p.progressPercentage || 0}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      header: 'Agreed Revenue',
      render: (p) => (
        <span className="font-bold text-slate-900 text-xs">
          {formatINR(p.agreedAmount)}
        </span>
      ),
    },
    {
      header: 'Target Date',
      render: (p) => {
        const isPast =
          new Date(p.expectedCompletionDate) < new Date() &&
          !['Completed', 'Cancelled'].includes(p.status);
        return (
          <div className={`text-xs ${isPast ? 'text-rose-600 font-bold' : 'text-slate-600'}`}>
            {formatDate(p.expectedCompletionDate)}
            {isPast && <span className="block text-[10px] text-rose-500">Overdue</span>}
          </div>
        );
      },
    },
    {
      header: 'Supervisor',
      render: (p) => (
        <span className="text-xs text-slate-700 font-medium">
          {p.supervisorId?.name || 'Unassigned'}
        </span>
      ),
    },
    {
      header: 'Action',
      render: (p) => (
        <Link
          to={`/projects/${p._id}`}
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1"
        >
          <span>View 360°</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Painting Projects & Work Orders
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Monitor active painting sites, completion checklists, supervisor assignments, and budget variances
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-xs">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                viewMode === 'table' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TableIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Table</span>
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                viewMode === 'kanban' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Kanban className="w-4 h-4" />
              <span className="hidden sm:inline">Board</span>
            </button>
          </div>

          <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsModalOpen(true)}>
            New Project
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchProjects(1);
          }}
          className="flex-1 flex items-center gap-2 max-w-md"
        >
          <Input
            placeholder="Search by project number, title, or area..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={Search}
          />
          <Button type="submit" variant="secondary" size="md">
            Search
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-44">
            <Select
              placeholder="All Statuses"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={PROJECT_STATUSES}
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={delayedOnly}
              onChange={(e) => setDelayedOnly(e.target.checked)}
              className="w-4 h-4 text-rose-600 rounded border-slate-300 focus:ring-rose-500"
            />
            <span className="text-rose-700 font-bold">Delayed Sites Only</span>
          </label>
        </div>
      </div>

      {/* View Content */}
      {viewMode === 'table' ? (
        <DataTable
          columns={columns}
          data={projects}
          isLoading={isLoading}
          pagination={pagination}
          onPageChange={(p) => fetchProjects(p)}
          emptyMessage="No painting projects found."
        />
      ) : (
        /* Kanban Board View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto pb-4">
          {['Planned', 'Scheduled', 'In Progress', 'Delayed', 'Completed'].map((status) => {
            const statusProjects = projects.filter((p) => p.status === status);
            return (
              <div
                key={status}
                className="bg-slate-100/70 rounded-2xl p-4 border border-slate-200 flex flex-col min-w-[270px]"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 mb-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">{status}</h4>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-slate-700 shadow-2xs">
                    {statusProjects.length}
                  </span>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto max-h-[600px] pr-1">
                  {statusProjects.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center italic">No projects</p>
                  ) : (
                    statusProjects.map((p) => (
                      <Link
                        key={p._id}
                        to={`/projects/${p._id}`}
                        className="block bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs hover:shadow-md hover:border-brand-300 transition-all"
                      >
                        <span className="text-[10px] font-bold text-slate-400 block">{p.projectNumber}</span>
                        <h5 className="text-xs font-bold text-slate-900 mt-0.5">{p.title}</h5>
                        <p className="text-[11px] text-slate-500 mt-1">{p.siteAddress?.area || 'Trichy'}</p>

                        <div className="mt-2.5">
                          <div className="flex justify-between text-[10px] font-semibold text-slate-600 mb-1">
                            <span>Progress</span>
                            <span>{p.progressPercentage || 0}%</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-brand-500 h-full rounded-full"
                              style={{ width: `${p.progressPercentage || 0}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                          <span className="font-bold text-slate-900">{formatINR(p.agreedAmount)}</span>
                          <span className="text-slate-400">{formatDate(p.expectedCompletionDate)}</span>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Project Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Launch New Painting Project"
        subtitle="Initialize work order, timeline dates, expenditure budget, and site supervisor"
      >
        <form onSubmit={handleCreateProject} className="space-y-4">
          <Input
            label="Project Title"
            placeholder="e.g. Villa Exterior Repainting - Thillai Nagar"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Customer <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.customerId}
                onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-800 bg-white"
                required
              >
                <option value="">Select Customer...</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.phone} - {c.siteAddress?.area || 'Trichy'})
                  </option>
                ))}
              </select>
            </div>

            <Select
              label="Trichy Site Area"
              value={formData.area}
              onChange={(e) => setFormData({ ...formData, area: e.target.value })}
              options={TRICHY_AREAS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Agreed Revenue Amount (₹)"
              type="number"
              placeholder="e.g. 300000"
              value={formData.agreedAmount}
              onChange={(e) => setFormData({ ...formData, agreedAmount: e.target.value })}
              required
            />
            <Input
              label="Expenditure Budget Limit (₹)"
              type="number"
              placeholder="e.g. 210000"
              value={formData.budgetAmount}
              onChange={(e) => setFormData({ ...formData, budgetAmount: e.target.value })}
              helperText="Cost limit for paints, labor, and rentals"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Target Start Date"
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              required
            />
            <Input
              label="Expected Completion Date"
              type="date"
              value={formData.expectedCompletionDate}
              onChange={(e) => setFormData({ ...formData, expectedCompletionDate: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Site Supervisor
              </label>
              <select
                value={formData.supervisorId}
                onChange={(e) => setFormData({ ...formData, supervisorId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-800 bg-white"
              >
                <option value="">Select Supervisor...</option>
                {supervisors.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.role})
                  </option>
                ))}
              </select>
            </div>

            <Select
              label="Priority"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              options={['Low', 'Medium', 'High', 'Urgent']}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Project Notes / Special Instructions
            </label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="e.g. Scaffolding harness required. High-grade Asian Paints primer on all boundary walls..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Launch Project
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
