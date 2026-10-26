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
} from 'lucide-react';
import { attendanceApi, workersApi, projectsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { formatINR } from '../utils/formatters';

export const AttendancePage = () => {
  const { addToast } = useNotification();
  const [activeTab, setActiveTab] = useState('daily'); // 'daily' or 'monthly'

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
          projectsApi.list({ limit: 100, status: 'In Progress' }),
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
          trade: w.trade,
          dailyWage: w.dailyWage,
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
      addToast(err.message || 'Failed to load monthly payroll matrix', 'error');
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
      addToast(`Attendance saved for ${entries.length} workers on ${selectedDate}`);
      loadDailyAttendance();
    } catch (err) {
      addToast(err.message || 'Failed to save attendance', 'error');
    } finally {
      setIsSavingDaily(false);
    }
  };

  // Quick helper to mark all workers present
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Workforce Attendance & Wage Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Record daily site check-ins and review calculated monthly wage obligations
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-xs">
          <button
            onClick={() => setActiveTab('daily')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'daily' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Daily Roll Call</span>
          </button>
          <button
            onClick={() => setActiveTab('monthly')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'monthly' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Coins className="w-4 h-4" />
            <span>Monthly Wage Matrix</span>
          </button>
        </div>
      </div>

      {/* TAB 1: DAILY ROLL CALL */}
      {activeTab === 'daily' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-700">Attendance Date:</span>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-44"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">Quick set:</span>
              <button
                type="button"
                onClick={() => handleMarkAll('Present')}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-xs hover:bg-emerald-100"
              >
                All Present
              </button>
              <button
                type="button"
                onClick={() => handleMarkAll('Absent')}
                className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 font-bold text-xs hover:bg-rose-100"
              >
                All Absent
              </button>

              <Button
                variant="primary"
                size="sm"
                icon={Save}
                onClick={handleSaveDailyAttendance}
                isLoading={isSavingDaily}
              >
                Save Attendance Roster
              </Button>
            </div>
          </div>

          {/* Roster Table */}
          {isLoadingDaily ? (
            <LoadingSpinner label="Loading roster..." size="md" />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b text-slate-700 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="p-3.5">Worker Name & Skill</th>
                      <th className="p-3.5">Assigned Site / Project</th>
                      <th className="p-3.5">Attendance Status</th>
                      <th className="p-3.5">In / Out Time</th>
                      <th className="p-3.5">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {Object.values(roster).map((r) => (
                      <tr key={r.workerId} className="hover:bg-slate-50/60">
                        <td className="p-3.5">
                          <span className="font-bold text-slate-900 text-sm block">{r.name}</span>
                          <span className="text-slate-500 text-[11px]">{r.trade} • {formatINR(r.dailyWage)}/day</span>
                        </td>

                        <td className="p-3.5">
                          <select
                            value={r.projectId}
                            onChange={(e) => handleRosterChange(r.workerId, 'projectId', e.target.value)}
                            className="rounded-lg border border-slate-300 p-2 text-xs font-semibold text-slate-800 bg-white min-w-[200px]"
                          >
                            <option value="">Central Godown / Standby</option>
                            {projects.map((p) => (
                              <option key={p._id} value={p._id}>
                                {p.title} ({p.siteAddress?.area || 'Trichy'})
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="p-3.5">
                          <div className="flex items-center gap-1.5">
                            {['Present', 'Half Day', 'Absent', 'Leave'].map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => handleRosterChange(r.workerId, 'status', st)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                                  r.status === st
                                    ? st === 'Present'
                                      ? 'bg-emerald-600 text-white border-emerald-600'
                                      : st === 'Half Day'
                                      ? 'bg-amber-500 text-white border-amber-500'
                                      : 'bg-rose-600 text-white border-rose-600'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </td>

                        <td className="p-3.5">
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              value={r.checkInTime}
                              onChange={(e) => handleRosterChange(r.workerId, 'checkInTime', e.target.value)}
                              className="w-20 rounded border border-slate-200 p-1 text-[11px] text-center"
                              placeholder="08:30 AM"
                            />
                            <span className="text-slate-400">-</span>
                            <input
                              type="text"
                              value={r.checkOutTime}
                              onChange={(e) => handleRosterChange(r.workerId, 'checkOutTime', e.target.value)}
                              className="w-20 rounded border border-slate-200 p-1 text-[11px] text-center"
                              placeholder="05:30 PM"
                            />
                          </div>
                        </td>

                        <td className="p-3.5">
                          <input
                            type="text"
                            value={r.notes}
                            onChange={(e) => handleRosterChange(r.workerId, 'notes', e.target.value)}
                            className="w-full rounded border border-slate-200 p-1.5 text-xs text-slate-700"
                            placeholder="Optional notes..."
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MONTHLY WAGE & PAYROLL MATRIX */}
      {activeTab === 'monthly' && (
        <div className="space-y-4">
          {/* Month / Year Filters */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-700">Select Month & Year:</span>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-800 bg-white"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {new Date(2000, m - 1).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </select>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-800 bg-white"
              >
                {[2025, 2026, 2027].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            {monthlyData && (
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                  Total Monthly Payroll Obligation
                </span>
                <span className="text-xl font-black text-brand-600">
                  {formatINR(monthlyData.summary?.reduce((sum, w) => sum + w.totalWage, 0) || 0)}
                </span>
              </div>
            )}
          </div>

          {/* Matrix Table */}
          {isLoadingMonthly ? (
            <LoadingSpinner label="Calculating monthly wage statements..." size="md" />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b text-slate-700 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="p-3.5">Worker</th>
                      <th className="p-3.5">Daily Rate</th>
                      <th className="p-3.5 text-center">Present Days</th>
                      <th className="p-3.5 text-center">Half Days</th>
                      <th className="p-3.5 text-center">Absent Days</th>
                      <th className="p-3.5 text-center">Effective Days</th>
                      <th className="p-3.5 text-right font-black">Total Wages Payable</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {monthlyData?.summary?.map((w) => (
                      <tr key={w.id} className="hover:bg-slate-50">
                        <td className="p-3.5">
                          <span className="font-bold text-slate-900 block">{w.name}</span>
                          <span className="text-[11px] text-slate-500">{w.trade} ({w.workerId})</span>
                        </td>
                        <td className="p-3.5 font-semibold text-slate-700">{formatINR(w.dailyWage)}</td>
                        <td className="p-3.5 text-center font-bold text-emerald-700">{w.presentCount}</td>
                        <td className="p-3.5 text-center font-bold text-amber-700">{w.halfDayCount}</td>
                        <td className="p-3.5 text-center font-bold text-rose-700">{w.absentCount}</td>
                        <td className="p-3.5 text-center font-extrabold text-slate-900 bg-slate-50/70">
                          {w.effectiveDays}
                        </td>
                        <td className="p-3.5 text-right font-black text-sm text-slate-950">
                          {formatINR(w.totalWage)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
