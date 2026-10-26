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
  Coins,
} from 'lucide-react';
import { workersApi, authApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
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
        employmentStatus: formData.employmentStatus,
        dailyWage: Number(formData.dailyWage) || 900,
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
        employmentStatus: 'Daily Wage',
        dailyWage: '950',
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

  const columns = [
    {
      header: 'Worker Name',
      render: (w) => (
        <div>
          <div className="font-bold text-slate-900">{w.name}</div>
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
      header: 'Daily Wage Rate',
      align: 'right',
      render: (w) => (
        <span className="font-bold text-slate-900 text-xs">
          {formatINR(w.dailyWage || w.dailyWageRate)} / day
        </span>
      ),
    },
    {
      header: 'Status',
      align: 'center',
      render: (w) => (
        <span
          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
            w.isActive !== false
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
              : 'bg-slate-100 text-slate-500 border border-slate-200'
          }`}
        >
          {w.isActive !== false ? 'Active Roster' : 'Inactive'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workforce & Field Crew Directory"
        subtitle="Manage master painters, texture specialists, wood polishers, and helper daily wage rates across Trichy sites."
        breadcrumbs={[{ label: 'Workforce' }]}
        actions={
          <div className="flex items-center gap-2">
            <Link to="/attendance">
              <Button variant="outline" size="sm" icon={Calendar}>
                Daily Attendance Muster
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => setIsModalOpen(true)}
            >
              Add Worker
            </Button>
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
            <Input
              label="Standard Daily Wage Rate (₹)"
              type="number"
              placeholder="e.g. 950"
              value={formData.dailyWage}
              onChange={(e) => setFormData({ ...formData, dailyWage: e.target.value })}
              required
            />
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
    </div>
  );
};
