export const formatCurrency = (amount = 0) =>
  Number(amount || 0) <= 0
    ? "Free"
    : new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);

export const toPercent = (value = 0) => `${Math.min(100, Math.max(0, value))}%`;

export const slugify = (value = "") =>
  value
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
