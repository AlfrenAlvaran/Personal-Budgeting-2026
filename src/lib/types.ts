import type { Frequency } from "./plan";

export interface Tx {
  _id: string;
  type: "income" | "expense";
  group: "daily" | "monthly";
  category: string;
  amount: number;
  date: string;
  note?: string;
}
export interface PlanItem {
  _id: string;
  type: "income" | "expense";
  name: string;
  amount: number;
  frequency: Frequency;
  daysPerWeek: number;
  active: boolean;
}
export interface GoalItem {
  _id: string;
  name: string;
  account: string;
  targetAmount: number;
  targetDate?: string;
  planAmount: number;
  planFrequency: Frequency;
  color: string;
  saved: number;
  depositCount: number;
  lastDeposit: string | null;
}
export interface DepositItem {
  _id: string;
  goalId: string;
  amount: number;
  date: string;
  note?: string;
}
export interface PeriodTotals {
  from: string;
  to: string;
  income: number;
  expense: number;
  savings: number;
  net: number;
}
export interface Summary {
  anchor: string;
  totals: { day: PeriodTotals; week: PeriodTotals; month: PeriodTotals };
  series: { date: string; income: number; expense: number }[];
  expenseByCategory: { category: string; amount: number }[];
  projection: { monthlyIncome: number; monthlyExpense: number; monthlyNet: number };
  savings: { totalSaved: number; totalTarget: number; goals: number };
  recent: Tx[];
}
