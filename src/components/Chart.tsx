"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDay } from "@/lib/dates";
import { money, moneyShort } from "@/lib/money";

export default function CashflowChart({ data }: { data: { date: string; income: number; expense: number }[] }) {
  return (
    <div className="h-64 w-full" role="img" aria-label="Income and expenses per day">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -8, bottom: 0 }} barGap={2}>
          <CartesianGrid vertical={false} stroke="var(--grid)" />
          <XAxis dataKey="date" tickFormatter={(d: string) => formatDay(d, { day: "numeric", month: "short" })} tick={{ fill: "var(--axis)", fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={16} />
          <YAxis tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 100) / 10}k` : String(v))} tick={{ fill: "var(--axis)", fontSize: 11 }} tickLine={false} axisLine={false} width={44} />
          <Tooltip
            cursor={{ fill: "var(--grid)", opacity: 0.4 }}
            contentStyle={{ background: "var(--tt-bg)", border: "1px solid var(--tt-border)", borderRadius: 12, fontSize: 12 }}
            labelStyle={{ color: "var(--axis)", marginBottom: 4 }}
            labelFormatter={(d) => formatDay(String(d), { weekday: "short", month: "short", day: "numeric" })}
            formatter={(v, name) => [money(Number(v)), name === "income" ? "Income" : "Expenses"]}
          />
          <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={14} />
          <Bar dataKey="expense" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={14} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
export { moneyShort };
