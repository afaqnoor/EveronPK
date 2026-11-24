const rs = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });

/** 3999 -> "Rs 3,999" */
export function formatPrice(amount: number) {
  return `Rs ${rs.format(amount)}`;
}

export function discountPercent(price: number, compareAt?: number) {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}
