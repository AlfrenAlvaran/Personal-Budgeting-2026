"use client";
import { useState } from "react";
import { Clock, History, Landmark, Pencil, PiggyBank, Plus, Target, Trash2, Zap } from "lucide-react";
import { Button, Card, EmptyState, ErrorNote, Field, GOAL_COLORS, IconButton, Input, Modal, MoneyInput, PageHeader, ProgressBar, Select, cn } from "@/components/ui";
import { refreshAll, send, useDeposits, useGoals } from "@/lib/client";
import { addDays, daysBetween, formatDay, todayISO } from "@/lib/dates";
import { money, moneyShort } from "@/lib/money";
import { daysToReach, requiredPerPeriod, type Frequency } from "@/lib/plan";
import type { GoalItem } from "@/lib/types";

const FREQ_WORD: Record<Frequency, string> = { daily: "day", weekly: "week", monthly: "month" };

/* ---------- Goal create / edit ---------- */
function GoalModal(props: { open: boolean; onClose: () => void; initial: GoalItem | null }) {
  return props.open ? <GoalForm {...props} /> : null;
}

function GoalForm({ open, onClose, initial }: { open: boolean; onClose: () => void; initial: GoalItem | null }) {
  const [f, setF] = useState({
    name: initial?.name ?? "", account: initial?.account ?? "Bank account", target: initial ? String(initial.targetAmount) : "",
    date: initial?.targetDate ?? "", plan: initial?.planAmount ? String(initial.planAmount) : "", freq: (initial?.planFrequency ?? "daily") as Frequency, color: initial?.color ?? "emerald",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const payload = { name: f.name, account: f.account, targetAmount: Number(f.target), targetDate: f.date, planAmount: Number(f.plan || 0), planFrequency: f.freq, color: f.color };
      if (initial) await send("PATCH", `/api/goals/${initial._id}`, payload);
      else await send("POST", "/api/goals", payload);
      await refreshAll(); onClose();
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong"); } finally { setBusy(false); }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? "Edit goal" : "New savings goal"}
      footer={<>
        <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="goal-form" variant="primary" className="flex-1" disabled={busy}>{busy ? "Saving…" : initial ? "Save changes" : "Create goal"}</Button>
      </>}>
      <form id="goal-form" onSubmit={submit} className="space-y-4">
        <Field label="What are you saving for?"><Input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. TV" required maxLength={80} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Target amount"><MoneyInput value={f.target} onChange={(e) => set("target", e.target.value)} placeholder="0.00" required min="1" /></Field>
          <Field label="Kept in">
            <Input list="accounts" value={f.account} onChange={(e) => set("account", e.target.value)} maxLength={60} />
            <datalist id="accounts"><option value="Bank account" /><option value="GCash" /><option value="Cash" /><option value="Savings jar" /></datalist>
          </Field>
        </div>
        <fieldset className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
          <legend className="px-1 text-xs font-medium text-slate-600 dark:text-slate-300">Savings plan</legend>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Save"><MoneyInput value={f.plan} onChange={(e) => set("plan", e.target.value)} placeholder="0.00" /></Field>
            <Field label="Every"><Select value={f.freq} onChange={(e) => set("freq", e.target.value as Frequency)}><option value="daily">Day</option><option value="weekly">Week</option><option value="monthly">Month</option></Select></Field>
          </div>
        </fieldset>
        <Field label="Target date (optional)" hint="We'll calculate how much to save per day, week and month to reach it.">
          <Input type="date" value={f.date} min={todayISO()} onChange={(e) => set("date", e.target.value)} />
        </Field>
        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">Color</span>
          <div className="flex gap-2">
            {Object.entries(GOAL_COLORS).map(([k, c]) => (
              <button key={k} type="button" aria-label={k} aria-pressed={f.color === k} onClick={() => set("color", k)}
                className={cn("size-7 rounded-full ring-offset-2 ring-offset-white transition dark:ring-offset-slate-900", c.dot, f.color === k ? "ring-2 ring-slate-900 dark:ring-white" : "opacity-70 hover:opacity-100")} />
            ))}
          </div>
        </div>
        <ErrorNote error={error} />
      </form>
    </Modal>
  );
}

/* ---------- Add savings ---------- */
function DepositModal({ goal, onClose }: { goal: GoalItem | null; onClose: () => void }) {
  return goal ? <DepositForm key={goal._id} goal={goal} onClose={onClose} /> : null;
}

function DepositForm({ goal, onClose }: { goal: GoalItem; onClose: () => void }) {
  const [amount, setAmount] = useState(goal.planAmount ? String(goal.planAmount) : "");
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const remaining = Math.max(0, goal.targetAmount - goal.saved);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try { await send("POST", `/api/goals/${goal._id}/deposits`, { amount: Number(amount), date, note }); await refreshAll(); onClose(); }
    catch (err) { setError(err instanceof Error ? err.message : "Something went wrong"); } finally { setBusy(false); }
  }
  const chips = [goal.planAmount, 50, 100, 500, remaining].filter((n, i, a) => n > 0 && a.indexOf(n) === i).slice(0, 5);
  return (
    <Modal open onClose={onClose} title={`Add to ${goal.name}`}
      footer={<>
        <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="dep-form" variant="primary" className="flex-1" disabled={busy}>{busy ? "Saving…" : "Save money"}</Button>
      </>}>
      <form id="dep-form" onSubmit={submit} className="space-y-4">
        <p className="text-sm text-slate-500">{money(remaining)} to go · kept in {goal.account}</p>
        <Field label="Amount"><MoneyInput value={amount} onChange={(e) => setAmount(e.target.value)} required placeholder="0.00" min="0.01" /></Field>
        <div className="flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <button key={c} type="button" onClick={() => setAmount(String(Math.round(c * 100) / 100))} className="rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
              {c === remaining ? `Finish (${moneyShort(c)})` : moneyShort(c)}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date"><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></Field>
          <Field label="Note"><Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional" maxLength={200} /></Field>
        </div>
        <ErrorNote error={error} />
      </form>
    </Modal>
  );
}

/* ---------- History ---------- */
function HistoryModal({ goal, onClose }: { goal: GoalItem | null; onClose: () => void }) {
  const { data, isLoading } = useDeposits(goal?._id ?? null);
  const [err, setErr] = useState<string | null>(null);
  if (!goal) return null;
  return (
    <Modal open onClose={onClose} title={`${goal.name} · savings history`}>
      <ErrorNote error={err} />
      {isLoading && <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />}
      {data && data.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No savings added yet.</p>}
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {data?.map((d) => (
          <li key={d._id} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="tabular text-sm font-semibold text-emerald-600 dark:text-emerald-400">+{money(d.amount)}</p>
              <p className="truncate text-xs text-slate-500">{formatDay(d.date, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}{d.note ? ` · ${d.note}` : ""}</p>
            </div>
            <IconButton label="Delete" className="hover:text-rose-600" onClick={async () => {
              if (!confirm("Remove this entry?")) return;
              try { await send("DELETE", `/api/deposits/${d._id}`); await refreshAll(); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); }
            }}><Trash2 className="size-3.5" /></IconButton>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

/* ---------- Goal card ---------- */
function GoalCard({ g, onAdd, onHistory, onEdit }: { g: GoalItem; onAdd: () => void; onHistory: () => void; onEdit: () => void }) {
  const c = GOAL_COLORS[g.color] ?? GOAL_COLORS.emerald;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const today = todayISO();
  const remaining = Math.max(0, g.targetAmount - g.saved);
  const pct = (g.saved / g.targetAmount) * 100;
  const done = remaining === 0;

  const eta = !done ? daysToReach(remaining, g.planAmount, g.planFrequency) : null;
  const etaDate = eta != null ? addDays(today, eta) : null;
  const daysLeft = g.targetDate ? daysBetween(today, g.targetDate) : null;
  const need = daysLeft != null && daysLeft > 0 && !done ? requiredPerPeriod(remaining, daysLeft) : null;
  const onTrack = etaDate && g.targetDate ? etaDate <= g.targetDate : null;

  async function quick() {
    setBusy(true); setErr(null);
    try { await send("POST", `/api/goals/${g._id}/deposits`, { amount: g.planAmount, date: today, note: `${g.planFrequency[0].toUpperCase()}${g.planFrequency.slice(1)} saving` }); await refreshAll(); }
    catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } finally { setBusy(false); }
  }
  async function remove() {
    if (!confirm(`Delete "${g.name}" and all its savings entries?`)) return;
    try { await send("DELETE", `/api/goals/${g._id}`); await refreshAll(); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); }
  }

  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-2xl", c.soft, c.text)}><Target className="size-5" /></div>
          <div className="min-w-0">
            <h3 className="truncate font-semibold">{g.name}</h3>
            <p className="flex items-center gap-1 text-xs text-slate-500"><Landmark className="size-3" />{g.account}</p>
          </div>
        </div>
        <div className="flex shrink-0">
          <IconButton label="Edit goal" onClick={onEdit}><Pencil className="size-3.5" /></IconButton>
          <IconButton label="Delete goal" className="hover:text-rose-600" onClick={remove}><Trash2 className="size-3.5" /></IconButton>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-end justify-between">
          <p className="tabular text-2xl font-semibold tracking-tight">{money(g.saved)}</p>
          <p className="tabular text-xs text-slate-500">of {money(g.targetAmount)}</p>
        </div>
        <ProgressBar value={pct} barClass={c.bar} className="h-2.5" />
        <div className="mt-2 flex justify-between text-xs text-slate-500">
          <span className={cn("font-medium", c.text)}>{Math.min(100, Math.round(pct))}% saved</span>
          <span>{done ? "Goal reached 🎉" : `${money(remaining)} to go`}</span>
        </div>
      </div>

      <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/40 dark:text-slate-300">
        {done ? (
          <p>You&apos;ve saved the full amount. Nice work!</p>
        ) : (
          <>
            {g.planAmount > 0 && (
              <p className="flex items-start gap-2"><Clock className="mt-0.5 size-3.5 shrink-0" />
                <span>Saving <b>{money(g.planAmount)}</b> every {FREQ_WORD[g.planFrequency]} → done around <b>{etaDate ? formatDay(etaDate, { month: "short", day: "numeric", year: "numeric" }) : "—"}</b>
                  {eta != null && eta > 0 && <> ({eta} {eta === 1 ? "day" : "days"})</>}</span></p>
            )}
            {need && g.targetDate && (
              <p className="flex items-start gap-2"><Target className="mt-0.5 size-3.5 shrink-0" />
                <span>By {formatDay(g.targetDate, { month: "short", day: "numeric", year: "numeric" })}, save <b>{money(need.day)}</b>/day · <b>{money(need.week)}</b>/week · <b>{money(need.month)}</b>/month</span></p>
            )}
            {g.targetDate && daysLeft != null && daysLeft <= 0 && <p className="text-rose-600 dark:text-rose-400">Target date has passed. Edit the goal to set a new one.</p>}
            {onTrack != null && <p className={onTrack ? "font-medium text-emerald-600 dark:text-emerald-400" : "font-medium text-amber-600 dark:text-amber-400"}>{onTrack ? "On track for your target date" : "Your plan is slower than your target date"}</p>}
            {g.planAmount <= 0 && !g.targetDate && <p>Set a savings plan or target date to see when you&apos;ll get there.</p>}
          </>
        )}
      </div>

      <ErrorNote error={err} />
      <div className="mt-4 flex flex-wrap gap-2 pt-1">
        {g.planAmount > 0 && !done && <Button size="sm" variant="primary" onClick={quick} disabled={busy}><Zap className="size-3.5" />{busy ? "Saving…" : `Save ${moneyShort(g.planAmount)}`}</Button>}
        <Button size="sm" variant={g.planAmount > 0 && !done ? "secondary" : "primary"} onClick={onAdd}><Plus className="size-3.5" />Add savings</Button>
        <Button size="sm" variant="ghost" onClick={onHistory} className="ml-auto"><History className="size-3.5" />History{g.depositCount ? ` (${g.depositCount})` : ""}</Button>
      </div>
    </Card>
  );
}

export default function SavingsPage() {
  const { data, error, isLoading } = useGoals();
  const [goalModal, setGoalModal] = useState<{ item: GoalItem | null } | null>(null);
  const [depositFor, setDepositFor] = useState<string | null>(null);
  const [historyFor, setHistoryFor] = useState<string | null>(null);
  const find = (id: string | null) => data?.find((g) => g._id === id) ?? null;

  const saved = (data ?? []).reduce((s, g) => s + g.saved, 0);
  const target = (data ?? []).reduce((s, g) => s + g.targetAmount, 0);

  return (
    <>
      <PageHeader title="Savings" subtitle="Set a target, choose how often you save, and watch it grow" actions={<Button variant="primary" onClick={() => setGoalModal({ item: null })}><Plus className="size-4" />New goal</Button>} />
      <ErrorNote error={error?.message} />

      {data && data.length > 0 && (
        <Card className="mb-6 p-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div><p className="text-xs text-slate-500">Total saved across {data.length} {data.length === 1 ? "goal" : "goals"}</p><p className="tabular mt-1 text-3xl font-semibold tracking-tight">{money(saved)}</p></div>
            <p className="tabular text-sm text-slate-500">of {money(target)} target</p>
          </div>
          <ProgressBar className="mt-4 h-2.5" value={target ? (saved / target) * 100 : 0} />
        </Card>
      )}

      {isLoading && <div className="grid gap-4 md:grid-cols-2"><div className="h-72 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/50" /><div className="h-72 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/50" /></div>}
      {data && data.length === 0 && (
        <Card>
          <EmptyState icon={<PiggyBank className="size-5" />} title="No savings goals yet" text="Create a goal like “TV” with a target amount, then save a little every day, week or month." action={<Button variant="primary" onClick={() => setGoalModal({ item: null })}><Plus className="size-4" />Create your first goal</Button>} />
        </Card>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {data?.map((g) => <GoalCard key={g._id} g={g} onAdd={() => setDepositFor(g._id)} onHistory={() => setHistoryFor(g._id)} onEdit={() => setGoalModal({ item: g })} />)}
      </div>

      <GoalModal open={!!goalModal} onClose={() => setGoalModal(null)} initial={goalModal?.item ?? null} />
      <DepositModal goal={find(depositFor)} onClose={() => setDepositFor(null)} />
      <HistoryModal goal={find(historyFor)} onClose={() => setHistoryFor(null)} />
    </>
  );
}
