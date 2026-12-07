// All dates are handled as "YYYY-MM-DD" strings (local calendar days, no timezone drift).
export type Period = "day" | "week" | "month";

const pad = (n: number) => String(n).padStart(2, "0");

export function toISO(d: Date): string {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}
export function fromISO(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
export function todayISO(): string {
  const n = new Date();
  return `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`;
}
export function addDays(s: string, n: number): string {
  const d = fromISO(s);
  d.setUTCDate(d.getUTCDate() + n);
  return toISO(d);
}
export function addMonths(s: string, n: number): string {
  const d = fromISO(s);
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  return toISO(d);
}
/** Monday-based week start */
export function startOfWeek(s: string): string {
  const d = fromISO(s);
  const dow = (d.getUTCDay() + 6) % 7;
  return addDays(s, -dow);
}
export function rangeFor(period: Period, anchor: string): { from: string; to: string } {
  if (period === "day") return { from: anchor, to: anchor };
  if (period === "week") {
    const from = startOfWeek(anchor);
    return { from, to: addDays(from, 6) };
  }
  const d = fromISO(anchor);
  const from = toISO(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)));
  const to = toISO(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)));
  return { from, to };
}
export function shiftAnchor(period: Period, anchor: string, dir: 1 | -1): string {
  if (period === "day") return addDays(anchor, dir);
  if (period === "week") return addDays(anchor, 7 * dir);
  return addMonths(anchor, dir);
}
export function daysBetween(a: string, b: string): number {
  return Math.round((fromISO(b).getTime() - fromISO(a).getTime()) / 86400000);
}
export function formatDay(s: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" }) {
  return new Intl.DateTimeFormat(undefined, { ...opts, timeZone: "UTC" }).format(fromISO(s));
}
export function periodLabel(period: Period, anchor: string): string {
  const { from, to } = rangeFor(period, anchor);
  if (period === "day") return formatDay(from, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  if (period === "month") return formatDay(from, { month: "long", year: "numeric" });
  return `${formatDay(from, { month: "short", day: "numeric" })} – ${formatDay(to, { month: "short", day: "numeric", year: "numeric" })}`;
}
export const isISO = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
