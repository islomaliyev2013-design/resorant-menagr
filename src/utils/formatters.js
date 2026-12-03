// Format currency to UZS (Uzbekistan Som)
export const formatUZS = (amount) => {
  if (amount === undefined || amount === null || isNaN(amount)) return '0 UZS';
  return new Intl.NumberFormat('uz-UZ', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(amount) + ' UZS';
};

// Format short date respecting active language
export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const lang = typeof window !== 'undefined' ? localStorage.getItem('restora_lang') || 'uz' : 'uz';
  if (lang === 'ru') {
    return d.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  if (lang === 'uz') {
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${day}.${month}.${d.getFullYear()}`;
  }
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

// Format time (e.g. 14:30)
export const formatTime = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Format full datetime
export const formatDateTime = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${formatDate(d)}, ${formatTime(d)}`;
};

// Calculate order totals
export const calculateOrderTotals = (items = [], discountPercent = 0, taxRate = 12, serviceRate = 10) => {
  const subtotal = items.reduce((sum, item) => sum + (Number(item.unit_price || item.price || 0) * (item.quantity || 1)), 0);
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round((taxableAmount * taxRate) / 100);
  const serviceChargeAmount = Math.round((taxableAmount * serviceRate) / 100);
  const totalAmount = taxableAmount + taxAmount + serviceChargeAmount;

  return {
    subtotal,
    discountAmount,
    taxAmount,
    serviceChargeAmount,
    totalAmount,
  };
};

// Status badge styling helper
export const getStatusBadgeStyle = (status) => {
  switch (status?.toLowerCase()) {
    case 'available':
    case 'completed':
    case 'paid':
    case 'active':
    case 'ready':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'occupied':
    case 'preparing':
    case 'partially_paid':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'reserved':
    case 'confirmed':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'waiting_payment':
    case 'pending':
    case 'new':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'cleaning':
    case 'unpaid':
    case 'debt':
    case 'cancelled':
    case 'out_of_stock':
      return 'bg-red-50 text-red-700 border-red-200';
    case 'served':
      return 'bg-teal-50 text-teal-700 border-teal-200';
    default:
      return 'bg-neutral-100 text-neutral-700 border-neutral-200';
  }
};

