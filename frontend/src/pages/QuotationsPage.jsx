import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  FileSpreadsheet,
  Printer,
  Trash2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { quotationsApi, customersApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { DataTable } from '../components/common/DataTable';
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
  const { addToast } = useNotification();

  const [quotations, setQuotations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(searchParams.get('action') === 'new');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [customerId, setCustomerId] = useState(searchParams.get('customerId') || '');
  const [propertyType, setPropertyType] = useState('Residential Independent House');
  const [siteArea, setSiteArea] = useState('Thillai Nagar');
  const [street, setStreet] = useState('');
  const [surfacePrepCost, setSurfacePrepCost] = useState('0');
  const [scaffoldingCost, setScaffoldingCost] = useState('0');
  const [otherCost, setOtherCost] = useState('0');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [taxRatePercent, setTaxRatePercent] = useState('18');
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
  const taxAmount = Number(((taxableSubtotal * (Number(taxRatePercent) || 18)) / 100).toFixed(2));
  const liveGrandTotal = Number((taxableSubtotal + taxAmount).toFixed(2));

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
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleLineItemChange = (index, field, value) => {
    setLineItems(
      lineItems.map((item, i) => {
        if (i === index) {
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  const handleCreateQuotation = async (e) => {
    e.preventDefault();
    if (!customerId) {
      addToast('Please select a customer for this quotation', 'error');
      return;
    }
    if (lineItems.length === 0) {
      addToast('Please add at least one painting line item', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        customerId,
        propertyType,
        siteAddress: {
          area: siteArea,
          street,
          city: 'Trichy',
          state: 'Tamil Nadu',
        },
        lineItems: lineItems.map((item) => ({
          ...item,
          quantity: Number(item.quantity) || 0,
          unitPrice: Number(item.unitPrice) || 0,
        })),
        surfacePrepCost: Number(surfacePrepCost) || 0,
        scaffoldingCost: Number(scaffoldingCost) || 0,
        otherCost: Number(otherCost) || 0,
        discountPercent: Number(discountPercent) || 0,
        taxRatePercent: Number(taxRatePercent) || 18,
        validityDays: Number(validityDays) || 30,
        termsAndConditions: terms,
        status: 'Draft',
      };

      const res = await quotationsApi.create(payload);
      addToast(`Quotation #${res.data.quotationNumber} generated successfully`);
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
      header: 'Quotation #',
      render: (q) => (
        <div>
          <Link
            to={`/quotations/${q._id}`}
            className="font-bold text-brand-600 hover:underline"
          >
            {q.quotationNumber}
          </Link>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Date: {formatDate(q.createdAt)}
          </div>
        </div>
      ),
    },
    {
      header: 'Customer / Site',
      render: (q) => (
        <div>
          <span className="font-bold text-slate-900">{q.customerId?.name || 'Customer'}</span>
          <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
            <span>{q.siteAddress?.area || 'Trichy'}</span>
            <span>•</span>
            <span>{q.propertyType}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Status',
      render: (q) => <StatusBadge status={q.status} />,
    },
    {
      header: 'Subtotal',
      render: (q) => <span className="text-xs text-slate-700">{formatINR(q.subtotal)}</span>,
    },
    {
      header: 'GST (Tax)',
      render: (q) => (
        <span className="text-xs text-slate-500">
          {formatINR(q.taxAmount)} ({q.taxRatePercent || 18}%)
        </span>
      ),
    },
    {
      header: 'Grand Total',
      render: (q) => (
        <span className="font-bold text-slate-900 text-sm">
          {formatINR(q.grandTotal)}
        </span>
      ),
    },
    {
      header: 'Actions',
      render: (q) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/quotations/${q._id}`}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
          >
            <span>Preview & Print</span>
            <Printer className="w-3.5 h-3.5 text-slate-400" />
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Quotations & Painting Estimates
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Prepare itemized area measurements, brand paint selections, labor charges, and GST estimates
          </p>
        </div>

        <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsModalOpen(true)}>
          New Quotation
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchQuotations(1);
          }}
          className="flex-1 flex items-center gap-2 max-w-md"
        >
          <Input
            placeholder="Search by quote number or area..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={Search}
          />
          <Button type="submit" variant="secondary" size="md">
            Search
          </Button>
        </form>

        <div className="w-48">
          <Select
            placeholder="All Statuses"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={['Draft', 'Pending Approval', 'Sent', 'Accepted', 'Rejected', 'Expired']}
          />
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={quotations}
        isLoading={isLoading}
        pagination={pagination}
        onPageChange={(p) => fetchQuotations(p)}
        emptyMessage="No quotations found."
      />

      {/* New Quotation Builder Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Detailed Painting Quotation"
        subtitle="Itemized paint specs, surface prep, scaffolding, and configurable GST"
        maxWidth="max-w-4xl"
      >
        <form onSubmit={handleCreateQuotation} className="space-y-5">
          {/* Client & Site Header */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Customer <span className="text-rose-500">*</span>
              </label>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-2 text-xs font-bold text-slate-800 bg-white"
                required
              >
                <option value="">Select Customer...</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.phone} - {c.siteAddress?.area || 'Trichy'})
                  </option>
                ))}
              </select>
            </div>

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
              ]}
            />

            <Select
              label="Trichy Site Area"
              value={siteArea}
              onChange={(e) => setSiteArea(e.target.value)}
              options={TRICHY_AREAS}
            />
          </div>

          {/* Line Items Section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Itemized Work & Painting Line Items ({lineItems.length})
              </h4>
              <Button type="button" variant="outline" size="sm" icon={Plus} onClick={handleAddLineItem}>
                Add Line Item
              </Button>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {lineItems.map((item, index) => (
                <div
                  key={index}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-brand-700">Item #{index + 1}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveLineItem(index)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                      disabled={lineItems.length === 1}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Input
                      label="Description"
                      value={item.description}
                      onChange={(e) => handleLineItemChange(index, 'description', e.target.value)}
                      required
                    />
                    <Select
                      label="Category"
                      value={item.category}
                      onChange={(e) => handleLineItemChange(index, 'category', e.target.value)}
                      options={PAINT_CATEGORIES}
                    />
                    <Select
                      label="Paint Brand"
                      value={item.brand}
                      onChange={(e) => handleLineItemChange(index, 'brand', e.target.value)}
                      options={BRANDS}
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <Input
                      label="Product / Shade"
                      value={item.product || ''}
                      placeholder="e.g. Royale Luxury"
                      onChange={(e) => handleLineItemChange(index, 'product', e.target.value)}
                    />
                    <Input
                      label="Quantity / Area"
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleLineItemChange(index, 'quantity', e.target.value)}
                      required
                    />
                    <Input
                      label="Unit Rate (₹/unit)"
                      type="number"
                      value={item.unitPrice}
                      onChange={(e) => handleLineItemChange(index, 'unitPrice', e.target.value)}
                      required
                    />
                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Amount
                      </span>
                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900">
                        {formatINR((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Additional Charges and Taxes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
            <Input
              label="Surface Prep Cost (₹)"
              type="number"
              value={surfacePrepCost}
              onChange={(e) => setSurfacePrepCost(e.target.value)}
            />
            <Input
              label="Scaffolding Cost (₹)"
              type="number"
              value={scaffoldingCost}
              onChange={(e) => setScaffoldingCost(e.target.value)}
            />
            <Input
              label="Discount (%)"
              type="number"
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
            />
            <Input
              label="GST Tax Rate (%)"
              type="number"
              value={taxRatePercent}
              onChange={(e) => setTaxRatePercent(e.target.value)}
            />
          </div>

          {/* Live Totals Summary Card */}
          <div className="bg-slate-900 text-white p-4.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 text-xs text-slate-300">
              <p>Items Subtotal: <span className="font-semibold text-white">{formatINR(itemsSubtotal)}</span></p>
              <p>Raw Subtotal: <span className="font-semibold text-white">{formatINR(rawSubtotal)}</span></p>
              {discountAmount > 0 && <p className="text-brand-300">Discount: -{formatINR(discountAmount)}</p>}
              <p>GST ({taxRatePercent}%): <span className="font-semibold text-white">{formatINR(taxAmount)}</span></p>
            </div>
            <div className="text-right">
              <span className="text-xs uppercase font-semibold text-brand-400 block tracking-wider">
                Total Estimate Amount
              </span>
              <span className="text-2xl font-bold text-white tracking-tight">
                {formatINR(liveGrandTotal)}
              </span>
            </div>
          </div>

          {/* Terms and Submit */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Terms & Conditions
            </label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Generate Quotation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
