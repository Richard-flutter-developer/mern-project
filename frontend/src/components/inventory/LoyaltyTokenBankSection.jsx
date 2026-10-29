import React, { useState, useEffect } from 'react';
import {
  Award,
  Plus,
  QrCode,
  CheckCircle2,
  Clock,
  Building,
  Coins,
  RefreshCw,
  Search,
  Sparkles,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import { Button } from '../common/Button';
import { loyaltyTokensApi } from '../../services/api';
import { useNotification } from '../../context/NotificationContext';
import { formatINR, formatDate } from '../../utils/formatters';

export const LoyaltyTokenBankSection = () => {
  const { addToast } = useNotification();
  const [tokens, setTokens] = useState([]);
  const [summary, setSummary] = useState({
    totalTokens: 0,
    totalPointsINR: 0,
    redeemedPointsINR: 0,
    pendingPointsINR: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Token Form State
  const [tokenCode, setTokenCode] = useState('');
  const [brand, setBrand] = useState('Asian Paints (Masterstrokes)');
  const [productName, setProductName] = useState('Royale Luxury Emulsion 20L');
  const [packSize, setPackSize] = useState('20 Liters');
  const [pointValueINR, setPointValueINR] = useState(150);
  const [notes, setNotes] = useState('');

  const fetchTokens = async () => {
    setIsLoading(true);
    try {
      const res = await loyaltyTokensApi.list();
      setTokens(res.data?.tokens || []);
      setSummary(res.data?.summary || { totalTokens: 0, totalPointsINR: 0, redeemedPointsINR: 0, pendingPointsINR: 0 });
    } catch (err) {
      addToast(err.message || 'Failed to load loyalty tokens', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTokens();
  }, []);

  const handleAddToken = async (e) => {
    e.preventDefault();
    if (!tokenCode.trim()) {
      addToast('Please enter the token barcode / serial number', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      await loyaltyTokensApi.log({
        tokenCode: tokenCode.trim(),
        brand,
        productName,
        packSize,
        pointValueINR: Number(pointValueINR),
        notes,
      });
      addToast('Token scanned and registered to your business bank!');
      setShowAddModal(false);
      setTokenCode('');
      setNotes('');
      fetchTokens();
    } catch (err) {
      addToast(err.message || 'Failed to register token', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const bankTxnRef = status === 'Redeemed & Credited' ? `NEFT-${Math.floor(100000 + Math.random() * 900000)}` : '';
      await loyaltyTokensApi.updateStatus(id, { status, bankTxnRef });
      addToast(`Token marked as ${status}`);
      fetchTokens();
    } catch (err) {
      addToast(err.message || 'Failed to update token status', 'error');
    }
  };

  const handleDeleteToken = async (id) => {
    try {
      await loyaltyTokensApi.delete(id);
      addToast('Token removed from bank');
      fetchTokens();
    } catch (err) {
      addToast(err.message || 'Failed to delete token', 'error');
    }
  };

  const simulateQuickBarcode = (brandName, prodName, points) => {
    const randomHex = Math.random().toString(36).substring(2, 7).toUpperCase();
    const prefix = brandName.includes('Asian') ? 'AP-MS' : 'BG-SV';
    setTokenCode(`${prefix}-${randomHex}-20L`);
    setBrand(brandName);
    setProductName(prodName);
    setPointValueINR(points);
  };

  return (
    <div className="space-y-6">
      {/* 4-Stat Header Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
            <span>Total Logged Tokens</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-neutral-900 mt-2 font-mono">
            {summary.totalTokens} Tokens
          </p>
          <span className="text-[10px] text-neutral-400 mt-1 block">
            Asian Paints & Berger paint cans
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
            <span>Total Cashback Value</span>
            <Coins className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-emerald-600 mt-2 font-mono">
            {formatINR(summary.totalPointsINR)}
          </p>
          <span className="text-[10px] text-neutral-400 mt-1 block">
            Cumulative painter loyalty value
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
            <span>Redeemed & Bank Credited</span>
            <CheckCircle2 className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-black text-indigo-600 mt-2 font-mono">
            {formatINR(summary.redeemedPointsINR)}
          </p>
          <span className="text-[10px] text-neutral-400 mt-1 block">
            Transferred to contractor bank account
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
          <div className="flex items-center justify-between text-neutral-500 text-xs font-medium">
            <span>Pending Scheme Claim</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600 mt-2 font-mono">
            {formatINR(summary.pendingPointsINR)}
          </p>
          <span className="text-[10px] text-neutral-400 mt-1 block">
            Ready for barcode submission
          </span>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-3xl border border-neutral-100/90 shadow-card-clean p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-100">
          <div>
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-bold text-neutral-900 tracking-tight">
                Contractor Scheme Token & Coupon Points Vault
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                Masterstrokes & Suvidha
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-0.5">
              Scan barcode coupons inside paint cans to prevent supervisor loss and claim official manufacturer loyalty bonuses
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={fetchTokens}
              disabled={isLoading}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => setShowAddModal(true)}
              className="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold"
            >
              Scan / Log New Token
            </Button>
          </div>
        </div>

        {/* Inline Add Token Modal */}
        {showAddModal && (
          <form
            onSubmit={handleAddToken}
            className="my-6 p-5 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-4 animate-in fade-in duration-200 text-xs"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-neutral-900 text-sm">Register Manufacturer Paint Can Token</h4>
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="text-neutral-400">Quick Fill:</span>
                <button
                  type="button"
                  onClick={() => simulateQuickBarcode('Asian Paints (Masterstrokes)', 'Royale Luxury Emulsion 20L', 150)}
                  className="px-2 py-0.5 rounded bg-white border border-neutral-300 hover:bg-neutral-100 font-semibold text-neutral-700"
                >
                  Asian Paints Royale (₹150)
                </button>
                <button
                  type="button"
                  onClick={() => simulateQuickBarcode('Berger Paints (Suvidha)', 'WeatherCoat Long Life 20L', 200)}
                  className="px-2 py-0.5 rounded bg-white border border-neutral-300 hover:bg-neutral-100 font-semibold text-neutral-700"
                >
                  Berger WeatherCoat (₹200)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="font-bold text-neutral-700 block mb-1">Coupon / Barcode Serial No. *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AP-MS-84920-20L"
                  value={tokenCode}
                  onChange={(e) => setTokenCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-neutral-300 font-mono font-bold text-neutral-900 uppercase focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-neutral-700 block mb-1">Loyalty Scheme Program</label>
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-neutral-300 text-neutral-800 font-medium focus:outline-none"
                >
                  <option value="Asian Paints (Masterstrokes)">Asian Paints (Masterstrokes)</option>
                  <option value="Berger Paints (Suvidha)">Berger Paints (Suvidha)</option>
                  <option value="Dulux (Paint Expert)">Dulux (Paint Expert)</option>
                  <option value="Nerolac (Pragati)">Nerolac (Pragati)</option>
                  <option value="Birla Opus (Club)">Birla Opus (Club)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-neutral-700 block mb-1">Product Description</label>
                <input
                  type="text"
                  required
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-neutral-300 text-neutral-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="font-bold text-neutral-700 block mb-1">Pack Size</label>
                <input
                  type="text"
                  value={packSize}
                  onChange={(e) => setPackSize(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-neutral-300 text-neutral-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-neutral-700 block mb-1">Reward Value (₹ INR)</label>
                <input
                  type="number"
                  min="10"
                  step="10"
                  required
                  value={pointValueINR}
                  onChange={(e) => setPointValueINR(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-neutral-300 font-mono font-bold text-neutral-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-neutral-700 block mb-1">Site / Supervisor Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Scanned at Cantonment Villa site"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-neutral-300 text-neutral-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isSubmitting}
                className="bg-neutral-900 text-white font-bold"
              >
                Register Token to Bank
              </Button>
            </div>
          </form>
        )}

        {/* Tokens Table */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left text-xs border border-neutral-200 rounded-2xl overflow-hidden">
            <thead className="bg-[#18191B] text-[11px] font-bold text-white uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Token Serial / Barcode</th>
                <th className="px-4 py-3">Scheme & Product</th>
                <th className="px-3 py-3 text-right">Value (₹)</th>
                <th className="px-3 py-3 text-center">Status</th>
                <th className="px-3 py-3">Scanned By / Date</th>
                <th className="px-3 py-3 text-right">Redemption Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 bg-white">
              {tokens.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-neutral-400">
                    No manufacturer tokens registered yet. Click &quot;Scan / Log New Token&quot; to log your paint bucket QR coupons.
                  </td>
                </tr>
              ) : (
                tokens.map((token) => (
                  <tr key={token._id} className="hover:bg-neutral-50/70 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="font-mono font-bold text-neutral-900">{token.tokenCode}</div>
                      <span className="text-[10px] text-neutral-400">{token.packSize}</span>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-bold text-neutral-800">{token.productName}</div>
                      <span className="text-[10px] text-amber-700 font-semibold">{token.brand}</span>
                    </td>

                    <td className="px-3 py-3.5 text-right font-mono font-black text-sm text-emerald-700">
                      +{formatINR(token.pointValueINR)}
                    </td>

                    <td className="px-3 py-3.5 text-center">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          token.status === 'Redeemed & Credited'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : token.status === 'Submitted to Scheme'
                            ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {token.status}
                      </span>
                      {token.bankTxnRef && (
                        <span className="text-[9px] font-mono text-neutral-400 block mt-0.5">
                          {token.bankTxnRef}
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-3.5 text-neutral-500 text-[11px]">
                      <div>{token.scannedBy}</div>
                      <span className="text-[10px] text-neutral-400">{formatDate(token.createdAt)}</span>
                    </td>

                    <td className="px-3 py-3.5 text-right whitespace-nowrap">
                      {token.status !== 'Redeemed & Credited' ? (
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => handleUpdateStatus(token._id, 'Redeemed & Credited')}
                          className="text-emerald-700 border-emerald-300 hover:bg-emerald-50 text-[11px]"
                        >
                          Mark Credited
                        </Button>
                      ) : (
                        <span className="text-[11px] text-neutral-400 font-medium">✓ Settled</span>
                      )}
                      <button
                        onClick={() => handleDeleteToken(token._id)}
                        className="p-1 ml-2 text-neutral-300 hover:text-rose-600 transition-colors"
                        title="Delete token"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

