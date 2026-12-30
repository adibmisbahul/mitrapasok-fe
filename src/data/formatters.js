const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const shortDateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const getPart = (parts, type) =>
  parts.find((part) => part.type === type)?.value || "";

export const toFiniteNumber = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

const formatTrimmedDecimal = (value) => {
  const rounded = value.toFixed(1);
  return (rounded.endsWith(".0") ? rounded.slice(0, -2) : rounded).replace(
    ".",
    ",",
  );
};

export const formatRupiah = (value, fallback = "-") => {
  const num = toFiniteNumber(value);
  if (num === null) return fallback;
  return rupiahFormatter.format(num);
};

export const formatCompactRupiah = (value, fallback = "-") => {
  const num = toFiniteNumber(value);
  if (num === null) return fallback;
  if (num === 0) return "0";

  const sign = num < 0 ? "-" : "";
  const abs = Math.abs(num);

  if (abs >= 1_000_000) {
    return `${sign}${formatTrimmedDecimal(abs / 1_000_000)}jt`;
  }
  if (abs >= 1_000) {
    return `${sign}${formatTrimmedDecimal(abs / 1_000)}rb`;
  }
  return `${sign}${Math.round(abs)}`;
};

export const formatShortDate = (date = new Date()) => {
  const parts = shortDateFormatter.formatToParts(date);
  const month = getPart(parts, "month").replace(/\.$/, "");
  return `${getPart(parts, "day")} ${month} ${getPart(parts, "year")}`;
};

export const formatShortDateTime = (date = new Date()) => {
  const parts = shortDateTimeFormatter.formatToParts(date);
  const month = getPart(parts, "month").replace(/\.$/, "");
  return `${getPart(parts, "day")} ${month}, ${getPart(parts, "hour")}:${getPart(parts, "minute")}`;
};
