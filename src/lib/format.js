import { TIMEZONE } from "./config";

// 30000 -> "₦30,000"
export function formatNaira(amount) {
  const value = Math.round(Number(amount) || 0);
  return "₦" + String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Date and time in Lagos, for example "1 Dec 2026, 3:05 pm"
export function formatDateTime(value) {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

// "2026-12-05" -> "Sat, 5 Dec 2026"
export function formatDay(ymd) {
  const date = new Date(`${ymd}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

// Today's date in Lagos as YYYY-MM-DD
export function todayInLagos() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE }).format(
    new Date()
  );
}

export function addDays(ymd, days) {
  const date = new Date(`${ymd}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
