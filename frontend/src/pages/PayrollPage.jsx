import React, { useState, useEffect } from 'react';
import {
  Coins,
  Calendar,
  CheckCircle2,
  Printer,
  Share2,
  AlertCircle,
  Clock,
  HardHat,
  Receipt,
  Download,
  Check,
  Building,
} from 'lucide-react';
import { attendanceApi } from '../services/api';
import { PageHeader } from '../components/common/PageHeader';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import { formatINR } from '../utils/formatters';
import { useNotification } from '../context/NotificationContext';

export const PayrollPage = () => {
  const { addToast } = useNotification();

  const [payrollData, setPayrollData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDisbursing, setIsDisbursing] = useState(false);
  const [isDisburseModalOpen, setIsDisburseModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [disbursalNotes, setDisbursalNotes] = useState('');
  const [disbursedReceipt, setDisbursedReceipt] = useState(null);

  const fetchPayroll = async () => {
    setIsLoading(true);
    try {
      const res = await attendanceApi.getWeeklyPayroll();
      setPayrollData(res.data);
    } catch (err) {
      addToast(err.message || 'Failed to aggregate weekly payroll', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, []);

  const handleUpdateAdvance = (index, advanceAmount) => {
    if (!payrollData) return;
    const updatedRows = [...payrollData.payrollRows];
    const adv = Math.max(0, Number(advanceAmount) || 0);
    updatedRows[index].advancesDeducted = adv;
    updatedRows[index].netPay = Math.max(0, updatedRows[index].grossWages - adv);

    const newTotal = updatedRows.reduce((sum, r) => sum + r.netPay, 0);

    setPayrollData({
      ...payrollData,
      payrollRows: updatedRows,
      summary: {
        ...payrollData.summary,
        totalPayrollAmount: newTotal,
      },
    });
  };

  const handleConfirmDisbursal = async () => {
    if (!payrollData || payrollData.payrollRows.length === 0) return;
    setIsDisbursing(true);
    try {
      const res = await attendanceApi.disburseWeeklyPayroll({
        payoutRows: payrollData.payrollRows,
        weekSpan: payrollData.summary.weekSpan,
        paymentMethod,
        notes: disbursalNotes,
      });
      addToast(res.message || 'Weekly payroll disbursed successfully!');
      setDisbursedReceipt(res.data);
      setIsDisburseModalOpen(false);
    } catch (err) {
      addToast(err.message || 'Disbursal failed', 'error');
    } finally {
      setIsDisbursing(false);
    }
  };

  const handlePrintSlips = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <LoadingSpinner
        label="Aggregating Saturday Weekly Muster Roll..."
        sublabel="Calculating daily wages, overtime hours, and site allocations..."
        size="lg"
        className="min-h-[60vh]"
      />
    );
  }

  const { payrollRows = [], summary = {} } = payrollData || {};

  return (
    <div className="space-y-6">
      <PageHeader
        title="Saturday Worker Payroll & Wage Sheet"
        subtitle="Automated weekly wage calculation for master painters and helpers from Monday to Saturday muster roll records."
        breadcrumbs={[{ label: 'Attendance', to: '/attendance' }, { label: 'Saturday Payroll' }]}
        action={
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrintSlips}
              icon={Printer}
            >
              Print Wage Slips (ரசீது)
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsDisburseModalOpen(true)}
              icon={Coins}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              1-Click Disburse All
            </Button>
          </div>
        }
      />

      {/* Disbursal Confirmation Success Banner */}
      {disbursedReceipt && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 flex items-center justify-between text-emerald-950 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700">
              <Check className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h4 className="text-sm font-bold">
                Weekly Wages Disbursed: {formatINR(disbursedReceipt.totalDisbursed)}
              </h4>
              <p className="text-xs text-emerald-700 mt-0.5">
                Receipt #{disbursedReceipt.receiptNumber} recorded in direct site expenses under "Painter Daily Wages".
              </p>
            </div>
          </div>
          <span className="text-xs font-bold bg-white text-emerald-800 px-3 py-1.5 rounded-xl border border-emerald-200">
            Approved & Logged
          </span>
        </div>
      )}

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-neutral-100 shadow-xs">
          <p className="text-xs font-medium text-neutral-500">Total Net Disbursal</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-1">
            {formatINR(summary.totalPayrollAmount)}
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">
            {summary.weekSpan}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-neutral-100 shadow-xs">
          <p className="text-xs font-medium text-neutral-500">Active Crew Members</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-1">
            {summary.activeWorkersPaid} of {summary.totalWorkers}
          </p>
          <p className="text-[11px] text-neutral-400 mt-1">
            Painters & helpers with logged shifts
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-neutral-100 shadow-xs">
          <p className="text-xs font-medium text-neutral-500">Total Shifts Completed</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-1">
            {summary.totalPresentDays} Shifts
          </p>
          <p className="text-[11px] text-neutral-400 mt-1">
            Across active Trichy job sites
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-neutral-100 shadow-xs">
          <p className="text-xs font-medium text-neutral-500">Overtime Hours</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">
            {summary.totalOvertimeHours}h OT
          </p>
          <p className="text-[11px] text-neutral-400 mt-1">
            Paid at 1.5x regular hourly wage
          </p>
        </div>
      </div>

      {/* Detailed Worker Wage Muster Roll Table */}
      <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4.5 border-b border-neutral-100 flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
              Muster Roll Disbursal Breakdown
            </h3>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Weekly summary from Monday to Saturday with mid-week cash advances deduction
            </p>
          </div>
          <span className="text-xs font-bold text-neutral-900 bg-neutral-50 px-3 py-1.5 rounded-xl border border-neutral-200">
            Saturday Payout Session
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#18191B] text-[11px] font-bold text-white uppercase tracking-wider border-b border-neutral-800">
              <tr>
                <th className="px-4 py-3.5 text-white font-bold text-center w-14">S.No</th>
                <th className="px-5 py-3.5 text-white font-bold">Painter / Helper</th>
                <th className="px-3.5 py-3.5 text-white font-bold">Trade</th>
                <th className="px-3.5 py-3.5 text-white font-bold text-right">Daily Rate</th>
                <th className="px-3.5 py-3.5 text-white font-bold text-center">Days Worked</th>
                <th className="px-3.5 py-3.5 text-white font-bold text-right">Regular Wages</th>
                <th className="px-3.5 py-3.5 text-white font-bold text-right">OT Pay</th>
                <th className="px-3.5 py-3.5 text-white font-bold text-right min-w-[110px]">Advances (₹)</th>
                <th className="px-4 py-3.5 text-white font-bold text-right">Net Payable</th>
                <th className="px-4 py-3.5 text-white font-bold text-center print:table-cell">Signature</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-normal">
              {payrollRows.map((row, idx) => (
                <tr key={row.workerId} className="hover:bg-neutral-50/80 transition-colors">
                  <td className="px-4 py-3.5 text-center font-mono text-neutral-500 font-semibold text-[11px] w-14">
                    {idx + 1}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-neutral-900">{row.name}</div>
                    <div className="text-[11px] text-neutral-400 font-mono">
                      {row.workerCode} • {row.phone}
                    </div>
                    {row.assignedSites.length > 0 && (
                      <div className="text-[10px] text-neutral-500 mt-0.5 truncate max-w-[200px]">
                        Sites: {row.assignedSites.join(', ')}
                      </div>
                    )}
                  </td>

                  <td className="px-3.5 py-3.5 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 text-neutral-800">
                      {row.trade}
                    </span>
                  </td>

                  <td className="px-3.5 py-3.5 whitespace-nowrap text-right">
                    <span className="font-bold text-neutral-800 text-xs block">
                      {row.wageType === 'Piece-Rate (Sq Ft)'
                        ? `₹${row.pieceRatePerSqFt || 3.5}/sq.ft`
                        : `${formatINR(row.dailyWage)}/d`}
                    </span>
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded ${
                      row.wageType === 'Piece-Rate (Sq Ft)' ? 'bg-indigo-50 text-indigo-700' : 'text-neutral-400'
                    }`}>
                      {row.wageType === 'Piece-Rate (Sq Ft)' ? 'Piece-Rate' : 'Daily'}
                    </span>
                  </td>

                  <td className="px-3.5 py-3.5 whitespace-nowrap text-center">
                    {row.wageType === 'Piece-Rate (Sq Ft)' ? (
                      <div>
                        <span className="font-bold text-indigo-700 font-mono text-xs">
                          {row.totalSqFtCompleted || 0} sq.ft
                        </span>
                        <span className="text-[10px] text-neutral-400 block">completed</span>
                      </div>
                    ) : (
                      <div>
                        <span className="font-bold text-neutral-900">{row.presentDays}d</span>
                        {row.halfDays > 0 && <span className="text-amber-600 font-semibold"> + {row.halfDays}h</span>}
                        {row.overtimeHours > 0 && (
                          <span className="text-[10px] text-neutral-400 block">
                            (+{row.overtimeHours}h OT)
                          </span>
                        )}
                      </div>
                    )}
                  </td>

                  <td className="px-3.5 py-3.5 whitespace-nowrap text-right text-neutral-700">
                    {formatINR(row.regularWages)}
                  </td>

                  <td className="px-3.5 py-3.5 whitespace-nowrap text-right text-amber-600 font-semibold">
                    {formatINR(row.overtimePay)}
                  </td>

                  {/* Mid-Week Advance Input */}
                  <td className="px-3.5 py-3.5 whitespace-nowrap text-right">
                    <input
                      type="number"
                      min="0"
                      value={row.advancesDeducted || ''}
                      placeholder="0"
                      onChange={(e) => handleUpdateAdvance(idx, e.target.value)}
                      className="w-20 text-xs font-bold text-right px-2 py-1 bg-neutral-50 rounded-lg border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap text-right">
                    <span className="text-sm font-black text-neutral-900">
                      {formatINR(row.netPay)}
                    </span>
                  </td>

                  {/* Physical Cash Signature Box for printouts */}
                  <td className="px-4 py-3.5 whitespace-nowrap text-center">
                    <div className="w-24 h-6 border-b border-dashed border-neutral-300 mx-auto" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Confirm Payout Disbursal */}
      <Modal
        isOpen={isDisburseModalOpen}
        onClose={() => setIsDisburseModalOpen(false)}
        title="Confirm Saturday Worker Wage Disbursal"
      >
        <div className="space-y-4">
          <p className="text-xs text-neutral-500 leading-relaxed">
            This will disburse wages for all active workers for week <strong>{summary.weekSpan}</strong> and automatically log an approved Expense record in the financial ledger.
          </p>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs space-y-1">
            <span className="text-[10px] font-bold uppercase text-amber-800">Payout Summary:</span>
            <div className="flex items-center justify-between pt-1">
              <span>Total Crew Workers:</span>
              <strong>{summary.activeWorkersPaid} Workers</strong>
            </div>
            <div className="flex items-center justify-between">
              <span>Total Disbursal Amount:</span>
              <strong className="text-base text-amber-950 font-black">{formatINR(summary.totalPayrollAmount)}</strong>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              Disbursal Payment Method
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none"
            >
              <option value="Cash">Cash (Physical Disbursal at Office/Site)</option>
              <option value="GPay / PhonePe (UPI)">GPay / PhonePe (UPI Direct)</option>
              <option value="Bank Transfer">NEFT / Bank Transfer</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              Cashier Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Paid in cash by Muruganandam at Thillai Nagar office"
              value={disbursalNotes}
              onChange={(e) => setDisbursalNotes(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsDisburseModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirmDisbursal}
              isLoading={isDisbursing}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Confirm Disbursal ({formatINR(summary.totalPayrollAmount)})
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PayrollPage;
