import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Building,
  CreditCard,
  FileText,
  Shield,
  Save,
  CheckCircle,
} from 'lucide-react';
import { settingsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { PageHeader } from '../components/common/PageHeader';
import { Tabs } from '../components/common/Tabs';
import { DataTable } from '../components/common/DataTable';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatDateTime, TRICHY_AREAS } from '../utils/formatters';

export const SettingsPage = () => {
  const { hasRole } = useAuth();
  const { addToast } = useNotification();

  const [activeTab, setActiveTab] = useState('profile'); // profile, banking, terms, audit
  const [settings, setSettings] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    businessName: '',
    tagline: '',
    phone: '',
    email: '',
    street: '',
    area: '',
    city: 'Trichy',
    state: 'Tamil Nadu',
    pincode: '620018',
    gstNumber: '',
    defaultTaxRate: 0,
    bankName: '',
    accountHolder: '',
    accountNumber: '',
    ifscCode: '',
    upiId: '',
    quotationTerms: '',
    invoiceTerms: '',
  });

  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const res = await settingsApi.get();
      const s = res.data;
      setSettings(s);
      setFormData({
        businessName: s.businessName || '',
        tagline: s.tagline || '',
        phone: s.phone || '',
        email: s.email || '',
        street: s.address?.street || '',
        area: s.address?.area || 'Thillai Nagar',
        city: s.address?.city || 'Trichy',
        state: s.address?.state || 'Tamil Nadu',
        pincode: s.address?.pincode || '620018',
        gstNumber: s.gstNumber || '',
        defaultTaxRate: s.defaultTaxRate || 0,
        bankName: s.bankingDetails?.bankName || '',
        accountHolder: s.bankingDetails?.accountHolder || '',
        accountNumber: s.bankingDetails?.accountNumber || '',
        ifscCode: s.bankingDetails?.ifscCode || '',
        upiId: s.bankingDetails?.upiId || '',
        quotationTerms: s.quotationTerms || '',
        invoiceTerms: s.invoiceTerms || '',
      });
    } catch (err) {
      addToast(err.message || 'Failed to load business settings', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const res = await settingsApi.getAuditLogs();
      setAuditLogs(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    if (activeTab === 'audit') {
      fetchAuditLogs();
    }
  }, [activeTab]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!hasRole('owner')) {
      addToast('Only business owners can update business settings', 'warning');
      return;
    }

    setIsSaving(true);
    try {
      await settingsApi.update({
        businessName: formData.businessName,
        tagline: formData.tagline,
        phone: formData.phone,
        email: formData.email,
        address: {
          street: formData.street,
          area: formData.area,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        },
        gstNumber: formData.gstNumber,
        defaultTaxRate: Number(formData.defaultTaxRate) || 18,
        bankingDetails: {
          bankName: formData.bankName,
          accountHolder: formData.accountHolder,
          accountNumber: formData.accountNumber,
          ifscCode: formData.ifscCode,
          upiId: formData.upiId,
        },
        quotationTerms: formData.quotationTerms,
        invoiceTerms: formData.invoiceTerms,
      });

      addToast('Business settings and bank details updated successfully');
      fetchSettings();
    } catch (err) {
      addToast(err.message || 'Failed to update settings', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <LoadingSpinner
        label="Loading business settings & legal parameters..."
        size="lg"
        className="min-h-[50vh]"
      />
    );
  }

  const auditColumns = [
    {
      header: 'Timestamp',
      render: (log) => (
        <span className="text-slate-600 text-xs">
          {formatDateTime(log.createdAt || log.timestamp)}
        </span>
      ),
    },
    {
      header: 'Actor',
      render: (log) => (
        <span className="font-bold text-slate-800 text-xs">
          {log.user?.name || log.userId?.name || 'Administrator'}
        </span>
      ),
    },
    {
      header: 'Action Performed',
      render: (log) => (
        <span className="font-semibold text-slate-900 text-xs">{log.action}</span>
      ),
    },
    {
      header: 'Target Entity',
      render: (log) => (
        <span className="text-xs text-slate-600 font-mono">
          {log.targetEntity || log.module}
        </span>
      ),
    },
    {
      header: 'Details',
      render: (log) => (
        <span className="text-xs text-slate-500 truncate max-w-xs block">
          {log.details || log.ipAddress || '—'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Profile & Legal Configuration"
        subtitle="Manage Trichy Royal Painting registration, bank details, standard quotation terms, and immutable audit logs."
        breadcrumbs={[{ label: 'Settings' }]}
        actions={
          hasRole('owner') && (
            <Button
              variant="primary"
              size="sm"
              icon={Save}
              isLoading={isSaving}
              onClick={handleSave}
            >
              Save Configuration
            </Button>
          )
        }
      />

      <Tabs
        tabs={[
          { id: 'profile', label: 'Company Profile & Info', icon: Building },
          { id: 'banking', label: 'Bank & UPI Payment Gateway', icon: CreditCard },
          { id: 'terms', label: 'Quotation & Invoice Terms', icon: FileText },
          { id: 'audit', label: 'System Audit Trail', icon: Shield },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* Profile & Registration Form */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSave} className="space-y-5 max-w-3xl">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2.5">
              Contractor Identity & Address
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Enterprise Business Name"
                value={formData.businessName}
                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                required
              />
              <Input
                label="Official Tagline"
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Primary Business Phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
              <Input
                label="Official Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Select
                label="Trichy Hub Area"
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                options={TRICHY_AREAS}
                required
              />
              <Input
                label="Street Address"
                value={formData.street}
                onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                className="sm:col-span-2"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 p-4 rounded-xl bg-neutral-50 text-xs text-neutral-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-bold text-neutral-900 block">Tax Registration Status: Non-GST Contractor</span>
                <span className="text-[11px] text-neutral-500">Operating below GST threshold • All quotations, estimates, and billing are 100% Tax-Free.</span>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 self-start sm:self-auto">
                Tax-Free (0% GST)
              </span>
            </div>
          </div>
        </form>
      )}

      {/* Banking & UPI Details */}
      {activeTab === 'banking' && (
        <form onSubmit={handleSave} className="space-y-5 max-w-3xl">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2.5">
              Bank Account Details for Client Invoice Receipts
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Bank Name"
                placeholder="e.g. HDFC Bank, Thillai Nagar"
                value={formData.bankName}
                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
              />
              <Input
                label="Account Beneficiary Name"
                placeholder="Trichy Royal Painting Contractors"
                value={formData.accountHolder}
                onChange={(e) => setFormData({ ...formData, accountHolder: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Current / Savings A/C Number"
                placeholder="50200012345678"
                value={formData.accountNumber}
                onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
              />
              <Input
                label="Bank IFSC Code"
                placeholder="HDFC0001234"
                value={formData.ifscCode}
                onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value })}
              />
            </div>

            <Input
              label="UPI Virtual Payment Address (GPay / PhonePe / Paytm)"
              placeholder="trichypainting@hdfcbank"
              value={formData.upiId}
              onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
            />
          </div>
        </form>
      )}

      {/* Terms & Conditions */}
      {activeTab === 'terms' && (
        <form onSubmit={handleSave} className="space-y-5 max-w-3xl">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2.5">
              Standard Commercial Clauses
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Default Quotation Clauses & Payment Milestones
              </label>
              <textarea
                rows={4}
                value={formData.quotationTerms}
                onChange={(e) => setFormData({ ...formData, quotationTerms: e.target.value })}
                className="w-full text-xs rounded-xl border border-slate-200 p-3 text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Standard Tax Invoice Terms & Payment Penalties
              </label>
              <textarea
                rows={4}
                value={formData.invoiceTerms}
                onChange={(e) => setFormData({ ...formData, invoiceTerms: e.target.value })}
                className="w-full text-xs rounded-xl border border-slate-200 p-3 text-slate-800"
              />
            </div>
          </div>
        </form>
      )}

      {/* System Audit Logs */}
      {activeTab === 'audit' && (
        <DataTable
          columns={auditColumns}
          data={auditLogs}
          emptyMessage="No audit log records recorded"
        />
      )}
    </div>
  );
};
