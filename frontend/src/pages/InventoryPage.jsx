import React, { useState, useEffect } from 'react';
import {
  Package,
  Plus,
  Search,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Building2,
  FileSpreadsheet,
} from 'lucide-react';
import { inventoryApi, projectsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { DataTable } from '../components/common/DataTable';
import { formatINR } from '../utils/formatters';

const CATEGORIES = [
  'Paint',
  'Primer',
  'Wall Putty',
  'Enamel & Luster',
  'Distemper',
  'Wood Polish & Varnish',
  'Brushes & Rollers',
  'Sandpaper & Abrasives',
  'Protective Equipment',
  'Consumables & Solvents',
  'Scaffolding & Tools',
];

const BRANDS = [
  'Asian Paints',
  'Berger Paints',
  'Dulux',
  'Nerolac',
  'Birla Opus',
  'Dr. Fixit',
  'MRF Vapocure',
  '3M',
  'Other',
];

const UNITS = ['Liters', 'Kilograms', 'Pieces', 'Rolls', 'Packets', 'Sheets', 'Sets'];

export const InventoryPage = () => {
  const { addToast } = useNotification();

  const [materials, setMaterials] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 30, total: 0 });
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Modal 1: Register Material
  const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);
  const [materialForm, setMaterialForm] = useState({
    name: '',
    sku: '',
    category: 'Paint',
    brand: 'Asian Paints',
    unit: 'Liters',
    currentStock: '20',
    reorderLevel: '10',
    purchasePrice: '400',
    storageLocation: 'Trichy Central Godown',
  });

  // Modal 2: Stock Movement
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [movementForm, setMovementForm] = useState({
    movementType: 'Purchase',
    quantity: '10',
    unitPrice: '',
    projectId: '',
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchMaterials = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await inventoryApi.listMaterials({
        page,
        limit: 30,
        search,
        category: categoryFilter,
        brand: brandFilter,
        lowStockOnly,
      });
      setMaterials(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 30, total: 0 });
    } catch (err) {
      addToast(err.message || 'Failed to load materials', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadDependencies = async () => {
    try {
      const [sRes, pRes] = await Promise.all([
        inventoryApi.listSuppliers().catch(() => ({ data: [] })),
        projectsApi.list({ limit: 100 }).catch(() => ({ data: [] })),
      ]);
      setSuppliers(sRes.data || []);
      setProjects(pRes.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMaterials(1);
    loadDependencies();
  }, [categoryFilter, brandFilter, lowStockOnly]);

  const handleCreateMaterial = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await inventoryApi.createMaterial({
        ...materialForm,
        currentStock: Number(materialForm.currentStock) || 0,
        reorderLevel: Number(materialForm.reorderLevel) || 10,
        purchasePrice: Number(materialForm.purchasePrice) || 0,
      });
      addToast('Material item added to godown catalog');
      setIsMaterialModalOpen(false);
      fetchMaterials(1);
    } catch (err) {
      addToast(err.message || 'Failed to add material', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenMovementModal = (mat) => {
    setSelectedMaterial(mat);
    setMovementForm({
      movementType: 'Issue to Project',
      quantity: '5',
      unitPrice: mat.purchasePrice,
      projectId: '',
      notes: '',
    });
    setIsMovementModalOpen(true);
  };

  const handleSaveMovement = async (e) => {
    e.preventDefault();
    if (!selectedMaterial) return;

    setIsSubmitting(true);
    try {
      await inventoryApi.recordMovement({
        materialId: selectedMaterial._id,
        movementType: movementForm.movementType,
        quantity: Number(movementForm.quantity),
        unitPrice: Number(movementForm.unitPrice) || selectedMaterial.purchasePrice,
        projectId: movementForm.projectId || undefined,
        notes: movementForm.notes,
      });

      addToast(`Stock ledger updated for ${selectedMaterial.name}`);
      setIsMovementModalOpen(false);
      fetchMaterials(pagination.page);
    } catch (err) {
      addToast(err.message || 'Failed to record movement', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Item & SKU',
      render: (m) => (
        <div>
          <span className="font-bold text-slate-900">{m.name}</span>
          <div className="text-[11px] text-slate-500 mt-0.5">
            SKU: <span className="font-semibold text-slate-700">{m.sku}</span> • {m.storageLocation}
          </div>
        </div>
      ),
    },
    {
      header: 'Category / Brand',
      render: (m) => (
        <div className="text-xs">
          <span className="font-semibold text-slate-800">{m.category}</span>
          <span className="text-slate-400 block text-[11px]">{m.brand}</span>
        </div>
      ),
    },
    {
      header: 'Available Stock',
      render: (m) => {
        const isLow = m.currentStock <= m.reorderLevel;
        return (
          <div className="text-xs">
            <span className={`font-black text-sm ${isLow ? 'text-rose-600' : 'text-slate-900'}`}>
              {m.currentStock} {m.unit}
            </span>
            {isLow && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-rose-500 mt-0.5">
                <AlertTriangle className="w-3 h-3" />
                Low Stock (Reorder at {m.reorderLevel})
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: 'Unit Cost',
      render: (m) => (
        <span className="text-xs font-bold text-slate-900">
          {formatINR(m.purchasePrice)} / {m.unit}
        </span>
      ),
    },
    {
      header: 'Actions',
      render: (m) => (
        <button
          onClick={() => handleOpenMovementModal(m)}
          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-1"
        >
          <RefreshCw className="w-3 h-3 text-brand-600" />
          <span>Move Stock</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Materials & Stock Inventory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Godown stock balances, paint procurement records, site dispatch ledgers, and low-stock alerts
          </p>
        </div>

        <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsMaterialModalOpen(true)}>
          Register Material
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchMaterials(1);
          }}
          className="flex-1 flex items-center gap-2 max-w-md"
        >
          <Input
            placeholder="Search material by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={Search}
          />
          <Button type="submit" variant="secondary" size="md">
            Search
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-44">
            <Select
              placeholder="All Categories"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              options={CATEGORIES}
            />
          </div>

          <div className="w-36">
            <Select
              placeholder="All Brands"
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              options={BRANDS}
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => setLowStockOnly(e.target.checked)}
              className="w-4 h-4 text-rose-600 rounded border-slate-300 focus:ring-rose-500"
            />
            <span className="text-rose-700 font-bold">Low Stock Only</span>
          </label>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={materials}
        isLoading={isLoading}
        pagination={pagination}
        onPageChange={(p) => fetchMaterials(p)}
        emptyMessage="No material inventory found."
      />

      {/* Register Material Modal */}
      <Modal
        isOpen={isMaterialModalOpen}
        onClose={() => setIsMaterialModalOpen(false)}
        title="Add Material to Inventory Catalog"
        subtitle="Record product specifications, brand, reorder threshold, and unit cost"
      >
        <form onSubmit={handleCreateMaterial} className="space-y-4">
          <Input
            label="Material Name & Description"
            placeholder="e.g. Asian Paints Apex Ultima Exterior White"
            value={materialForm.name}
            onChange={(e) => setMaterialForm({ ...materialForm, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="SKU Code"
              placeholder="e.g. MAT-EXT-001"
              value={materialForm.sku}
              onChange={(e) => setMaterialForm({ ...materialForm, sku: e.target.value })}
              required
            />
            <Select
              label="Brand"
              value={materialForm.brand}
              onChange={(e) => setMaterialForm({ ...materialForm, brand: e.target.value })}
              options={BRANDS}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Category"
              value={materialForm.category}
              onChange={(e) => setMaterialForm({ ...materialForm, category: e.target.value })}
              options={CATEGORIES}
              required
            />
            <Select
              label="Unit of Measurement"
              value={materialForm.unit}
              onChange={(e) => setMaterialForm({ ...materialForm, unit: e.target.value })}
              options={UNITS}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Initial Current Stock"
              type="number"
              value={materialForm.currentStock}
              onChange={(e) => setMaterialForm({ ...materialForm, currentStock: e.target.value })}
              required
            />
            <Input
              label="Reorder Alert Level"
              type="number"
              value={materialForm.reorderLevel}
              onChange={(e) => setMaterialForm({ ...materialForm, reorderLevel: e.target.value })}
              required
            />
            <Input
              label="Purchase Price (₹/unit)"
              type="number"
              value={materialForm.purchasePrice}
              onChange={(e) => setMaterialForm({ ...materialForm, purchasePrice: e.target.value })}
              required
            />
          </div>

          <Input
            label="Storage Location"
            value={materialForm.storageLocation}
            onChange={(e) => setMaterialForm({ ...materialForm, storageLocation: e.target.value })}
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsMaterialModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Save Material
            </Button>
          </div>
        </form>
      </Modal>

      {/* Record Stock Movement Modal */}
      <Modal
        isOpen={isMovementModalOpen}
        onClose={() => setIsMovementModalOpen(false)}
        title={`Record Stock Movement: ${selectedMaterial?.name}`}
        subtitle={`Current available balance: ${selectedMaterial?.currentStock} ${selectedMaterial?.unit}`}
      >
        <form onSubmit={handleSaveMovement} className="space-y-4">
          <Select
            label="Movement Type"
            value={movementForm.movementType}
            onChange={(e) => setMovementForm({ ...movementForm, movementType: e.target.value })}
            options={['Issue to Project', 'Purchase', 'Return from Project', 'Wastage', 'Damaged']}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={`Quantity (${selectedMaterial?.unit || 'Units'})`}
              type="number"
              value={movementForm.quantity}
              onChange={(e) => setMovementForm({ ...movementForm, quantity: e.target.value })}
              required
            />
            <Input
              label="Unit Cost (₹)"
              type="number"
              value={movementForm.unitPrice}
              onChange={(e) => setMovementForm({ ...movementForm, unitPrice: e.target.value })}
            />
          </div>

          {['Issue to Project', 'Return from Project'].includes(movementForm.movementType) && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Target Project Site
              </label>
              <select
                value={movementForm.projectId}
                onChange={(e) => setMovementForm({ ...movementForm, projectId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-800 bg-white"
              >
                <option value="">Select Site...</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title} ({p.siteAddress?.area || 'Trichy'})
                  </option>
                ))}
              </select>
            </div>
          )}

          <Input
            label="Reason / Ledger Notes"
            placeholder="e.g. Dispatched to Thillai Nagar site for living room 2nd coat..."
            value={movementForm.notes}
            onChange={(e) => setMovementForm({ ...movementForm, notes: e.target.value })}
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsMovementModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Confirm Ledger Movement
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
