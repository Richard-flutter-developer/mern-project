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
} from 'lucide-react';
import { customersApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatDate, formatINR } from '../utils/formatters';

export const CustomerDetailPage = () => {
  const { id } = useParams();
  const { addToast } = useNotification();

  const [customer, setCustomer] = useState(null);
  const [projects, setProjects] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [invoices, setInvoices] = useState([]);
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
    return <LoadingSpinner label="Loading customer portfolio..." size="lg" className="min-h-[50vh]" />;
  }

  if (!customer) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
        <p className="text-slate-500 font-bold">Customer record not found</p>
        <Link to="/customers">
          <Button variant="outline" size="sm" className="mt-4">
            Back to Customers
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/customers"
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {customer.name}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Client ID: <span className="font-semibold text-slate-700">{customer._id}</span> • Registered {formatDate(customer.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link to={`/quotations?action=new&customerId=${customer._id}`}>
            <Button variant="outline" size="sm" icon={FileSpreadsheet}>
              New Quotation
            </Button>
          </Link>
          <Link to={`/projects?action=new&customerId=${customer._id}`}>
            <Button variant="primary" size="sm" icon={Plus}>
              New Project
            </Button>
          </Link>
        </div>
      </div>

      {/* Customer Info Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-4">
          Contact & Location Information
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-sm">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Primary Phone</p>
            <p className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-brand-600" />
              <span>{customer.phone}</span>
            </p>
            {customer.alternatePhone && (
              <p className="text-xs text-slate-500 mt-0.5">Alt: {customer.alternatePhone}</p>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Email</p>
            <p className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>{customer.email || 'Not on file'}</span>
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Site / Postal Address</p>
            <p className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <span>
                {customer.siteAddress?.street ? `${customer.siteAddress.street}, ` : ''}
                {customer.siteAddress?.area || 'Trichy'}, Trichy, Tamil Nadu
              </span>
            </p>
          </div>
        </div>

        {customer.notes && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Customer History / Notes</p>
            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
              {customer.notes}
            </p>
          </div>
        )}
      </div>

      {/* Projects History */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-brand-600" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Contracted Projects ({projects.length})
            </h3>
          </div>
        </div>

        {projects.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center italic">No projects recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {projects.map((p) => (
              <div
                key={p._id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100 gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{p.title}</span>
                    <StatusBadge status={p.status} />
                  </div>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                    <span className="font-semibold text-slate-700">{p.projectNumber}</span>
                    <span>•</span>
                    <span>Target: {formatDate(p.expectedCompletionDate)}</span>
                    <span>•</span>
                    <span>Progress: {p.progressPercentage || 0}%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="text-right">
                    <div className="font-bold text-slate-900 text-sm">{formatINR(p.agreedAmount)}</div>
                    <div className="text-[10px] text-slate-400">Agreed Revenue</div>
                  </div>
                  <Link
                    to={`/projects/${p._id}`}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-white"
                  >
                    View Project
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quotations and Invoices in 2 cols */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quotations */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-brand-600" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                Quotations ({quotations.length})
              </h3>
            </div>
          </div>

          {quotations.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center italic">No quotations sent yet.</p>
          ) : (
            <div className="space-y-3">
              {quotations.map((q) => (
                <div key={q._id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{q.quotationNumber}</span>
                    <span className="text-slate-400 ml-2">{formatDate(q.createdAt)}</span>
                    <div className="mt-1">
                      <StatusBadge status={q.status} />
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-sm text-slate-900 block">{formatINR(q.grandTotal)}</span>
                    <Link to={`/quotations/${q._id}`} className="text-brand-600 hover:underline font-semibold text-[11px]">
                      View Estimate
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Invoices */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                Invoices & Payments ({invoices.length})
              </h3>
            </div>
          </div>

          {invoices.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center italic">No invoices issued yet.</p>
          ) : (
            <div className="space-y-3">
              {invoices.map((inv) => (
                <div key={inv._id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{inv.invoiceNumber}</span>
                    <span className="text-slate-400 ml-2">Due: {formatDate(inv.dueDate)}</span>
                    <div className="mt-1">
                      <StatusBadge status={inv.status} />
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-sm text-slate-900 block">{formatINR(inv.totalAmount)}</span>
                    <span className="text-[10px] text-rose-600 font-semibold block">
                      Balance: {formatINR(inv.balanceDue)}
                    </span>
                    <Link to={`/invoices/${inv._id}`} className="text-brand-600 hover:underline font-semibold text-[11px]">
                      View Invoice
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
