import { uid } from "@/lib/auth";
import { Transaction } from "@/models/Transaction";
import { Deposit } from "@/models/Deposit";
import { Goal } from "@/models/Goal";
import { Plan } from "@/models/Plan";
import { handler, ok } from "@/lib/api";
import { addDays, isISO, rangeFor, todayISO } from "@/lib/dates";
import { project } from "@/lib/plan";

export const GET = handler(async (req: Request) => {
  const userId = await uid();
  const a = new URL(req.url).searchParams.get("anchor");
  const anchor = isISO(a) ? a : todayISO();
  const day = rangeFor("day", anchor);
  const week = rangeFor("week", anchor);
  const month = rangeFor("month", anchor);
  const seriesFrom = addDays(anchor, -29);
  const minFrom = [month.from, week.from, seriesFrom].sort()[0];
  const maxTo = [month.to, week.to, anchor].sort().reverse()[0];

  const [txs, deps, plans, goals, recent] = await Promise.all([
    Transaction.find({ userId, date: { $gte: minFrom, $lte: maxTo } }).lean(),
    Deposit.find({ userId, date: { $gte: minFrom, $lte: maxTo } }).lean(),
    Plan.find({ userId, active: true }).lean(),
    Deposit.find({ userId }, "amount").lean(),
    Transaction.find({ userId, date: { $lte: anchor } }).sort({ date: -1, createdAt: -1 }).limit(8).lean(),
  ]);
  const goalDocs = await Goal.find({ userId }).lean();

  const periods = { day, week, month };
  const totals = Object.fromEntries(
    Object.entries(periods).map(([k, r]) => {
      const inR = (d: string) => d >= r.from && d <= r.to;
      const income = txs.filter((t) => t.type === "income" && inR(t.date)).reduce((s, t) => s + t.amount, 0);
      const expense = txs.filter((t) => t.type === "expense" && inR(t.date)).reduce((s, t) => s + t.amount, 0);
      const savings = deps.filter((d) => inR(d.date)).reduce((s, d) => s + d.amount, 0);
      return [k, { ...r, income, expense, savings, net: income - expense }];
    }),
  );

  const series = Array.from({ length: 30 }, (_, i) => {
    const date = addDays(seriesFrom, i);
    return {
      date,
      income: txs.filter((t) => t.type === "income" && t.date === date).reduce((s, t) => s + t.amount, 0),
      expense: txs.filter((t) => t.type === "expense" && t.date === date).reduce((s, t) => s + t.amount, 0),
    };
  });

  const byCat = new Map<string, number>();
  txs
    .filter((t) => t.type === "expense" && t.date >= month.from && t.date <= month.to)
    .forEach((t) => byCat.set(t.category, (byCat.get(t.category) ?? 0) + t.amount));
  const expenseByCategory = [...byCat].map(([category, amount]) => ({ category, amount })).sort((x, y) => y.amount - x.amount);

  const proj = { income: 0, expense: 0 };
  plans.forEach((p) => (proj[p.type] += project(p).month));

  return ok({
    anchor,
    totals,
    series,
    expenseByCategory,
    projection: { monthlyIncome: proj.income, monthlyExpense: proj.expense, monthlyNet: proj.income - proj.expense },
    savings: { totalSaved: goals.reduce((s, d) => s + d.amount, 0), totalTarget: goalDocs.reduce((s, g) => s + g.targetAmount, 0), goals: goalDocs.length },
    recent: recent.map((t) => ({ ...t, _id: String(t._id) })),
  });
});
