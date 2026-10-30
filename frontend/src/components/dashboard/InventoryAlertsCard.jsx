import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, ArrowUpRight, AlertTriangle, CheckCircle2, ShoppingCart } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export const InventoryAlertsCard = ({ inventoryData = {} }) => {
  const navigate = useNavigate();
  const {
    totalStockValue = 0,
    lowStockCount = 0,
    lowStockMaterials = [],
    pendingPurchaseOrdersCount = 0,
  } = inventoryData;

  return (
    <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-4 sm:p-5 flex flex-col justify-between h-full">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-neutral-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center text-purple-700 border border-purple-100 shrink-0">
              <Package className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
                Inventory & Godown Supplies
              </h3>
              <p className="text-[11px] text-neutral-400 font-medium">
                {formatINR(totalStockValue)} total valuation • {lowStockCount} item(s) need replenishment
              </p>
            </div>
          </div>
          <Link
            to="/inventory"
            className="text-xs font-semibold text-purple-700 hover:text-purple-900 flex items-center gap-1"
          >
            <span>Godown Stock</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Stock Status Banner */}
        <div className="grid grid-cols-2 gap-2 my-3">
          <div className="bg-neutral-50 rounded-xl p-2.5 border border-neutral-100">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Stock Valuation</span>
            <span className="text-base font-extrabold text-neutral-900 font-sans mt-0.5 block">{formatINR(totalStockValue)}</span>
          </div>
          <div className={`rounded-xl p-2.5 border ${
            lowStockCount > 0 ? 'bg-amber-50/70 border-amber-200' : 'bg-emerald-50/70 border-emerald-200'
          }`}>
            <span className={`text-[10px] font-bold uppercase tracking-wider block ${
              lowStockCount > 0 ? 'text-amber-800' : 'text-emerald-800'
            }`}>
              Low Stock Alerts
            </span>
            <span className={`text-base font-extrabold font-sans mt-0.5 block ${
              lowStockCount > 0 ? 'text-amber-900' : 'text-emerald-900'
            }`}>
              {lowStockCount} SKU{lowStockCount === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        {/* Low Stock Items List */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
            Priority Reorder Queue
          </p>
          <div className="space-y-2">
            {lowStockMaterials.length === 0 ? (
              <div className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-200/50 flex items-center gap-2.5 text-xs text-emerald-800 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>All paint cans, primers & consumables are above safety reorder thresholds.</span>
              </div>
            ) : (
              lowStockMaterials.slice(0, 4).map((item) => (
                <div
                  key={item._id || item.id}
                  onClick={() => navigate('/inventory')}
                  className="p-2.5 rounded-xl bg-neutral-50/60 hover:bg-neutral-100/70 border border-neutral-100 hover:border-neutral-200 transition-all cursor-pointer flex items-center justify-between gap-2.5 group"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-neutral-900 group-hover:text-purple-700 transition-colors truncate">
                        {item.name}
                      </span>
                      <span className="text-[10px] font-semibold text-neutral-500 bg-neutral-200/60 px-1.5 py-0.2 rounded shrink-0">
                        {item.brand || 'Asian Paints'}
                      </span>
                    </div>
                    <div className="text-[11px] text-neutral-400 flex items-center gap-1.5 mt-0.5">
                      <span>Category: {item.category || 'Paints'}</span>
                      <span>•</span>
                      <span className="text-rose-600 font-semibold">
                        Reorder at {item.reorderLevel} {item.unit}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      <AlertTriangle className="w-3 h-3 text-rose-500" />
                      {item.currentStock} {item.unit} left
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
        <span className="text-[11px] text-neutral-400 font-medium">Supplier Khata & POs</span>
        <button
          onClick={() => navigate('/inventory')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-black text-white text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          <span>Auto-Generate PO</span>
        </button>
      </div>
    </div>
  );
};

