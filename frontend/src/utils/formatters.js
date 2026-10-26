/**
 * Indian Rupee (INR) currency formatter
 */
export const formatINR = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatINRWithDecimals = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Standard date formatter
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Date + Time formatter
 */
export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

/**
 * Percent formatter
 */
export const formatPercent = (val) => {
  if (val === null || val === undefined || isNaN(val)) return '0%';
  return `${Number(val).toFixed(1)}%`;
};

/**
 * Phone number formatter for 10-digit Indian numbers
 */
export const formatPhone = (phone) => {
  if (!phone) return '—';
  const cleaned = ('' + phone).replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  return phone;
};


/**
 * Trichy areas helper list
 */
export const TRICHY_AREAS = [
  'Thillai Nagar',
  'KK Nagar',
  'Cantonment',
  'Srirangam',
  'Anna Nagar',
  'Vayalur Road',
  'Ariyamangalam',
  'Pon Nagar',
  'Karumandapam',
  'TVS Tollgate',
  'Subramaniyapuram',
  'Golden Rock (Ponmalai)',
  'Woraiyur',
  'Kattur',
  'Palakkarai',
  'Crawford',
  'BHEL Township',
  'NIT Trichy / Thuvakudi',
  'Other',
];
