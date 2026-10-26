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
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatDateTime } from '../utils/formatters';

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
    defaultTaxRate: 18,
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
        area: s.address?.area || '',
        city: s.address?.city || 'Trichy',
        state: s.address?.state || 'Tamil Nadu',
        pincode: s.address?.pincode || '',
        gstNumber: s.gstNumber || '',
        defaultTaxRate: s.defaultTaxRate || 18,
        bankName: s.bankDetails?.bankName || '',
        accountHolder: s.bankDetails?.accountHolder || '',
        accountNumber: s.bankDetails?.accountNumber || '',
        ifscCode: s.bankDetails?.ifscCode || '',
        upiId: s.bankDetails?.upiId || '',
        quotationTerms: s.terms?.quotation || '',
        invoiceTerms: s.terms?.invoice || '',
      });
    } catch (err) {
      addToast(err.message || 'Failed to load settings', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const res = await settingsApi.getAuditLogs({ limit: 50 });
      setAuditLogs(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    if (activeTab === 'audit' && hasRole('owner')) {
      fetchAuditLogs();
    }
  }, [activeTab]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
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
        bankDetails: {
          bankName: formData.bankName,
          accountHolder: formData.accountHolder,
          accountNumber: formData.accountNumber,
          ifscCode: formData.ifscCode,
          upiId: formData.upiId,
        },
        terms: {
          quotation: formData.quotationTerms,
          invoice: formData.invoiceTerms,
        },
      });

      addToast('Business settings and branding updated successfully');
      fetchSettings();
    } catch (err) {
      addToast(err.message || 'Failed to save settings', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner label="Loading business settings..." size="lg" className="min-h-[50vh]" />;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Business Settings & Configuration
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Configure contractor branding, Trichy office address, GST registration, and bank details
          </p>
        </div>

        {activeTab !== 'audit' && (
          <Button
            variant="primary"
            size="sm"
            icon={Save}
            onClick={handleSaveSettings}
            isLoading={isSaving}
          >
            Save Changes
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 text-xs font-semibold text-slate-600">
        <button
          onClick={() => setActiveTab('profile')}
          className={`py-3 px-4 border-b-2 transition-colors ${
            activeTab === 'profile'
              ? 'border-brand-500 text-slate-950 font-bold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          Company Profile & GST
        </button>
        <button
          onClick={() => setActiveTab('banking')}
          className={`py-3 px-4 border-b-2 transition-colors ${
            activeTab === 'banking'
              ? 'border-brand-500 text-slate-950 font-bold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          Bank & UPI Details
        </button>
        <button
          onClick={() => setActiveTab('terms')}
          className={`py-3 px-4 border-b-2 transition-colors ${
            activeTab === 'terms'
              ? 'border-brand-500 text-slate-950 font-bold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          Default Terms & Policies
        </button>
        {hasRole('owner') && (
          <button
            onClick={() => setActiveTab('audit')}
            className={`py-3 px-4 border-b-2 transition-colors ${
              activeTab === 'audit'
                ? 'border-brand-500 text-slate-950 font-bold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Security Audit Trail
          </button>
        )}
      </div>

      {/* TAB 1: PROFILE & GST */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveSettings} className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Input
              label="Business Trade Name"
              value={formData.businessName}
              onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
              required
            />
            <Input
              label="Tagline / Motto"
              value={formData.tagline}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Input
              label="Official Phone"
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
            <Input
              label="GSTIN Number"
              placeholder="e.g. 33AABCT1234F1Z5"
              value={formData.gstNumber}
              onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
            />
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-3">
              Office / Godown Address in Trichy
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Street / Landmark"
                value={formData.street}
                onChange={(e) => setFormData({ ...formData, street: e.target.value })}
              />
              <Input
                label="Area / Locality"
                placeholder="e.g. Thillai Nagar / KK Nagar"
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <Input
                label="City"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
              <Input
                label="State"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              />
              <Input
                label="Pincode"
                value={formData.pincode}
                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
              />
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: BANK & UPI */}
      {activeTab === 'banking' && (
        <form onSubmit={handleSaveSettings} className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
          <p className="text-xs text-slate-500">
            These payment details appear on generated quotations and tax invoices for customer payments.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Input
              label="Bank Name & Branch"
              placeholder="e.g. State Bank of India, Thillai Nagar"
              value={formData.bankName}
              onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
            />
            <Input
              label="Account Holder Name"
              value={formData.accountHolder}
              onChange={(e) => setFormData({ ...formData, accountHolder: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Input
              label="Account Number"
              value={formData.accountNumber}
              onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
            />
            <Input
              label="IFSC Code"
              value={formData.ifscCode}
              onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value })}
            />
            <Input
              label="UPI ID / VPA"
              placeholder="e.g. trichypainting@sbi"
              value={formData.upiId}
              onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
            />
          </div>
        </form>
      )}

      {/* TAB 3: DEFAULT TERMS & TAX */}
      {activeTab === 'terms' && (
        <form onSubmit={handleSaveSettings} className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
          <div className="w-48">
            <Input
              label="Default GST Tax Rate (%)"
              type="number"
              value={formData.defaultTaxRate}
              onChange={(e) => setFormData({ ...formData, defaultTaxRate: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Default Quotation Terms & Conditions
            </label>
            <textarea
              rows={4}
              className="w-full rounded-lg border border-slate-300 p-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={formData.quotationTerms}
              onChange={(e) => setFormData({ ...formData, quotationTerms: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Default Invoice Terms & Notes
            </label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-slate-300 p-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={formData.invoiceTerms}
              onChange={(e) => setFormData({ ...formData, invoiceTerms: e.target.value })}
            />
          </div>
        </form>
      )}

      {/* TAB 4: AUDIT LOGS */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 overflow-hidden">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-4">
            Security & Sensitive Operations Audit Trail
          </h3>

          <div className="space-y-3">
            {auditLogs.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center italic">No audit records found.</p>
            ) : (
              auditLogs.map((log) => (
                <div key={log._id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs flex justify-between items-start">
                  <div>
                    <span className="font-bold text-slate-900">{log.action}</span>
                    <span className="text-slate-500 ml-2">Entity: {log.entityType}</span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      User: {log.performedBy?.name || 'System'} ({log.performedBy?.role || 'System'}) • IP: {log.ipAddress || '127.0.0.1'}
                    </p>
                  </div>
                  <span className="text-[10px] text-slate-400 whitespace-nowrap">
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
