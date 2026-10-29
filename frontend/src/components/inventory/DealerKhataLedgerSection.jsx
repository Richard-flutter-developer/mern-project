import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  CreditCard,
  Building,
  RotateCcw,
  CheckCircle2,
  Clock,
  Printer,
  FileText,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  Coins,
  Package,
  Layers,
  Sparkles,
  Phone,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { inventoryApi } from '../../services/api';
import { useNotification } from '../../context/NotificationContext';
import { formatINR, formatDate } from '../../utils/formatters';

export const DealerKhataLedgerSection = () => {
  const { addToast } = useNotification();
  const [dealers, setDealers] = useState([]);
  const [metrics, setMetrics] = useState({
    totalCreditLimit: 0,
    totalOutstanding: 0,
    totalAvailableCredit: 0,
    overallUtilization: 0,
    activeDealerCount: 0,
  });
  const [selectedDealerId, setSelectedDealerId] = useState('all');
  const [ledgerTransactions, setLedgerTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txType, setTxType] = useState('PAYMENT'); // 'PAYMENT', 'RETURN_CREDIT', 'BILL'
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Transaction form state
  const [txForm, setTxForm] = useState({
    supplierId: '',
    type: 'PAYMENT',
    amount: '',
    reference: '',
    description: '',
    paymentMode: 'UPI / GPay',
  });

  const fetchKhataData = async () => {
    setIsLoading(true);
    try {
      const res = await inventoryApi.getDealerKhataSummary();
      const dealerList = res.data?.dealers || [];
      setDealers(dealerList);
      setMetrics(res.data?.metrics || {
        totalCreditLimit: 0,
        totalOutstanding: 0,
        totalAvailableCredit: 0,
        overallUtilization: 0,
        activeDealerCount: 0,
      });

      // Extract all transactions from all dealers for the combined ledger view
      const allTxs = [];
      dealerList.forEach((dealer) => {
        (dealer.recentTransactions || []).forEach((tx) => {
          allTxs.push({
            ...tx,
            dealerName: dealer.name,
            dealerPhone: dealer.phone,
            dealerId: dealer._id,
          });
        });
      });
      allTxs.sort((a, b) => new Date(b.date) - new Date(a.date));
      setLedgerTransactions(allTxs);

      if (dealerList.length > 0 && !txForm.supplierId) {
        setTxForm((prev) => ({ ...prev, supplierId: dealerList[0]._id }));
      }
    } catch (err) {
      addToast(err.message || 'Failed to load dealer khata ledger', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchKhataData();
  }, []);

  const openTxModal = (type = 'PAYMENT', preselectedSupplierId = null) => {
    setTxType(type);
    setTxForm({
      supplierId: preselectedSupplierId || (dealers[0]?._id || ''),
      type,
      amount: '',
      reference: type === 'PAYMENT' ? 'UPI Settlement' : type === 'RETURN_CREDIT' ? 'Empty 20L Buckets Return' : 'Dealer Tax Invoice',
      description: type === 'PAYMENT' ? 'Direct UPI transfer to dealer' : type === 'RETURN_CREDIT' ? 'Credit for return of empty plastic containers' : 'Stock delivery against credit line',
      paymentMode: type === 'RETURN_CREDIT' ? 'Empty Bucket Credit' : 'UPI / GPay',
    });
    setIsTxModalOpen(true);
  };

  const handleSubmitTx = async (e) => {
    e.preventDefault();
    if (!txForm.supplierId) {
      addToast('Please select an authorized paint dealer', 'warning');
      return;
    }
    if (!txForm.amount || Number(txForm.amount) <= 0) {
      addToast('Please enter a valid positive amount', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      await inventoryApi.recordDealerTransaction(txForm);
      addToast(`Dealer Khata ${txForm.type} of ${formatINR(txForm.amount)} recorded successfully!`, 'success');
      setIsTxModalOpen(false);
      fetchKhataData();
    } catch (err) {
      addToast(err.message || 'Failed to record transaction', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredTransactions = selectedDealerId === 'all'
    ? ledgerTransactions
    : ledgerTransactions.filter((tx) => String(tx.dealerId) === String(selectedDealerId));

  const selectedDealer = dealers.find((d) => String(d._id) === String(selectedDealerId));

  return (
    <div className="space-y-6">
      {/* Top Banner & Financial Metrics */}
      <div className="bg-neutral-900 text-white rounded-3xl p-6 border border-neutral-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <BookOpen className="w-4 h-4 stroke-[2.4]" />
              </span>
              <h2 className="text-lg font-black tracking-tight text-white">
                Paint Dealer Credit Ledger ("Khata" & 30-Day Working Capital)
              </h2>
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              Track 30-day dealer credit lines, paint bucket invoices, UPI settlements, and returnable empty container credits.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => openTxModal('RETURN_CREDIT')}
              icon={RotateCcw}
              className="text-cyan-300 border-cyan-800/60 hover:bg-cyan-950/40 text-xs"
            >
              Return Empty Buckets
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => openTxModal('PAYMENT')}
              icon={Plus}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
            >
              Record Dealer Payment
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => openTxModal('BILL')}
              icon={FileText}
              className="text-amber-300 border-amber-800/60 hover:bg-amber-950/40 text-xs"
            >
              Add Material Bill
            </Button>
          </div>
        </div>

        {/* 4 KPI Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 relative z-10">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
              Total Outstanding Balance
            </span>
            <span className="text-2xl font-black text-rose-400 mt-1 block">
              {formatINR(metrics.totalOutstanding)}
            </span>
            <span className="text-[10px] text-neutral-400 font-medium">
              Debt across {metrics.activeDealerCount} dealers
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
              Available Credit Line
            </span>
            <span className="text-2xl font-black text-emerald-400 mt-1 block">
              {formatINR(metrics.totalAvailableCredit)}
            </span>
            <span className="text-[10px] text-neutral-400 font-medium">
              Immediate purchasing buffer
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
              Total Credit Limit
            </span>
            <span className="text-2xl font-black text-white mt-1 block">
              {formatINR(metrics.totalCreditLimit)}
            </span>
            <span className="text-[10px] text-neutral-400 font-medium">
              Approved distributor limit
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
              Credit Utilization
            </span>
            <span className="text-2xl font-black text-amber-400 mt-1 block">
              {metrics.overallUtilization}%
            </span>
            <div className="w-full bg-neutral-800 rounded-full h-1.5 mt-2 overflow-hidden">
              <div
                className={`h-full rounded-full ${metrics.overallUtilization > 80 ? 'bg-rose-500' : metrics.overallUtilization > 60 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min(100, metrics.overallUtilization)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Dealer Cards Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider flex items-center gap-2">
            <Building className="w-4 h-4 text-amber-500" />
            <span>Authorized Paint Distributors & Dealer Hubs ({dealers.length})</span>
          </h3>

          <div className="flex items-center gap-1.5 text-xs">
            <button
              onClick={() => setSelectedDealerId('all')}
              className={`px-3 py-1 rounded-xl font-bold transition-all ${selectedDealerId === 'all' ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}`}
            >
              All Dealers
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dealers.map((dealer) => {
            const isSelected = String(selectedDealerId) === String(dealer._id);
            return (
              <div
                key={dealer._id}
                onClick={() => setSelectedDealerId(isSelected ? 'all' : dealer._id)}
                className={`rounded-2xl p-4 sm:p-5 border transition-all cursor-pointer relative ${
                  isSelected
                    ? 'bg-amber-50/70 border-amber-400 shadow-md ring-2 ring-amber-400/30'
                    : 'bg-white border-neutral-200/90 hover:border-neutral-300 hover:shadow-xs'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-neutral-900">{dealer.name}</h4>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      {dealer.contactPerson || 'Authorized Dealer'} • {dealer.phone}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700">
                    {dealer.creditPeriodDays} Days Term
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-100 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] font-semibold text-neutral-400 block uppercase">Outstanding Debt</span>
                    <span className="text-sm font-black text-rose-600 block mt-0.5">{formatINR(dealer.currentOutstanding)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-neutral-400 block uppercase">Available Credit</span>
                    <span className="text-sm font-black text-emerald-600 block mt-0.5">{formatINR(dealer.availableCredit)}</span>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-[10px] text-neutral-500 mb-1">
                    <span>Limit: {formatINR(dealer.creditLimit)}</span>
                    <span className="font-bold">{dealer.utilizationPercent}% Used</span>
                  </div>
                  <div className="w-full bg-neutral-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${dealer.utilizationPercent > 80 ? 'bg-rose-500' : 'bg-amber-500'}`}
                      style={{ width: `${Math.min(100, dealer.utilizationPercent)}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3.5 pt-2 border-t border-neutral-100 flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-neutral-400">
                    {dealer.transactionCount || 0} Transactions
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openTxModal('PAYMENT', dealer._id);
                    }}
                    className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                  >
                    <span>Pay Dealer</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Khata Ledger Passbook Table */}
      <div className="bg-white rounded-3xl border border-neutral-200/90 overflow-hidden shadow-xs">
        <div className="p-5 border-b border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-500" />
              <span>
                {selectedDealer ? `${selectedDealer.name} — Khata Statement` : 'Combined Dealer Khata Passbook'}
              </span>
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Chronological log of all paint dispatches, invoices, UPI settlement transfers, and empty bucket credits.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="xs"
              onClick={() => window.print()}
              icon={Printer}
            >
              Print Statement
            </Button>
            <Button
              variant="outline"
              size="xs"
              onClick={fetchKhataData}
              icon={RotateCcw}
            >
              Refresh
            </Button>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center text-neutral-400">
            <BookOpen className="w-10 h-10 mx-auto opacity-30 mb-2" />
            <p className="text-xs font-semibold">No dealer transactions recorded yet.</p>
            <p className="text-[11px] text-neutral-400 mt-1">
              Transactions are created automatically when POs are received, or manually via "Record Dealer Payment".
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 text-neutral-600 font-bold border-b border-neutral-100 text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Dealer</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Reference / Invoice</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-right">Debit (Bill)</th>
                  <th className="py-3 px-4 text-right">Credit (Paid/Return)</th>
                  <th className="py-3 px-4 text-right font-black text-neutral-900">Balance After</th>
                  <th className="py-3 px-4">Mode</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredTransactions.map((tx, idx) => {
                  const isBill = tx.type === 'BILL';
                  return (
                    <tr key={idx} className="hover:bg-neutral-50/60 transition-colors">
                      <td className="py-3 px-4 text-neutral-500 whitespace-nowrap">
                        {formatDate(tx.date)}
                      </td>
                      <td className="py-3 px-4 font-bold text-neutral-900">
                        {tx.dealerName || 'Authorized Distributor'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            isBill
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : tx.type === 'RETURN_CREDIT'
                              ? 'bg-cyan-100 text-cyan-800 border border-cyan-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {tx.type === 'RETURN_CREDIT' ? 'Bucket Return' : tx.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-neutral-700">
                        {tx.reference || '—'}
                      </td>
                      <td className="py-3 px-4 text-neutral-600 max-w-xs truncate" title={tx.description}>
                        {tx.description || '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-rose-600">
                        {isBill ? formatINR(tx.amount) : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-600">
                        {!isBill ? formatINR(tx.amount) : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-black text-neutral-900 bg-neutral-50/50">
                        {formatINR(tx.balanceAfter)}
                      </td>
                      <td className="py-3 px-4 text-neutral-500 text-[11px] whitespace-nowrap">
                        {tx.paymentMode || 'UPI / GPay'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Transaction Modal */}
      <Modal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        title={
          txType === 'PAYMENT'
            ? '💳 Record Payment to Paint Dealer'
            : txType === 'RETURN_CREDIT'
            ? '♻️ Record Empty Bucket Return Credit'
            : '📄 Record Dealer Material Bill'
        }
        subtitle="Updates the distributor Khata ledger and balance atomically."
      >
        <form onSubmit={handleSubmitTx} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              Select Authorized Dealer / Distributor
            </label>
            <select
              value={txForm.supplierId}
              onChange={(e) => setTxForm({ ...txForm, supplierId: e.target.value })}
              className="w-full text-xs font-semibold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900"
              required
            >
              {dealers.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} (Outstanding: {formatINR(d.currentOutstanding)})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Transaction Type
              </label>
              <select
                value={txForm.type}
                onChange={(e) => setTxForm({ ...txForm, type: e.target.value })}
                className="w-full text-xs font-semibold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900"
              >
                <option value="PAYMENT">Payment to Dealer (Reduces Debt)</option>
                <option value="RETURN_CREDIT">Empty Buckets / Return Credit</option>
                <option value="BILL">Material Purchase Bill (Increases Debt)</option>
                <option value="DISCOUNT_REBATE">Annual Turnover Rebate / Discount</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Amount (₹)
              </label>
              <input
                type="number"
                min="1"
                step="any"
                placeholder="e.g. 25000"
                value={txForm.amount}
                onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })}
                className="w-full text-xs font-bold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Reference / Bill / UTR #
              </label>
              <input
                type="text"
                placeholder="e.g. UPI-994821 or Inv #AP-882"
                value={txForm.reference}
                onChange={(e) => setTxForm({ ...txForm, reference: e.target.value })}
                className="w-full text-xs font-semibold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 block mb-1">
                Settlement Mode
              </label>
              <select
                value={txForm.paymentMode}
                onChange={(e) => setTxForm({ ...txForm, paymentMode: e.target.value })}
                className="w-full text-xs font-semibold px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none"
              >
                <option value="UPI / GPay">UPI / GPay / PhonePe</option>
                <option value="Bank Transfer / NEFT">Bank Transfer / NEFT / RTGS</option>
                <option value="Cheque">Bank Cheque</option>
                <option value="Cash">Cash Handover</option>
                <option value="Empty Bucket Credit">Empty Bucket Return Slip</option>
                <option value="Credit Adjustment">Credit Note Adjustment</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1">
              Description / Notes
            </label>
            <textarea
              rows="2"
              placeholder="e.g. Return of 15 empty 20L Royale plastic buckets @ ₹60/bucket credited against pending invoice"
              value={txForm.description}
              onChange={(e) => setTxForm({ ...txForm, description: e.target.value })}
              className="w-full text-xs px-3 py-2 bg-neutral-50 rounded-xl border border-neutral-200 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsTxModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isSubmitting}
              className="bg-neutral-900 text-white font-bold"
            >
              {isSubmitting ? 'Recording...' : 'Save to Khata Ledger'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default DealerKhataLedgerSection;

