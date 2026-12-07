"use client";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Receipt } from "lucide-react";
import { Button, Card, EmptyState, ErrorNote, IconButton, PageHeader, Segmented, cn } from "@/components/ui";
import TransactionModal from "@/components/TransactionModal";
import TxRow from "@/components/TxRow";
import { refreshAll, send, useTransactions } from "@/lib/client";
import { formatDay, periodLabel, rangeFor, shiftAnchor, todayISO, type Period } from "@/lib/dates";
import { money } from "@/lib/money";
import type { Tx } from "@/lib/types";

export default function TransactionsPage() {
  const [period, setPeriod] = useState<Period>("week");
  const [anchor, setAnchor] = useState(todayISO());
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");
  const [editing, setEditing] = useState<Tx | null>(null);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const { from, to } = rangeFor(period, anchor);
  const { data, error, isLoading } = useTransactions(from, to);

  const totals = useMemo(() => {
    const income = (data ?? []).filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = (data ?? []).filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { income, expense, net: income - expense };
  }, [data]);

  const groups = useMemo(() => {
    const m = new Map<string, Tx[]>();
    (data ?? []).filter((t) => filter === "all" || t.type === filter).forEach((t) => m.set(t.date, [...(m.get(t.date) ?? []), t]));
    return [...m].sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [data, filter]);

  async function remove(t: Tx) {
    if (!confirm(`Delete "${t.category}" (${money(t.amount)})?`)) return;
    try { await send("DELETE", `/api/transactions/${t._id}`); await refreshAll(); } catch (e) { setErr(e instanceof Error ? e.message : "Delete failed"); }
  }
  const isCurrent = rangeFor(period, todayISO()).from === from;

  return (
    <>
      <PageHeader
        title="Transactions"
        subtitle="Daily, weekly and monthly income and expenses"
        actions={<Button variant="primary" onClick={() => { setEditing(null); setOpen(true); }}><Plus className="size-4" /><span>Add</span></Button>}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented value={period} onChange={setPeriod} options={[{ value: "day", label: "Daily" }, { value: "week", label: "Weekly" }, { value: "month", label: "Monthly" }]} />
        <div className="flex items-center gap-1">
          <IconButton label="Previous" onClick={() => setAnchor(shiftAnchor(period, anchor, -1))}><ChevronLeft className="size-4" /></IconButton>
          <span className="min-w-44 px-1 text-center text-sm font-medium">{periodLabel(period, anchor)}</span>
          <IconButton label="Next" onClick={() => setAnchor(shiftAnchor(period, anchor, 1))}><ChevronRight className="size-4" /></IconButton>
          {!isCurrent && <Button size="sm" variant="ghost" onClick={() => setAnchor(todayISO())}>Today</Button>}
        </div>
      </div>

      <div className="mb-4 grid grid-cols-3 gap-3">
        {([
          ["Income", totals.income, "text-emerald-600 dark:text-emerald-400"],
          ["Expenses", totals.expense, "text-rose-600 dark:text-rose-400"],
          ["Net", totals.net, totals.net < 0 ? "text-rose-600 dark:text-rose-400" : ""],
        ] as const).map(([l, v, c]) => (
          <Card key={l} className="px-4 py-3">
            <p className="text-xs text-slate-500">{l}</p>
            <p className={cn("tabular mt-1 truncate text-base font-semibold sm:text-lg", c)}>{v < 0 ? "−" : ""}{money(Math.abs(v))}</p>
          </Card>
        ))}
      </div>

      <div className="mb-3">
        <Segmented size="sm" value={filter} onChange={setFilter} options={[{ value: "all", label: "All" }, { value: "income", label: "Income" }, { value: "expense", label: "Expenses" }]} />
      </div>

      <ErrorNote error={err || error?.message} />

      <div className="space-y-4">
        {isLoading && <div className="h-40 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/50" />}
        {!isLoading && groups.length === 0 && (
          <Card>
            <EmptyState icon={<Receipt className="size-5" />} title="Nothing here yet" text="No transactions in this period." action={<Button variant="primary" onClick={() => { setEditing(null); setOpen(true); }}><Plus className="size-4" />Add transaction</Button>} />
          </Card>
        )}
        {groups.map(([date, items]) => {
          const inc = items.filter((i) => i.type === "income").reduce((s, i) => s + i.amount, 0);
          const exp = items.filter((i) => i.type === "expense").reduce((s, i) => s + i.amount, 0);
          return (
            <Card key={date}>
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 dark:border-slate-800">
                <h3 className="text-sm font-semibold">{formatDay(date, { weekday: "long", month: "short", day: "numeric" })}</h3>
                <p className="tabular text-xs text-slate-500">
                  {inc > 0 && <span className="text-emerald-600 dark:text-emerald-400">+{money(inc)}</span>}
                  {inc > 0 && exp > 0 && " · "}
                  {exp > 0 && <span>−{money(exp)}</span>}
                </p>
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((t) => <TxRow key={t._id} tx={t} onEdit={(x) => { setEditing(x); setOpen(true); }} onDelete={remove} />)}
              </ul>
            </Card>
          );
        })}
      </div>

      <TransactionModal open={open} onClose={() => setOpen(false)} initial={editing} defaultDate={period === "day" ? anchor : isCurrent ? undefined : from} />
    </>
  );
}
