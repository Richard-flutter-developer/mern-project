import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Filter,
  PhoneCall,
  Calendar,
  Building,
  UserCheck,
  ArrowRight,
  Kanban,
  Table as TableIcon,
} from 'lucide-react';
import { leadsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { DataTable } from '../components/common/DataTable';
import { formatDate, formatINR, TRICHY_AREAS } from '../utils/formatters';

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
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToast } = useNotification();

  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'kanban'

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

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchLeads(1);
  };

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
      addToast('Lead enquiry registered successfully');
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
      header: 'Customer / Property',
      render: (lead) => (
        <div>
          <Link
            to={`/leads/${lead._id}`}
            className="font-bold text-slate-900 hover:text-brand-600 transition-colors"
          >
            {lead.customerName}
          </Link>
          <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
            <span>{lead.siteAddress?.area || 'Trichy'}</span>
            <span>•</span>
            <span>{lead.propertyType}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Contact',
      render: (lead) => (
        <div className="text-xs">
          <div className="font-semibold text-slate-800">{lead.phone}</div>
          {lead.email && <div className="text-slate-400">{lead.email}</div>}
        </div>
      ),
    },
    {
      header: 'Stage',
      render: (lead) => <StatusBadge status={lead.status} />,
    },
    {
      header: 'Budget / Scope',
      render: (lead) => (
        <div className="text-xs">
          <div className="font-bold text-slate-900">{formatINR(lead.estimatedBudget)}</div>
          <div className="text-slate-500">{lead.estimatedAreaSqFt ? `${lead.estimatedAreaSqFt} sq ft` : 'Area not specified'}</div>
        </div>
      ),
    },
    {
      header: 'Next Follow-Up',
      render: (lead) => {
        if (!lead.nextFollowUpDate) return <span className="text-xs text-slate-400">—</span>;
        const isPast = new Date(lead.nextFollowUpDate) < new Date() && !['Won', 'Lost'].includes(lead.status);
        return (
          <div className={`text-xs ${isPast ? 'text-rose-600 font-bold' : 'text-slate-600'}`}>
            {formatDate(lead.nextFollowUpDate)}
            {isPast && <span className="block text-[10px] text-rose-500">Overdue</span>}
          </div>
        );
      },
    },
    {
      header: 'Source',
      accessor: 'leadSource',
      cellClassName: 'text-xs text-slate-500',
    },
    {
      header: 'Action',
      render: (lead) => (
        <Link
          to={`/leads/${lead._id}`}
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 inline-flex items-center gap-1"
        >
          <span>View</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Sales Leads & CRM Enquiries
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Capture painting inquiries, track follow-up calls, and convert won opportunities into active projects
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
              <span className="hidden sm:inline">Pipeline</span>
            </button>
          </div>

          <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsModalOpen(true)}>
            New Enquiry
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2 max-w-md">
          <Input
            placeholder="Search by customer name, phone, or Trichy area..."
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
              placeholder="All Stages"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={LEAD_STAGES}
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={overdueOnly}
              onChange={(e) => setOverdueOnly(e.target.checked)}
              className="w-4 h-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500"
            />
            <span>Overdue Follow-ups Only</span>
          </label>
        </div>
      </div>

      {/* Content: Table or Kanban Pipeline */}
      {viewMode === 'table' ? (
        <DataTable
          columns={columns}
          data={leads}
          isLoading={isLoading}
          pagination={pagination}
          onPageChange={(p) => fetchLeads(p)}
          emptyMessage="No leads found matching your search or filters."
        />
      ) : (
        /* Kanban Pipeline View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto pb-4">
          {LEAD_STAGES.slice(0, 4).concat(LEAD_STAGES.slice(4)).map((stage) => {
            const stageLeads = leads.filter((l) => l.status === stage);
            return (
              <div
                key={stage}
                className="bg-slate-100/70 rounded-2xl p-4 border border-slate-200 flex flex-col min-w-[260px]"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 mb-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">{stage}</h4>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-slate-700 shadow-2xs">
                    {stageLeads.length}
                  </span>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto max-h-[600px] pr-1">
                  {stageLeads.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center italic">No leads in this stage</p>
                  ) : (
                    stageLeads.map((lead) => (
                      <Link
                        key={lead._id}
                        to={`/leads/${lead._id}`}
                        className="block bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs hover:shadow-md hover:border-brand-300 transition-all"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <h5 className="text-xs font-bold text-slate-900">{lead.customerName}</h5>
                          <span className="text-[10px] font-bold text-emerald-600">
                            {formatINR(lead.estimatedBudget)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{lead.siteAddress?.area || 'Trichy'}</p>
                        <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                          <span>{lead.phone}</span>
                          {lead.nextFollowUpDate && (
                            <span className="text-brand-600 font-semibold">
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

      {/* New Lead Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Register New Customer Enquiry"
        subtitle="Capture initial site requirements and schedule first follow-up or site visit"
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="customer@gmail.com"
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
            label="Street Address / Site Location"
            placeholder="e.g. 14, 5th Cross Street, Thillai Nagar"
            value={formData.street}
            onChange={(e) => setFormData({ ...formData, street: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Property Type"
              value={formData.propertyType}
              onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
              options={PROPERTY_TYPES}
            />
            <Select
              label="Lead Source"
              value={formData.leadSource}
              onChange={(e) => setFormData({ ...formData, leadSource: e.target.value })}
              options={LEAD_SOURCES}
            />
          </div>

          {/* Painting requirements checkboxes */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
              Painting Scope / Requirements
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PAINTING_REQUIREMENTS.map((req) => (
                <label
                  key={req}
                  className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                    formData.paintingRequirements.includes(req)
                      ? 'bg-brand-50 border-brand-300 text-brand-900 font-semibold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.paintingRequirements.includes(req)}
                    onChange={() => handleRequirementToggle(req)}
                    className="w-3.5 h-3.5 text-brand-600 rounded border-slate-300"
                  />
                  <span>{req}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Estimated Area (Sq Ft)"
              type="number"
              placeholder="e.g. 3500"
              value={formData.estimatedAreaSqFt}
              onChange={(e) => setFormData({ ...formData, estimatedAreaSqFt: e.target.value })}
            />
            <Input
              label="Estimated Budget (₹)"
              type="number"
              placeholder="e.g. 250000"
              value={formData.estimatedBudget}
              onChange={(e) => setFormData({ ...formData, estimatedBudget: e.target.value })}
            />
            <Input
              label="Next Follow-up Date"
              type="date"
              value={formData.nextFollowUpDate}
              onChange={(e) => setFormData({ ...formData, nextFollowUpDate: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Initial Notes & Customer Preferences
            </label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="e.g. Client requested Asian Paints Royale emulsion shade catalogue; needs work completed before Deepavali..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Register Lead
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
