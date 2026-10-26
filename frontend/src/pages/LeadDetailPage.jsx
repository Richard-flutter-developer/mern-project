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
} from 'lucide-react';
import { leadsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatDate, formatDateTime, formatINR } from '../utils/formatters';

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

  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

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
      }
    } catch (err) {
      addToast(err.message || 'Failed to load lead details', 'error');
    } finally {
      setIsLoading(false);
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
      addToast('Opportunity successfully won & converted into Customer and Project!');
      setIsConvertModalOpen(false);
      navigate(`/projects/${res.data.project._id}`);
    } catch (err) {
      addToast(err.message || 'Failed to convert lead', 'error');
    } finally {
      setIsConverting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner label="Loading lead CRM file..." size="lg" className="min-h-[50vh]" />;
  }

  if (!lead) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
        <p className="text-slate-500 font-bold">Lead record not found</p>
        <Link to="/leads">
          <Button variant="outline" size="sm" className="mt-4">
            Back to Leads
          </Button>
        </Link>
      </div>
    );
  }

  const isConverted = !!lead.convertedCustomerId;

  return (
    <div className="space-y-6">
      {/* Navigation and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/leads"
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {lead.customerName}
              </h1>
              <StatusBadge status={lead.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Source: <span className="font-semibold text-slate-700">{lead.leadSource}</span> • Registered {formatDate(lead.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={Plus}
            onClick={() => setIsActivityModalOpen(true)}
          >
            Log Activity
          </Button>

          {!isConverted ? (
            <Button
              variant="primary"
              size="sm"
              icon={Sparkles}
              onClick={() => setIsConvertModalOpen(true)}
            >
              Convert to Customer & Project
            </Button>
          ) : (
            <Link to={`/projects/${lead.convertedProjectId?._id || lead.convertedProjectId}`}>
              <Button variant="secondary" size="sm" icon={Briefcase}>
                View Active Project
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Details & Scope */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1: Enquiry Details */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                Site & Enquiry Details
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-semibold">Pipeline Stage:</span>
                <select
                  value={lead.status}
                  onChange={(e) => handleStageChange(e.target.value)}
                  className="rounded-lg border border-slate-300 text-xs font-bold text-slate-800 px-2.5 py-1.5 bg-slate-50"
                  disabled={isConverted}
                >
                  {LEAD_STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase">Contact Phone</p>
                <p className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-brand-600" />
                  <span>{lead.phone}</span>
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase">Email Address</p>
                <p className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{lead.email || 'Not provided'}</span>
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase">Site Location</p>
                <p className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  <span>
                    {lead.siteAddress?.street ? `${lead.siteAddress.street}, ` : ''}
                    {lead.siteAddress?.area || 'Trichy'}, Trichy, Tamil Nadu
                  </span>
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase">Property Type</p>
                <p className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-slate-500" />
                  <span>{lead.propertyType}</span>
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase">Estimated Budget</p>
                <p className="text-base font-bold text-brand-600 mt-0.5">
                  {formatINR(lead.estimatedBudget)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase">Estimated Paint Area</p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {lead.estimatedAreaSqFt ? `${lead.estimatedAreaSqFt} sq ft` : 'To be measured'}
                </p>
              </div>
            </div>

            {/* Scope tags */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-400 uppercase mb-2">
                Painting Requirements
              </p>
              <div className="flex flex-wrap gap-2">
                {lead.paintingRequirements && lead.paintingRequirements.length > 0 ? (
                  lead.paintingRequirements.map((req, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-brand-50 text-brand-800 border border-brand-200"
                    >
                      {req}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">Standard painting scope</span>
                )}
              </div>
            </div>

            {/* Notes */}
            {lead.notes && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Enquiry Notes</p>
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 whitespace-pre-line">
                  {lead.notes}
                </p>
              </div>
            )}
          </div>

          {/* Card 2: CRM Activity History */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                  Follow-up Calls & Interaction Timeline
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Complete history of phone calls, site measurements, meetings, and quotations
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                icon={Plus}
                onClick={() => setIsActivityModalOpen(true)}
              >
                Log Entry
              </Button>
            </div>

            <div className="space-y-4">
              {activities.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center italic">
                  No interaction activities logged yet. Click "Log Entry" to record a call or meeting.
                </p>
              ) : (
                activities.map((act) => (
                  <div key={act._id} className="flex gap-3.5 text-xs">
                    <div className="w-8 h-8 rounded-full bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-700 shrink-0 mt-0.5">
                      <Phone className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{act.activityType}</span>
                        <span className="text-[11px] text-slate-400">
                          {formatDateTime(act.createdAt)}
                        </span>
                      </div>
                      <p className="text-slate-700 mt-1 whitespace-pre-line">{act.notes}</p>
                      {act.outcome && (
                        <p className="mt-1.5 text-slate-500 font-semibold text-[11px]">
                          Outcome: {act.outcome}
                        </p>
                      )}
                      <div className="mt-2 text-[10px] text-slate-400 flex items-center justify-between">
                        <span>Logged by: {act.performedBy?.name || 'User'}</span>
                        {act.scheduledNextDate && (
                          <span className="text-brand-600 font-semibold">
                            Next Call: {formatDate(act.scheduledNextDate)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Next Action & Conversion State */}
        <div className="space-y-6">
          {/* Conversion Status Banner */}
          {isConverted ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-emerald-900 shadow-xs">
              <div className="flex items-center gap-2 font-bold text-sm">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
                <span>Opportunity Won & Converted</span>
              </div>
              <p className="text-xs text-emerald-700 mt-2">
                This enquiry was successfully transformed into customer record and active painting project.
              </p>
              <div className="mt-4 pt-3 border-t border-emerald-200/60 flex flex-col gap-2">
                <Link
                  to={`/projects/${lead.convertedProjectId?._id || lead.convertedProjectId}`}
                  className="w-full text-center py-2 px-3 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors shadow-xs"
                >
                  Open Work Order / Project
                </Link>
                <Link
                  to={`/customers/${lead.convertedCustomerId?._id || lead.convertedCustomerId}`}
                  className="w-full text-center py-2 px-3 rounded-xl bg-white border border-emerald-300 text-emerald-800 font-bold text-xs hover:bg-emerald-100/50 transition-colors"
                >
                  Open Customer Profile
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-brand-50/70 border border-brand-200 rounded-2xl p-5 shadow-xs">
              <h4 className="text-xs font-bold uppercase tracking-wider text-brand-950">
                Ready to Start Painting?
              </h4>
              <p className="text-xs text-brand-800 mt-1">
                Convert this won lead into an official customer profile and project work order with 1 click.
              </p>
              <Button
                variant="primary"
                size="sm"
                className="w-full mt-4"
                onClick={() => setIsConvertModalOpen(true)}
              >
                Convert to Project
              </Button>
            </div>
          )}

          {/* Next Follow-up Reminder */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Next Action Deadline
            </h4>
            <div className="flex items-center gap-2.5 text-sm font-bold text-slate-800">
              <Calendar className="w-4 h-4 text-brand-600" />
              <span>
                {lead.nextFollowUpDate ? formatDate(lead.nextFollowUpDate) : 'No follow-up set'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Sales rep assigned: {lead.assignedSalesperson?.name || 'Owner'}
            </p>
          </div>
        </div>
      </div>

      {/* Log Activity Modal */}
      <Modal
        isOpen={isActivityModalOpen}
        onClose={() => setIsActivityModalOpen(false)}
        title="Log Follow-Up Call / Site Visit"
        subtitle={`Record client discussion for ${lead.customerName}`}
      >
        <form onSubmit={handleAddActivity} className="space-y-4">
          <Select
            label="Activity Type"
            value={activityForm.activityType}
            onChange={(e) => setActivityForm({ ...activityForm, activityType: e.target.value })}
            options={ACTIVITY_TYPES}
            required
          />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Call / Meeting Discussion Notes <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="e.g. Called customer regarding color catalogue. Customer requested meeting on Sunday morning to finalize exterior weatherproofing shades..."
              value={activityForm.notes}
              onChange={(e) => setActivityForm({ ...activityForm, notes: e.target.value })}
              required
            />
          </div>

          <Input
            label="Outcome / Decision"
            placeholder="e.g. Site visit confirmed for Sunday 10 AM"
            value={activityForm.outcome}
            onChange={(e) => setActivityForm({ ...activityForm, outcome: e.target.value })}
          />

          <Input
            label="Schedule Next Follow-Up Date"
            type="date"
            value={activityForm.scheduledNextDate}
            onChange={(e) => setActivityForm({ ...activityForm, scheduledNextDate: e.target.value })}
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsActivityModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmittingActivity}>
              Save Activity
            </Button>
          </div>
        </form>
      </Modal>

      {/* Convert to Project Modal */}
      <Modal
        isOpen={isConvertModalOpen}
        onClose={() => setIsConvertModalOpen(false)}
        title="Convert Won Opportunity to Active Project"
        subtitle="Generates Customer record and work order without duplicating data"
      >
        <form onSubmit={handleConvertLead} className="space-y-4">
          <Input
            label="Project Title"
            value={convertForm.projectTitle}
            onChange={(e) => setConvertForm({ ...convertForm, projectTitle: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Agreed Project Revenue (₹)"
              type="number"
              value={convertForm.agreedAmount}
              onChange={(e) => setConvertForm({ ...convertForm, agreedAmount: e.target.value })}
              required
            />
            <Input
              label="Expenditure Budget (₹)"
              type="number"
              value={convertForm.budgetAmount}
              onChange={(e) => setConvertForm({ ...convertForm, budgetAmount: e.target.value })}
              helperText="Estimated cost for materials, wages & rentals"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Target Start Date"
              type="date"
              value={convertForm.startDate}
              onChange={(e) => setConvertForm({ ...convertForm, startDate: e.target.value })}
              required
            />
            <Input
              label="Expected Completion Date"
              type="date"
              value={convertForm.expectedCompletionDate}
              onChange={(e) => setConvertForm({ ...convertForm, expectedCompletionDate: e.target.value })}
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsConvertModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isConverting}>
              Confirm & Launch Project
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
