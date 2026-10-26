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
import { PageHeader } from '../components/common/PageHeader';
import { formatDate, formatPhone } from '../utils/formatters';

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
      addToast(`Staff account for ${formData.name} created successfully`);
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

  const columns = [
    {
      header: 'Staff Member',
      render: (u) => (
        <div>
          <div className="font-bold text-slate-900">{u.name}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{u.email}</div>
        </div>
      ),
    },
    {
      header: 'Role & Authorization',
      render: (u) => {
        const roleStyles = {
          owner: 'bg-brand-50 text-brand-800 border-brand-200/80',
          supervisor: 'bg-sky-50 text-sky-800 border-sky-200/80',
          accountant: 'bg-amber-50 text-amber-800 border-amber-200/80',
          worker: 'bg-slate-100 text-slate-700 border-slate-200',
        };
        return (
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${
              roleStyles[u.role] || 'bg-slate-100 text-slate-700'
            }`}
          >
            {u.role}
          </span>
        );
      },
    },
    {
      header: 'Contact Phone',
      render: (u) => (
        <span className="text-slate-700 text-xs font-medium">
          {formatPhone(u.phone)}
        </span>
      ),
    },
    {
      header: 'Account Status',
      align: 'center',
      render: (u) => (
        <span
          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
            u.isActive !== false
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          {u.isActive !== false ? 'Active' : 'Disabled'}
        </span>
      ),
    },
    {
      header: 'Joined On',
      render: (u) => (
        <span className="text-slate-600 text-xs">{formatDate(u.createdAt)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff & Role-Based Access Management"
        subtitle="Configure system accounts, assign supervisor roles, and manage permission access for Trichy Royal Painting personnel."
        breadcrumbs={[{ label: 'Users & Roles' }]}
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => setIsModalOpen(true)}
          >
            Create Staff Account
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={users}
        isLoading={isLoading}
        emptyMessage="No staff accounts found"
      />

      {/* Create User Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        maxWidth="max-w-md"
        title="Create Staff Account"
        subtitle="Assign role permissions and login credentials"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="e.g. S. Saravanan"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <Input
            label="Email Address (Login Username)"
            type="email"
            placeholder="supervisor@trichypainting.in"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />

          <Input
            label="Initial Password"
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="System Role"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              options={[
                { label: 'Site Supervisor', value: 'supervisor' },
                { label: 'Accountant', value: 'accountant' },
                { label: 'Field Worker', value: 'worker' },
                { label: 'Business Owner', value: 'owner' },
              ]}
              required
            />
            <Input
              label="Contact Phone"
              placeholder="+91 98424 xxxxx"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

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
              Create User
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
