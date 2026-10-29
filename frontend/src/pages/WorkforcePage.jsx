import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  HardHat,
  Plus,
  Phone,
  UserCheck,
  Calendar,
  Briefcase,
  Shield,
  Edit2,
  Trash2,
  ArrowRight,
  Eye,
} from 'lucide-react';
import { workersApi, authApi } from '../services/api';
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
import { formatINR, formatDate, formatPhone } from '../utils/formatters';

const TRADES = [
  'Master Painter',
  'Senior Painter',
  'Junior Painter',
  'Wall Putty Specialist',
  'Wood Polisher',
  'Waterproofing Technician',
  'Scaffolding Expert',
  'Helper',
  'Supervisor',
  'Other',
];

export const WorkforcePage = () => {
  const { addToast } = useNotification();
  const { hasRole } = useAuth();

  const [workers, setWorkers] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 30, total: 0 });
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [tradeFilter, setTradeFilter] = useState('');

  // Add Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    trade: 'Painter',
    wageType: 'Daily Wage',
    dailyWage: '950',
    pieceRatePerSqFt: '3.50',
    pieceRateTask: 'Putty Leveling & Sanding',
    assignedSupervisor: '',
    emergencyName: '',
    emergencyPhone: '',
    notes: '',
  });

  // Edit Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    phone: '',
    trade: 'Painter',
    wageType: 'Daily Wage',
    dailyWage: '950',
    pieceRatePerSqFt: '3.50',
    pieceRateTask: 'Putty Leveling & Sanding',
    assignedSupervisor: '',
    emergencyName: '',
    emergencyPhone: '',
    isActive: true,
    notes: '',
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState(null);
  const [viewingWorker, setViewingWorker] = useState(null);

  const fetchWorkers = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await workersApi.list({
        page,
        limit: 30,
        search,
        trade: tradeFilter,
      });
      setWorkers(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 30, total: 0 });
    } catch (err) {
      addToast(err.message || 'Failed to load workers directory', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadSupervisors = async () => {
    try {
      const res = await authApi.listUsers();
      setSupervisors(
        (res.data || []).filter((u) => u.role === 'supervisor' || u.role === 'owner')
      );
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchWorkers(1);
    loadSupervisors();
  }, [tradeFilter]);

  const handleCreateWorker = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await workersApi.create({
        name: formData.name,
        phone: formData.phone,
        trade: formData.trade,
        wageType: formData.wageType,
        dailyWage: Number(formData.dailyWage) || 900,
        pieceRatePerSqFt: Number(formData.pieceRatePerSqFt) || 3.5,
        pieceRateTask: formData.pieceRateTask,
        assignedSupervisor: formData.assignedSupervisor || undefined,
        emergencyContact: {
          name: formData.emergencyName,
          phone: formData.emergencyPhone,
        },
        notes: formData.notes,
      });

      addToast('Worker profile added to contractor roster');
      setIsModalOpen(false);
      setFormData({
        name: '',
        phone: '',
        trade: 'Painter',
        wageType: 'Daily Wage',
        dailyWage: '950',
        pieceRatePerSqFt: '3.50',
        pieceRateTask: 'Putty Leveling & Sanding',
        assignedSupervisor: '',
        emergencyName: '',
        emergencyPhone: '',
        notes: '',
      });
      fetchWorkers(1);
    } catch (err) {
      addToast(err.message || 'Failed to create worker', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditModal = (worker) => {
    setEditingWorker(worker);
    setEditFormData({
      name: worker.name || '',
      phone: worker.phone || '',
      trade: worker.trade || worker.skillCategory || 'Painter',
      wageType: worker.wageType || 'Daily Wage',
      dailyWage: String(worker.dailyWage || worker.dailyWageRate || 950),
      pieceRatePerSqFt: String(worker.pieceRatePerSqFt || '3.50'),
      pieceRateTask: worker.pieceRateTask || 'Putty Leveling & Sanding',
      assignedSupervisor: worker.assignedSupervisor?._id || worker.assignedSupervisor || '',
      emergencyName: worker.emergencyContact?.name || '',
      emergencyPhone: worker.emergencyContact?.phone || '',
      isActive: worker.isActive !== false,
      notes: worker.notes || '',
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateWorker = async (e) => {
    e.preventDefault();
    if (!editingWorker) return;
    setIsUpdating(true);
    try {
      await workersApi.update(editingWorker._id, {
        name: editFormData.name,
        phone: editFormData.phone,
        trade: editFormData.trade,
        wageType: editFormData.wageType,
        dailyWage: Number(editFormData.dailyWage) || 900,
        pieceRatePerSqFt: Number(editFormData.pieceRatePerSqFt) || 3.5,
        pieceRateTask: editFormData.pieceRateTask,
        assignedSupervisor: editFormData.assignedSupervisor || undefined,
        emergencyContact: {
          name: editFormData.emergencyName,
          phone: editFormData.emergencyPhone,
        },
        isActive: editFormData.isActive,
        notes: editFormData.notes,
      });

      addToast('Worker profile updated successfully');
      setIsEditModalOpen(false);
      setEditingWorker(null);
      fetchWorkers(pagination.page);
    } catch (err) {
      addToast(err.message || 'Failed to update worker', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteWorker = async (worker) => {
    if (!window.confirm(`Are you sure you want to remove ${worker.name} from roster?`)) {
      return;
    }
    setIsDeletingId(worker._id);
    try {
      await workersApi.delete(worker._id);
      addToast('Worker removed from contractor roster');
      fetchWorkers(pagination.page);
    } catch (err) {
      addToast(err.message || 'Failed to delete worker', 'error');
    } finally {
      setIsDeletingId(null);
    }
  };

  const columns = [
    {
      header: 'Worker Name',
      render: (w) => (
        <div
          onClick={() => setViewingWorker(w)}
          className="cursor-pointer group/worker"
          title="Click to view worker profile & daily wage details"
        >
          <div className="font-bold text-slate-900 group-hover/worker:text-brand-600 transition-colors inline-flex items-center gap-1">
            <span className="group-hover/worker:underline">{w.name}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover/worker:text-brand-600 group-hover/worker:translate-x-0.5 transition-all shrink-0" />
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">{w.workerId || 'WRK-XXXX'}</div>
        </div>
      ),
    },
    {
      header: 'Skill Trade',
      render: (w) => (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-50 text-brand-800 border border-brand-200/60">
          {w.trade || w.skillCategory || 'Painter'}
        </span>
      ),
    },
    {
      header: 'Mobile Contact',
      render: (w) => (
        <a
          href={`tel:${w.phone}`}
          className="text-xs text-slate-700 hover:text-brand-700 font-medium flex items-center gap-1"
        >
          <Phone className="w-3.5 h-3.5 text-slate-400" />
          <span>{formatPhone(w.phone)}</span>
        </a>
      ),
    },
    {
      header: 'Wage / Compensation',
      align: 'right',
      render: (w) => (
        <div>
          <span className="font-bold text-slate-900 text-xs block">
            {w.wageType === 'Piece-Rate (Sq Ft)'
              ? `₹${w.pieceRatePerSqFt || '3.50'} / sq.ft`
              : `${formatINR(w.dailyWage || w.dailyWageRate)} / day`}
          </span>
          <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded ${
            w.wageType === 'Piece-Rate (Sq Ft)' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'bg-neutral-100 text-neutral-600'
          }`}>
            {w.wageType === 'Piece-Rate (Sq Ft)' ? 'Piece-Rate' : 'Daily Wage'}
          </span>
        </div>
      ),
    },
    {
      header: 'Status',
      align: 'center',
      render: (w) => (
        <span
          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
            w.isActive !== false
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-300/40'
              : 'bg-slate-100 text-slate-500 border border-slate-200'
          }`}
        >
          {w.isActive !== false ? 'Active Roster' : 'Inactive'}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (w) => {
        const menuItems = [
          {
            label: 'View Worker Details',
            icon: Eye,
            onClick: () => {
              setViewingWorker(w);
            },
          },
        ];

        if (hasRole('owner', 'supervisor')) {
          menuItems.push({
            label: 'Edit Worker',
            icon: Edit2,
            onClick: () => openEditModal(w),
          });
        }

        if (hasRole('owner')) {
          menuItems.push(
            { divider: true },
            {
              label: isDeletingId === w._id ? 'Deleting...' : 'Delete Worker',
              icon: Trash2,
              variant: 'danger',
              disabled: isDeletingId === w._id,
              onClick: () => handleDeleteWorker(w),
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
        title="Workforce & Field Crew Directory"
        subtitle="Manage master painters, texture specialists, wood polishers, and helper daily wage rates across Trichy sites."
        breadcrumbs={[{ label: 'Workforce' }]}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <Link to="/attendance">
              <Button variant="outline" size="sm" icon={Calendar}>
                Daily Attendance Muster
              </Button>
            </Link>
            {hasRole('owner', 'supervisor') && (
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => setIsModalOpen(true)}
              >
                Add Worker
              </Button>
            )}
          </div>
        }
      />

      <FilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          if (val === '') fetchWorkers(1);
        }}
        searchPlaceholder="Search painter name, skill, or phone..."
        statusFilter={tradeFilter}
        onStatusChange={(val) => setTradeFilter(val === 'all' ? '' : val)}
        statusOptions={[
          { label: 'All Trades', value: 'all' },
          { label: 'Master Painters', value: 'Master Painter' },
          { label: 'Polish Specialists', value: 'Wood Polisher' },
          { label: 'Helpers', value: 'Helper' },
        ]}
        onReset={() => {
          setSearch('');
          setTradeFilter('');
          fetchWorkers(1);
        }}
      />

      <DataTable
        columns={columns}
        data={workers}
        isLoading={isLoading}
        emptyMessage="No workers found"
        emptySubtext="Add skilled painters or site helpers using the button above."
        pagination={pagination}
        onPageChange={(page) => fetchWorkers(page)}
        onRowClick={(w) => setViewingWorker(w)}
      />

      {/* Add Worker Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        maxWidth="max-w-lg"
        title="Register Worker onto Roster"
        subtitle="Add master painter or helper with standardized daily wage"
      >
        <form onSubmit={handleCreateWorker} className="space-y-4">
          <Input
            label="Worker Full Name"
            placeholder="e.g. R. Anbarasan"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Mobile Phone"
              placeholder="+91 98424 xxxxx"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
            <Select
              label="Skill Trade Category"
              value={formData.trade}
              onChange={(e) => setFormData({ ...formData, trade: e.target.value })}
              options={TRADES}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Compensation Model"
              value={formData.wageType}
              onChange={(e) => setFormData({ ...formData, wageType: e.target.value })}
              options={['Daily Wage', 'Piece-Rate (Sq Ft)']}
              required
            />
            {formData.wageType === 'Daily Wage' ? (
              <Input
                label="Standard Daily Wage Rate (₹/Day)"
                type="number"
                placeholder="e.g. 950"
                value={formData.dailyWage}
                onChange={(e) => setFormData({ ...formData, dailyWage: e.target.value })}
                required
              />
            ) : (
              <Input
                label="Piece-Rate (₹/Sq Ft Completed)"
                type="number"
                step="0.5"
                placeholder="e.g. 3.50"
                value={formData.pieceRatePerSqFt}
                onChange={(e) => setFormData({ ...formData, pieceRatePerSqFt: e.target.value })}
                required
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Assigned Supervisor"
              value={formData.assignedSupervisor}
              onChange={(e) => setFormData({ ...formData, assignedSupervisor: e.target.value })}
            >
              <option value="">Unassigned...</option>
              {supervisors.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.role})
                </option>
              ))}
            </Select>

            <Input
              label="Specialized Task Focus"
              placeholder="e.g. Putty Sanding / Texture Rolling"
              value={formData.pieceRateTask}
              onChange={(e) => setFormData({ ...formData, pieceRateTask: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Emergency Contact Name"
              placeholder="e.g. K. Valli (Spouse)"
              value={formData.emergencyName}
              onChange={(e) => setFormData({ ...formData, emergencyName: e.target.value })}
            />
            <Input
              label="Emergency Contact Phone"
              placeholder="+91 98424 xxxxx"
              value={formData.emergencyPhone}
              onChange={(e) => setFormData({ ...formData, emergencyPhone: e.target.value })}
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
              Add to Roster
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Worker Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingWorker(null);
        }}
        maxWidth="max-w-lg"
        title="Edit Worker Profile"
        subtitle={`Update wage rate or assignment for ${editingWorker?.name || 'Worker'}`}
      >
        <form onSubmit={handleUpdateWorker} className="space-y-4">
          <Input
            label="Worker Full Name"
            placeholder="e.g. R. Anbarasan"
            value={editFormData.name}
            onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Mobile Phone"
              placeholder="+91 98424 xxxxx"
              value={editFormData.phone}
              onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
              required
            />
            <Select
              label="Skill Trade Category"
              value={editFormData.trade}
              onChange={(e) => setEditFormData({ ...editFormData, trade: e.target.value })}
              options={TRADES}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Compensation Model"
              value={editFormData.wageType}
              onChange={(e) => setEditFormData({ ...editFormData, wageType: e.target.value })}
              options={['Daily Wage', 'Piece-Rate (Sq Ft)']}
              required
            />
            {editFormData.wageType === 'Daily Wage' ? (
              <Input
                label="Standard Daily Wage Rate (₹/Day)"
                type="number"
                placeholder="e.g. 950"
                value={editFormData.dailyWage}
                onChange={(e) => setEditFormData({ ...editFormData, dailyWage: e.target.value })}
                required
              />
            ) : (
              <Input
                label="Piece-Rate (₹/Sq Ft Completed)"
                type="number"
                step="0.5"
                placeholder="e.g. 3.50"
                value={editFormData.pieceRatePerSqFt}
                onChange={(e) => setEditFormData({ ...editFormData, pieceRatePerSqFt: e.target.value })}
                required
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Assigned Supervisor"
              value={editFormData.assignedSupervisor}
              onChange={(e) => setEditFormData({ ...editFormData, assignedSupervisor: e.target.value })}
            >
              <option value="">Unassigned...</option>
              {supervisors.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.role})
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Emergency Contact Name"
              placeholder="e.g. K. Valli (Spouse)"
              value={editFormData.emergencyName}
              onChange={(e) => setEditFormData({ ...editFormData, emergencyName: e.target.value })}
            />
            <Input
              label="Emergency Contact Phone"
              placeholder="+91 98424 xxxxx"
              value={editFormData.emergencyPhone}
              onChange={(e) => setEditFormData({ ...editFormData, emergencyPhone: e.target.value })}
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isActiveWorker"
              checked={editFormData.isActive}
              onChange={(e) => setEditFormData({ ...editFormData, isActive: e.target.checked })}
              className="w-4 h-4 text-neutral-900 rounded border-slate-300 focus:ring-neutral-900"
            />
            <label htmlFor="isActiveWorker" className="text-xs font-semibold text-slate-700">
              Active Member on Current Contractor Roster
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Internal Notes / Special Skills
            </label>
            <textarea
              rows={2}
              value={editFormData.notes}
              onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
              placeholder="e.g. Expert in Italian stucco texture and PU wood polish..."
              className="w-full text-xs rounded-xl border border-slate-200/90 p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIsEditModalOpen(false);
                setEditingWorker(null);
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

      {/* View Worker Details Modal */}
      {viewingWorker && (
        <Modal
          isOpen={Boolean(viewingWorker)}
          onClose={() => setViewingWorker(null)}
          maxWidth="max-w-md"
          title={`Worker: ${viewingWorker.name}`}
          subtitle="Trade qualification, muster rates & contact roster"
        >
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Daily Wage Rate</span>
                <div className="text-2xl font-bold text-slate-900">
                  {formatINR(viewingWorker.dailyWage || viewingWorker.dailyWageRate)} <span className="text-xs text-slate-500 font-normal">/ day</span>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  viewingWorker.isActive !== false
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-300/40'
                    : 'bg-slate-100 text-slate-500 border border-slate-200'
                }`}
              >
                {viewingWorker.isActive !== false ? 'Active Roster' : 'Inactive'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Worker ID</span>
                <span className="font-semibold text-slate-800">{viewingWorker.workerId || 'WRK-XXXX'}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Trade Skill</span>
                <span className="font-semibold text-slate-800">{viewingWorker.trade || viewingWorker.skillCategory || 'Painter'}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Mobile Phone</span>
                <a href={`tel:${viewingWorker.phone}`} className="font-semibold text-brand-600 hover:underline">
                  {formatPhone(viewingWorker.phone)}
                </a>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Employment</span>
                <span className="font-semibold text-slate-800">{viewingWorker.employmentStatus || 'Daily Wage'}</span>
              </div>
            </div>

            {viewingWorker.emergencyContact?.name && (
              <div className="p-3 bg-white rounded-xl border border-slate-100 text-xs">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Emergency Contact</span>
                <span className="font-semibold text-slate-800">
                  {viewingWorker.emergencyContact.name} ({formatPhone(viewingWorker.emergencyContact.phone)})
                </span>
              </div>
            )}

            {viewingWorker.notes && (
              <div className="p-3 bg-white rounded-xl border border-slate-100 text-xs">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Work Experience & Notes</span>
                <span className="text-slate-700">{viewingWorker.notes}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewingWorker(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
