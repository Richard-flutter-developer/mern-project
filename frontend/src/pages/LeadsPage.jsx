import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Plus,
  PhoneCall,
  Calendar,
  Building,
  UserCheck,
  ArrowRight,
  Eye,
  Kanban,
  Table as TableIcon,
  MapPin,
  Clock,
  Sparkles,
  Edit2,
  Trash2,
} from 'lucide-react';
import { leadsApi } from '../services/api';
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
import { formatDate, formatINR, formatPhone, TRICHY_AREAS } from '../utils/formatters';

const LEAD_STAGES = [
  'New',
  'Contacted',
  'Qualified',
  'Site Visit Scheduled',
  'Quotation Sent',
  'Negotiation',
  'Won',
  'Lost',
];

const PROPERTY_TYPES = [
  'Residential Independent House',
  'Apartment / Flat',
  'Commercial Office / Showroom',
  'Villa',
  'Industrial / Warehouse',
  'Renovation / Repainting',
];

const PAINTING_REQUIREMENTS = [
  'Interior Painting',
  'Exterior Painting',
  'Waterproofing',
  'Wood Polish & Varnishing',
  'Wall Putty & Primer',
  'Texture Design Painting',
  'Enamel Metal Painting',
  'Floor Coating',
];

const LEAD_SOURCES = [
  'Walk-in',
  'Referral',
  'Google / Website',
  'Social Media (Instagram/FB)',
  'Pamphlet / Banner',
  'Architect / Builder Referral',
  'Existing Customer',
];

export const LeadsPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const { hasRole } = useAuth();

  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 30, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'kanban'

  // Filter states
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [overdueOnly, setOverdueOnly] = useState(searchParams.get('overdueOnly') === 'true');

  // New Lead Modal
  const [isModalOpen, setIsModalOpen] = useState(searchParams.get('action') === 'new');
  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    email: '',
    area: 'Thillai Nagar',
    street: '',
    propertyType: 'Residential Independent House',
    paintingRequirements: ['Interior Painting'],
    estimatedAreaSqFt: '',
    estimatedBudget: '',
    leadSource: 'Referral',
    nextFollowUpDate: '',
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit Lead Modal State
  const [editingLead, setEditingLead] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    customerName: '',
    phone: '',
    email: '',
    area: 'Thillai Nagar',
    street: '',
    propertyType: 'Residential Independent House',
    status: 'New',
    estimatedBudget: '',
    estimatedAreaSqFt: '',
    nextFollowUpDate: '',
    notes: '',
  });

  const openEditLeadModal = (row) => {
    setEditingLead(row);
    setEditFormData({
      customerName: row.customerName || '',
      phone: row.phone || '',
      email: row.email || '',
      area: row.siteAddress?.area || 'Thillai Nagar',
      street: row.siteAddress?.street || '',
      propertyType: row.propertyType || 'Residential Independent House',
      status: row.status || 'New',
      estimatedBudget: String(row.estimatedBudget || ''),
      estimatedAreaSqFt: String(row.estimatedAreaSqFt || ''),
      nextFollowUpDate: row.nextFollowUpDate ? new Date(row.nextFollowUpDate).toISOString().split('T')[0] : '',
      notes: row.notes || '',
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateLead = async (e) => {
    e.preventDefault();
    if (!editingLead) return;
    setIsUpdating(true);
    try {
      await leadsApi.update(editingLead._id, {
        customerName: editFormData.customerName,
        phone: editFormData.phone,
        email: editFormData.email,
        siteAddress: {
          area: editFormData.area,
          street: editFormData.street,
          city: 'Trichy',
          state: 'Tamil Nadu',
        },
        propertyType: editFormData.propertyType,
        status: editFormData.status,
        estimatedBudget: Number(editFormData.estimatedBudget) || undefined,
        estimatedAreaSqFt: Number(editFormData.estimatedAreaSqFt) || undefined,
        nextFollowUpDate: editFormData.nextFollowUpDate || undefined,
        notes: editFormData.notes,
      });
      addToast(`Enquiry for "${editFormData.customerName}" updated successfully`);
      setIsEditModalOpen(false);
      setEditingLead(null);
      fetchLeads(pagination.page || 1);
    } catch (err) {
      addToast(err.message || 'Failed to update lead', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteLead = async (row) => {
    if (!window.confirm(`Are you sure you want to delete enquiry for "${row.customerName}" (${row.leadNumber})?`)) {
      return;
    }
    setIsDeletingId(row._id);
    try {
      await leadsApi.delete(row._id);
      addToast(`Enquiry "${row.leadNumber}" deleted successfully`);
      fetchLeads(pagination.page || 1);
    } catch (err) {
      addToast(err.message || 'Failed to delete lead', 'error');
    } finally {
      setIsDeletingId(null);
    }
  };

  const fetchLeads = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await leadsApi.list({
        page,
        limit: 30,
        search,
        status: statusFilter,
        overdueOnly,
      });
      setLeads(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 30, total: 0 });
    } catch (err) {
      addToast(err.message || 'Failed to load leads', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads(1);
  }, [statusFilter, overdueOnly]);

  const handleRequirementToggle = (req) => {
    setFormData((prev) => {
      const exists = prev.paintingRequirements.includes(req);
      return {
        ...prev,
        paintingRequirements: exists
          ? prev.paintingRequirements.filter((r) => r !== req)
          : [...prev.paintingRequirements, req],
      };
    });
  };

  const handleCreateLead = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        customerName: formData.customerName,
        phone: formData.phone,
        email: formData.email,
        siteAddress: {
          street: formData.street,
          area: formData.area,
          city: 'Trichy',
          state: 'Tamil Nadu',
        },
        propertyType: formData.propertyType,
        paintingRequirements: formData.paintingRequirements,
        estimatedAreaSqFt: Number(formData.estimatedAreaSqFt) || undefined,
        estimatedBudget: Number(formData.estimatedBudget) || undefined,
        leadSource: formData.leadSource,
        nextFollowUpDate: formData.nextFollowUpDate || undefined,
        notes: formData.notes,
      };

      await leadsApi.create(payload);
      addToast('Customer enquiry logged successfully');
      setIsModalOpen(false);
      setFormData({
        customerName: '',
        phone: '',
        email: '',
        area: 'Thillai Nagar',
        street: '',
        propertyType: 'Residential Independent House',
        paintingRequirements: ['Interior Painting'],
        estimatedAreaSqFt: '',
        estimatedBudget: '',
        leadSource: 'Referral',
        nextFollowUpDate: '',
        notes: '',
      });
      fetchLeads(1);
    } catch (err) {
      addToast(err.message || 'Failed to create lead', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Enquiry / Customer',
      render: (row) => (
        <div>
          <Link
            to={`/leads/${row._id}`}
            className="font-bold text-slate-900 hover:text-brand-600 transition-colors inline-flex items-center gap-1 group/lead"
            title="Click to view enquiry pipeline & activity notes"
          >
            <span className="group-hover/lead:underline">{row.customerName}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover/lead:text-brand-600 group-hover/lead:translate-x-0.5 transition-all shrink-0" />
          </Link>
          <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
            <span className="font-semibold text-slate-600">{row.leadNumber}</span>
            <span>•</span>
            <span>{row.propertyType}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Contact & Site',
      render: (row) => (
        <div>
          <div className="font-medium text-slate-800">{formatPhone(row.phone)}</div>
          <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
            <MapPin className="w-3 h-3 text-slate-400" />
            <span>{row.siteAddress?.area || 'Trichy'}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Requirements',
      render: (row) => (
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {(row.paintingRequirements || []).slice(0, 2).map((req, i) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600"
            >
              {req}
            </span>
          ))}
          {(row.paintingRequirements || []).length > 2 && (
            <span className="text-[10px] text-slate-400 self-center">
              +{row.paintingRequirements.length - 2} more
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Est. Budget',
      align: 'right',
      render: (row) => (
        <div className="font-bold text-slate-900">
          {row.estimatedBudget ? formatINR(row.estimatedBudget) : '—'}
        </div>
      ),
    },
    {
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} size="xs" />,
    },
    {
      header: 'Next Follow-up',
      render: (row) => {
        const isPast =
          row.nextFollowUpDate &&
          new Date(row.nextFollowUpDate) < new Date(new Date().setHours(0, 0, 0, 0));
        return (
          <div
            className={`text-xs ${
              isPast ? 'text-rose-600 font-bold' : 'text-slate-600 font-medium'
            }`}
          >
            {formatDate(row.nextFollowUpDate)}
            {isPast && <span className="block text-[10px] text-rose-500 font-semibold">Overdue</span>}
          </div>
        );
      },
    },
    {
      header: 'Action',
      align: 'right',
      render: (row) => {
        const menuItems = [
          {
            label: 'View Enquiry Details',
            icon: Eye,
            onClick: () => navigate(`/leads/${row._id}`),
          },
        ];

        if (hasRole('owner', 'supervisor')) {
          menuItems.push({
            label: 'Edit Enquiry',
            icon: Edit2,
            onClick: () => openEditLeadModal(row),
          });
        }

        if (hasRole('owner')) {
          menuItems.push(
            { divider: true },
            {
              label: isDeletingId === row._id ? 'Deleting...' : 'Delete Enquiry',
              icon: Trash2,
              variant: 'danger',
              disabled: isDeletingId === row._id,
              onClick: () => handleDeleteLead(row),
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
        title="Sales Leads & Customer Enquiries"
        subtitle="Capture new project enquiries across Trichy, schedule site measurements, and track conversion pipeline."
        breadcrumbs={[{ label: 'Leads' }]}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            {/* View Mode Toggle */}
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
                <span>Pipeline</span>
              </button>
            </div>

            {hasRole('owner', 'supervisor') && (
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => setIsModalOpen(true)}
              >
                New Lead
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
          // Auto search trigger
          if (val === '') fetchLeads(1);
        }}
        searchPlaceholder="Search customer, phone, or area..."
        statusFilter={statusFilter}
        onStatusChange={(val) => setStatusFilter(val === 'all' ? '' : val)}
        statusOptions={[
          { label: 'All Enquiries', value: 'all' },
          { label: 'New', value: 'New' },
          { label: 'Site Visits', value: 'Site Visit Scheduled' },
          { label: 'Quotes Sent', value: 'Quotation Sent' },
          { label: 'Won Contracts', value: 'Won' },
        ]}
        onReset={() => {
          setSearch('');
          setStatusFilter('');
          setOverdueOnly(false);
          fetchLeads(1);
        }}
      >
        <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer ml-1 select-none">
          <input
            type="checkbox"
            checked={overdueOnly}
            onChange={(e) => setOverdueOnly(e.target.checked)}
            className="rounded text-neutral-900 focus:ring-neutral-900/20"
          />
          <span className="font-semibold text-rose-600">Overdue Follow-ups</span>
        </label>
      </FilterBar>

      {/* Main Content: Table or Kanban */}
      {viewMode === 'table' ? (
        <DataTable
          columns={columns}
          data={leads}
          isLoading={isLoading}
          emptyMessage="No customer leads found"
          emptySubtext="Try adjusting your search criteria or register a new enquiry."
          pagination={pagination}
          onPageChange={(page) => fetchLeads(page)}
          onRowClick={(lead) => navigate(`/leads/${lead._id}`)}
        />
      ) : (
        /* Kanban Pipeline View */
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none touch-pan-x overscroll-x-contain">
          {LEAD_STAGES.map((stage) => {
            const stageLeads = leads.filter((l) => l.status === stage);
            return (
              <div
                key={stage}
                className="bg-slate-100/70 rounded-2xl p-3 border border-slate-200/80 flex flex-col min-w-[260px] max-w-[280px] shrink-0"
              >
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80 mb-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    {stage}
                  </h4>
                  <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-white text-slate-700 border border-slate-200 shadow-xs">
                    {stageLeads.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[600px] pr-0.5 scrollbar-none">
                  {stageLeads.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center italic">
                      No leads in this stage
                    </p>
                  ) : (
                    stageLeads.map((lead) => (
                      <Link
                        key={lead._id}
                        to={`/leads/${lead._id}`}
                        className="block bg-white p-3.5 rounded-xl border border-slate-200/90 shadow-xs hover:shadow-card hover:border-brand-300 transition-all text-xs"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <h5 className="font-bold text-slate-900 truncate">
                            {lead.customerName}
                          </h5>
                          {lead.estimatedBudget ? (
                            <span className="text-[11px] font-bold text-emerald-700 shrink-0">
                              {formatINR(lead.estimatedBudget)}
                            </span>
                          ) : null}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{lead.siteAddress?.area || 'Trichy'}</span>
                        </p>
                        <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                          <span>{lead.phone}</span>
                          {lead.nextFollowUpDate && (
                            <span className="text-brand-700 font-semibold flex items-center gap-0.5">
                              <Clock className="w-3 h-3" />
                              {formatDate(lead.nextFollowUpDate)}
                            </span>
                          )}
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

      {/* Register New Enquiry Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        maxWidth="max-w-xl"
        title="Register New Customer Enquiry"
        subtitle="Capture initial requirements, surface estimate, and schedule follow-up"
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Customer Full Name"
              placeholder="e.g. Dr. K. Saravanan"
              value={formData.customerName}
              onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
              required
            />
            <Input
              label="Phone Number"
              placeholder="+91 98424 xxxxx"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Email Address (Optional)"
              type="email"
              placeholder="customer@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Select
              label="Trichy Site Area"
              value={formData.area}
              onChange={(e) => setFormData({ ...formData, area: e.target.value })}
              options={TRICHY_AREAS}
              required
            />
          </div>

          <Input
            label="Street Address / Site Landmark"
            placeholder="e.g. 14, 5th Cross East, Near Shastri Park"
            value={formData.street}
            onChange={(e) => setFormData({ ...formData, street: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Property Type"
              value={formData.propertyType}
              onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
              options={PROPERTY_TYPES}
            />
            <Select
              label="Lead Acquisition Source"
              value={formData.leadSource}
              onChange={(e) => setFormData({ ...formData, leadSource: e.target.value })}
              options={LEAD_SOURCES}
            />
          </div>

          {/* Scope Checkbox Chips */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Scope of Work Required
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PAINTING_REQUIREMENTS.map((req) => {
                const isSelected = formData.paintingRequirements.includes(req);
                return (
                  <button
                    key={req}
                    type="button"
                    onClick={() => handleRequirementToggle(req)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-medium border transition-colors ${
                      isSelected
                        ? 'bg-brand-50 border-brand-300 text-brand-800 font-semibold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {req}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Approx. Surface Area (Sq Ft)"
              type="number"
              placeholder="e.g. 2800"
              value={formData.estimatedAreaSqFt}
              onChange={(e) => setFormData({ ...formData, estimatedAreaSqFt: e.target.value })}
            />
            <Input
              label="Estimated Budget (₹ INR)"
              type="number"
              placeholder="e.g. 150000"
              value={formData.estimatedBudget}
              onChange={(e) => setFormData({ ...formData, estimatedBudget: e.target.value })}
            />
          </div>

          <Input
            label="Next Scheduled Follow-up Date"
            type="date"
            value={formData.nextFollowUpDate}
            onChange={(e) => setFormData({ ...formData, nextFollowUpDate: e.target.value })}
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              Register Enquiry
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Lead Modal */}
      {editingLead && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingLead(null);
          }}
          maxWidth="max-w-xl"
          title={`Edit Enquiry: ${editingLead.leadNumber}`}
          subtitle="Update customer enquiry details, budget, property type, or follow-up status"
        >
          <form onSubmit={handleUpdateLead} className="space-y-4">
            <Input
              label="Customer Name"
              value={editFormData.customerName}
              onChange={(e) => setEditFormData({ ...editFormData, customerName: e.target.value })}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="Contact Phone"
                value={editFormData.phone}
                onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                required
              />
              <Input
                label="Email (Optional)"
                type="email"
                value={editFormData.email}
                onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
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
                label="Street Address / Site"
                value={editFormData.street}
                onChange={(e) => setEditFormData({ ...editFormData, street: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Select
                label="Property Type"
                value={editFormData.propertyType}
                onChange={(e) => setEditFormData({ ...editFormData, propertyType: e.target.value })}
                options={PROPERTY_TYPES}
              />
              <Select
                label="Pipeline Stage / Status"
                value={editFormData.status}
                onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                options={LEAD_STAGES}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="Estimated Area (Sq. Ft)"
                type="number"
                value={editFormData.estimatedAreaSqFt}
                onChange={(e) => setEditFormData({ ...editFormData, estimatedAreaSqFt: e.target.value })}
              />
              <Input
                label="Estimated Budget (₹)"
                type="number"
                value={editFormData.estimatedBudget}
                onChange={(e) => setEditFormData({ ...editFormData, estimatedBudget: e.target.value })}
              />
            </div>

            <Input
              label="Next Scheduled Follow-up Date"
              type="date"
              value={editFormData.nextFollowUpDate}
              onChange={(e) => setEditFormData({ ...editFormData, nextFollowUpDate: e.target.value })}
            />

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Enquiry Notes & Interaction History
              </label>
              <textarea
                rows={2}
                value={editFormData.notes}
                onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                className="w-full text-xs rounded-xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingLead(null);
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
      )}
    </div>
  );
};
