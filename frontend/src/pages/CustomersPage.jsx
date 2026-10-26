import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Phone, Mail, MapPin, Briefcase, ArrowRight } from 'lucide-react';
import { customersApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { DataTable } from '../components/common/DataTable';
import { formatDate, TRICHY_AREAS } from '../utils/formatters';

export const CustomersPage = () => {
  const { addToast } = useNotification();
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  // New Customer Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    area: 'Thillai Nagar',
    street: '',
    alternatePhone: '',
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCustomers = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await customersApi.list({ page, limit: 20, search });
      setCustomers(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 20, total: 0 });
    } catch (err) {
      addToast(err.message || 'Failed to load customers', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers(1);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCustomers(1);
  };

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await customersApi.create({
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        siteAddress: {
          street: formData.street,
          area: formData.area,
          city: 'Trichy',
          state: 'Tamil Nadu',
        },
        alternatePhone: formData.alternatePhone,
        notes: formData.notes,
      });
      addToast('Customer profile created successfully');
      setIsModalOpen(false);
      setFormData({
        name: '',
        phone: '',
        email: '',
        area: 'Thillai Nagar',
        street: '',
        alternatePhone: '',
        notes: '',
      });
      fetchCustomers(1);
    } catch (err) {
      addToast(err.message || 'Failed to create customer', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Customer Name',
      render: (c) => (
        <div>
          <Link
            to={`/customers/${c._id}`}
            className="font-bold text-slate-900 hover:text-brand-600 transition-colors"
          >
            {c.name}
          </Link>
          <div className="text-xs text-slate-500 mt-0.5">
            Registered: {formatDate(c.createdAt)}
          </div>
        </div>
      ),
    },
    {
      header: 'Contact',
      render: (c) => (
        <div className="text-xs">
          <div className="font-semibold text-slate-800 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-brand-600" />
            <span>{c.phone}</span>
          </div>
          {c.email && (
            <div className="text-slate-400 flex items-center gap-1.5 mt-0.5">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>{c.email}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      header: 'Site Location / Area',
      render: (c) => (
        <div className="text-xs text-slate-700 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          <span>
            {c.siteAddress?.street ? `${c.siteAddress.street}, ` : ''}
            {c.siteAddress?.area || 'Trichy'}
          </span>
        </div>
      ),
    },
    {
      header: 'Projects',
      render: (c) => (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-800">
          <Briefcase className="w-3.5 h-3.5 text-slate-500" />
          <span>{c.totalProjects || 0} Projects</span>
        </span>
      ),
    },
    {
      header: 'Action',
      render: (c) => (
        <Link
          to={`/customers/${c._id}`}
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1"
        >
          <span>View Profile</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Customer Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage residential homeowners, commercial builders, and architects across Trichy
          </p>
        </div>

        <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsModalOpen(true)}>
          New Customer
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-md">
          <Input
            placeholder="Search by name, phone, or Trichy area..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={Search}
          />
          <Button type="submit" variant="secondary" size="md">
            Search
          </Button>
        </form>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={customers}
        isLoading={isLoading}
        pagination={pagination}
        onPageChange={(p) => fetchCustomers(p)}
        emptyMessage="No customers found."
      />

      {/* New Customer Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Customer Profile"
        subtitle="Record contact information and default site address in Trichy"
      >
        <form onSubmit={handleCreateCustomer} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Customer Full Name"
              placeholder="e.g. A. Meenakshi Sundaram"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Input
              label="Primary Phone Number"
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
            <Input
              label="Alternate Contact Phone"
              placeholder="+91 xxxxx xxxxx"
              value={formData.alternatePhone}
              onChange={(e) => setFormData({ ...formData, alternatePhone: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Trichy Site Area"
              value={formData.area}
              onChange={(e) => setFormData({ ...formData, area: e.target.value })}
              options={TRICHY_AREAS}
              required
            />
            <Input
              label="Street Address / House No."
              placeholder="e.g. 22, Sannathi Street"
              value={formData.street}
              onChange={(e) => setFormData({ ...formData, street: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Customer Notes / Background
            </label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="e.g. Referred by Dr. Ranganathan. Owns property in Srirangam and farmhouse in Vayalur..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Save Customer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
