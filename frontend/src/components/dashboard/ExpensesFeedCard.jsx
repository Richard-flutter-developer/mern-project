import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Receipt, ArrowUpRight, Plus, CheckCircle2, Clock, DollarSign } from 'lucide-react';
import { formatINR, formatDate } from '../../utils/formatters';

export const ExpensesFeedCard = ({ financeData = {} }) => {
  const navigate = useNavigate();
  const {
    monthRevenueCollected = 0,
    monthExpenses = 0,
    outstandingReceivables = 0,
    recentExpenses = [],
  } = financeData;

  const netCashflow = monthRevenueCollected - monthExpenses;

  return (
    <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-4 sm:p-5 flex flex-col justify-between h-full">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-neutral-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-50 flex items-center justify-center text-rose-700 border border-rose-100 shrink-0">
              <Receipt className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
                Site Expenses & Cashflow Outflows
              </h3>
              <p className="text-[11px] text-neutral-400 font-medium">
                {formatINR(monthExpenses)} site costs this month • Net cash: {formatINR(netCashflow)}
              </p>
            </div>
          </div>
          <Link
            to="/expenses"
            className="text-xs font-semibold text-rose-700 hover:text-rose-900 flex items-center gap-1"
          >
            <span>All Expenses</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Financial Flow Summary */}
        <div className="grid grid-cols-3 gap-2 my-3">
          <div className="bg-emerald-50/60 rounded-xl p-2.5 border border-emerald-100 text-center">
            <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Inflows</span>
            <span className="text-sm sm:text-base font-extrabold text-emerald-900 font-sans mt-0.5 block truncate">
              {formatINR(monthRevenueCollected)}
            </span>
          </div>
          <div className="bg-rose-50/60 rounded-xl p-2.5 border border-rose-100 text-center">
            <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider block">Expenses</span>
            <span className="text-sm sm:text-base font-extrabold text-rose-900 font-sans mt-0.5 block truncate">
              {formatINR(monthExpenses)}
            </span>
          </div>
          <div className="bg-blue-50/60 rounded-xl p-2.5 border border-blue-100 text-center">
            <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block">Receivables</span>
            <span className="text-sm sm:text-base font-extrabold text-blue-900 font-sans mt-0.5 block truncate">
              {formatINR(outstandingReceivables)}
            </span>
          </div>
        </div>

        {/* Recent Site Expense Vouchers */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
            Recent Site Expense Vouchers
          </p>
          <div className="space-y-2">
            {recentExpenses.length === 0 ? (
              <div className="py-6 text-center text-xs text-neutral-400">
                No site expenses logged this month.
              </div>
            ) : (
              recentExpenses.slice(0, 4).map((exp) => (
                <div
                  key={exp._id || exp.id}
                  onClick={() => navigate('/expenses')}
                  className="p-2.5 rounded-xl bg-neutral-50/60 hover:bg-neutral-100/70 border border-neutral-100 hover:border-neutral-200 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-neutral-900 group-hover:text-rose-700 transition-colors truncate">
                        {exp.category}
                      </span>
                      <span className="text-[10px] font-medium text-neutral-400 shrink-0">
                        • {exp.projectId?.title || 'General Site'}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-400 mt-0.5 truncate">
                      {formatDate(exp.date)} • {exp.paymentMethod || 'Cash'}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-extrabold text-neutral-900 font-sans block">
                      {formatINR(exp.amount || 0)}
                    </span>
                    <span className={`inline-block text-[10px] font-bold px-1.5 py-0.2 rounded-full mt-0.5 ${
                      exp.approvalStatus === 'Approved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : exp.approvalStatus === 'Rejected'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}>
                      {exp.approvalStatus}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Footer Action */}
      <div className="pt-3 mt-3 border-t border-neutral-100 flex items-center justify-between">
        <span className="text-[11px] text-neutral-400 font-medium">Scaffolding, logistics & tea</span>
        <button
          onClick={() => navigate('/expenses')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-black text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Record Expense</span>
        </button>
      </div>
    </div>
  );
};

