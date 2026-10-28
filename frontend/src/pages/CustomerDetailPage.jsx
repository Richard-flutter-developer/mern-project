import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  FileSpreadsheet,
  CreditCard,
  Plus,
  ArrowRight,
  User,
  Building,
  Edit2,
  Trash2,
} from 'lucide-react';
import { customersApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { Tabs } from '../components/common/Tabs';
import { DataTable } from '../components/common/DataTable';
import { PageHeader } from '../components/common/PageHeader';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatDate, formatINR, formatPhone, TRICHY_AREAS } from '../utils/formatters';

const CUSTOMER_TYPES = [
  'Residential',
  'Commercial',
  'Industrial',
  'Builder / Architect',
];

export const CustomerDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const { hasRole } = useAuth();

  const [customer, setCustomer] = useState(null);
  const [projects, setProjects] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [activeTab, setActiveTab] = useState('projects');
  const [isLoading, setIsLoading] = useState(true);

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    email: '',
    alternatePhone: '',
    customerType: 'Residential',
    gstNumber: '',
    area: 'Thillai Nagar',
    street: '',
    notes: '',
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCustomer = async () => {
    setIsLoading(true);
    try {
      const res = await customersApi.getById(id);
      const c = res.data.customer;
      setCustomer(c);
      setProjects(res.data.projects || []);
      setQuotations(res.data.quotations || []);
      setInvoices(res.data.invoices || []);
      if (c) {
        setEditForm({
          name: c.name || '',
          phone: c.phone || '',
          email: c.email || '',
          alternatePhone: c.alternatePhone || '',
          customerType: c.customerType || 'Residential',
          gstNumber: c.gstNumber || '',
          area: c.siteAddress?.area || c.address?.area || 'Thillai Nagar',
          street: c.siteAddress?.street || c.address?.street || '',
          notes: c.notes || '',
        });
      }
    } catch (err) {
      addToast(err.message || 'Failed to load customer profile', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateCustomer = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      await customersApi.update(id, {
        name: editForm.name,
        phone: editForm.phone,
        email: editForm.email,
        alternatePhone: editForm.alternatePhone,
        customerType: editForm.customerType,
        gstNumber: editForm.gstNumber,
        address: {
          area: editForm.area,
          street: editForm.street,
          city: 'Trichy',
          state: 'Tamil Nadu',
        },
        siteAddress: {
          area: editForm.area,
          street: editForm.street,
          city: 'Trichy',
          state: 'Tamil Nadu',
        },
        notes: editForm.notes,
      });

      addToast('Customer profile updated successfully');
      setIsEditModalOpen(false);
      fetchCustomer();
    } catch (err) {
      addToast(err.message || 'Failed to update customer', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteCustomer = async () => {
    if (!window.confirm(`Are you sure you want to delete customer ${customer?.name}? This action cannot be undone.`)) {
      return;
    }
    setIsDeleting(true);
    try {
      await customersApi.delete(id);
      addToast('Customer deleted successfully');
      navigate('/customers');
    } catch (err) {
      addToast(err.message || 'Failed to delete customer', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  if (isLoading) {
    return (
      <LoadingSpinner
        label="Loading customer portfolio & transaction records..."
        size="lg"
        className="min-h-[50vh]"
      />
    );
  }

  if (!customer) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12">
        <p className="text-slate-800 font-bold text-sm">Customer Profile Not Found</p>
        <p className="text-xs text-slate-500 mt-1">This record may have been merged or removed.</p>
        <Link to="/customers" className="inline-block mt-4">
          <Button variant="outline" size="sm" icon={ArrowLeft}>
            Back to Customers
          </Button>
        </Link>
      </div>
    );
  }

  const projectColumns = [
    {
      header: 'Project Name',
      render: (p) => (
        <div>
          <Link
            to={`/projects/${p._id}`}
            className="font-bold text-slate-900 hover:text-brand-700"
          >
            {p.title}
          </Link>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {p.projectNumber} • {p.siteAddress?.area || 'Trichy'}
          </div>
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
          <div className="flex items-center gap-2">
            <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  p.status === 'Delayed'
                    ? 'bg-rose-500'
                    : progress >= 100
                    ? 'bg-emerald-500'
                    : 'bg-brand-600'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-slate-700">
              {progress}%
            </span>
          </div>
        );
      },
    },
    {
      header: 'Contract Value',
      align: 'right',
      render: (p) => (
        <span className="font-bold text-slate-900">{formatINR(p.agreedAmount ?? p.contractValue ?? 0)}</span>
      ),
    },
    {
      header: 'Action',
      align: 'right',
      render: (p) => (
        <Link
          to={`/projects/${p._id}`}
          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs"
        >
          View
        </Link>
      ),
    },
  ];

  const quotationColumns = [
    {
      header: 'Quote Reference',
      render: (q) => (
        <div>
          <Link
            to={`/quotations/${q._id}`}
            className="font-bold text-slate-900 hover:text-brand-700"
          >
            {q.quotationNumber}
          </Link>
          <div className="text-[11px] text-slate-400 mt-0.5">{q.projectTitle}</div>
        </div>
      ),
    },
    {
      header: 'Status',
      render: (q) => <StatusBadge status={q.status} size="xs" />,
    },
    {
      header: 'Grand Total',
      align: 'right',
      render: (q) => (
        <span className="font-bold text-slate-900">{formatINR(q.grandTotal)}</span>
      ),
    },
    {
      header: 'Valid Until',
      render: (q) => <span className="text-slate-600">{formatDate(q.validUntil)}</span>,
    },
    {
      header: 'Action',
      align: 'right',
      render: (q) => (
        <Link
          to={`/quotations/${q._id}`}
          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs"
        >
          Review
        </Link>
      ),
    },
  ];

  const invoiceColumns = [
    {
      header: 'Invoice #',
      render: (inv) => (
        <Link
          to={`/invoices/${inv._id}`}
          className="font-bold text-slate-900 hover:text-brand-700"
        >
          {inv.invoiceNumber}
        </Link>
      ),
    },
    {
      header: 'Status',
      render: (inv) => <StatusBadge status={inv.status} size="xs" />,
    },
    {
      header: 'Billed Amount',
      align: 'right',
      render: (inv) => (
        <span className="font-bold text-slate-900">{formatINR(inv.totalAmount)}</span>
      ),
    },
    {
      header: 'Balance Due',
      align: 'right',
      render: (inv) => {
        const bal = inv.balanceDue || 0;
        return (
          <span
            className={`font-bold ${
              bal > 0 ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {formatINR(bal)}
          </span>
        );
      },
    },
    {
      header: 'Due Date',
      render: (inv) => <span className="text-slate-600">{formatDate(inv.dueDate)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={customer.name}
        subtitle={`Client registered in ${customer.address?.area || 'Trichy'} • Profile created ${formatDate(customer.createdAt)}`}
        breadcrumbs={[{ label: 'Customers', to: '/customers' }, { label: customer.name }]}
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            {customer.customerType || 'Residential'}
          </span>
        }
        actions={
          <div className="flex items-center gap-2">
            {hasRole('owner', 'supervisor', 'accountant') && (
              <Button
                variant="outline"
                size="sm"
                icon={Edit2}
                onClick={() => setIsEditModalOpen(true)}
              >
                Edit Profile
              </Button>
            )}

            <Link to={`/quotations?action=new&customerId=${customer._id}`}>
              <Button variant="outline" size="sm" icon={FileSpreadsheet}>
                Create Quotation
              </Button>
            </Link>

            {hasRole('owner', 'supervisor') && (
              <Link to={`/projects?action=new&customerId=${customer._id}`}>
                <Button variant="primary" size="sm" icon={Plus}>
                  Start Project
                </Button>
              </Link>
            )}

            {hasRole('owner') && (
              <Button
                variant="ghost"
                size="sm"
                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                icon={Trash2}
                isLoading={isDeleting}
                onClick={handleDeleteCustomer}
              >
                Delete
              </Button>
            )}
          </div>
        }
      />

      {/* Profile Overview Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-3 mb-4">
          Customer Profile & Account Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <p className="text-slate-400 text-[11px] font-medium">Primary Contact</p>
            <div className="flex items-center gap-2 mt-0.5">
              <a
                href={`tel:${customer.phone}`}
                className="font-bold text-brand-700 hover:underline flex items-center gap-1"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{formatPhone(customer.phone)}</span>
              </a>
            </div>
            {customer.alternatePhone && (
              <p className="text-[11px] text-slate-400 mt-0.5">
                Alt: {formatPhone(customer.alternatePhone)}
              </p>
            )}
          </div>

          <div>
            <p className="text-slate-400 text-[11px] font-medium">Billing Email</p>
            <p className="text-slate-800 font-semibold mt-0.5 truncate">
              {customer.email || 'Not provided'}
            </p>
          </div>

          <div>
            <p className="text-slate-400 text-[11px] font-medium">Address & Landmark</p>
            <p className="text-slate-800 font-semibold mt-0.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                {customer.address?.street ? `${customer.address.street}, ` : ''}
                {customer.address?.area || 'Trichy'}
              </span>
            </p>
          </div>

          <div>
            <p className="text-slate-400 text-[11px] font-medium">Outstanding Balance</p>
            <p
              className={`text-base font-bold mt-0.5 ${
                (customer.outstandingBalance || 0) > 0
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              {formatINR(customer.outstandingBalance || 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Tabbed Portfolio Records */}
      <div>
        <Tabs
          tabs={[
            { id: 'projects', label: 'Painting Projects', badge: projects.length, icon: Briefcase },
            { id: 'quotations', label: 'Quotations', badge: quotations.length, icon: FileSpreadsheet },
            { id: 'invoices', label: 'Invoices & Payments', badge: invoices.length, icon: CreditCard },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {activeTab === 'projects' && (
          <DataTable
            columns={projectColumns}
            data={projects}
            emptyMessage="No painting projects contracted yet"
            emptySubtext="Convert an accepted quotation to launch this client's first project."
            onRowClick={(p) => navigate(`/projects/${p._id}`)}
          />
        )}

        {activeTab === 'quotations' && (
          <DataTable
            columns={quotationColumns}
            data={quotations}
            emptyMessage="No commercial quotations prepared yet"
            onRowClick={(q) => navigate(`/quotations/${q._id}`)}
          />
        )}

        {activeTab === 'invoices' && (
          <DataTable
            columns={invoiceColumns}
            data={invoices}
            emptyMessage="No milestone invoices generated yet"
            onRowClick={(inv) => navigate(`/invoices/${inv._id}`)}
          />
        )}
      </div>

      {/* Edit Customer Profile Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        maxWidth="max-w-lg"
        title="Edit Customer Profile"
        subtitle={`Update contact numbers and billing details for ${customer.name}`}
      >
        <form onSubmit={handleUpdateCustomer} className="space-y-4">
          <Input
            label="Customer / Company Name"
            value={editForm.name}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Primary Mobile Phone"
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              required
            />
            <Input
              label="Alternate Contact Phone"
              value={editForm.alternatePhone}
              onChange={(e) => setEditForm({ ...editForm, alternatePhone: e.target.value })}
              placeholder="e.g. +91 94431 xxxxx"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Billing Email"
              type="email"
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
            />
            <Select
              label="Client Category"
              value={editForm.customerType}
              onChange={(e) => setEditForm({ ...editForm, customerType: e.target.value })}
              options={CUSTOMER_TYPES}
              required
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
              label="GST Identification Number (GSTIN)"
              value={editForm.gstNumber}
              onChange={(e) => setEditForm({ ...editForm, gstNumber: e.target.value })}
              placeholder="Optional for residential"
            />
          </div>

          <Input
            label="Street Address / Site Location"
            value={editForm.street}
            onChange={(e) => setEditForm({ ...editForm, street: e.target.value })}
            placeholder="e.g. 14, Main Road, Cantonment"
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Internal Notes / Billing Instructions
            </label>
            <textarea
              rows={2}
              value={editForm.notes}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
              placeholder="e.g. Client requests GST invoice copy via WhatsApp after project milestone..."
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
            <Button type="submit" variant="primary" size="sm" isLoading={isUpdating}>
              Save Profile Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
