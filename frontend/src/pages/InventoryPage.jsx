import React, { useState, useEffect } from 'react';
import {
  Package,
  Plus,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Building2,
  FileSpreadsheet,
  Edit2,
  Trash2,
  ArrowRight,
  Eye,
  Award,
  BookOpen,
} from 'lucide-react';
import { inventoryApi, projectsApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { ActionMenu } from '../components/common/ActionMenu';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { DataTable } from '../components/common/DataTable';
import { PageHeader } from '../components/common/PageHeader';
import { FilterBar } from '../components/common/FilterBar';
import { Tabs } from '../components/common/Tabs';
import { PurchaseOrdersSection } from '../components/inventory/PurchaseOrdersSection';
import { LoyaltyTokenBankSection } from '../components/inventory/LoyaltyTokenBankSection';
import { DealerKhataLedgerSection } from '../components/inventory/DealerKhataLedgerSection';
import { formatINR } from '../utils/formatters';

const CATEGORIES = [
  'Interior Paint',
  'Exterior Paint',
  'Primer',
  'Wall Putty',
  'Enamel & Luster',
  'Wood Polish & Varnish',
  'Tools & Accessories',
  'Consumables & Solvents',
];

const BRANDS = [
  'Asian Paints',
  'Berger Paints',
  'Dulux',
  'Nerolac',
  'Birla White',
  'Dr. Fixit',
  'MRF Vapocure',
  'Other',
];

const UNITS = ['Liters', 'Kilograms', 'Pieces', 'Rolls', 'Packets', 'Boxes'];

export const InventoryPage = () => {
  const { addToast } = useNotification();
  const { hasRole } = useAuth();

  const [materials, setMaterials] = useState([]);
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 30, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('materials'); // 'materials' | 'purchase_orders'

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit Material State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [editMaterialForm, setEditMaterialForm] = useState({
    name: '',
    category: 'Interior Paint',
    brand: 'Asian Paints',
    unit: 'Liters',
    currentStock: '20',
    reorderLevel: '10',
    unitCost: '340',
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState(null);
  const [viewingMaterial, setViewingMaterial] = useState(null);

  // Add material form
  const [materialForm, setMaterialForm] = useState({
    name: '',
    category: 'Interior Paint',
    brand: 'Asian Paints',
    unit: 'Liters',
    currentStock: '20',
    reorderLevel: '10',
    unitCost: '340',
  });

  // Issue stock form
  const [issueForm, setIssueForm] = useState({
    materialId: '',
    projectId: '',
    quantity: '5',
    notes: '',
  });

  const fetchMaterials = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await inventoryApi.listMaterials({
        page,
        limit: 30,
        search,
        category: categoryFilter,
        lowStockOnly,
      });
      setMaterials(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 30, total: 0 });
    } catch (err) {
      addToast(err.message || 'Failed to load materials inventory', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadProjects = async () => {
    try {
      const res = await projectsApi.list({ limit: 100 });
      setProjects(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMaterials(1);
    loadProjects();
  }, [categoryFilter, lowStockOnly]);

  const handleCreateMaterial = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await inventoryApi.createMaterial({
        name: materialForm.name,
        category: materialForm.category,
        brand: materialForm.brand,
        unit: materialForm.unit,
        currentStock: Number(materialForm.currentStock) || 0,
        reorderLevel: Number(materialForm.reorderLevel) || 10,
        unitCost: Number(materialForm.unitCost) || 0,
      });

      addToast('Material item added to Central Godown');
      setIsAddModalOpen(false);
      setMaterialForm({
        name: '',
        category: 'Interior Paint',
        brand: 'Asian Paints',
        unit: 'Liters',
        currentStock: '20',
        reorderLevel: '10',
        unitCost: '340',
      });
      fetchMaterials(1);
    } catch (err) {
      addToast(err.message || 'Failed to add material', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleIssueStock = async (e) => {
    e.preventDefault();
    if (!issueForm.materialId || !issueForm.projectId) {
      addToast('Please select both material and project site', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      await inventoryApi.issueToSite({
        materialId: issueForm.materialId,
        projectId: issueForm.projectId,
        quantity: Number(issueForm.quantity) || 1,
        notes: issueForm.notes,
      });

      addToast('Paint & materials successfully dispatched to site');
      setIsIssueModalOpen(false);
      setIssueForm({ materialId: '', projectId: '', quantity: '5', notes: '' });
      fetchMaterials(1);
    } catch (err) {
      addToast(err.message || 'Failed to issue materials', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditModal = (material) => {
    setEditingMaterial(material);
    setEditMaterialForm({
      name: material.name || '',
      category: material.category || 'Interior Paint',
      brand: material.brand || 'Asian Paints',
      unit: material.unit || 'Liters',
      currentStock: String(material.currentStock || 0),
      reorderLevel: String(material.reorderLevel || 10),
      unitCost: String(material.unitCost || 0),
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateMaterial = async (e) => {
    e.preventDefault();
    if (!editingMaterial) return;
    setIsUpdating(true);
    try {
      await inventoryApi.updateMaterial(editingMaterial._id, {
        name: editMaterialForm.name,
        category: editMaterialForm.category,
        brand: editMaterialForm.brand,
        unit: editMaterialForm.unit,
        currentStock: Number(editMaterialForm.currentStock) || 0,
        reorderLevel: Number(editMaterialForm.reorderLevel) || 10,
        unitCost: Number(editMaterialForm.unitCost) || 0,
      });

      addToast('Material item updated in Central Godown');
      setIsEditModalOpen(false);
      setEditingMaterial(null);
      fetchMaterials(pagination.page);
    } catch (err) {
      addToast(err.message || 'Failed to update material', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteMaterial = async (material) => {
    if (!window.confirm(`Are you sure you want to delete ${material.name}?`)) {
      return;
    }
    setIsDeletingId(material._id);
    try {
      await inventoryApi.deleteMaterial(material._id);
      addToast('Material deleted from Godown');
      fetchMaterials(pagination.page);
    } catch (err) {
      addToast(err.message || 'Failed to delete material', 'error');
    } finally {
      setIsDeletingId(null);
    }
  };

  const columns = [
    {
      header: 'SKU & Product Name',
      render: (m) => (
        <div
          onClick={() => setViewingMaterial(m)}
          className="cursor-pointer group/mat"
          title="Click to view material details & stock valuation"
        >
          <div className="font-bold text-slate-900 group-hover/mat:text-brand-600 transition-colors inline-flex items-center gap-1">
            <span className="group-hover/mat:underline">{m.name}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover/mat:text-brand-600 group-hover/mat:translate-x-0.5 transition-all shrink-0" />
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            SKU: {m.sku || 'MAT-XXXX'} • Brand: {m.brand}
          </div>
        </div>
      ),
    },
    {
      header: 'Category',
      render: (m) => (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
          {m.category}
        </span>
      ),
    },
    {
      header: 'Godown Stock',
      render: (m) => {
        const isLow = (m.currentStock || 0) <= (m.reorderLevel || 10);
        return (
          <div className="flex items-center gap-2">
            <span
              className={`font-bold text-xs ${
                isLow ? 'text-rose-700' : 'text-slate-900'
              }`}
            >
              {m.currentStock} {m.unit}
            </span>
            {isLow && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                Low Stock
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: 'Reorder Level',
      align: 'right',
      render: (m) => (
        <span className="text-slate-500 text-xs">
          {m.reorderLevel} {m.unit}
        </span>
      ),
    },
    {
      header: 'Unit Cost',
      align: 'right',
      render: (m) => (
        <span className="text-slate-600 font-medium text-xs">
          {formatINR(m.unitCost)}
        </span>
      ),
    },
    {
      header: 'Stock Asset Value',
      align: 'right',
      render: (m) => (
        <span className="font-bold text-slate-900 text-xs">
          {formatINR((m.currentStock || 0) * (m.unitCost || 0))}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (m) => {
        const menuItems = [
          {
            label: 'View Material Details',
            icon: Eye,
            onClick: () => {
              setViewingMaterial(m);
            },
          },
        ];

        if (hasRole('owner', 'accountant')) {
          menuItems.push({
            label: 'Edit Material',
            icon: Edit2,
            onClick: () => openEditModal(m),
          });
        }

        if (hasRole('owner')) {
          menuItems.push(
            { divider: true },
            {
              label: isDeletingId === m._id ? 'Deleting...' : 'Delete Material',
              icon: Trash2,
              variant: 'danger',
              disabled: isDeletingId === m._id,
              onClick: () => handleDeleteMaterial(m),
            }
          );
        }

        return (
          <div className="flex items-center justify-end">
            <ActionMenu items={menuItems} />
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Paints, Materials & Central Godown"
        subtitle="Manage paint barrels, primers, wall putty bags, thinners, and track immutable stock movement ledger."
        breadcrumbs={[{ label: 'Inventory' }]}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            {hasRole('owner', 'supervisor') && (
              <Button
                variant="outline"
                size="sm"
                icon={ArrowUpRight}
                onClick={() => setIsIssueModalOpen(true)}
              >
                Issue to Site
              </Button>
            )}
            {hasRole('owner', 'supervisor', 'accountant') && (
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => setIsAddModalOpen(true)}
              >
                Add Material
              </Button>
            )}
          </div>
        }
      />

      {/* Tabs */}
      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'materials', label: 'Central Godown Materials', icon: Package },
          { id: 'purchase_orders', label: 'Supplier Purchase Orders & Deliveries', icon: Building2 },
          { id: 'dealer_khata', label: 'Dealer Khata & Credit Ledger', icon: BookOpen },
          { id: 'loyalty_tokens', label: 'Contractor Loyalty Token Bank (Masterstrokes/Suvidha)', icon: Award },
        ]}
      />

      {activeTab === 'dealer_khata' ? (
        <DealerKhataLedgerSection />
      ) : activeTab === 'loyalty_tokens' ? (
        <LoyaltyTokenBankSection />
      ) : activeTab === 'purchase_orders' ? (
        <PurchaseOrdersSection onStockUpdated={() => fetchMaterials(pagination.page)} />
      ) : (
        <>
          <FilterBar
            search={search}
            onSearchChange={(val) => {
              setSearch(val);
              if (val === '') fetchMaterials(1);
            }}
            searchPlaceholder="Search product name or brand..."
            statusFilter={categoryFilter}
            onStatusChange={(val) => setCategoryFilter(val === 'all' ? '' : val)}
            statusOptions={[
              { label: 'All Categories', value: 'all' },
              { label: 'Interior Emulsions', value: 'Interior Paint' },
              { label: 'Exterior Coatings', value: 'Exterior Paint' },
              { label: 'Primers & Undercoats', value: 'Primer' },
              { label: 'Wall Putty', value: 'Wall Putty' },
            ]}
            onReset={() => {
              setSearch('');
              setCategoryFilter('');
              setLowStockOnly(false);
              fetchMaterials(1);
            }}
          >
            <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer ml-1 select-none">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(e) => setLowStockOnly(e.target.checked)}
                className="rounded text-neutral-900 focus:ring-neutral-900/20"
              />
              <span className="font-semibold text-rose-600">Low Stock Reorders Only</span>
            </label>
          </FilterBar>

          <DataTable
            columns={columns}
            data={materials}
            isLoading={isLoading}
            emptyMessage="No material inventory found"
            emptySubtext="Add paint barrels or tools to Central Godown using the button above."
            pagination={pagination}
            onPageChange={(page) => fetchMaterials(page)}
            onRowClick={(m) => setViewingMaterial(m)}
          />
        </>
      )}

      {/* Modal 1: Register Material Item */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        maxWidth="max-w-lg"
        title="Add Material to Godown Stock"
        subtitle="Catalog paint, primer, or consumables into inventory"
      >
        <form onSubmit={handleCreateMaterial} className="space-y-4">
          <Input
            label="Product Name"
            placeholder="e.g. Asian Paints Apex Ultima Protek (White)"
            value={materialForm.name}
            onChange={(e) => setMaterialForm({ ...materialForm, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Material Category"
              value={materialForm.category}
              onChange={(e) => setMaterialForm({ ...materialForm, category: e.target.value })}
              options={CATEGORIES}
              required
            />
            <Select
              label="Manufacturer Brand"
              value={materialForm.brand}
              onChange={(e) => setMaterialForm({ ...materialForm, brand: e.target.value })}
              options={BRANDS}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Unit of Measure"
              value={materialForm.unit}
              onChange={(e) => setMaterialForm({ ...materialForm, unit: e.target.value })}
              options={UNITS}
              required
            />
            <Input
              label="Initial Stock"
              type="number"
              value={materialForm.currentStock}
              onChange={(e) => setMaterialForm({ ...materialForm, currentStock: e.target.value })}
              required
            />
            <Input
              label="Reorder Alert"
              type="number"
              value={materialForm.reorderLevel}
              onChange={(e) => setMaterialForm({ ...materialForm, reorderLevel: e.target.value })}
              required
            />
          </div>

          <Input
            label="Average Unit Purchase Cost (₹)"
            type="number"
            value={materialForm.unitCost}
            onChange={(e) => setMaterialForm({ ...materialForm, unitCost: e.target.value })}
            required
          />

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsAddModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              Add to Inventory
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Issue Stock to Site */}
      <Modal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
        maxWidth="max-w-lg"
        title="Issue Materials to Painting Site"
        subtitle="Deduct stock from Godown and charge material cost to active project"
      >
        <form onSubmit={handleIssueStock} className="space-y-4">
          <Select
            label="Select Material"
            value={issueForm.materialId}
            onChange={(e) => setIssueForm({ ...issueForm, materialId: e.target.value })}
            required
          >
            <option value="">Choose item from Godown...</option>
            {materials.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name} (Stock: {m.currentStock} {m.unit})
              </option>
            ))}
          </Select>

          <Select
            label="Destination Project Site"
            value={issueForm.projectId}
            onChange={(e) => setIssueForm({ ...issueForm, projectId: e.target.value })}
            required
          >
            <option value="">Choose active contract site...</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title} ({p.siteAddress?.area || 'Trichy'})
              </option>
            ))}
          </Select>

          <Input
            label="Quantity to Issue"
            type="number"
            value={issueForm.quantity}
            onChange={(e) => setIssueForm({ ...issueForm, quantity: e.target.value })}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Dispatch Purpose / Notes
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Issued for living room second coat finish."
              value={issueForm.notes}
              onChange={(e) => setIssueForm({ ...issueForm, notes: e.target.value })}
              className="w-full text-xs rounded-xl border border-slate-200 p-2.5 text-slate-800"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsIssueModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              Confirm Material Dispatch
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Material Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingMaterial(null);
        }}
        maxWidth="max-w-md"
        title="Edit Material SKU"
        subtitle={`Update unit cost or stock thresholds for ${editingMaterial?.name || 'Item'}`}
      >
        <form onSubmit={handleUpdateMaterial} className="space-y-4">
          <Input
            label="Product / Material Name"
            value={editMaterialForm.name}
            onChange={(e) => setEditMaterialForm({ ...editMaterialForm, name: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Material Category"
              value={editMaterialForm.category}
              onChange={(e) => setEditMaterialForm({ ...editMaterialForm, category: e.target.value })}
              options={CATEGORIES}
              required
            />
            <Select
              label="Manufacturer Brand"
              value={editMaterialForm.brand}
              onChange={(e) => setEditMaterialForm({ ...editMaterialForm, brand: e.target.value })}
              options={BRANDS}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <Select
              label="Measurement Unit"
              value={editMaterialForm.unit}
              onChange={(e) => setEditMaterialForm({ ...editMaterialForm, unit: e.target.value })}
              options={UNITS}
              required
            />
            <Input
              label="Current Stock"
              type="number"
              value={editMaterialForm.currentStock}
              onChange={(e) => setEditMaterialForm({ ...editMaterialForm, currentStock: e.target.value })}
              required
            />
            <Input
              label="Reorder Level"
              type="number"
              value={editMaterialForm.reorderLevel}
              onChange={(e) => setEditMaterialForm({ ...editMaterialForm, reorderLevel: e.target.value })}
              required
            />
          </div>

          <Input
            label="Standard Unit Purchase Cost (₹)"
            type="number"
            value={editMaterialForm.unitCost}
            onChange={(e) => setEditMaterialForm({ ...editMaterialForm, unitCost: e.target.value })}
            required
          />

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIsEditModalOpen(false);
                setEditingMaterial(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isUpdating}>
              Save SKU Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Material Details Modal */}
      {viewingMaterial && (
        <Modal
          isOpen={Boolean(viewingMaterial)}
          onClose={() => setViewingMaterial(null)}
          maxWidth="max-w-md"
          title={`Material: ${viewingMaterial.name}`}
          subtitle="Stock balances, reorder thresholds & godown valuation"
        >
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Available Godown Stock</span>
                <div className="text-2xl font-bold text-slate-900">
                  {viewingMaterial.currentStock} {viewingMaterial.unit}
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  (viewingMaterial.currentStock || 0) <= (viewingMaterial.reorderLevel || 10)
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-300/40'
                }`}
              >
                {(viewingMaterial.currentStock || 0) <= (viewingMaterial.reorderLevel || 10)
                  ? 'Low Stock Alert'
                  : 'In Stock (Healthy)'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">SKU Code</span>
                <span className="font-semibold text-slate-800">{viewingMaterial.sku || 'MAT-XXXX'}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Brand</span>
                <span className="font-semibold text-slate-800">{viewingMaterial.brand}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Category</span>
                <span className="font-semibold text-slate-800">{viewingMaterial.category}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Reorder Level</span>
                <span className="font-semibold text-slate-800">{viewingMaterial.reorderLevel} {viewingMaterial.unit}</span>
              </div>
            </div>

            <div className="p-3 bg-white rounded-xl border border-slate-100 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Unit Purchase Cost</span>
                <span className="font-semibold text-slate-800">{formatINR(viewingMaterial.unitCost)} / {viewingMaterial.unit}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Stock Valuation</span>
                <span className="font-bold text-slate-900 text-sm">
                  {formatINR((viewingMaterial.currentStock || 0) * (viewingMaterial.unitCost || 0))}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewingMaterial(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
