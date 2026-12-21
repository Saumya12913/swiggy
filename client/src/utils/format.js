export const formatINR = (amount) => {
  const num = Number(amount) || 0;
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
};

export const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const formatRelativeTime = (dateInput) => {
  if (!dateInput) return 'Just now';
  const date = new Date(dateInput);
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export const STATUS_COLORS = {
  'Waiting for members': 'bg-amber-50 text-amber-700 border-amber-200',
  'Collecting preferences': 'bg-blue-50 text-blue-700 border-blue-200',
  'Recommendations ready': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Finalizing order': 'bg-orange-50 text-orange-700 border-orange-200',
  'Order placed': 'bg-green-100 text-green-800 border-green-300',
  'Confirmed (Demo)': 'bg-blue-50 text-blue-700 border-blue-200',
  'Preparing (Demo)': 'bg-amber-50 text-amber-700 border-amber-200',
  'Out for Delivery (Demo)': 'bg-orange-50 text-orange-700 border-orange-200',
  'Delivered (Demo)': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Placed (Live)': 'bg-green-100 text-green-800 border-green-300',
};
