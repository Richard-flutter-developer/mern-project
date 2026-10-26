import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Plus,
  CalendarCheck2,
  Search,
  CheckCircle,
  AlertTriangle,
  Clock,
  Printer,
  Trash2,
  HardHat,
  Package,
} from 'lucide-react';
import { dailyReportsApi, projectsApi, inventoryApi, workersApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { DataTable } from '../components/common/DataTable';
import { formatDate } from '../utils/formatters';

export const DailyReportsPage = () => {
  const [searchParams] = useSearchParams();
  const { addToast } = useNotification();
  const { hasRole } = useAuth();

  const [reports, setReports] = useState([]);
  const [projects, setProjects] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [projectFilter, setProjectFilter] = useState(searchParams.get('projectId') || '');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // Submit Report Modal
  const [isModalOpen, setIsModalOpen] = useState(searchParams.get('action') === 'new');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    projectId: searchParams.get('projectId') || '',
    workDate: new Date().toISOString().split('T')[0],
    plannedActivities: '',
    workCompletedSummary: '',
    workRemainingSummary: '',
    hoursWorked: 8,
    siteConditions: 'Clear sunny weather, good ventilation for paint drying',
    safetyNotes: 'Safety harness and face masks used',
    delaysEncountered: '',
    issuesRequiringOwnerApproval: '',
    assignedWorkers: [],
  });

  const [measurements, setMeasurements] = useState([
    { item: 'Living room wall painting', quantity: 800, unit: 'sq ft' },
  ]);

  const [materialsConsumed, setMaterialsConsumed] = useState([
    { materialId: '', materialName: '', quantity: 4, unit: 'Liters' },
  ]);

  const fetchReports = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await dailyReportsApi.list({
        page,
        limit: 20,
        projectId: projectFilter,
        status: statusFilter,
        date: dateFilter,
      });
      setReports(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 20, total: 0 });
    } catch (err) {
      addToast(err.message || 'Failed to load daily work reports', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadDependencies = async () => {
    try {
      const [pRes, mRes, wRes] = await Promise.all([
        projectsApi.list({ limit: 100 }),
        inventoryApi.listMaterials({ limit: 100 }),
        workersApi.list({ limit: 100 }),
      ]);
      setProjects(pRes.data || []);
      setMaterials(mRes.data || []);
      setWorkers(wRes.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchReports(1);
    loadDependencies();
  }, [projectFilter, statusFilter, dateFilter]);

  const handleAddMeasurement = () => {
    setMeasurements([...measurements, { item: '', quantity: 0, unit: 'sq ft' }]);
  };

  const handleRemoveMeasurement = (index) => {
    setMeasurements(measurements.filter((_, i) => i !== index));
  };

  const handleAddMaterial = () => {
    setMaterialsConsumed([...materialsConsumed, { materialId: '', materialName: '', quantity: 1, unit: 'Liters' }]);
  };

  const handleRemoveMaterial = (index) => {
    setMaterialsConsumed(materialsConsumed.filter((_, i) => i !== index));
  };

  const handleMaterialSelect = (index, matId) => {
    const selected = materials.find((m) => m._id === matId);
    setMaterialsConsumed(
      materialsConsumed.map((item, i) => {
        if (i === index) {
          return {
            ...item,
            materialId: matId,
            materialName: selected?.name || '',
            unit: selected?.unit || 'Liters',
          };
        }
        return item;
      })
    );
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!formData.projectId) {
      addToast('Please select a project site', 'error');
      return;
    }
    if (!formData.workCompletedSummary.trim()) {
      addToast('Please summarize work completed today', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        hoursWorked: Number(formData.hoursWorked) || 8,
        measurements: measurements.filter((m) => m.item && m.quantity > 0),
        materialsConsumed: materialsConsumed.filter((m) => m.materialId && m.quantity > 0),
      };

      await dailyReportsApi.create(payload);
      addToast('Daily work report submitted successfully');
      setIsModalOpen(false);
      fetchReports(1);
    } catch (err) {
      addToast(err.message || 'Failed to submit report', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReviewReport = async (id, status) => {
    try {
      await dailyReportsApi.review(id, { status, approvalNotes: `Verified by owner on ${new Date().toLocaleDateString()}` });
      addToast(`Daily report marked as ${status}`);
      fetchReports(pagination.page);
    } catch (err) {
      addToast(err.message || 'Failed to review report', 'error');
    }
  };

  const columns = [
    {
      header: 'Date / Site',
      render: (r) => (
        <div>
          <span className="font-bold text-slate-900">{formatDate(r.workDate)}</span>
          <div className="text-xs text-slate-500 mt-0.5">
            Site: <span className="font-semibold text-slate-700">{r.projectId?.title || 'Trichy Site'}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Work Completed',
      render: (r) => (
        <div className="max-w-md">
          <p className="text-xs font-semibold text-slate-900 line-clamp-2">{r.workCompletedSummary}</p>
          {r.measurements && r.measurements.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-1">
              {r.measurements.map((m, idx) => (
                <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 text-[10px] text-slate-600 font-bold">
                  {m.item}: {m.quantity} {m.unit}
                </span>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      header: 'Supervisor',
      render: (r) => <span className="text-xs text-slate-700">{r.supervisorId?.name || 'Supervisor'}</span>,
    },
    {
      header: 'Hours Worked',
      render: (r) => <span className="text-xs font-bold text-slate-800">{r.hoursWorked || 8} hrs</span>,
    },
    {
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      header: 'Action',
      render: (r) => (
        <div className="flex items-center gap-2">
          {hasRole('owner') && r.status === 'Submitted' && (
            <button
              onClick={() => handleReviewReport(r._id, 'Approved')}
              className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-[11px]"
            >
              Approve
            </button>
          )}
          <Link
            to={`/daily-reports/${r._id}`}
            className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            View
          </Link>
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
            Daily Work Reports & Site Monitoring
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Supervisors report daily site achievements, measurements completed, material usage, and safety observations
          </p>
        </div>

        <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsModalOpen(true)}>
          Submit Daily Report
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-3">
        <div className="w-56">
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-800 bg-white"
          >
            <option value="">All Projects / Sites</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title} ({p.projectNumber})
              </option>
            ))}
          </select>
        </div>

        <div className="w-40">
          <Select
            placeholder="All Statuses"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={['Submitted', 'Approved', 'Rejected']}
          />
        </div>

        <div className="w-40">
          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={reports}
        isLoading={isLoading}
        pagination={pagination}
        onPageChange={(p) => fetchReports(p)}
        emptyMessage="No daily work reports found."
      />

      {/* Submit Report Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Submit Daily Site Work Report"
        subtitle="Record activities, measured quantities completed, and materials consumed"
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmitReport} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Painting Project / Site <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.projectId}
                onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-800 bg-white"
                required
              >
                <option value="">Select Project Site...</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title} ({p.projectNumber})
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Work Date"
              type="date"
              value={formData.workDate}
              onChange={(e) => setFormData({ ...formData, workDate: e.target.value })}
              required
            />
          </div>

          <Input
            label="Planned Activities for Today"
            placeholder="e.g. Complete 2nd coat Royale emulsion in dining room and begin exterior primer..."
            value={formData.plannedActivities}
            onChange={(e) => setFormData({ ...formData, plannedActivities: e.target.value })}
            required
          />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Work Completed Today (Detailed Summary) <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="e.g. Applied 2nd coat Royale emulsion in living & dining room (approx 850 sq ft). Putty sanding completed in hallway..."
              value={formData.workCompletedSummary}
              onChange={(e) => setFormData({ ...formData, workCompletedSummary: e.target.value })}
              required
            />
          </div>

          {/* Measurements Completed */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Measured Quantities Completed Today
              </span>
              <Button type="button" variant="outline" size="sm" icon={Plus} onClick={handleAddMeasurement}>
                Add Measurement
              </Button>
            </div>

            <div className="space-y-2">
              {measurements.map((m, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    placeholder="Work item (e.g. Interior Emulsion)"
                    value={m.item}
                    onChange={(e) =>
                      setMeasurements(
                        measurements.map((item, i) => (i === idx ? { ...item, item: e.target.value } : item))
                      )
                    }
                  />
                  <Input
                    type="number"
                    placeholder="Qty"
                    className="w-28"
                    value={m.quantity}
                    onChange={(e) =>
                      setMeasurements(
                        measurements.map((item, i) => (i === idx ? { ...item, quantity: e.target.value } : item))
                      )
                    }
                  />
                  <Select
                    className="w-28"
                    value={m.unit}
                    onChange={(e) =>
                      setMeasurements(
                        measurements.map((item, i) => (i === idx ? { ...item, unit: e.target.value } : item))
                      )
                    }
                    options={['sq ft', 'sq m', 'running ft', 'rooms', 'units']}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveMeasurement(idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-600"
                    disabled={measurements.length === 1}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Materials Consumed on Site */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Materials Consumed on Site (Deducted from Godown)
              </span>
              <Button type="button" variant="outline" size="sm" icon={Plus} onClick={handleAddMaterial}>
                Add Material
              </Button>
            </div>

            <div className="space-y-2">
              {materialsConsumed.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <select
                    value={item.materialId}
                    onChange={(e) => handleMaterialSelect(idx, e.target.value)}
                    className="w-full rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-800 bg-white"
                  >
                    <option value="">Select Material from Inventory...</option>
                    {materials.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name} ({m.currentStock} {m.unit} in stock)
                      </option>
                    ))}
                  </select>

                  <Input
                    type="number"
                    placeholder="Qty"
                    className="w-24"
                    value={item.quantity}
                    onChange={(e) =>
                      setMaterialsConsumed(
                        materialsConsumed.map((m, i) => (i === idx ? { ...m, quantity: e.target.value } : m))
                      )
                    }
                  />
                  <span className="text-xs font-semibold text-slate-500 w-16">{item.unit || 'Units'}</span>

                  <button
                    type="button"
                    onClick={() => handleRemoveMaterial(idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Site Weather & Conditions"
              value={formData.siteConditions}
              onChange={(e) => setFormData({ ...formData, siteConditions: e.target.value })}
            />
            <Input
              label="Safety Precautions Observed"
              value={formData.safetyNotes}
              onChange={(e) => setFormData({ ...formData, safetyNotes: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Delays Encountered (if any)"
              placeholder="e.g. Power cut for 2 hours..."
              value={formData.delaysEncountered}
              onChange={(e) => setFormData({ ...formData, delaysEncountered: e.target.value })}
            />
            <Input
              label="Issues Requiring Owner Approval"
              placeholder="e.g. Client requested extra texture coat on feature wall..."
              value={formData.issuesRequiringOwnerApproval}
              onChange={(e) => setFormData({ ...formData, issuesRequiringOwnerApproval: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Submit Report
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
