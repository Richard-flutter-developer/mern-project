import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Plus,
  Briefcase,
  AlertTriangle,
  Clock,
  ArrowRight,
  Eye,
  Kanban,
  Table as TableIcon,
  CheckCircle2,
  Calendar,
  MapPin,
  User,
  Edit2,
  Trash2,
} from 'lucide-react';
import { projectsApi, customersApi, authApi } from '../services/api';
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
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const { hasRole } = useAuth();

  const [projects, setProjects] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 30, total: 0 });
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

  // Quick Site Progress Modal State
  const [progressModalProject, setProgressModalProject] = useState(null);
  const [quickProgress, setQuickProgress] = useState(0);
  const [quickStatus, setQuickStatus] = useState('In Progress');
  const [quickNotes, setQuickNotes] = useState('');
  const [isUpdatingProgress, setIsUpdatingProgress] = useState(false);

  const openQuickProgressModal = (project, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setProgressModalProject(project);
    setQuickProgress(project.progressPercentage ?? project.completionPercent ?? 0);
    setQuickStatus(project.status || 'In Progress');
    setQuickNotes(project.notes || '');
  };

  const handleSaveQuickProgress = async (e) => {
    if (e) e.preventDefault();
    if (!progressModalProject) return;
    setIsUpdatingProgress(true);
    try {
      const percentage = Number(quickProgress) || 0;
      const statusToSet = percentage === 100 ? 'Completed' : quickStatus;
      await projectsApi.update(progressModalProject._id, {
        progressPercentage: percentage,
        status: statusToSet,
        notes: quickNotes,
      });
      addToast(`Site progress updated to ${percentage}% for ${progressModalProject.title}`);
      setProgressModalProject(null);
      fetchProjects(pagination.page || 1);
    } catch (err) {
      addToast(err.message || 'Failed to update progress', 'error');
    } finally {
      setIsUpdatingProgress(false);
    }
  };

  // Edit Project Modal State
  const [editingProject, setEditingProject] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUpdatingProject, setIsUpdatingProject] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: '',
    customerId: '',
    propertyType: 'Residential Independent House',
    area: 'Thillai Nagar',
    street: '',
    startDate: '',
    expectedCompletionDate: '',
    agreedAmount: '',
    budgetAmount: '',
    priority: 'Medium',
    supervisorId: '',
    status: 'Planned',
    notes: '',
  });

  const openEditProjectModal = (project, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setEditingProject(project);
    setEditFormData({
      title: project.title || '',
      customerId: project.customerId?._id || project.customerId || '',
      propertyType: project.propertyType || 'Residential Independent House',
      area: project.siteAddress?.area || 'Thillai Nagar',
      street: project.siteAddress?.street || '',
      startDate: project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : '',
      expectedCompletionDate: (project.expectedCompletionDate || project.expectedEndDate)
        ? new Date(project.expectedCompletionDate || project.expectedEndDate).toISOString().split('T')[0]
        : '',
      agreedAmount: String(project.agreedAmount ?? project.contractValue ?? ''),
      budgetAmount: String(project.budgetAmount ?? ''),
      priority: project.priority || 'Medium',
      supervisorId: project.supervisorId?._id || project.supervisorId || '',
      status: project.status || 'Planned',
      notes: project.notes || '',
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    if (!editingProject) return;
    setIsUpdatingProject(true);
    try {
      const payload = {
        title: editFormData.title,
        customerId: editFormData.customerId,
        propertyType: editFormData.propertyType,
        siteAddress: {
          area: editFormData.area,
          street: editFormData.street,
          city: 'Trichy',
          state: 'Tamil Nadu',
        },
        startDate: editFormData.startDate,
        expectedCompletionDate: editFormData.expectedCompletionDate,
        agreedAmount: Number(editFormData.agreedAmount) || 0,
        budgetAmount: Number(editFormData.budgetAmount) || 0,
        priority: editFormData.priority,
        supervisorId: editFormData.supervisorId || undefined,
        status: editFormData.status,
        notes: editFormData.notes,
      };

      await projectsApi.update(editingProject._id, payload);
      addToast(`Project "${editFormData.title}" updated successfully`);
      setIsEditModalOpen(false);
      setEditingProject(null);
      fetchProjects(pagination.page || 1);
    } catch (err) {
      addToast(err.message || 'Failed to update project', 'error');
    } finally {
      setIsUpdatingProject(false);
    }
  };

  const handleDeleteProject = async (project, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!window.confirm(`Are you sure you want to delete project "${project.title}" (${project.projectNumber})?`)) {
      return;
    }
    setIsDeletingId(project._id);
    try {
      await projectsApi.delete(project._id);
      addToast(`Project "${project.title}" deleted successfully`);
      fetchProjects(pagination.page || 1);
    } catch (err) {
      addToast(err.message || 'Failed to delete project', 'error');
    } finally {
      setIsDeletingId(null);
    }
  };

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
      addToast('Painting contract created successfully');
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
            className="font-bold text-slate-900 hover:text-brand-600 transition-colors inline-flex items-center gap-1 group/site"
            title="Click to open project workspace details"
          >
            <span className="group-hover/site:underline">{p.title}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover/site:text-brand-600 group-hover/site:translate-x-0.5 transition-all shrink-0" />
          </Link>
          <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
            <span className="font-semibold text-slate-600">{p.projectNumber}</span>
            <span>•</span>
            <span>{p.siteAddress?.area || 'Trichy'}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Customer',
      render: (p) => (
        <div className="font-medium text-slate-800 text-xs">
          {p.customerId?.name || 'Customer'}
        </div>
      ),
    },
    {
      header: 'Status',
      render: (p) => <StatusBadge status={p.status} size="xs" />,
    },
    {
      header: 'Progress',
      render: (p) => {
        const progress = p.progressPercentage ?? p.completionPercent ?? 0;
        return (
          <div
            className="min-w-[130px] group cursor-pointer"
            onClick={(e) => hasRole('owner', 'supervisor') && openQuickProgressModal(p, e)}
            title="Click to update site progress"
          >
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 mb-1">
              <span className="font-bold">{progress}%</span>
              <span className="text-[10px] text-slate-400 group-hover:text-brand-600 transition-colors">
                {hasRole('owner', 'supervisor') ? 'Edit ✎' : p.status}
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  p.status === 'Delayed'
                    ? 'bg-rose-500'
                    : progress >= 100
                    ? 'bg-emerald-500'
                    : progress >= 50
                    ? 'bg-brand-600'
                    : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
          </div>
        );
      },
    },
    {
      header: 'Supervisor',
      render: (p) => (
        <div className="text-xs text-slate-600 font-medium">
          {p.supervisorId?.name || <span className="text-slate-400">Unassigned</span>}
        </div>
      ),
    },
    {
      header: 'Contract Value',
      align: 'right',
      render: (p) => (
        <span className="font-bold text-slate-900">{formatINR(p.agreedAmount ?? p.contractValue ?? 0)}</span>
      ),
    },
    {
      header: 'Due Date',
      render: (p) => (
        <span className="text-xs text-slate-600">
          {formatDate(p.expectedEndDate || p.expectedCompletionDate)}
        </span>
      ),
    },
    {
      header: 'Action',
      align: 'right',
      render: (p) => {
        const menuItems = [
          {
            label: 'View Project Details',
            icon: Eye,
            onClick: () => navigate(`/projects/${p._id}`),
          },
        ];

        if (hasRole('owner', 'supervisor')) {
          menuItems.push({
            label: 'Edit Project',
            icon: Edit2,
            onClick: () => openEditProjectModal(p),
          });
        }

        if (hasRole('owner')) {
          menuItems.push(
            { divider: true },
            {
              label: isDeletingId === p._id ? 'Deleting...' : 'Delete Project',
              icon: Trash2,
              variant: 'danger',
              disabled: isDeletingId === p._id,
              onClick: () => handleDeleteProject(p),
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
        title="Painting Projects & Contracts"
        subtitle="Manage execution milestones, budget vs actual variance, supervisor allocations, and site delivery deadlines across Trichy."
        breadcrumbs={[{ label: 'Projects' }]}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-0.5 shadow-xs">
              <button
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  viewMode === 'table'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Table</span>
              </button>
              <button
                onClick={() => setViewMode('kanban')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  viewMode === 'kanban'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Kanban className="w-3.5 h-3.5" />
                <span>Kanban</span>
              </button>
            </div>

            {hasRole('owner', 'supervisor') && (
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => setIsModalOpen(true)}
              >
                New Project
              </Button>
            )}
          </div>
        }
      />

      {/* Filter Bar */}
      <FilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          if (val === '') fetchProjects(1);
        }}
        searchPlaceholder="Search project title, number, or location..."
        statusFilter={statusFilter}
        onStatusChange={(val) => setStatusFilter(val === 'all' ? '' : val)}
        statusOptions={[
          { label: 'All Projects', value: 'all' },
          { label: 'In Progress', value: 'In Progress' },
          { label: 'Planned', value: 'Planned' },
          { label: 'Completed', value: 'Completed' },
        ]}
        onReset={() => {
          setSearch('');
          setStatusFilter('');
          setDelayedOnly(false);
          fetchProjects(1);
        }}
      >
        <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer ml-1 select-none">
          <input
            type="checkbox"
            checked={delayedOnly}
            onChange={(e) => setDelayedOnly(e.target.checked)}
            className="rounded text-neutral-900 focus:ring-neutral-900/20"
          />
          <span className="font-semibold text-rose-600">Delayed Sites Only</span>
        </label>
      </FilterBar>

      {/* Main View: Table or Kanban */}
      {viewMode === 'table' ? (
        <DataTable
          columns={columns}
          data={projects}
          isLoading={isLoading}
          emptyMessage="No painting projects found"
          emptySubtext="Convert an accepted quotation or create a new contract order."
          pagination={pagination}
          onPageChange={(page) => fetchProjects(page)}
          onRowClick={(p) => navigate(`/projects/${p._id}`)}
        />
      ) : (
        /* Kanban Board View */
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none touch-pan-x overscroll-x-contain">
          {['Planned', 'In Progress', 'Delayed', 'Completed'].map((status) => {
            const statusProjects = projects.filter((p) => p.status === status);
            return (
              <div
                key={status}
                className="bg-slate-100/70 rounded-2xl p-3 border border-slate-200/80 flex flex-col min-w-[280px] max-w-[300px] shrink-0"
              >
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80 mb-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    {status}
                  </h4>
                  <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-white text-slate-700 border border-slate-200 shadow-xs">
                    {statusProjects.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[600px] pr-0.5 scrollbar-none">
                  {statusProjects.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center italic">
                      No projects in this stage
                    </p>
                  ) : (
                    statusProjects.map((p) => (
                      <Link
                        key={p._id}
                        to={`/projects/${p._id}`}
                        className="block bg-white p-3.5 rounded-xl border border-slate-200/90 shadow-xs hover:shadow-card hover:border-brand-300 transition-all text-xs"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <h5 className="font-bold text-slate-900 truncate">
                            {p.title}
                          </h5>
                          <span className="text-[11px] font-bold text-emerald-700 shrink-0">
                            {formatINR(p.agreedAmount ?? p.contractValue ?? 0)}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{p.siteAddress?.area || 'Trichy'}</span>
                        </p>

                        {/* Progress Bar */}
                        <div
                          className="mt-2.5 group/progress"
                          onClick={(e) => {
                            if (hasRole('owner', 'supervisor')) {
                              e.preventDefault();
                              openQuickProgressModal(p, e);
                            }
                          }}
                        >
                          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 mb-1">
                            <span>Progress</span>
                            <span className="font-bold text-slate-800 flex items-center gap-1">
                              {p.progressPercentage ?? p.completionPercent ?? 0}%
                              {hasRole('owner', 'supervisor') && (
                                <span className="text-brand-600 opacity-0 group-hover/progress:opacity-100 transition-opacity">
                                  ✎
                                </span>
                              )}
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden p-0.5">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                p.status === 'Delayed'
                                  ? 'bg-rose-500'
                                  : (p.progressPercentage ?? p.completionPercent ?? 0) >= 100
                                  ? 'bg-emerald-500'
                                  : (p.progressPercentage ?? p.completionPercent ?? 0) >= 50
                                  ? 'bg-brand-600'
                                  : 'bg-amber-500'
                              }`}
                              style={{ width: `${Math.min(100, Math.max(0, p.progressPercentage ?? p.completionPercent ?? 0))}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                          <span className="truncate max-w-[100px]">
                            {p.supervisorId?.name || 'Unassigned'}
                          </span>
                          <div className="flex items-center gap-1">
                            <span className="text-slate-600 font-medium mr-1">
                              {formatDate(p.expectedEndDate || p.expectedCompletionDate)}
                            </span>
                            {hasRole('owner', 'supervisor') && (
                              <button
                                type="button"
                                onClick={(e) => openEditProjectModal(p, e)}
                                className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-brand-600 transition-colors"
                                title="Edit Project"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                            )}
                            {hasRole('owner') && (
                              <button
                                type="button"
                                onClick={(e) => handleDeleteProject(p, e)}
                                className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                                title="Delete Project"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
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
        maxWidth="max-w-xl"
        title="Create New Painting Work Order"
        subtitle="Initialize active project site, assign supervisor, and set budget limits"
      >
        <form onSubmit={handleCreateProject} className="space-y-4">
          <Input
            label="Project Contract Title"
            placeholder="e.g. Thillai Nagar Duplex Full Repainting"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Select Customer"
              value={formData.customerId}
              onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
              required
            >
              <option value="">Choose registered customer...</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </Select>

            <Select
              label="Property Type"
              value={formData.propertyType}
              onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
              options={[
                'Residential Independent House',
                'Apartment / Flat',
                'Commercial Office / Showroom',
                'Villa',
                'Industrial / Warehouse',
                'Renovation / Repainting',
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Trichy Site Area"
              value={formData.area}
              onChange={(e) => setFormData({ ...formData, area: e.target.value })}
              options={TRICHY_AREAS}
              required
            />
            <Select
              label="Assign Site Supervisor"
              value={formData.supervisorId}
              onChange={(e) => setFormData({ ...formData, supervisorId: e.target.value })}
            >
              <option value="">Unassigned...</option>
              {supervisors.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.role})
                </option>
              ))}
            </Select>
          </div>

          <Input
            label="Street Address / Site Location"
            placeholder="e.g. 12, 10th Cross West, Thillai Nagar"
            value={formData.street}
            onChange={(e) => setFormData({ ...formData, street: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Commencement Date"
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              required
            />
            <Input
              label="Target Completion Date"
              type="date"
              value={formData.expectedCompletionDate}
              onChange={(e) =>
                setFormData({ ...formData, expectedCompletionDate: e.target.value })
              }
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Contract Revenue Value (₹)"
              type="number"
              placeholder="e.g. 180000"
              value={formData.agreedAmount}
              onChange={(e) => setFormData({ ...formData, agreedAmount: e.target.value })}
              required
            />
            <Input
              label="Budget Cost Ceiling (₹)"
              type="number"
              placeholder="e.g. 130000"
              value={formData.budgetAmount}
              onChange={(e) => setFormData({ ...formData, budgetAmount: e.target.value })}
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
              Create Project
            </Button>
          </div>
        </form>
      </Modal>

      {/* Quick Site Progress Update Modal */}
      {progressModalProject && (
        <Modal
          isOpen={!!progressModalProject}
          onClose={() => setProgressModalProject(null)}
          title={`Update Progress: ${progressModalProject.title}`}
          subtitle={`Current Site Progress: ${quickProgress}% • Contract ${progressModalProject.projectNumber}`}
          maxWidth="max-w-lg"
        >
          <form onSubmit={handleSaveQuickProgress} className="space-y-4">
            {/* Quick Presets */}
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Quick Milestone Presets
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[25, 50, 75, 100].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      setQuickProgress(pct);
                      if (pct === 100) setQuickStatus('Completed');
                      else if (quickStatus === 'Planned') setQuickStatus('In Progress');
                    }}
                    className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                      quickProgress === pct
                        ? 'bg-neutral-900 border-neutral-900 text-white shadow-xs'
                        : 'bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            {/* Slider & Number Input */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-700 mb-1">
                <span>Progress Percentage:</span>
                <span className="text-base font-extrabold text-brand-700">{quickProgress}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={quickProgress}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setQuickProgress(val);
                  if (val === 100) setQuickStatus('Completed');
                  else if (quickStatus === 'Completed') setQuickStatus('In Progress');
                }}
                className="w-full accent-brand-600 cursor-pointer h-2 bg-neutral-200 rounded-lg"
              />
            </div>

            {/* Status Select */}
            <Select
              label="Site Execution Status"
              value={quickStatus}
              onChange={(e) => setQuickStatus(e.target.value)}
              options={PROJECT_STATUSES}
              required
            />

            {/* Progress Notes */}
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Site Progress Update Notes
              </label>
              <textarea
                rows={2}
                value={quickNotes}
                onChange={(e) => setQuickNotes(e.target.value)}
                placeholder="e.g. Priming and putty coat completed across all exterior walls..."
                className="w-full text-xs rounded-xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setProgressModalProject(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isUpdatingProgress}
              >
                Save Progress
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Project Modal */}
      {editingProject && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingProject(null);
          }}
          maxWidth="max-w-xl"
          title={`Edit Project: ${editingProject.projectNumber}`}
          subtitle="Update contract terms, supervisor allocation, execution dates, or status"
        >
          <form onSubmit={handleUpdateProject} className="space-y-4">
            <Input
              label="Project Contract Title"
              value={editFormData.title}
              onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Select
                label="Customer"
                value={editFormData.customerId}
                onChange={(e) => setEditFormData({ ...editFormData, customerId: e.target.value })}
                required
              >
                <option value="">Choose customer...</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </Select>

              <Select
                label="Property Type"
                value={editFormData.propertyType}
                onChange={(e) => setEditFormData({ ...editFormData, propertyType: e.target.value })}
                options={[
                  'Residential Independent House',
                  'Apartment / Flat',
                  'Commercial Office / Showroom',
                  'Villa',
                  'Industrial / Warehouse',
                  'Renovation / Repainting',
                ]}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Select
                label="Trichy Area"
                value={editFormData.area}
                onChange={(e) => setEditFormData({ ...editFormData, area: e.target.value })}
                options={TRICHY_AREAS}
                required
              />

              <Input
                label="Street / Landmark"
                value={editFormData.street}
                onChange={(e) => setEditFormData({ ...editFormData, street: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                type="date"
                label="Site Commencement Date"
                value={editFormData.startDate}
                onChange={(e) => setEditFormData({ ...editFormData, startDate: e.target.value })}
                required
              />

              <Input
                type="date"
                label="Expected Handover Date"
                value={editFormData.expectedCompletionDate}
                onChange={(e) => setEditFormData({ ...editFormData, expectedCompletionDate: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                type="number"
                label="Contract Value (₹ Agreed Amount)"
                value={editFormData.agreedAmount}
                onChange={(e) => setEditFormData({ ...editFormData, agreedAmount: e.target.value })}
                required
              />

              <Input
                type="number"
                label="Internal Budget Cost (₹ Limit)"
                value={editFormData.budgetAmount}
                onChange={(e) => setEditFormData({ ...editFormData, budgetAmount: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <Select
                label="Execution Status"
                value={editFormData.status}
                onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                options={PROJECT_STATUSES}
                required
              />

              <Select
                label="Priority"
                value={editFormData.priority}
                onChange={(e) => setEditFormData({ ...editFormData, priority: e.target.value })}
                options={['Low', 'Medium', 'High', 'Urgent']}
                required
              />

              <Select
                label="Assigned Supervisor"
                value={editFormData.supervisorId}
                onChange={(e) => setEditFormData({ ...editFormData, supervisorId: e.target.value })}
              >
                <option value="">Unassigned</option>
                {supervisors.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.role})
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Contract Scope & Specifications
              </label>
              <textarea
                rows={2}
                value={editFormData.notes}
                onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                className="w-full text-xs rounded-xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingProject(null);
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isUpdatingProject}
              >
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
