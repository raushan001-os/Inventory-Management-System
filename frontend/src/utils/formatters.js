export const PRODUCT_CATEGORIES = [
  'Electronics',
  'Furniture',
  'Office Supplies',
  'Clothing',
  'Accessories',
  'Food & Beverages',
  'Other',
];

export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

export const formatNumber = (value) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('en-US').format(num);
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateForInput = (dateValue) => {
  const date = dateValue ? new Date(dateValue) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().split('T')[0];
  }
  return date.toISOString().split('T')[0];
};

export const getStockStatus = (quantity, threshold = 10) => {
  if (quantity <= 0) {
    return { label: 'Out of Stock', variant: 'danger' };
  }
  if (quantity <= threshold) {
    return { label: 'Low Stock', variant: 'warning' };
  }
  return { label: 'In Stock', variant: 'success' };
};

export const generateSuggestedProductId = () => {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `PRD-${randomDigits}`;
};
