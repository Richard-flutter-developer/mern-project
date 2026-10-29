import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Save,
  Users,
  Coins,
  ArrowRight,
  HardHat,
  Filter,
  Check,
} from 'lucide-react';
import { attendanceApi, workersApi, projectsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { PageHeader } from '../components/common/PageHeader';
import { Tabs } from '../components/common/Tabs';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatINR } from '../utils/formatters';

export const AttendancePage = () => {
  const { addToast } = useNotification();
  const { hasRole } = useAuth();
  const [activeTab, setActiveTab] = useState('daily'); // 'daily' | 'monthly'

  // Daily Logger State
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [workers, setWorkers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [roster, setRoster] = useState({});
  const [isLoadingDaily, setIsLoadingDaily] = useState(true);
  const [isSavingDaily, setIsSavingDaily] = useState(false);

  // Monthly Payroll State
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [monthlyData, setMonthlyData] = useState(null);
  const [isLoadingMonthly, setIsLoadingMonthly] = useState(false);

  // Fetch workers & projects once
  useEffect(() => {
    const init = async () => {
      try {
        const [wRes, pRes] = await Promise.all([
          workersApi.list({ limit: 100, isActive: 'true' }),
          projectsApi.list({ limit: 100 }),
        ]);
        setWorkers(wRes.data || []);
        setProjects(pRes.data || []);
      } catch (err) {
        addToast('Failed to load workers/projects', 'error');
      }
    };
    init();
  }, []);

  // Fetch attendance records for selected date
  const loadDailyAttendance = async () => {
    setIsLoadingDaily(true);
    try {
      const res = await attendanceApi.list({ date: selectedDate });
      const records = res.data || [];

      // Build roster map
      const map = {};
      workers.forEach((w) => {
        const existing = records.find((r) => r.workerId?._id === w._id || r.workerId === w._id);
        map[w._id] = {
          workerId: w._id,
          name: w.name,
          trade: w.trade || w.skillCategory,
          dailyWage: w.dailyWage || w.dailyWageRate,
          status: existing ? existing.status : 'Present',
          projectId: existing?.projectId?._id || existing?.projectId || '',
          checkInTime: existing?.checkInTime || '08:30 AM',
          checkOutTime: existing?.checkOutTime || '05:30 PM',
          notes: existing?.notes || '',
        };
      });
      setRoster(map);
    } catch (err) {
      addToast(err.message || 'Failed to load daily attendance', 'error');
    } finally {
      setIsLoadingDaily(false);
    }
  };

  useEffect(() => {
    if (workers.length > 0) {
      loadDailyAttendance();
    }
  }, [selectedDate, workers]);

  // Load monthly summary
  const loadMonthlySummary = async () => {
    setIsLoadingMonthly(true);
    try {
      const res = await attendanceApi.getMonthlySummary({
        year: selectedYear,
        month: selectedMonth,
      });
      setMonthlyData(res.data);
    } catch (err) {
      addToast(err.message || 'Failed to load monthly wage summary', 'error');
    } finally {
      setIsLoadingMonthly(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'monthly') {
      loadMonthlySummary();
    }
  }, [activeTab, selectedMonth, selectedYear]);

  const handleRosterChange = (workerId, field, value) => {
    setRoster((prev) => ({
      ...prev,
      [workerId]: {
        ...prev[workerId],
        [field]: value,
      },
    }));
  };

  const handleSaveDailyAttendance = async () => {
    setIsSavingDaily(true);
    try {
      const entries = Object.values(roster).map((r) => ({
        workerId: r.workerId,
        projectId: r.projectId || undefined,
        status: r.status,
        checkInTime: r.checkInTime,
        checkOutTime: r.checkOutTime,
        notes: r.notes,
      }));

      await attendanceApi.bulkRecord({
        date: selectedDate,
        entries,
      });
      addToast(`Attendance muster saved for ${entries.length} workers on ${selectedDate}`);
      loadDailyAttendance();
    } catch (err) {
      addToast(err.message || 'Failed to save attendance', 'error');
    } finally {
      setIsSavingDaily(false);
    }
  };

  const handleMarkAll = (status) => {
    setRoster((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((wId) => {
        updated[wId] = { ...updated[wId], status };
      });
      return updated;
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workforce Attendance & Wage Ledger"
        subtitle="Manage daily site check-in muster rolls, deploy painters to active sites, and calculate monthly wage totals."
        breadcrumbs={[{ label: 'Attendance' }]}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <Link to="/payroll">
              <Button
                variant="outline"
                size="sm"
                icon={Coins}
                className="text-amber-800 border-amber-300 hover:bg-amber-50"
              >
                Saturday Payroll Sheet
              </Button>
            </Link>
            {activeTab === 'daily' && hasRole('owner', 'supervisor') && (
              <Button
                variant="primary"
                size="sm"
                icon={Save}
                isLoading={isSavingDaily}
                onClick={handleSaveDailyAttendance}
              >
                Save Daily Muster
              </Button>
            )}
          </div>
        }
      />

      {/* Tabs Switch */}
      <Tabs
        tabs={[
          { id: 'daily', label: 'Daily Muster Roll Logger', icon: Calendar },
          { id: 'monthly', label: 'Monthly Wage & Payroll Matrix', icon: Coins },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* Tab 1: Daily Muster Logger */}
      {activeTab === 'daily' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <label className="text-xs font-bold text-slate-700">Muster Date:</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="text-xs rounded-xl border border-slate-200 py-1.5 px-3 bg-slate-50 focus:bg-white text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            {/* Quick Batch Marking Actions */}
            {hasRole('owner', 'supervisor') && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400 font-medium mr-1">Quick Mark All:</span>
                <button
                  type="button"
                  onClick={() => handleMarkAll('Present')}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-300/40 transition-colors"
                >
                  All Present
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkAll('Half Day')}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 transition-colors"
                >
                  All Half Day
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkAll('Absent')}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition-colors"
                >
                  All Absent
                </button>
              </div>
            )}
          </div>

          {/* Daily Muster Roll Table */}
          {isLoadingDaily ? (
            <LoadingSpinner label="Loading muster records for selected date..." size="md" className="py-12" />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#18191B] border-b border-neutral-800 text-[11px] font-bold text-white uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3.5 text-white font-bold text-center w-14">S.No</th>
                      <th className="px-5 py-3.5 text-white font-bold">Worker / Trade</th>
                      <th className="px-4 py-3.5 text-white font-bold min-w-[200px]">Assigned Site</th>
                      <th className="px-4 py-3.5 text-white font-bold">Status</th>
                      <th className="px-3.5 py-3.5 text-white font-bold text-right">Daily Rate</th>
                      <th className="px-3.5 py-3.5 text-white font-bold text-right">Today's Pay</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-normal">
                    {workers.map((worker, idx) => {
                      const row = roster[worker._id] || {};
                      const dailyWage = row.dailyWage || 900;
                      let calculated = dailyWage;
                      if (row.status === 'Half Day') calculated = dailyWage * 0.5;
                      if (row.status === 'Absent') calculated = 0;

                      return (
                        <tr key={worker._id} className="hover:bg-slate-50/50">
                          <td className="px-4 py-3 text-center font-mono text-neutral-500 font-semibold text-[11px] w-14">
                            {idx + 1}
                          </td>
                          <td className="px-5 py-3">
                            <div className="font-bold text-slate-900">{worker.name}</div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {worker.trade || worker.skillCategory || 'Painter'}
                            </div>
                          </td>

                          <td className="px-4 py-3">
                            <select
                              value={row.projectId || ''}
                              disabled={!hasRole('owner', 'supervisor')}
                              onChange={(e) =>
                                handleRosterChange(worker._id, 'projectId', e.target.value)
                              }
                              className="w-full text-xs rounded-xl border border-slate-200 py-1 px-2.5 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:bg-slate-100 disabled:text-slate-500"
                            >
                              <option value="">Central Godown / Unassigned</option>
                              {projects.map((p) => (
                                <option key={p._id} value={p._id}>
                                  {p.title} ({p.siteAddress?.area || 'Trichy'})
                                </option>
                              ))}
                            </select>
                          </td>

                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                              {['Present', 'Half Day', 'Absent'].map((stg) => {
                                const isCurrent = row.status === stg;
                                return (
                                  <button
                                    key={stg}
                                    type="button"
                                    disabled={!hasRole('owner', 'supervisor')}
                                    onClick={() =>
                                      handleRosterChange(worker._id, 'status', stg)
                                    }
                                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all disabled:opacity-75 disabled:cursor-not-allowed ${
                                      isCurrent
                                        ? stg === 'Present'
                                          ? 'bg-emerald-600 text-white shadow-xs'
                                          : stg === 'Half Day'
                                          ? 'bg-amber-600 text-white shadow-xs'
                                          : 'bg-rose-600 text-white shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                  >
                                    {stg}
                                  </button>
                                );
                              })}
                            </div>
                          </td>

                          <td className="px-3 py-3 text-right text-slate-600">
                            {formatINR(dailyWage)}
                          </td>

                          <td className="px-3 py-3 text-right font-bold text-slate-900">
                            {formatINR(calculated)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Monthly Wage & Payroll Matrix */}
      {activeTab === 'monthly' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <label className="text-xs font-bold text-slate-700">Select Month:</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="text-xs rounded-xl border border-slate-200 py-1.5 px-3 bg-white text-slate-800"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {new Date(2026, m - 1).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </select>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="text-xs rounded-xl border border-slate-200 py-1.5 px-3 bg-white text-slate-800"
              >
                <option value={2026}>2026</option>
                <option value={2025}>2025</option>
              </select>
            </div>

            {monthlyData && (
              <div className="text-xs font-bold text-slate-700">
                Total Month Labor Obligation:{' '}
                <span className="text-brand-800 text-sm">
                  {formatINR(monthlyData.totalLaborCost || 0)}
                </span>
              </div>
            )}
          </div>

          {isLoadingMonthly ? (
            <LoadingSpinner label="Calculating monthly wage totals..." size="md" className="py-12" />
          ) : !monthlyData || (monthlyData.workerSummaries || []).length === 0 ? (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-xs text-slate-400">
              No attendance data recorded for this month.
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#18191B] border-b border-neutral-800 text-[11px] font-bold text-white uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3.5 text-white font-bold text-center w-14">S.No</th>
                    <th className="px-5 py-3.5 text-white font-bold">Worker Name</th>
                    <th className="px-4 py-3.5 text-white font-bold">Trade Grade</th>
                    <th className="px-3.5 py-3.5 text-white font-bold text-center">Days Present</th>
                    <th className="px-3.5 py-3.5 text-white font-bold text-center">Half Days</th>
                    <th className="px-3.5 py-3.5 text-white font-bold text-right">Base Wage Rate</th>
                    <th className="px-4 py-3.5 text-white font-bold text-right">Total Wages Earned</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {monthlyData.workerSummaries.map((w, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 text-center font-mono text-neutral-500 font-semibold text-[11px] w-14">
                        {idx + 1}
                      </td>
                      <td className="px-5 py-3 font-bold text-slate-900">{w.name}</td>
                      <td className="px-4 py-3 text-slate-600">{w.trade}</td>
                      <td className="px-3 py-3 text-center font-semibold text-emerald-700">
                        {w.daysPresent || 0}
                      </td>
                      <td className="px-3 py-3 text-center font-semibold text-amber-700">
                        {w.halfDays || 0}
                      </td>
                      <td className="px-3 py-3 text-right text-slate-600">
                        {formatINR(w.dailyWage)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-slate-900 text-sm">
                        {formatINR(w.totalEarned)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
