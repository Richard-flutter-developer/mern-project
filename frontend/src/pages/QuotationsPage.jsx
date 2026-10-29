import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Plus,
  FileSpreadsheet,
  Printer,
  Trash2,
  ArrowRight,
  Eye,
  Calculator,
  Building,
  Edit2,
} from 'lucide-react';
import { quotationsApi, customersApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { ActionMenu } from '../components/common/ActionMenu';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { DataTable } from '../components/common/DataTable';
import { PageHeader } from '../components/common/PageHeader';
import { FilterBar } from '../components/common/FilterBar';
import { formatDate, formatINR, TRICHY_AREAS } from '../utils/formatters';

const PAINT_CATEGORIES = [
  'Surface Preparation',
  'Interior Painting',
  'Exterior Painting',
  'Wall Putty & Primer',
  'Texture Design Finish',
  'Wood Polishing & Varnish',
  'Waterproofing & Crack Filling',
  'Metal & Enamel Painting',
  'Scaffolding & Equipment Rental',
  'Labor Charges',
  'Other',
];

const BRANDS = [
  'Asian Paints',
  'Berger Paints',
  'Dulux',
  'Nerolac',
  'Birla Opus',
  'Dr. Fixit',
  'MRF Vapocure',
  'Other',
];

export const QuotationsPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const { hasRole } = useAuth();

  const [quotations, setQuotations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(searchParams.get('action') === 'new');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit Quotation Modal State
  const [editingQuotation, setEditingQuotation] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    status: 'Sent',
    validityDays: '30',
    discountPercent: '0',
    notes: '',
    termsAndConditions: '',
  });

  const openEditQuotationModal = (q) => {
    setEditingQuotation(q);
    setEditFormData({
      status: q.status || 'Sent',
      validityDays: String(q.validityDays || 30),
      discountPercent: String(q.discountPercent || 0),
      notes: q.notes || '',
      termsAndConditions: q.termsAndConditions || '',
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateQuotation = async (e) => {
    e.preventDefault();
    if (!editingQuotation) return;
    setIsUpdating(true);
    try {
      await quotationsApi.update(editingQuotation._id, {
        status: editFormData.status,
        validityDays: Number(editFormData.validityDays) || 30,
        discountPercent: Number(editFormData.discountPercent) || 0,
        notes: editFormData.notes,
        termsAndConditions: editFormData.termsAndConditions,
      });
      addToast(`Quotation ${editingQuotation.quotationNumber} updated successfully`);
      setIsEditModalOpen(false);
      setEditingQuotation(null);
      fetchQuotations(pagination.page || 1);
    } catch (err) {
      addToast(err.message || 'Failed to update quotation', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteQuotation = async (q) => {
    if (!window.confirm(`Are you sure you want to delete quotation ${q.quotationNumber} (₹${q.grandTotal})?`)) {
      return;
    }
    setIsDeletingId(q._id);
    try {
      await quotationsApi.delete(q._id);
      addToast(`Quotation ${q.quotationNumber} deleted successfully`);
      fetchQuotations(pagination.page || 1);
    } catch (err) {
      addToast(err.message || 'Failed to delete quotation', 'error');
    } finally {
      setIsDeletingId(null);
    }
  };

  // Form State
  const [customerId, setCustomerId] = useState(searchParams.get('customerId') || '');
  const [propertyType, setPropertyType] = useState('Residential Independent House');
  const [siteArea, setSiteArea] = useState('Thillai Nagar');
  const [street, setStreet] = useState('');
  const [surfacePrepCost, setSurfacePrepCost] = useState('0');
  const [scaffoldingCost, setScaffoldingCost] = useState('0');
  const [otherCost, setOtherCost] = useState('0');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [taxRatePercent, setTaxRatePercent] = useState('0');
  const [validityDays, setValidityDays] = useState('30');
  const [terms, setTerms] = useState(
    '1. 40% advance on work order, 40% on primer/putty stage, 20% on completion.\n2. Water and electricity to be provided at site.\n3. Shades to be approved before paint procurement.'
  );

  const [lineItems, setLineItems] = useState([
    {
      description: 'Surface scraping, cleaning and 2 coats Acrylic Wall Putty',
      category: 'Wall Putty & Primer',
      brand: 'Asian Paints',
      product: 'TruCare Acrylic Wall Putty',
      quantity: 3000,
      unit: 'sq ft',
      unitPrice: 14,
    },
    {
      description: '2 Coats Royale Luxury Interior Emulsion (Living & Bedrooms)',
      category: 'Interior Painting',
      brand: 'Asian Paints',
      product: 'Royale Luxury Emulsion',
      quantity: 3000,
      unit: 'sq ft',
      unitPrice: 28,
    },
  ]);

  const fetchQuotations = async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await quotationsApi.list({
        page,
        limit: 20,
        search,
        status: statusFilter,
      });
      setQuotations(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 20, total: 0 });
    } catch (err) {
      addToast(err.message || 'Failed to load quotations', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadCustomers = async () => {
    try {
      const res = await customersApi.list({ limit: 100 });
      setCustomers(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchQuotations(1);
    loadCustomers();
  }, [statusFilter]);

  // Live Totals calculation for display
  const itemsSubtotal = lineItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0
  );
  const rawSubtotal =
    itemsSubtotal +
    (Number(surfacePrepCost) || 0) +
    (Number(scaffoldingCost) || 0) +
    (Number(otherCost) || 0);
  const discountAmount = Number(((rawSubtotal * (Number(discountPercent) || 0)) / 100).toFixed(2));
  const taxableSubtotal = Math.max(0, rawSubtotal - discountAmount);
  const taxAmount = 0; // Tax-free (No GST)
  const liveGrandTotal = taxableSubtotal;

  const handleAddLineItem = () => {
    setLineItems([
      ...lineItems,
      {
        description: 'Exterior Weatherproof Coating (Apex Ultima)',
        category: 'Exterior Painting',
        brand: 'Asian Paints',
        product: 'Apex Ultima',
        quantity: 2000,
        unit: 'sq ft',
        unitPrice: 24,
      },
    ]);
  };

  const handleRemoveLineItem = (index) => {
    if (lineItems.length <= 1) {
      addToast('Quotation must contain at least one line item', 'warning');
      return;
    }
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleLineItemChange = (index, field, value) => {
    const updated = [...lineItems];
    updated[index][field] = value;
    setLineItems(updated);
  };

  const handleCreateQuotation = async (e) => {
    e.preventDefault();
    if (!customerId) {
      addToast('Please select a customer', 'warning');
      return;
    }
    if (lineItems.length === 0) {
      addToast('Please include at least one scope line item', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        customerId,
        projectTitle: `${propertyType} Painting (${siteArea})`,
        siteAddress: {
          street,
          area: siteArea,
          city: 'Trichy',
          state: 'Tamil Nadu',
        },
        items: lineItems.map((item) => ({
          description: item.description,
          category: item.category,
          brand: item.brand,
          product: item.product,
          quantity: Number(item.quantity) || 0,
          unit: item.unit || 'sq ft',
          unitPrice: Number(item.unitPrice) || 0,
        })),
        surfacePrepCost: Number(surfacePrepCost) || 0,
        scaffoldingCost: Number(scaffoldingCost) || 0,
        otherCost: Number(otherCost) || 0,
        discountPercent: Number(discountPercent) || 0,
        taxRatePercent: 0,
        validityDays: Number(validityDays) || 30,
        termsAndConditions: terms,
      };

      await quotationsApi.create(payload);
      addToast('Commercial quotation generated successfully');
      setIsModalOpen(false);
      fetchQuotations(1);
    } catch (err) {
      addToast(err.message || 'Failed to generate quotation', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Quotation # & Title',
      render: (q) => (
        <div>
          <Link
            to={`/quotations/${q._id}`}
            className="font-bold text-slate-900 hover:text-brand-600 transition-colors inline-flex items-center gap-1 group/quote"
            title="Click to view detailed quotation estimate"
          >
            <span className="group-hover/quote:underline">{q.quotationNumber}</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover/quote:text-brand-600 group-hover/quote:translate-x-0.5 transition-all shrink-0" />
          </Link>
          <div className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[260px]">
            {q.projectTitle}
          </div>
        </div>
      ),
    },
    {
      header: 'Customer & Area',
      render: (q) => (
        <div>
          <div className="font-semibold text-slate-800">
            {q.customerId?.name || 'Customer'}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {q.siteAddress?.area || 'Trichy'}
          </div>
        </div>
      ),
    },
    {
      header: 'Status',
      render: (q) => <StatusBadge status={q.status} size="xs" />,
    },
    {
      header: 'Subtotal',
      align: 'right',
      render: (q) => (
        <span className="text-slate-600 font-medium">
          {formatINR(q.subtotal || q.totalBeforeTax)}
        </span>
      ),
    },
    {
      header: 'Total Estimate',
      align: 'right',
      render: (q) => (
        <span className="font-bold text-slate-900 text-sm">
          {formatINR(q.grandTotal)}
        </span>
      ),
    },
    {
      header: 'Valid Until',
      render: (q) => (
        <span className="text-xs text-slate-600">{formatDate(q.validUntil)}</span>
      ),
    },
    {
      header: 'Action',
      align: 'right',
      render: (q) => {
        const menuItems = [
          {
            label: 'View Detailed Estimate',
            icon: Eye,
            onClick: () => navigate(`/quotations/${q._id}`),
          },
        ];

        if (hasRole('owner', 'supervisor', 'accountant')) {
          menuItems.push({
            label: 'Edit Quotation',
            icon: Edit2,
            onClick: () => openEditQuotationModal(q),
          });
        }

        if (hasRole('owner')) {
          menuItems.push(
            { divider: true },
            {
              label: isDeletingId === q._id ? 'Deleting...' : 'Delete Quotation',
              icon: Trash2,
              variant: 'danger',
              disabled: isDeletingId === q._id,
              onClick: () => handleDeleteQuotation(q),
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
        title="Estimations & Quotations"
        subtitle="Generate itemized surface painting estimates with automated square-foot rates, brand materials, and client proposals."
        breadcrumbs={[{ label: 'Quotations' }]}
        actions={
          hasRole('owner', 'supervisor', 'accountant') && (
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => setIsModalOpen(true)}
            >
              Create Quotation
            </Button>
          )
        }
      />

      <FilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          if (val === '') fetchQuotations(1);
        }}
        searchPlaceholder="Search quotation number or customer..."
        statusFilter={statusFilter}
        onStatusChange={(val) => setStatusFilter(val === 'all' ? '' : val)}
        statusOptions={[
          { label: 'All Quotations', value: 'all' },
          { label: 'Draft', value: 'Draft' },
          { label: 'Sent to Client', value: 'Sent' },
          { label: 'Accepted', value: 'Accepted' },
          { label: 'Rejected', value: 'Rejected' },
        ]}
        onReset={() => {
          setSearch('');
          setStatusFilter('');
          fetchQuotations(1);
        }}
      />

      <DataTable
        columns={columns}
        data={quotations}
        isLoading={isLoading}
        emptyMessage="No quotations generated yet"
        emptySubtext="Draft your first commercial painting estimate using the button above."
        pagination={pagination}
        onPageChange={(page) => fetchQuotations(page)}
        onRowClick={(q) => navigate(`/quotations/${q._id}`)}
      />

      {/* Modern Line-Item Quotation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        maxWidth="max-w-4xl"
        title="Commercial Painting Estimation & Quotation"
        subtitle="Build multi-surface itemized quote with automated pricing (Tax-Free)"
      >
        <form onSubmit={handleCreateQuotation} className="space-y-5">
          {/* Header Metadata */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Select Customer"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              required
            >
              <option value="">Choose registered customer...</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </Select>

            <Select
              label="Property Type"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              options={[
                'Residential Independent House',
                'Apartment / Flat',
                'Commercial Office / Showroom',
                'Villa',
                'Industrial / Warehouse',
                'Renovation / Repainting',
              ]}
            />

            <Select
              label="Site Area"
              value={siteArea}
              onChange={(e) => setSiteArea(e.target.value)}
              options={TRICHY_AREAS}
              required
            />
          </div>

          {/* Line Items Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Surface Painting Scope & Material Specifications
              </h4>
              <Button
                type="button"
                variant="outline"
                size="xs"
                icon={Plus}
                onClick={handleAddLineItem}
              >
                Add Scope Line
              </Button>
            </div>

            <div className="space-y-3">
              {lineItems.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-slate-200/90 bg-white shadow-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">
                      Item #{idx + 1}
                    </span>
                    {lineItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveLineItem(idx)}
                        className="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-7">
                      <Input
                        label="Description of Work"
                        placeholder="e.g. 2 Coats Royale Luxury Interior Emulsion"
                        value={item.description}
                        onChange={(e) =>
                          handleLineItemChange(idx, 'description', e.target.value)
                        }
                        required
                        size="sm"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <Select
                        label="Paint Brand"
                        value={item.brand}
                        onChange={(e) => handleLineItemChange(idx, 'brand', e.target.value)}
                        options={BRANDS}
                        size="sm"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <Input
                        label="Area (Sq Ft)"
                        type="number"
                        placeholder="3000"
                        value={item.quantity}
                        onChange={(e) =>
                          handleLineItemChange(idx, 'quantity', e.target.value)
                        }
                        required
                        size="sm"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <Input
                        label="Rate / Sq Ft (₹)"
                        type="number"
                        placeholder="28"
                        value={item.unitPrice}
                        onChange={(e) =>
                          handleLineItemChange(idx, 'unitPrice', e.target.value)
                        }
                        required
                        size="sm"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <div className="bg-white px-3 py-1.5 rounded-xl border border-slate-200 flex flex-col justify-center h-[34px] shadow-2xs">
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Line Amount</span>
                        <span className="text-xs font-black text-slate-900 font-mono">
                          {formatINR((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0))}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Overheads, Discount & Tax Calculation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 items-stretch">
            <div className="space-y-3 flex flex-col justify-between">
              <div className="grid grid-cols-3 gap-2">
                <Input
                  label="Scraping Prep (₹)"
                  type="number"
                  value={surfacePrepCost}
                  onChange={(e) => setSurfacePrepCost(e.target.value)}
                  size="sm"
                />
                <Input
                  label="Scaffolding (₹)"
                  type="number"
                  value={scaffoldingCost}
                  onChange={(e) => setScaffoldingCost(e.target.value)}
                  size="sm"
                />
                <Input
                  label="Discount (%)"
                  type="number"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.target.value)}
                  size="sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Milestones & Site Terms
                </label>
                <textarea
                  rows={3}
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                  className="w-full text-xs rounded-xl border border-slate-200 p-2 text-slate-800"
                />
              </div>
            </div>

            {/* Live Calculation Summary Card */}
            <div className="bg-slate-900 text-white p-5 rounded-2xl space-y-3 flex flex-col justify-between shadow-dropdown border border-slate-800">
              <div>
                <p className="text-xs font-bold text-slate-300 uppercase tracking-wide border-b border-slate-800 pb-2">
                  Live Quotation Calculation
                </p>
                <div className="space-y-1.5 pt-2 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span>Items Subtotal:</span>
                    <span className="font-semibold text-white">{formatINR(itemsSubtotal)}</span>
                  </div>
                  {Number(discountPercent) > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount ({discountPercent}%):</span>
                      <span>-{formatINR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-neutral-400">
                    <span>Tax:</span>
                    <span className="font-semibold text-emerald-400">0% (Tax-Free • No GST)</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-baseline justify-between">
                <div>
                  <span className="text-xs text-slate-400 uppercase font-bold">Estimated Grand Total</span>
                  <p className="text-[10px] text-emerald-400 font-semibold">Net Contract Value</p>
                </div>
                <span className="text-2xl font-bold text-white tracking-tight">
                  {formatINR(liveGrandTotal)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 mt-4 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              Generate Quotation
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Quotation Modal */}
      {editingQuotation && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingQuotation(null);
          }}
          maxWidth="max-w-md"
          title={`Edit Quotation: ${editingQuotation.quotationNumber}`}
          subtitle="Update quotation pipeline status, discount percentage, or terms"
        >
          <form onSubmit={handleUpdateQuotation} className="space-y-4">
            <Select
              label="Commercial Status"
              value={editFormData.status}
              onChange={(e) =>
                setEditFormData({ ...editFormData, status: e.target.value })
              }
              options={['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired']}
              required
            />

            <div className="grid grid-cols-2 gap-3.5">
              <Input
                label="Validity (Days)"
                type="number"
                value={editFormData.validityDays}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, validityDays: e.target.value })
                }
                required
              />
              <Input
                label="Commercial Discount %"
                type="number"
                value={editFormData.discountPercent}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, discountPercent: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Quotation Notes / Revisions
              </label>
              <textarea
                rows={2}
                value={editFormData.notes}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, notes: e.target.value })
                }
                className="w-full text-xs rounded-xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Terms and Conditions
              </label>
              <textarea
                rows={2}
                value={editFormData.termsAndConditions}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    termsAndConditions: e.target.value,
                  })
                }
                className="w-full text-xs rounded-xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingQuotation(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={isUpdating}>
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
