"use client";
import { useState } from "react";
import { CalendarRange, CheckCircle2, Pencil, Plus, Trash2, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Button, Card, CardHeader, EmptyState, ErrorNote, Field, IconButton, Input, Modal, MoneyInput, PageHeader, Segmented, Select, cn } from "@/components/ui";
import { refreshAll, send, usePlans } from "@/lib/client";
import { money } from "@/lib/money";
import { project, type Frequency } from "@/lib/plan";
import type { PlanItem } from "@/lib/types";

const FREQ: Record<Frequency, string> = { daily: "per day", weekly: "per week", monthly: "per month" };

function PlanModal(props: { open: boolean; onClose: () => void; initial: PlanItem | null; type: "income" | "expense" }) {
  return props.open ? <PlanForm {...props} /> : null;
}

function PlanForm({ open, onClose, initial, type }: { open: boolean; onClose: () => void; initial: PlanItem | null; type: "income" | "expense" }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [frequency, setFrequency] = useState<Frequency>(initial?.frequency ?? (type === "expense" ? "monthly" : "daily"));
  const [dpw, setDpw] = useState(String(initial?.daysPerWeek ?? 7));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const payload = { type: initial?.type ?? type, name, amount: Number(amount), frequency, daysPerWeek: Number(dpw) };
      if (initial) await send("PATCH", `/api/plans/${initial._id}`, payload);
      else await send("POST", "/api/plans", payload);
      await refreshAll();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally { setBusy(false); }
  }
  const t = initial?.type ?? type;
  return (
    <Modal open={open} onClose={onClose} title={`${initial ? "Edit" : "Add"} planned ${t}`}
      footer={<>
        <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="plan-form" variant="primary" className="flex-1" disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
      </>}>
      <form id="plan-form" onSubmit={submit} className="space-y-4">
        <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} placeholder={t === "income" ? "e.g. Gcash Commission" : "e.g. Bus Fare"} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Amount"><MoneyInput value={amount} onChange={(e) => setAmount(e.target.value)} required placeholder="0.00" /></Field>
          <Field label="How often"><Select value={frequency} onChange={(e) => setFrequency(e.target.value as Frequency)}>
            <option value="daily">Every day</option><option value="weekly">Every week</option><option value="monthly">Every month</option>
          </Select></Field>
        </div>
        {frequency === "daily" && (
          <Field label="Days per week" hint="e.g. 3 if you only commute 3 days a week. Weekly and monthly totals adjust automatically.">
            <Select value={dpw} onChange={(e) => setDpw(e.target.value)}>{[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n} {n === 1 ? "day" : "days"}</option>)}</Select>
          </Field>
        )}
        <ErrorNote error={error} />
      </form>
    </Modal>
  );
}

function PlanTable({ type, items, onAdd, onEdit }: { type: "income" | "expense"; items: PlanItem[]; onAdd: () => void; onEdit: (p: PlanItem) => void }) {
  const [err, setErr] = useState<string | null>(null);
  const [logged, setLogged] = useState<string | null>(null);
  const active = items.filter((i) => i.active);
  const sum = active.reduce((a, p) => { const x = project(p); return { day: a.day + x.day, week: a.week + x.week, month: a.month + x.month }; }, { day: 0, week: 0, month: 0 });
  const income = type === "income";

  const run = async (fn: () => Promise<unknown>) => { setErr(null); try { await fn(); await refreshAll(); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } };
  async function log(p: PlanItem) {
    await run(() => send("POST", `/api/plans/${p._id}/log`, {}));
    setLogged(p._id);
    setTimeout(() => setLogged((c) => (c === p._id ? null : c)), 1800);
  }

  return (
    <Card>
      <CardHeader
        title={income ? "Income estimates" : "Expense plan"}
        subtitle={income ? "What you expect to earn" : "Everyday costs and monthly bills"}
        action={<Button size="sm" onClick={onAdd}><Plus className="size-3.5" />Add</Button>}
      />
      <div className="px-5 pt-4"><ErrorNote error={err} /></div>
      {items.length === 0 ? (
        <EmptyState icon={<CalendarRange className="size-5" />} title={`No planned ${type} yet`} text="Add items to see daily, weekly and monthly totals." />
      ) : (
        <>
        <ul className="mt-2 divide-y divide-slate-100 sm:hidden dark:divide-slate-800">
          {items.map((p) => {
            const x = project(p);
            return (
              <li key={p._id} className={cn("px-5 py-3", !p.active && "opacity-50")}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-slate-500">{money(p.amount)} {FREQ[p.frequency]}{p.frequency === "daily" && p.daysPerWeek < 7 ? ` · ${p.daysPerWeek}×/wk` : ""}</p>
                  </div>
                  <div className="flex shrink-0">
                    <IconButton label="Log for today" onClick={() => log(p)} className={logged === p._id ? "text-emerald-600" : ""}><CheckCircle2 className="size-4" /></IconButton>
                    <IconButton label="Edit" onClick={() => onEdit(p)}><Pencil className="size-3.5" /></IconButton>
                    <IconButton label="Delete" className="hover:text-rose-600" onClick={() => confirm(`Delete "${p.name}"?`) && run(() => send("DELETE", `/api/plans/${p._id}`))}><Trash2 className="size-3.5" /></IconButton>
                  </div>
                </div>
                <dl className="tabular mt-2 grid grid-cols-3 gap-2 text-xs">
                  {([["Day", x.day], ["Week", x.week], ["Month", x.month]] as const).map(([l, v]) => (
                    <div key={l} className="rounded-lg bg-slate-50 px-2 py-1.5 dark:bg-slate-800/50"><dt className="text-slate-500">{l}</dt><dd className="font-medium">{money(v)}</dd></div>
                  ))}
                </dl>
              </li>
            );
          })}
          <li className="flex justify-between bg-slate-50/70 px-5 py-3 text-sm font-semibold dark:bg-slate-800/30"><span>Monthly total</span><span className={cn("tabular", income ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>{money(sum.month)}</span></li>
        </ul>
        <div className="mt-1 hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500">
                <th className="px-5 py-3 font-medium">Item</th>
                <th className="px-2 py-3 text-right font-medium">Day</th>
                <th className="px-2 py-3 text-right font-medium">Week</th>
                <th className="px-2 py-3 text-right font-medium">Month</th>
                <th className="w-28 px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((p) => {
                const x = project(p);
                return (
                  <tr key={p._id} className={cn(!p.active && "opacity-50")}>
                    <td className="px-5 py-3">
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-slate-500">{money(p.amount)} {FREQ[p.frequency]}{p.frequency === "daily" && p.daysPerWeek < 7 ? ` · ${p.daysPerWeek}×/wk` : ""}</p>
                    </td>
                    <td className="tabular px-2 py-3 text-right text-slate-600 dark:text-slate-300">{money(x.day)}</td>
                    <td className="tabular px-2 py-3 text-right text-slate-600 dark:text-slate-300">{money(x.week)}</td>
                    <td className="tabular px-2 py-3 text-right font-medium">{money(x.month)}</td>
                    <td className="px-3 py-2">
                      <div className="flex justify-end gap-0.5">
                        <IconButton label={logged === p._id ? "Logged" : "Log for today"} onClick={() => log(p)} className={logged === p._id ? "text-emerald-600" : ""}><CheckCircle2 className="size-4" /></IconButton>
                        <IconButton label="Edit" onClick={() => onEdit(p)}><Pencil className="size-3.5" /></IconButton>
                        <IconButton label="Delete" className="hover:text-rose-600" onClick={() => confirm(`Delete "${p.name}"?`) && run(() => send("DELETE", `/api/plans/${p._id}`))}><Trash2 className="size-3.5" /></IconButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50/70 font-semibold dark:border-slate-800 dark:bg-slate-800/30">
                <td className="px-5 py-3">Total</td>
                <td className="tabular px-2 py-3 text-right">{money(sum.day)}</td>
                <td className="tabular px-2 py-3 text-right">{money(sum.week)}</td>
                <td className={cn("tabular px-2 py-3 text-right", income ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>{money(sum.month)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
        </>
      )}
    </Card>
  );
}

export default function PlannerPage() {
  const { data, error, isLoading } = usePlans();
  const [modal, setModal] = useState<{ type: "income" | "expense"; item: PlanItem | null } | null>(null);
  const [view, setView] = useState<"day" | "week" | "month">("month");

  const sum = (type: "income" | "expense") => (data ?? []).filter((p) => p.type === type && p.active).reduce((s, p) => s + project(p)[view], 0);
  const inc = sum("income");
  const exp = sum("expense");

  return (
    <>
      <PageHeader title="Planner" subtitle="Estimate your income and expenses, and see what they mean per day, week and month" actions={<Segmented value={view} onChange={setView} options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />} />
      <ErrorNote error={error?.message} />
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {[
          { l: "Expected income", v: inc, i: <TrendingUp className="size-4" />, c: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" },
          { l: "Planned expenses", v: exp, i: <TrendingDown className="size-4" />, c: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400" },
          { l: "Expected left over", v: inc - exp, i: <Wallet className="size-4" />, c: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" },
        ].map((s) => (
          <Card key={s.l} className="flex items-center gap-4 p-4">
            <div className={cn("flex size-10 items-center justify-center rounded-xl", s.c)}>{s.i}</div>
            <div>
              <p className="text-xs text-slate-500">{s.l} · {view === "day" ? "per day" : view === "week" ? "per week" : "per month"}</p>
              <p className={cn("tabular text-xl font-semibold", s.v < 0 && "text-rose-600")}>{s.v < 0 ? "−" : ""}{money(Math.abs(s.v))}</p>
            </div>
          </Card>
        ))}
      </div>
      {isLoading ? <div className="h-64 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/50" /> : (
        <div className="space-y-6">
          <PlanTable type="income" items={(data ?? []).filter((p) => p.type === "income")} onAdd={() => setModal({ type: "income", item: null })} onEdit={(item) => setModal({ type: item.type, item })} />
          <PlanTable type="expense" items={(data ?? []).filter((p) => p.type === "expense")} onAdd={() => setModal({ type: "expense", item: null })} onEdit={(item) => setModal({ type: item.type, item })} />
        </div>
      )}
      <p className="mt-4 text-xs text-slate-500">Tip: tap the ✓ on a row to log it as today&apos;s actual income or expense. Monthly figures use 52 ÷ 12 ≈ 4.33 weeks per month.</p>
      <PlanModal open={!!modal} onClose={() => setModal(null)} initial={modal?.item ?? null} type={modal?.type ?? "income"} />
    </>
  );
}
