export const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export const discountPct = (price, mrp) =>
  mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
