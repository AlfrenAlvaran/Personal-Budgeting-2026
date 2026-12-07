"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, PiggyBank, Plus, Receipt, Sparkles, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Button, Card, CardHeader, EmptyState, ErrorNote, PageHeader, ProgressBar, Segmented, GOAL_COLORS, cn } from "@/components/ui";
import TransactionModal from "@/components/TransactionModal";
import TxRow from "@/components/TxRow";
import { loadSample, useGoals, useSummary } from "@/lib/client";
import { formatDay, periodLabel, type Period } from "@/lib/dates";
import { money, moneyShort } from "@/lib/money";

const CashflowChart = dynamic(() => import("@/components/Chart"), { ssr: false, loading: () => <div className="h-64 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/50" /> });

function Stat({ label, value, icon, tone, sub }: { label: string; value: string; icon: React.ReactNode; tone: "emerald" | "rose" | "slate" | "indigo"; sub?: string }) {
  const tones = {
    emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    rose: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
    slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    indigo: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400",
  };
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <div className={cn("flex size-8 items-center justify-center rounded-lg", tones[tone])}>{icon}</div>
      </div>
      <p className="tabular mt-3 text-xl font-semibold tracking-tight sm:text-2xl">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p>}
    </Card>
  );
}

export default function Dashboard() {
  const { data, error, isLoading } = useSummary();
  const { data: goals } = useGoals();
  const [period, setPeriod] = useState<Period>("day");
  const [days, setDays] = useState<7 | 14 | 30>(14);
  const [adding, setAdding] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedErr, setSeedErr] = useState<string | null>(null);

  const t = data?.totals[period];
  const empty = data && data.recent.length === 0 && data.savings.goals === 0 && data.projection.monthlyIncome === 0;
  const chartData = data ? data.series.slice(-days) : [];
  const m = data?.totals.month;
  const proj = data?.projection;

  async function seed() {
    setSeeding(true);
    setSeedErr(null);
    try { await loadSample(); } catch (e) { setSeedErr(e instanceof Error ? e.message : "Failed"); } finally { setSeeding(false); }
  }

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={data ? periodLabel(period, data.anchor) : " "}
        actions={
          <>
            <Segmented value={period} onChange={setPeriod} options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
            <div className="hidden sm:block"><Button variant="primary" onClick={() => setAdding(true)}><Plus className="size-4" />Add</Button></div>
          </>
        }
      />

      {error && <ErrorNote error={`Couldn't load data: ${error.message}. Check that MongoDB is running and MONGODB_URI is set.`} />}

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/50" />)}
        </div>
      )}

      {empty && (
        <Card className="mb-6">
          <EmptyState
            icon={<Sparkles className="size-5" />}
            title="Welcome! Let's get you started"
            text="Add your first transaction, or load the starter data from your spreadsheet (income estimates, daily expenses, monthly bills and a TV savings goal)."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="primary" onClick={() => setAdding(true)}><Plus className="size-4" />Add transaction</Button>
                <Button onClick={seed} disabled={seeding}>{seeding ? "Loading…" : "Load starter data"}</Button>
              </div>
            }
          />
          {seedErr && <div className="px-5 pb-5"><ErrorNote error={seedErr} /></div>}
        </Card>
      )}

      {data && t && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <Stat label="Income" value={money(t.income)} tone="emerald" icon={<TrendingUp className="size-4" />} />
            <Stat label="Expenses" value={money(t.expense)} tone="rose" icon={<TrendingDown className="size-4" />} />
            <Stat label="Net" value={`${t.net < 0 ? "−" : ""}${money(Math.abs(t.net))}`} tone="slate" icon={<Wallet className="size-4" />} sub={t.income ? `${Math.round((t.expense / t.income) * 100)}% of income spent` : undefined} />
            <Stat label="Saved" value={money(t.savings)} tone="indigo" icon={<PiggyBank className="size-4" />} sub={`${money(t.net - t.savings)} left after saving`} />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader
                title="Cash flow"
                subtitle="Daily income vs expenses"
                action={<Segmented size="sm" value={String(days) as "7" | "14" | "30"} onChange={(v) => setDays(Number(v) as 7 | 14 | 30)} options={[{ value: "7", label: "7d" }, { value: "14", label: "14d" }, { value: "30", label: "30d" }]} />}
              />
              <div className="px-3 pb-4 pt-4 sm:px-5">
                <CashflowChart data={chartData} />
                <div className="mt-2 flex justify-center gap-5 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-emerald-500" />Income</span>
                  <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-rose-500" />Expenses</span>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="This month vs plan" subtitle="Actual compared with your planner estimates" action={<Link href="/planner" className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400">Planner</Link>} />
              <div className="space-y-5 p-5">
                {[
                  { label: "Income", actual: m?.income ?? 0, plan: proj?.monthlyIncome ?? 0, bar: "bg-emerald-500" },
                  { label: "Expenses", actual: m?.expense ?? 0, plan: proj?.monthlyExpense ?? 0, bar: "bg-rose-500" },
                ].map((r) => (
                  <div key={r.label}>
                    <div className="mb-2 flex items-baseline justify-between text-sm">
                      <span className="font-medium">{r.label}</span>
                      <span className="tabular text-xs text-slate-500"><b className="text-sm font-semibold text-slate-900 dark:text-slate-100">{moneyShort(r.actual)}</b> / {moneyShort(r.plan)}</span>
                    </div>
                    <ProgressBar value={r.plan ? (r.actual / r.plan) * 100 : 0} barClass={r.bar} />
                  </div>
                ))}
                <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">
                  Planned monthly net: <b className="tabular">{money(proj?.monthlyNet ?? 0)}</b>
                </div>
              </div>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader title="Recent transactions" action={<Link href="/transactions" className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400">View all<ArrowRight className="size-3" /></Link>} />
              {data.recent.length === 0 ? (
                <EmptyState icon={<Receipt className="size-5" />} title="No transactions yet" text="Tap Add to record your first income or expense." />
              ) : (
                <ul className="mt-2 divide-y divide-slate-100 pb-2 dark:divide-slate-800">
                  {data.recent.map((tx) => <TxRow key={tx._id} tx={tx} showDate={formatDay(tx.date)} />)}
                </ul>
              )}
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader title="Savings goals" action={<Link href="/savings" className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400">Manage</Link>} />
                <div className="space-y-4 p-5">
                  {!goals?.length && <p className="text-sm text-slate-500">No goals yet. Create one to start saving toward something.</p>}
                  {goals?.slice(0, 3).map((g) => {
                    const c = GOAL_COLORS[g.color] ?? GOAL_COLORS.emerald;
                    return (
                      <div key={g._id}>
                        <div className="mb-1.5 flex items-baseline justify-between text-sm">
                          <span className="font-medium">{g.name}</span>
                          <span className="tabular text-xs text-slate-500">{moneyShort(g.saved)} / {moneyShort(g.targetAmount)}</span>
                        </div>
                        <ProgressBar value={(g.saved / g.targetAmount) * 100} barClass={c.bar} />
                      </div>
                    );
                  })}
                </div>
              </Card>

              <Card>
                <CardHeader title="Where it goes" subtitle="Expenses this month" />
                <div className="space-y-3 p-5">
                  {data.expenseByCategory.length === 0 && <p className="text-sm text-slate-500">No expenses this month.</p>}
                  {data.expenseByCategory.slice(0, 5).map((c) => {
                    const total = data.expenseByCategory.reduce((s, x) => s + x.amount, 0);
                    return (
                      <div key={c.category}>
                        <div className="mb-1 flex justify-between text-xs"><span className="truncate pr-2 font-medium">{c.category}</span><span className="tabular text-slate-500">{moneyShort(c.amount)}</span></div>
                        <ProgressBar className="h-1.5" value={(c.amount / total) * 100} barClass="bg-slate-400 dark:bg-slate-500" />
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* Mobile floating add button */}
      <button
        onClick={() => setAdding(true)}
        aria-label="Add transaction"
        className="fixed bottom-20 right-4 z-40 flex size-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 transition active:scale-95 sm:hidden"
      >
        <Plus className="size-6" />
      </button>
      <TransactionModal open={adding} onClose={() => setAdding(false)} />
    </>
  );
}
