export function formatCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const formattedAmount = new Intl.NumberFormat("zh-TW", {
    maximumFractionDigits: 0,
  }).format(safeAmount);

  return `NT$${formattedAmount}`;
}

export function formatQuantity(value: number): string {
  return new Intl.NumberFormat("zh-TW", {
    maximumFractionDigits: 2,
  }).format(value);
}
