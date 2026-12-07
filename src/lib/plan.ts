export type Frequency = "daily" | "weekly" | "monthly";
export const WEEKS_PER_MONTH = 52 / 12;

export interface PlanLike {
  amount: number;
  frequency: Frequency;
  daysPerWeek?: number;
}

/** Convert a recurring amount to what it means per day / week / month. */
export function project(p: PlanLike): { day: number; week: number; month: number } {
  const dpw = Math.min(7, Math.max(1, p.daysPerWeek ?? 7));
  if (p.frequency === "daily") {
    const week = p.amount * dpw;
    return { day: p.amount, week, month: week * WEEKS_PER_MONTH };
  }
  if (p.frequency === "weekly") {
    return { day: p.amount / 7, week: p.amount, month: p.amount * WEEKS_PER_MONTH };
  }
  return { day: p.amount / (365 / 12), week: p.amount / WEEKS_PER_MONTH, month: p.amount };
}

/** Amount to set aside per day/week/month to reach `remaining` by `daysLeft`. */
export function requiredPerPeriod(remaining: number, daysLeft: number) {
  const d = Math.max(1, daysLeft);
  return { day: remaining / d, week: (remaining / d) * 7, month: (remaining / d) * (365 / 12) };
}

const DAYS: Record<Frequency, number> = { daily: 1, weekly: 7, monthly: 365 / 12 };
/** Days needed to save `remaining` at `amount` per `frequency`. */
export function daysToReach(remaining: number, amount: number, frequency: Frequency): number | null {
  if (remaining <= 0) return 0;
  if (!amount || amount <= 0) return null;
  return Math.ceil(Math.ceil(remaining / amount) * DAYS[frequency]);
}
