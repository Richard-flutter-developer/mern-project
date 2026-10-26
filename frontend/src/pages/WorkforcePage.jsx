import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  HardHat,
  Plus,
  Search,
  Phone,
  UserCheck,
  Calendar,
  Briefcase,
  Shield,
} from 'lucide-react';
import { workersApi, authApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { DataTable } from '../components/common/DataTable';
import { formatINR, formatDate } from '../utils/formatters';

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

  const [workers, setWorkers] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 30, total: 0 });
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [tradeFilter, setTradeFilter] = useState('');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    trade: 'Painter',
    employmentStatus: 'Daily Wage',
    dailyWage: '950',
    assignedSupervisor: '',
    emergencyName: '',
    emergencyPhone: '',
    notes: '',
  });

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
      const res = await authApi.listUsers().catch(() => ({ data: [] }));
      setSupervisors((res.data || []).filter((u) => u.role === 'supervisor' || u.role === 'owner'));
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
        employmentStatus: formData.employmentStatus,
        dailyWage: Number(formData.dailyWage) || 0,
        assignedSupervisor: formData.assignedSupervisor || undefined,
        emergencyContact: {
          name: formData.emergencyName,
          phone: formData.emergencyPhone,
        },
        notes: formData.notes,
      });

      addToast('Worker enrolled successfully');
      setIsModalOpen(false);
      setFormData({
        name: '',
        phone: '',
        trade: 'Painter',
        employmentStatus: 'Daily Wage',
        dailyWage: '950',
        assignedSupervisor: '',
        emergencyName: '',
        emergencyPhone: '',
        notes: '',
      });
      fetchWorkers(1);
    } catch (err) {
      addToast(err.message || 'Failed to register worker', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Worker ID & Name',
      render: (w) => (
        <div>
          <span className="font-bold text-slate-900">{w.name}</span>
          <div className="text-[11px] text-slate-500 mt-0.5">
            ID: <span className="font-semibold text-brand-700">{w.workerId}</span> • Joined {formatDate(w.joiningDate)}
          </div>
        </div>
      ),
    },
    {
      header: 'Trade Skill',
      render: (w) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-800">
          {w.trade}
        </span>
      ),
    },
    {
      header: 'Phone',
      render: (w) => (
        <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
          <Phone className="w-3.5 h-3.5 text-brand-600" />
          <span>{w.phone}</span>
        </span>
      ),
    },
    {
      header: 'Pay Policy / Wage',
      render: (w) => (
        <div className="text-xs">
          <span className="font-bold text-slate-900">{formatINR(w.dailyWage)} / day</span>
          <span className="text-slate-400 block text-[10px]">{w.employmentStatus}</span>
        </div>
      ),
    },
    {
      header: 'Assigned Supervisor',
      render: (w) => (
        <span className="text-xs text-slate-600">
          {w.assignedSupervisor?.name || 'Central Roster'}
        </span>
      ),
    },
    {
      header: 'Status',
      render: (w) => (
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            w.isActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500'
          }`}
        >
          {w.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Workforce & Painter Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage painting craftsmen, putty specialists, polishers, helpers, and daily wage structures
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/attendance">
            <Button variant="outline" size="sm" icon={Calendar}>
              Daily Attendance
            </Button>
          </Link>
          <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsModalOpen(true)}>
            Enroll Worker
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchWorkers(1);
          }}
          className="flex-1 flex items-center gap-2 max-w-md"
        >
          <Input
            placeholder="Search by worker name, ID, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={Search}
          />
          <Button type="submit" variant="secondary" size="md">
            Search
          </Button>
        </form>

        <div className="w-52">
          <Select
            placeholder="All Trade Skills"
            value={tradeFilter}
            onChange={(e) => setTradeFilter(e.target.value)}
            options={TRADES}
          />
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={workers}
        isLoading={isLoading}
        pagination={pagination}
        onPageChange={(p) => fetchWorkers(p)}
        emptyMessage="No workers found matching criteria."
      />

      {/* Enroll Worker Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Enroll New Painter / Tradesperson"
        subtitle="Add worker profile with skill category and approved daily wage rate"
      >
        <form onSubmit={handleCreateWorker} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Worker Full Name"
              placeholder="e.g. Mani Arumugam"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Input
              label="Contact Phone"
              placeholder="+91 97890 xxxxx"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Trade / Skill Specialization"
              value={formData.trade}
              onChange={(e) => setFormData({ ...formData, trade: e.target.value })}
              options={TRADES}
              required
            />
            <Select
              label="Employment Status"
              value={formData.employmentStatus}
              onChange={(e) => setFormData({ ...formData, employmentStatus: e.target.value })}
              options={['Daily Wage', 'Contract', 'Full-Time']}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Daily Approved Wage (₹/day)"
              type="number"
              placeholder="e.g. 1000"
              value={formData.dailyWage}
              onChange={(e) => setFormData({ ...formData, dailyWage: e.target.value })}
              required
            />
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Assigned Supervisor
              </label>
              <select
                value={formData.assignedSupervisor}
                onChange={(e) => setFormData({ ...formData, assignedSupervisor: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-800 bg-white"
              >
                <option value="">Central Roster (Unassigned)</option>
                {supervisors.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Emergency Contact Name"
              placeholder="Relative / Spouse name"
              value={formData.emergencyName}
              onChange={(e) => setFormData({ ...formData, emergencyName: e.target.value })}
            />
            <Input
              label="Emergency Phone"
              placeholder="+91 xxxxx xxxxx"
              value={formData.emergencyPhone}
              onChange={(e) => setFormData({ ...formData, emergencyPhone: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Notes / Address Details
            </label>
            <textarea
              rows={2}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="e.g. Expert in teakwood polishing and Asian Paints PU luxury finish..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Enroll Worker
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
