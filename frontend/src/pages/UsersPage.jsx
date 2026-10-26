import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Plus,
  Mail,
  Phone,
  User,
  Lock,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { authApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { DataTable } from '../components/common/DataTable';
import { formatDate } from '../utils/formatters';

export const UsersPage = () => {
  const { addToast } = useNotification();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'supervisor',
    phone: '',
  });

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await authApi.listUsers();
      setUsers(res.data || []);
    } catch (err) {
      addToast(err.message || 'Failed to load user accounts', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await authApi.createUser(formData);
      addToast(`User account for ${formData.name} created successfully`);
      setIsModalOpen(false);
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'supervisor',
        phone: '',
      });
      fetchUsers();
    } catch (err) {
      addToast(err.message || 'Failed to create user', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (user) => {
    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    try {
      await authApi.updateUser(user._id, { status: newStatus });
      addToast(`Account marked as ${newStatus}`);
      fetchUsers();
    } catch (err) {
      addToast(err.message || 'Failed to update user status', 'error');
    }
  };

  const columns = [
    {
      header: 'User Name',
      render: (u) => (
        <div>
          <span className="font-bold text-slate-900 block">{u.name}</span>
          <span className="text-xs text-slate-400">{u.email}</span>
        </div>
      ),
    },
    {
      header: 'Role / Access',
      render: (u) => (
        <span
          className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize ${
            u.role === 'owner'
              ? 'bg-brand-50 text-brand-900 border border-brand-200'
              : u.role === 'supervisor'
              ? 'bg-sky-50 text-sky-800 border border-sky-200'
              : u.role === 'accountant'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          {u.role}
        </span>
      ),
    },
    {
      header: 'Phone',
      accessor: 'phone',
      cellClassName: 'text-xs text-slate-700',
    },
    {
      header: 'Status',
      render: (u) => (
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            u.status === 'active'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          {u.status}
        </span>
      ),
    },
    {
      header: 'Last Login',
      render: (u) => (
        <span className="text-xs text-slate-500">
          {u.lastLogin ? formatDate(u.lastLogin) : 'Never'}
        </span>
      ),
    },
    {
      header: 'Actions',
      render: (u) => (
        <div>
          {u.role !== 'owner' && (
            <button
              onClick={() => handleToggleStatus(u)}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline"
            >
              {u.status === 'active' ? 'Deactivate' : 'Activate'}
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            User Accounts & Role Permissions
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Administer system access for supervisors, accountants, site workers, and master contractors
          </p>
        </div>

        <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsModalOpen(true)}>
          Create User Account
        </Button>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={users}
        isLoading={isLoading}
        emptyMessage="No users found."
      />

      {/* Create User Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New System User"
        subtitle="Assign role-based access for supervisors, accountants, or crew"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="e.g. Selvamani Rajendran"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="user@trichypainting.in"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
            <Input
              label="Contact Phone"
              placeholder="+91 94431 xxxxx"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="System Role"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              options={[
                { value: 'supervisor', label: 'Site Supervisor' },
                { value: 'accountant', label: 'Accountant' },
                { value: 'worker', label: 'Worker' },
                { value: 'owner', label: 'Owner / Administrator' },
              ]}
              required
            />
            <Input
              label="Temporary Password"
              type="password"
              placeholder="Min 6 characters"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Create User
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
