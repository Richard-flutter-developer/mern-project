import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Phone, Mail, MapPin, Briefcase, ArrowRight, Eye, UserPlus, Edit2, Trash2 } from 'lucide-react';
import { customersApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { ActionMenu } from '../components/common/ActionMenu';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { DataTable } from '../components/common/DataTable';
import { PageHeader } from '../components/common/PageHeader';
import { FilterBar } from '../components/common/FilterBar';
import { formatDate, formatPhone, formatINR, TRICHY_AREAS } from '../utils/formatters';

export const CustomersPage = () => {
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const { hasRole } = useAuth();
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
    customerType: 'Residential',
    gstNumber: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit Customer Modal State
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    phone: '',
    email: '',
    area: 'Thillai Nagar',
    street: '',
    alternatePhone: '',
    customerType: 'Residential',
    gstNumber: '',
  });

  const openEditCustomerModal = (customer) => {
    setEditingCustomer(customer);
    setEditFormData({
      name: customer.name || '',
      phone: customer.phone || '',
      email: customer.email || '',
      area: customer.address?.area || 'Thillai Nagar',
      street: customer.address?.street || '',
      alternatePhone: customer.alternatePhone || '',
      customerType: customer.customerType || 'Residential',
      gstNumber: customer.gstNumber || '',
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateCustomer = async (e) => {
    e.preventDefault();
    if (!editingCustomer) return;
    setIsUpdating(true);
    try {
      await customersApi.update(editingCustomer._id, {
        name: editFormData.name,
        phone: editFormData.phone,
        email: editFormData.email,
        alternatePhone: editFormData.alternatePhone,
        customerType: editFormData.customerType,
        gstNumber: editFormData.gstNumber,
        address: {
          street: editFormData.street,
          area: editFormData.area,
          city: 'Trichy',
          state: 'Tamil Nadu',
        },
      });
      addToast(`Customer "${editFormData.name}" updated successfully`);
      setIsEditModalOpen(false);
      setEditingCustomer(null);
      fetchCustomers(pagination.page || 1);
    } catch (err) {
      addToast(err.message || 'Failed to update customer', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteCustomer = async (customer) => {
    if (!window.confirm(`Are you sure you want to delete customer "${customer.name}"?`)) {
      return;
    }
    setIsDeletingId(customer._id);
    try {
      await customersApi.delete(customer._id);
      addToast(`Customer "${customer.name}" removed successfully`);
      fetchCustomers(pagination.page || 1);
    } catch (err) {
      addToast(err.message || 'Failed to delete customer', 'error');
    } finally {
      setIsDeletingId(null);
    }
  };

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

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await customersApi.create({
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        alternatePhone: formData.alternatePhone,
        customerType: formData.customerType,
        gstNumber: formData.gstNumber,
        address: {
          street: formData.street,
          area: formData.area,
          city: 'Trichy',
          state: 'Tamil Nadu',
        },
      });
      addToast('Customer profile registered successfully');
      setIsModalOpen(false);
      setFormData({
        name: '',
        phone: '',
        email: '',
        area: 'Thillai Nagar',
        street: '',
        alternatePhone: '',
        customerType: 'Residential',
        gstNumber: '',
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
      header: 'Customer Details',
      render: (row) => (
        <div>
          <Link
            to={`/customers/${row._id}`}
            className="font-bold text-slate-900 hover:text-brand-600 transition-colors inline-flex items-center gap-1 group/cust"
            title="Click to view customer profile & project history"
          >
            <span className="group-hover/cust:underline">{row.name}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover/cust:text-brand-600 group-hover/cust:translate-x-0.5 transition-all shrink-0" />
          </Link>
          <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
            <span className="capitalize font-semibold text-slate-600">
              {row.customerType || 'Residential'}
            </span>
            {row.gstNumber && <span>• GST: {row.gstNumber}</span>}
          </div>
        </div>
      ),
    },
    {
      header: 'Contact Numbers',
      render: (row) => (
        <div>
          <div className="font-medium text-slate-800">{formatPhone(row.phone)}</div>
          {row.email && (
            <div className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[180px]">
              {row.email}
            </div>
          )}
        </div>
      ),
    },
    {
      header: 'Trichy Location',
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-700">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>{row.address?.area || 'Trichy'}</span>
        </div>
      ),
    },
    {
      header: 'Projects Count',
      align: 'center',
      render: (row) => (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
          <Briefcase className="w-3 h-3 text-slate-400" />
          <span>{row.totalProjectsCount || 0}</span>
        </span>
      ),
    },
    {
      header: 'Outstanding Balance',
      align: 'right',
      render: (row) => {
        const bal = row.outstandingBalance || 0;
        return (
          <div
            className={`font-bold text-xs ${
              bal > 0 ? 'text-amber-700' : 'text-slate-500'
            }`}
          >
            {formatINR(bal)}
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
            label: 'View Profile',
            icon: Eye,
            onClick: () => navigate(`/customers/${row._id}`),
          },
        ];

        if (hasRole('owner', 'supervisor', 'accountant')) {
          menuItems.push({
            label: 'Edit Customer',
            icon: Edit2,
            onClick: () => openEditCustomerModal(row),
          });
        }

        if (hasRole('owner')) {
          menuItems.push(
            { divider: true },
            {
              label: isDeletingId === row._id ? 'Deleting...' : 'Delete Customer',
              icon: Trash2,
              variant: 'danger',
              disabled: isDeletingId === row._id,
              onClick: () => handleDeleteCustomer(row),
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
        title="Customer Directory"
        subtitle="Manage client profiles, residential villa owners, commercial builders, and project histories across Trichy."
        breadcrumbs={[{ label: 'Customers' }]}
        actions={
          hasRole('owner', 'supervisor', 'accountant') && (
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => setIsModalOpen(true)}
            >
              Add Customer
            </Button>
          )
        }
      />

      <FilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          if (val === '') fetchCustomers(1);
        }}
        searchPlaceholder="Search customer name, phone, or area..."
        onReset={() => {
          setSearch('');
          fetchCustomers(1);
        }}
      />

      <DataTable
        columns={columns}
        data={customers}
        isLoading={isLoading}
        emptyMessage="No customer records found"
        emptySubtext="Register your first customer profile using the button above."
        pagination={pagination}
        onPageChange={(page) => fetchCustomers(page)}
        onRowClick={(c) => navigate(`/customers/${c._id}`)}
      />

      {/* New Customer Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        maxWidth="max-w-lg"
        title="Add New Customer Profile"
        subtitle="Create a verified client record for billing and project management"
      >
        <form onSubmit={handleCreateCustomer} className="space-y-4">
          <Input
            label="Customer / Business Name"
            placeholder="e.g. S. Murugan or Annamalai Builders"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Primary Phone"
              placeholder="+91 98424 xxxxx"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
            <Input
              label="Alternate Phone (Optional)"
              placeholder="+91 98424 xxxxx"
              value={formData.alternatePhone}
              onChange={(e) => setFormData({ ...formData, alternatePhone: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Billing Email"
              type="email"
              placeholder="billing@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Select
              label="Customer Segment"
              value={formData.customerType}
              onChange={(e) => setFormData({ ...formData, customerType: e.target.value })}
              options={['Residential', 'Commercial', 'Builder', 'Institutional']}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Trichy Area"
              value={formData.area}
              onChange={(e) => setFormData({ ...formData, area: e.target.value })}
              options={TRICHY_AREAS}
              required
            />
            <Input
              label="GST Number (Optional)"
              placeholder="e.g. 33AAAAA0000A1Z5"
              value={formData.gstNumber}
              onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
            />
          </div>

          <Input
            label="Street Address / Site Location"
            placeholder="e.g. 21, Anna Nagar Main Road"
            value={formData.street}
            onChange={(e) => setFormData({ ...formData, street: e.target.value })}
          />

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              Create Customer
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Customer Modal */}
      {editingCustomer && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingCustomer(null);
          }}
          maxWidth="max-w-lg"
          title={`Edit Customer: ${editingCustomer.name}`}
          subtitle="Update customer contact numbers, area location, or billing details"
        >
          <form onSubmit={handleUpdateCustomer} className="space-y-4">
            <Input
              label="Customer / Business Name"
              value={editFormData.name}
              onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="Primary Phone"
                value={editFormData.phone}
                onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                required
              />
              <Input
                label="Alternate Phone"
                value={editFormData.alternatePhone}
                onChange={(e) => setEditFormData({ ...editFormData, alternatePhone: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="Billing Email"
                type="email"
                value={editFormData.email}
                onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
              />
              <Select
                label="Customer Segment"
                value={editFormData.customerType}
                onChange={(e) => setEditFormData({ ...editFormData, customerType: e.target.value })}
                options={['Residential', 'Commercial', 'Builder', 'Institutional']}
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
                label="GST Number (Optional)"
                value={editFormData.gstNumber}
                onChange={(e) => setEditFormData({ ...editFormData, gstNumber: e.target.value })}
              />
            </div>

            <Input
              label="Street Address / Site Location"
              value={editFormData.street}
              onChange={(e) => setEditFormData({ ...editFormData, street: e.target.value })}
            />

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingCustomer(null);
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
