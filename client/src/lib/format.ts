export const cad = (n: number, decimals = 0) =>
  new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(isFinite(n) ? n : 0);

export const pct = (n: number, decimals = 1) =>
  `${(isFinite(n) ? n : 0).toFixed(decimals)}%`;

export const parseNum = (s: string): number => {
  const v = parseFloat(String(s).replace(/[^0-9.\-]/g, ""));
  return isNaN(v) ? 0 : v;
};
