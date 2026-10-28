import React, { useState, useEffect } from 'react';
import {
  FileText,
  Plus,
  PackageCheck,
  Building,
  Printer,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowRight,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { inventoryApi } from '../../services/api';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { DataTable } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { formatINR, formatDate } from '../../utils/formatters';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';

export const PurchaseOrdersSection = ({ onStockUpdated }) => {
  const { addToast } = useNotification();
  const { hasRole } = useAuth();

  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Auto-generate PO proposal state
  const [autoGenData, setAutoGenData] = useState(null);
  const [isAutoGenModalOpen, setIsAutoGenModalOpen] = useState(false);
  const [isCreatingPO, setIsCreatingPO] = useState(false);
  const [receivingPO, setReceivingPO] = useState(null);
  const [isReceiving, setIsReceiving] = useState(false);
  const [viewingPO, setViewingPO] = useState(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [poRes, supRes, matRes] = await Promise.all([
        inventoryApi.listPurchaseOrders(),
        inventoryApi.listSuppliers(),
        inventoryApi.listMaterials({ limit: 100 }),
      ]);
      setPurchaseOrders(poRes.data || []);
      setSuppliers(supRes.data || []);
      setMaterials(matRes.data || []);
    } catch (err) {
      addToast(err.message || 'Failed to load purchase orders', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAutoGenerate = async () => {
    try {
      const res = await inventoryApi.autoGeneratePurchaseOrder();
      if (!res.data.proposedItems || res.data.proposedItems.length === 0) {
        addToast('All material stocks are currently above reorder levels!', 'success');
        return;
      }
      setAutoGenData(res.data);
      setIsAutoGenModalOpen(true);
    } catch (err) {
      addToast(err.message || 'Failed to analyze low stock materials', 'error');
    }
  };

  const handleConfirmAutoPO = async () => {
    if (!autoGenData) return;
    setIsCreatingPO(true);
    try {
      const supplierId = autoGenData.defaultSupplier?._id || (suppliers[0]?._id);
      if (!supplierId) {
        addToast('Please register a supplier first in the system', 'warning');
        return;
      }

      await inventoryApi.createPurchaseOrder({
        supplierId,
        items: autoGenData.proposedItems,
        notes: `Automated reorder replenishment generated for ${autoGenData.totalLowStockCount} low-stock material items.`,
      });

      addToast('Replenishment Purchase Order generated successfully!');
      setIsAutoGenModalOpen(false);
      fetchData();
    } catch (err) {
      addToast(err.message || 'Failed to issue purchase order', 'error');
    } finally {
      setIsCreatingPO(false);
    }
  };

  const handleConfirmReceive = async (po) => {
    setIsReceiving(true);
    try {
      const res = await inventoryApi.receivePurchaseOrder(po._id);
      addToast(res.message || 'Materials received into Godown stock!');
      setReceivingPO(null);
      fetchData();
      if (onStockUpdated) onStockUpdated();
    } catch (err) {
      addToast(err.message || 'Failed to receive goods', 'error');
    } finally {
      setIsReceiving(false);
    }
  };

  const columns = [
    {
      header: 'PO Number & Date',
      render: (po) => (
        <div>
          <span className="font-bold text-neutral-900 block">{po.poNumber}</span>
          <span className="text-[11px] text-neutral-400 font-medium">
            {formatDate(po.orderDate)} • {po.items?.length || 0} Products
          </span>
        </div>
      ),
    },
    {
      header: 'Supplier / Dealer',
      render: (po) => (
        <div>
          <span className="font-bold text-neutral-800 block">
            {po.supplierId?.name || 'Local Paint Dealer'}
          </span>
          <span className="text-[11px] text-neutral-400">
            {po.supplierId?.phone || 'Trichy'}
          </span>
        </div>
      ),
    },
    {
      header: 'Status',
      render: (po) => (
        <span
          className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
            po.status === 'Received'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-amber-50 text-amber-800 border border-amber-200'
          }`}
        >
          {po.status === 'Received' ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <Clock className="w-3 h-3 text-amber-600" />}
          <span>{po.status}</span>
        </span>
      ),
    },
    {
      header: 'Subtotal',
      align: 'right',
      render: (po) => (
        <span className="text-neutral-600 font-medium">
          {formatINR(po.subtotal)}
        </span>
      ),
    },
    {
      header: 'Total Order Value',
      align: 'right',
      render: (po) => (
        <span className="font-black text-neutral-900">
          {formatINR(po.grandTotal || po.subtotal)}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (po) => (
        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setViewingPO(po)}
            className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors"
            title="View PO Details"
          >
            <FileText className="w-4 h-4" />
          </button>
          {po.status !== 'Received' && hasRole('owner', 'accountant', 'supervisor') && (
            <Button
              variant="outline"
              size="xs"
              onClick={() => handleConfirmReceive(po)}
              icon={PackageCheck}
              className="text-emerald-700 border-emerald-300 hover:bg-emerald-50"
            >
              Receive Goods
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Action Header Card */}
      <div className="bg-white rounded-3xl border border-neutral-100 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide flex items-center gap-2">
            <Building className="w-4 h-4 text-amber-500" />
            <span>Supplier Purchase Orders & Dealer Dispatches</span>
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            1-click automated purchase order generation for registered Asian Paints and Berger dealers in Trichy.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handleOpenAutoGenerate}
            icon={Sparkles}
            className="text-amber-800 border-amber-300 hover:bg-amber-50"
          >
            Auto-Generate PO from Low Stock
          </Button>
        </div>
      </div>

      {/* PO Table */}
      <DataTable
        columns={columns}
        data={purchaseOrders}
        isLoading={isLoading}
        emptyMessage="No supplier purchase orders recorded yet"
        emptySubtext="Click 'Auto-Generate PO from Low Stock' to replenish inventory items below reorder level."
        onRowClick={(po) => setViewingPO(po)}
      />

      {/* Modal: Auto-Generated Low Stock PO Proposal */}
      <Modal
        isOpen={isAutoGenModalOpen}
        onClose={() => setIsAutoGenModalOpen(false)}
        title="Automated Replenishment Purchase Order"
      >
        {autoGenData && (
          <div className="space-y-4 text-xs">
            <p className="text-neutral-500">
              The system scanned <strong>{autoGenData.totalLowStockCount} items</strong> below safety reorder levels in Central Godown. Review the proposed order below:
            </p>

            <div className="max-h-60 overflow-y-auto space-y-2 border border-neutral-100 rounded-2xl p-2 bg-neutral-50/60">
              {autoGenData.proposedItems.map((item, idx) => (
                <div key={idx} className="bg-white p-3 rounded-xl border border-neutral-200/80 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-neutral-900 block">{item.name}</span>
                    <span className="text-[10px] text-neutral-400">
                      SKU: {item.sku} • Current Stock: {item.currentStock} {item.unit} (Reorder at {item.reorderLevel})
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-amber-700 block">
                      Order: {item.quantityOrdered} {item.unit}
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      {formatINR(item.lineTotal)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-neutral-100 p-3.5 rounded-2xl space-y-1">
              <div className="flex items-center justify-between text-neutral-600">
                <span>Material Subtotal:</span>
                <span className="font-bold">{formatINR(autoGenData.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between font-black text-neutral-900 pt-1 border-t border-neutral-200">
                <span>Total PO Value:</span>
                <span className="text-sm">{formatINR(autoGenData.grandTotal || autoGenData.subtotal)}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setIsAutoGenModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleConfirmAutoPO}
                isLoading={isCreatingPO}
                icon={PackageCheck}
              >
                Confirm & Issue PO
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: View Printable PO */}
      <Modal
        isOpen={Boolean(viewingPO)}
        onClose={() => setViewingPO(null)}
        title={viewingPO ? `Purchase Order ${viewingPO.poNumber}` : ''}
      >
        {viewingPO && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <div>
                <span className="font-bold text-neutral-900 block text-sm">
                  Trichy Royal Painting Contractors
                </span>
                <span className="text-[11px] text-neutral-500">
                  Central Godown — Thillai Nagar, Tiruchirappalli
                </span>
              </div>
              <div className="text-right">
                <StatusBadge status={viewingPO.status} />
                <span className="text-[10px] text-neutral-400 block mt-1">
                  Ordered: {formatDate(viewingPO.orderDate)}
                </span>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold text-neutral-400 uppercase">Vendor Dealer:</span>
              <p className="font-bold text-neutral-800 text-sm mt-0.5">
                {viewingPO.supplierId?.name}
              </p>
              <p className="text-neutral-500">{viewingPO.supplierId?.phone} • {viewingPO.supplierId?.address}</p>
            </div>

            {/* Item Rows */}
            <div className="border border-neutral-100 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#18191B] text-[10px] font-bold uppercase text-white tracking-wider border-b border-neutral-800">
                  <tr>
                    <th className="p-2.5 text-center text-white font-bold w-12">S.No</th>
                    <th className="p-2.5 text-white font-bold">Item</th>
                    <th className="p-2.5 text-center text-white font-bold">Qty</th>
                    <th className="p-2.5 text-right text-white font-bold">Rate</th>
                    <th className="p-2.5 text-right text-white font-bold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {viewingPO.items?.map((it, i) => (
                    <tr key={i}>
                      <td className="p-2.5 text-center font-mono text-neutral-500 font-semibold text-[11px] w-12">
                        {i + 1}
                      </td>
                      <td className="p-2.5">
                        <span className="font-bold text-neutral-900 block">{it.name}</span>
                        <span className="text-[10px] text-neutral-400">{it.brand}</span>
                      </td>
                      <td className="p-2.5 text-center font-bold">
                        {it.quantityOrdered} {it.unit}
                      </td>
                      <td className="p-2.5 text-right text-neutral-600">
                        {formatINR(it.unitPrice)}
                      </td>
                      <td className="p-2.5 text-right font-bold text-neutral-900">
                        {formatINR(it.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-neutral-50 p-3 rounded-2xl space-y-1 text-right">
              <div>Subtotal: <strong>{formatINR(viewingPO.subtotal)}</strong></div>
              <div className="text-sm font-black text-neutral-900 pt-1 border-t border-neutral-200">
                Grand Total: {formatINR(viewingPO.grandTotal || viewingPO.subtotal)}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button variant="outline" size="sm" onClick={() => window.print()} icon={Printer}>
                Print PO
              </Button>
              <Button variant="outline" size="sm" onClick={() => setViewingPO(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PurchaseOrdersSection;
