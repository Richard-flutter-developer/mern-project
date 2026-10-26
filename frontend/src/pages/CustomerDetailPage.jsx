import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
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
} from 'lucide-react';
import { customersApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { Tabs } from '../components/common/Tabs';
import { DataTable } from '../components/common/DataTable';
import { PageHeader } from '../components/common/PageHeader';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatDate, formatINR, formatPhone } from '../utils/formatters';

export const CustomerDetailPage = () => {
  const { id } = useParams();
  const { addToast } = useNotification();

  const [customer, setCustomer] = useState(null);
  const [projects, setProjects] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [activeTab, setActiveTab] = useState('projects');
  const [isLoading, setIsLoading] = useState(true);

  const fetchCustomer = async () => {
    setIsLoading(true);
    try {
      const res = await customersApi.getById(id);
      setCustomer(res.data.customer);
      setProjects(res.data.projects || []);
      setQuotations(res.data.quotations || []);
      setInvoices(res.data.invoices || []);
    } catch (err) {
      addToast(err.message || 'Failed to load customer profile', 'error');
    } finally {
      setIsLoading(false);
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
      render: (p) => (
        <div className="flex items-center gap-2">
          <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-brand-600 h-full rounded-full"
              style={{ width: `${p.completionPercent || 0}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-slate-700">
            {p.completionPercent || 0}%
          </span>
        </div>
      ),
    },
    {
      header: 'Contract Value',
      align: 'right',
      render: (p) => (
        <span className="font-bold text-slate-900">{formatINR(p.contractValue)}</span>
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
            <Link to={`/quotations?action=new&customerId=${customer._id}`}>
              <Button variant="outline" size="sm" icon={FileSpreadsheet}>
                Create Quotation
              </Button>
            </Link>
            <Link to={`/projects?action=new&customerId=${customer._id}`}>
              <Button variant="primary" size="sm" icon={Plus}>
                Start Project
              </Button>
            </Link>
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
          />
        )}

        {activeTab === 'quotations' && (
          <DataTable
            columns={quotationColumns}
            data={quotations}
            emptyMessage="No commercial quotations prepared yet"
          />
        )}

        {activeTab === 'invoices' && (
          <DataTable
            columns={invoiceColumns}
            data={invoices}
            emptyMessage="No tax invoices generated yet"
          />
        )}
      </div>
    </div>
  );
};
