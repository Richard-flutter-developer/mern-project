import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Calendar,
  IndianRupee,
  Building,
  CheckCircle,
  Plus,
  Clock,
  Briefcase,
  AlertCircle,
  Sparkles,
  MessageSquare,
  FileSpreadsheet,
  Edit2,
  Trash2,
} from 'lucide-react';
import { leadsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { PageHeader } from '../components/common/PageHeader';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatDate, formatDateTime, formatINR, formatPhone, TRICHY_AREAS } from '../utils/formatters';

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

const ACTIVITY_TYPES = [
  'Phone Call',
  'WhatsApp Message',
  'Site Visit',
  'Meeting',
  'Quotation Discussion',
  'Follow-up Call',
  'Status Change',
  'General Note',
];

export const LeadDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const { hasRole } = useAuth();

  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Edit Lead Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    area: '',
    street: '',
    propertyType: '',
    estimatedBudget: '',
    nextFollowUpDate: '',
    notes: '',
  });
  const [isUpdatingLead, setIsUpdatingLead] = useState(false);
  const [isDeletingLead, setIsDeletingLead] = useState(false);

  // New activity form state
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [activityForm, setActivityForm] = useState({
    activityType: 'Phone Call',
    notes: '',
    outcome: '',
    scheduledNextDate: '',
  });
  const [isSubmittingActivity, setIsSubmittingActivity] = useState(false);

  // Convert to project modal state
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [convertForm, setConvertForm] = useState({
    projectTitle: '',
    startDate: new Date().toISOString().split('T')[0],
    expectedCompletionDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    agreedAmount: '',
    budgetAmount: '',
  });
  const [isConverting, setIsConverting] = useState(false);

  const fetchLeadDetails = async () => {
    setIsLoading(true);
    try {
      const res = await leadsApi.getById(id);
      setLead(res.data.lead);
      setActivities(res.data.activities || []);
      if (res.data.lead) {
        setConvertForm((prev) => ({
          ...prev,
          projectTitle: `${res.data.lead.propertyType} - ${res.data.lead.customerName} (${res.data.lead.siteAddress?.area || 'Trichy'})`,
          agreedAmount: res.data.lead.estimatedBudget || '',
          budgetAmount: res.data.lead.estimatedBudget ? Math.round(res.data.lead.estimatedBudget * 0.72) : '',
        }));
        setEditForm({
          customerName: res.data.lead.customerName || '',
          phone: res.data.lead.phone || '',
          email: res.data.lead.email || '',
          area: res.data.lead.siteAddress?.area || 'Thillai Nagar',
          street: res.data.lead.siteAddress?.street || '',
          propertyType: res.data.lead.propertyType || 'Residential Independent House',
          estimatedBudget: String(res.data.lead.estimatedBudget || ''),
          nextFollowUpDate: res.data.lead.nextFollowUpDate
            ? new Date(res.data.lead.nextFollowUpDate).toISOString().split('T')[0]
            : '',
          notes: res.data.lead.notes || '',
        });
      }
    } catch (err) {
      addToast(err.message || 'Failed to load lead details', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateLead = async (e) => {
    e.preventDefault();
    setIsUpdatingLead(true);
    try {
      await leadsApi.update(id, {
        customerName: editForm.customerName,
        phone: editForm.phone,
        email: editForm.email,
        propertyType: editForm.propertyType,
        siteAddress: {
          ...lead?.siteAddress,
          area: editForm.area,
          street: editForm.street,
        },
        estimatedBudget: Number(editForm.estimatedBudget) || 0,
        nextFollowUpDate: editForm.nextFollowUpDate || undefined,
        notes: editForm.notes,
      });

      addToast('Lead enquiry updated successfully');
      setIsEditModalOpen(false);
      fetchLeadDetails();
    } catch (err) {
      addToast(err.message || 'Failed to update lead', 'error');
    } finally {
      setIsUpdatingLead(false);
    }
  };

  const handleDeleteLead = async () => {
    if (!window.confirm(`Are you sure you want to delete lead enquiry for ${lead?.customerName}? This cannot be undone.`)) {
      return;
    }
    setIsDeletingLead(true);
    try {
      await leadsApi.delete(id);
      addToast('Lead enquiry deleted successfully');
      navigate('/leads');
    } catch (err) {
      addToast(err.message || 'Failed to delete lead', 'error');
    } finally {
      setIsDeletingLead(false);
    }
  };

  useEffect(() => {
    fetchLeadDetails();
  }, [id]);

  const handleStageChange = async (newStage) => {
    try {
      await leadsApi.update(id, { status: newStage });
      addToast(`Lead stage updated to ${newStage}`);
      fetchLeadDetails();
    } catch (err) {
      addToast(err.message || 'Failed to update stage', 'error');
    }
  };

  const handleAddActivity = async (e) => {
    e.preventDefault();
    setIsSubmittingActivity(true);
    try {
      await leadsApi.addActivity(id, activityForm);
      addToast('Activity timeline logged');
      setIsActivityModalOpen(false);
      setActivityForm({
        activityType: 'Phone Call',
        notes: '',
        outcome: '',
        scheduledNextDate: '',
      });
      fetchLeadDetails();
    } catch (err) {
      addToast(err.message || 'Failed to add activity', 'error');
    } finally {
      setIsSubmittingActivity(false);
    }
  };

  const handleConvertLead = async (e) => {
    e.preventDefault();
    setIsConverting(true);
    try {
      const payload = {
        projectTitle: convertForm.projectTitle,
        startDate: convertForm.startDate,
        expectedCompletionDate: convertForm.expectedCompletionDate,
        agreedAmount: Number(convertForm.agreedAmount) || undefined,
        budgetAmount: Number(convertForm.budgetAmount) || undefined,
      };

      const res = await leadsApi.convert(id, payload);
      addToast('Opportunity won! Converted into Project.');
      setIsConvertModalOpen(false);
      if (res.data?.project?._id) {
        navigate(`/projects/${res.data.project._id}`);
      } else {
        navigate('/projects');
      }
    } catch (err) {
      addToast(err.message || 'Failed to convert lead', 'error');
    } finally {
      setIsConverting(false);
    }
  };

  if (isLoading) {
    return (
      <LoadingSpinner
        label="Loading customer enquiry workspace..."
        size="lg"
        className="min-h-[60vh]"
      />
    );
  }

  if (!lead) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12">
        <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
        <h3 className="text-base font-bold text-slate-800">Lead Record Not Found</h3>
        <p className="text-xs text-slate-500 mt-1">This enquiry may have been removed or merged.</p>
        <Link to="/leads" className="inline-block mt-4">
          <Button variant="outline" size="sm" icon={ArrowLeft}>
            Back to Leads
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <PageHeader
        title={lead.customerName}
        subtitle={`Enquiry ${lead.leadNumber} • Logged on ${formatDate(lead.createdAt)}`}
        breadcrumbs={[{ label: 'Leads', to: '/leads' }, { label: lead.customerName }]}
        badge={<StatusBadge status={lead.status} size="sm" />}
        actions={
          <div className="flex items-center gap-2">
            {hasRole('owner', 'supervisor') && (
              <Button
                variant="outline"
                size="sm"
                icon={Edit2}
                onClick={() => setIsEditModalOpen(true)}
              >
                Edit Lead
              </Button>
            )}

            {hasRole('owner', 'supervisor') && (
              <Button
                variant="outline"
                size="sm"
                icon={Plus}
                onClick={() => setIsActivityModalOpen(true)}
              >
                Log Interaction
              </Button>
            )}

            <Link to={`/quotations?action=new&leadId=${lead._id}`}>
              <Button variant="outline" size="sm" icon={FileSpreadsheet}>
                Create Quotation
              </Button>
            </Link>

            {hasRole('owner', 'supervisor') && lead.status !== 'Won' && (
              <Button
                variant="primary"
                size="sm"
                icon={Briefcase}
                onClick={() => setIsConvertModalOpen(true)}
              >
                Convert to Contract
              </Button>
            )}

            {hasRole('owner') && (
              <Button
                variant="ghost"
                size="sm"
                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                icon={Trash2}
                isLoading={isDeletingLead}
                onClick={handleDeleteLead}
              >
                Delete
              </Button>
            )}
          </div>
        }
      />

      {/* Interactive Pipeline Stage Stepper */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
          Sales Pipeline Progress
        </p>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {LEAD_STAGES.map((stg, i) => {
            const isCurrent = lead.status === stg;
            const isCompleted =
              LEAD_STAGES.indexOf(lead.status) > i && lead.status !== 'Lost';
            const isLost = lead.status === 'Lost' && stg === 'Lost';

            return (
              <button
                key={stg}
                onClick={() => handleStageChange(stg)}
                className={`flex-1 min-w-[130px] p-2 rounded-xl text-xs font-medium text-center border transition-all ${
                  isCurrent
                    ? 'bg-brand-600 text-white font-bold border-brand-700 shadow-xs'
                    : isCompleted
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300/40'
                    : isLost
                    ? 'bg-rose-600 text-white font-bold border-rose-700'
                    : 'bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{stg}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols wide on desktop): Scope, Details & Specs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer & Site Details Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-3 mb-4">
              Site & Contact Specifications
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-slate-400 text-[11px] font-medium">Customer Name</p>
                <p className="text-slate-900 font-bold text-sm mt-0.5">{lead.customerName}</p>
              </div>

              <div>
                <p className="text-slate-400 text-[11px] font-medium">Primary Contact</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <a
                    href={`tel:${lead.phone}`}
                    className="font-bold text-brand-700 hover:underline flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{formatPhone(lead.phone)}</span>
                  </a>
                  {lead.email && (
                    <a
                      href={`mailto:${lead.email}`}
                      className="text-slate-500 hover:text-slate-800"
                      title={lead.email}
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div>
                <p className="text-slate-400 text-[11px] font-medium">Trichy Area & Landmark</p>
                <p className="text-slate-800 font-semibold mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    {lead.siteAddress?.street ? `${lead.siteAddress.street}, ` : ''}
                    {lead.siteAddress?.area || 'Trichy'}
                  </span>
                </p>
              </div>

              <div>
                <p className="text-slate-400 text-[11px] font-medium">Property Category</p>
                <p className="text-slate-800 font-semibold mt-0.5">{lead.propertyType}</p>
              </div>

              <div>
                <p className="text-slate-400 text-[11px] font-medium">Approx. Area</p>
                <p className="text-slate-900 font-bold mt-0.5">
                  {lead.estimatedAreaSqFt ? `${lead.estimatedAreaSqFt} sq ft` : 'Not Measured'}
                </p>
              </div>

              <div>
                <p className="text-slate-400 text-[11px] font-medium">Indicative Budget</p>
                <p className="text-emerald-700 font-bold text-sm mt-0.5">
                  {lead.estimatedBudget ? formatINR(lead.estimatedBudget) : 'Pending Estimation'}
                </p>
              </div>
            </div>

            {/* Scope Tags */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <p className="text-slate-400 text-[11px] font-medium mb-2">Scope of Services Requested</p>
              <div className="flex flex-wrap gap-1.5">
                {(lead.paintingRequirements || []).map((req, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-brand-50 text-brand-800 border border-brand-200/60"
                  >
                    {req}
                  </span>
                ))}
              </div>
            </div>

            {lead.notes && (
              <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Initial Notes: </span>
                {lead.notes}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 Col wide): Interaction Timeline */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-brand-600" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  Interaction History
                </h3>
              </div>
              <Button
                variant="ghost"
                size="xs"
                icon={Plus}
                onClick={() => setIsActivityModalOpen(true)}
              >
                Log
              </Button>
            </div>

            <div className="mt-4 space-y-3.5 max-h-[500px] overflow-y-auto pr-1 scrollbar-none">
              {activities.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center italic">
                  No interactions recorded yet. Click "Log" to add a call or site note.
                </p>
              ) : (
                activities.map((act) => (
                  <div
                    key={act._id}
                    className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">{act.activityType}</span>
                      <span className="text-[10px] text-slate-400">
                        {formatDateTime(act.createdAt)}
                      </span>
                    </div>
                    {act.notes && (
                      <p className="text-slate-600 mt-1 leading-relaxed text-[11px]">
                        {act.notes}
                      </p>
                    )}
                    {act.outcome && (
                      <p className="mt-1 text-[10px] text-slate-500 font-medium">
                        Outcome: <span className="text-slate-700">{act.outcome}</span>
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Log Activity Modal */}
      <Modal
        isOpen={isActivityModalOpen}
        onClose={() => setIsActivityModalOpen(false)}
        maxWidth="max-w-md"
        title="Log Customer Interaction"
        subtitle="Record telephone conversation, WhatsApp message, or on-site inspection notes"
      >
        <form onSubmit={handleAddActivity} className="space-y-4">
          <Select
            label="Interaction Channel"
            value={activityForm.activityType}
            onChange={(e) => setActivityForm({ ...activityForm, activityType: e.target.value })}
            options={ACTIVITY_TYPES}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Discussion Notes & Findings <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              placeholder="e.g. Discussed color choices (Royale Play metallic vs subtle matte). Client wants quote by tomorrow."
              value={activityForm.notes}
              onChange={(e) => setActivityForm({ ...activityForm, notes: e.target.value })}
              className="w-full text-xs rounded-xl border border-slate-200/90 p-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
            />
          </div>

          <Input
            label="Call Outcome / Next Action"
            placeholder="e.g. Schedule site visit on Saturday 10 AM"
            value={activityForm.outcome}
            onChange={(e) => setActivityForm({ ...activityForm, outcome: e.target.value })}
          />

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsActivityModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmittingActivity}>
              Record Interaction
            </Button>
          </div>
        </form>
      </Modal>

      {/* Convert to Project Modal */}
      <Modal
        isOpen={isConvertModalOpen}
        onClose={() => setIsConvertModalOpen(false)}
        maxWidth="max-w-md"
        title="Convert Opportunity into Project"
        subtitle="Formalize this agreed contract and create execution workspace"
      >
        <form onSubmit={handleConvertLead} className="space-y-4">
          <Input
            label="Project Contract Title"
            value={convertForm.projectTitle}
            onChange={(e) => setConvertForm({ ...convertForm, projectTitle: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Start Date"
              type="date"
              value={convertForm.startDate}
              onChange={(e) => setConvertForm({ ...convertForm, startDate: e.target.value })}
              required
            />
            <Input
              label="Target Finish Date"
              type="date"
              value={convertForm.expectedCompletionDate}
              onChange={(e) =>
                setConvertForm({ ...convertForm, expectedCompletionDate: e.target.value })
              }
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Agreed Contract Value (₹)"
              type="number"
              placeholder="e.g. 185000"
              value={convertForm.agreedAmount}
              onChange={(e) => setConvertForm({ ...convertForm, agreedAmount: e.target.value })}
              required
            />
            <Input
              label="Target Budget Ceiling (₹)"
              type="number"
              placeholder="e.g. 135000"
              value={convertForm.budgetAmount}
              onChange={(e) => setConvertForm({ ...convertForm, budgetAmount: e.target.value })}
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsConvertModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isConverting}>
              Confirm Contract Won
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Lead Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        maxWidth="max-w-lg"
        title="Edit Enquiry Details"
        subtitle={`Update customer requirements and contact info for ${lead.customerName}`}
      >
        <form onSubmit={handleUpdateLead} className="space-y-4">
          <Input
            label="Customer Full Name"
            value={editForm.customerName}
            onChange={(e) => setEditForm({ ...editForm, customerName: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Primary Contact Phone"
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              required
            />
            <Input
              label="Email Address"
              type="email"
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Trichy Locality / Area"
              value={editForm.area}
              onChange={(e) => setEditForm({ ...editForm, area: e.target.value })}
              options={TRICHY_AREAS}
              required
            />
            <Input
              label="Street Address / Landmark"
              value={editForm.street}
              onChange={(e) => setEditForm({ ...editForm, street: e.target.value })}
              placeholder="e.g. 5th Cross, Near Bus Stop"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Property Type"
              value={editForm.propertyType}
              onChange={(e) => setEditForm({ ...editForm, propertyType: e.target.value })}
              options={PROPERTY_TYPES}
              required
            />
            <Input
              label="Estimated Budget (₹)"
              type="number"
              value={editForm.estimatedBudget}
              onChange={(e) => setEditForm({ ...editForm, estimatedBudget: e.target.value })}
            />
          </div>

          <Input
            label="Next Scheduled Follow-up Date"
            type="date"
            value={editForm.nextFollowUpDate}
            onChange={(e) => setEditForm({ ...editForm, nextFollowUpDate: e.target.value })}
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Internal Observations & Discussion Notes
            </label>
            <textarea
              rows={2}
              value={editForm.notes}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
              placeholder="Client preference on Asian Paints Ultima vs Royale..."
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
            <Button type="submit" variant="primary" size="sm" isLoading={isUpdatingLead}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
