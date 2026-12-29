export const KABUL_TIME_ZONE = "Asia/Kabul";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isDateOnly(value: string) {
  if (!DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function kabulToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: KABUL_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDays(date: string, days: number) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function monthWindow(today: string) {
  const [year, month] = today.split("-").map(Number);
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  return { start, end: addDays(start, 42) };
}

export function dateRangesOverlap(
  start: string,
  end: string,
  rangeStart: string,
  rangeEnd: string,
) {
  return start < rangeEnd && end > rangeStart;
}
