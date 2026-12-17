export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(amount || 0));
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
