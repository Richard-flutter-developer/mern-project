import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Plus,
  Mail,
  Phone,
  User,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  ArrowRight,
  Eye,
} from 'lucide-react';
import { authApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { ActionMenu } from '../components/common/ActionMenu';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { DataTable } from '../components/common/DataTable';
import { PageHeader } from '../components/common/PageHeader';
import { formatDate, formatPhone } from '../utils/formatters';

export const UsersPage = () => {
  const { addToast } = useNotification();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Create Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'supervisor',
    phone: '',
  });

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    role: 'supervisor',
    phone: '',
    status: 'active',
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

  const openEditModal = (u) => {
    setEditingUser(u);
    setEditForm({
      name: u.name,
      role: u.role,
      phone: u.phone || '',
      status: u.status || (u.isActive !== false ? 'active' : 'inactive'),
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setIsSubmitting(true);
    try {
      await authApi.updateUser(editingUser._id, editForm);
      addToast(`Account for ${editForm.name} updated successfully`);
      setIsEditModalOpen(false);
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      addToast(err.message || 'Failed to update user', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (u) => {
    if (u._id === currentUser?.id || u._id === currentUser?._id) {
      addToast('You cannot delete your own active owner account.', 'error');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete staff account for "${u.name}" (${u.email})?`)) {
      return;
    }
    try {
      await authApi.deleteUser(u._id);
      addToast(`User ${u.name} removed successfully`);
      fetchUsers();
    } catch (err) {
      addToast(err.message || 'Failed to delete user', 'error');
    }
  };

  const columns = [
    {
      header: 'Staff Member',
      render: (u) => (
        <div
          onClick={() => openEditModal(u)}
          className="cursor-pointer group/user"
          title="Click to view & edit staff member profile"
        >
          <div className="font-bold text-slate-900 group-hover/user:text-brand-600 transition-colors inline-flex items-center gap-1">
            <span className="group-hover/user:underline">{u.name}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover/user:text-brand-600 group-hover/user:translate-x-0.5 transition-all shrink-0" />
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">{u.email}</div>
        </div>
      ),
    },
    {
      header: 'Role & Authorization',
      render: (u) => {
        const roleStyles = {
          owner: 'bg-brand-50 text-brand-800 border-brand-200/80',
          supervisor: 'bg-blue-50 text-blue-800 border-blue-200/80',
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
      render: (u) => {
        const isActive = u.status === 'active' || (u.status !== 'inactive' && u.isActive !== false);
        return (
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
              isActive
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-300/40'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            {isActive ? 'Active' : 'Disabled'}
          </span>
        );
      },
    },
    {
      header: 'Joined On',
      render: (u) => (
        <span className="text-slate-600 text-xs">{formatDate(u.createdAt)}</span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (u) => {
        const isSelf = u._id === currentUser?.id || u._id === currentUser?._id;
        const menuItems = [
          {
            label: 'Edit Staff Account',
            icon: Edit2,
            onClick: () => openEditModal(u),
          },
        ];

        if (!isSelf) {
          menuItems.push(
            { divider: true },
            {
              label: 'Delete Account',
              icon: Trash2,
              variant: 'danger',
              onClick: () => handleDeleteUser(u),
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
        onRowClick={(u) => openEditModal(u)}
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

      {/* Edit User Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        maxWidth="max-w-md"
        title="Edit Staff Account"
        subtitle={`Update account settings for ${editingUser?.name || 'Staff'}`}
      >
        <form onSubmit={handleUpdateUser} className="space-y-4">
          <Input
            label="Full Name"
            value={editForm.name}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="System Role"
              value={editForm.role}
              onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
              options={[
                { label: 'Site Supervisor', value: 'supervisor' },
                { label: 'Accountant', value: 'accountant' },
                { label: 'Field Worker', value: 'worker' },
                { label: 'Business Owner', value: 'owner' },
              ]}
              required
            />
            <Select
              label="Account Status"
              value={editForm.status}
              onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
              options={[
                { label: 'Active', value: 'active' },
                { label: 'Inactive / Suspended', value: 'inactive' },
              ]}
              required
            />
          </div>

          <Input
            label="Contact Phone"
            value={editForm.phone}
            onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
          />

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
