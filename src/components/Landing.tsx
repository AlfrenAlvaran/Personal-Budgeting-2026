"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeftRight, ArrowRight, CalendarRange, Check, ChevronDown, LayoutDashboard, Mail, Menu, PiggyBank, Plus, RotateCcw, ShieldCheck, Wallet, X,
} from "lucide-react";
import { ProgressBar, Segmented, cn } from "./ui";
import { money, moneyShort } from "@/lib/money";
import { daysToReach, project, type Frequency } from "@/lib/plan";

const DEVELOPER = "Alfren Alvaran";
const btnPrimary = "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-medium text-white shadow-sm shadow-emerald-600/20 transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";
const btnSecondary = "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800";
const panel = "rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,.04)] dark:border-slate-800 dark:bg-slate-900/60";

/* ------------------------------------------------------------------ nav */
function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const links = [["Try it", "#try"], ["Features", "#features"], ["How it works", "#how"], ["FAQ", "#faq"], ["Developer", "#developer"]];
  return (
    <header className={cn("sticky top-0 z-40 border-b transition-colors", scrolled || open ? "border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85" : "border-transparent")}>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Budget Tracker home">
          <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/30"><Wallet className="size-5" /></span>
          <span className="text-sm font-semibold">Budget Tracker</span>
        </Link>
        <nav aria-label="Sections" className="ml-4 hidden items-center gap-1 md:flex">
          {links.map(([l, h]) => <a key={h} href={h} className="rounded-lg px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100">{l}</a>)}
        </nav>
        <div className="ml-auto hidden items-center gap-2 md:flex">
          <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900">Sign in</Link>
          <Link href="/register" className={cn(btnPrimary, "h-10")}>Get started</Link>
        </div>
        <button className="ml-auto flex size-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-slate-900" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-slate-200 px-4 pb-5 pt-3 md:hidden dark:border-slate-800">
          <nav aria-label="Sections" className="flex flex-col">
            {links.map(([l, h]) => <a key={h} href={h} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900">{l}</a>)}
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link href="/login" className={btnSecondary}>Sign in</Link>
            <Link href="/register" className={btnPrimary}>Get started</Link>
          </div>
        </div>
      )}
    </header>
  );
}

/* ----------------------------------------------- hero: interactive goal */
const TARGET = 15000;
const START = 12500;
const CONFETTI = Array.from({ length: 18 }, (_, i) => ({ left: 8 + ((i * 53) % 84), delay: (i % 6) * 0.06, dx: ((i * 37) % 60) - 30, hue: ["bg-emerald-500", "bg-amber-400", "bg-sky-400", "bg-rose-400", "bg-violet-400"][i % 5] }));

function GoalDemo() {
  const [saved, setSaved] = useState(START);
  const [step, setStep] = useState("500");
  const done = saved >= TARGET;
  const pct = (saved / TARGET) * 100;
  const R = 52, C = 2 * Math.PI * R;
  const add = () => setSaved((s) => Math.min(TARGET, s + Number(step)));
  const left = Math.max(0, Math.ceil((TARGET - saved) / Number(step)));

  return (
    <div className={cn(panel, "relative overflow-hidden p-5 sm:p-6")}>
      {done && CONFETTI.map((c, i) => <span key={i} aria-hidden className={cn("anim-confetti pointer-events-none absolute top-0 h-2.5 w-1.5 rounded-sm", c.hue)} style={{ left: `${c.left}%`, animationDelay: `${c.delay}s`, ["--dx" as string]: `${c.dx}px` }} />)}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold">TV</p>
          <p className="text-xs text-slate-500">Bank account · Target {moneyShort(TARGET)}</p>
        </div>
        <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", done ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300")}>{done ? "Goal reached" : "In progress"}</span>
      </div>

      <div className="my-6 flex items-center gap-6">
        <div className="relative size-32 shrink-0" role="img" aria-label={`${Math.round(pct)} percent saved`}>
          <svg viewBox="0 0 120 120" className="size-full -rotate-90">
            <circle cx="60" cy="60" r={R} fill="none" strokeWidth="10" className="stroke-slate-100 dark:stroke-slate-800" />
            <circle cx="60" cy="60" r={R} fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-emerald-500 transition-[stroke-dashoffset] duration-700 ease-out" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="tabular text-2xl font-semibold">{Math.round(pct)}%</span>
            <span className="text-[11px] text-slate-500">saved</span>
          </div>
        </div>
        <dl className="min-w-0 flex-1 space-y-3 text-sm">
          <div><dt className="text-xs text-slate-500">Saved so far</dt><dd className="tabular text-lg font-semibold">{money(saved)}</dd></div>
          <div><dt className="text-xs text-slate-500">Still to go</dt><dd className="tabular font-medium text-slate-700 dark:text-slate-300">{money(TARGET - saved)}</dd></div>
        </dl>
      </div>

      <ProgressBar value={pct} className="mb-5 h-1.5" />

      {done ? (
        <div className="anim-fade rounded-xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
          <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200"><Mail className="size-4" />Congratulations, goal complete!</p>
          <p className="mt-1 text-xs leading-relaxed text-emerald-700 dark:text-emerald-300">In the real app, a congratulations email lands in your inbox the moment you hit your target.</p>
          <button onClick={() => setSaved(START)} className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-300"><RotateCcw className="size-3.5" />Try again</button>
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Segmented size="sm" value={step} onChange={setStep} options={[{ value: "250", label: "250" }, { value: "500", label: "500" }, { value: "1000", label: "1,000" }]} />
          <button onClick={add} className={cn(btnPrimary, "h-10 flex-1 active:scale-[.98]")}><Plus className="size-4" />Quick save {money(Number(step))}</button>
        </div>
      )}
      <p className="mt-4 text-xs text-slate-400">{done ? "Interactive preview. Nothing here is saved." : `${left} more ${left === 1 ? "save" : "saves"} to finish. Interactive preview, nothing is saved.`}</p>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(60%_60%_at_70%_0%,rgba(16,185,129,.14),transparent)]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 md:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:pb-28 lg:pt-20">
        <div>
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[56px]">Know where your money goes, and when your goal arrives.</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-400">Log daily income and expenses, plan your month like a spreadsheet, and save toward the things you want. We’ll email you when you get there.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className={btnPrimary}>Create your account<ArrowRight className="size-4" /></Link>
            <a href="/api/auth/google" className={btnSecondary}>
              <svg viewBox="0 0 48 48" className="size-[18px]" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>
              Continue with Google
            </a>
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-slate-500"><ShieldCheck className="size-4 text-emerald-600 dark:text-emerald-400" />Your data stays yours. Every account only sees its own records.</p>
        </div>
        <div id="try" className="scroll-mt-24"><GoalDemo /></div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- features */
function Bars({ values, tone = "bg-emerald-500" }: { values: number[]; tone?: string }) {
  const max = Math.max(...values);
  return <div className="flex h-24 items-end gap-2">{values.map((v, i) => <div key={i} className={cn("flex-1 rounded-t-md transition-all duration-500", tone)} style={{ height: `${(v / max) * 100}%` }} />)}</div>;
}

const TX = [
  { c: "Freelance work", g: "Income", a: 3500, in: true },
  { c: "Jeep fare", g: "Everyday", a: 48, in: false },
  { c: "Rent", g: "Monthly bill", a: 6000, in: false },
  { c: "Lunch", g: "Everyday", a: 120, in: false },
];
const PLAN: { n: string; amount: number; frequency: Frequency; daysPerWeek: number }[] = [
  { n: "Bus fare", amount: 24, frequency: "daily", daysPerWeek: 3 },
  { n: "Internet", amount: 1500, frequency: "monthly", daysPerWeek: 7 },
  { n: "Allowance", amount: 700, frequency: "weekly", daysPerWeek: 7 },
];

const FEATURES: { id: string; label: string; icon: typeof LayoutDashboard; title: string; text: string; view: ReactNode }[] = [
  {
    id: "dashboard", label: "Dashboard", icon: LayoutDashboard, title: "Your whole picture, one screen", text: "Income, expenses, net and savings for the day, week or month, with a cash-flow chart and your top spending categories.",
    view: (
      <div>
        <div className="grid grid-cols-3 gap-3">
          {[["Income", money(18400), "text-emerald-600 dark:text-emerald-400"], ["Expenses", money(11250), "text-rose-600 dark:text-rose-400"], ["Net", money(7150), ""]].map(([l, v, t]) => (
            <div key={l} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50"><p className="text-[11px] text-slate-500">{l}</p><p className={cn("tabular mt-1 text-sm font-semibold sm:text-base", t)}>{v}</p></div>
          ))}
        </div>
        <div className="mt-5"><Bars values={[40, 62, 35, 80, 55, 92, 48]} /><div className="mt-2 flex justify-between text-[11px] text-slate-400">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}</div></div>
      </div>
    ),
  },
  {
    id: "transactions", label: "Transactions", icon: ArrowLeftRight, title: "Add it in seconds, find it later", text: "Record daily, weekly or monthly income and expenses, separate everyday spending from monthly bills, then browse by period.",
    view: <ul className="divide-y divide-slate-100 dark:divide-slate-800">{TX.map((t) => <li key={t.c} className="flex items-center justify-between py-3"><div><p className="text-sm font-medium">{t.c}</p><p className="text-xs text-slate-500">{t.g}</p></div><p className={cn("tabular text-sm font-semibold", t.in ? "text-emerald-600 dark:text-emerald-400" : "")}>{t.in ? "+" : "−"}{money(t.a)}</p></li>)}</ul>,
  },
  {
    id: "planner", label: "Planner", icon: CalendarRange, title: "Your spreadsheet logic, built in", text: "Estimate what you’ll earn and spend per day, week and month. “Days per week” handles things like bus fare three times a week.",
    view: (
      <table className="w-full text-sm">
        <thead><tr className="text-left text-xs text-slate-500"><th className="pb-2 font-medium">Item</th><th className="pb-2 text-right font-medium">Day</th><th className="pb-2 text-right font-medium">Week</th><th className="pb-2 text-right font-medium">Month</th></tr></thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {PLAN.map((p) => { const x = project(p); return <tr key={p.n}><td className="py-3 font-medium">{p.n}</td>{[x.day, x.week, x.month].map((v, i) => <td key={i} className="tabular py-3 text-right text-slate-600 dark:text-slate-300">{moneyShort(v)}</td>)}</tr>; })}
        </tbody>
      </table>
    ),
  },
  {
    id: "savings", label: "Savings goals", icon: PiggyBank, title: "Goals with a finish line", text: "Set a target, a plan like “save a little every day”, and a date. See your ETA, save in one tap, and get an email when you make it.",
    view: (
      <div className="space-y-5">
        {[["TV", "Bank account", 83, "bg-emerald-500"], ["Laptop", "GCash", 40, "bg-indigo-500"], ["Emergency fund", "Cash", 62, "bg-amber-500"]].map(([n, a, p, b]) => (
          <div key={n as string}><div className="mb-2 flex items-baseline justify-between"><p className="text-sm font-medium">{n}<span className="ml-2 text-xs font-normal text-slate-500">{a}</span></p><p className="tabular text-xs text-slate-500">{p}%</p></div><ProgressBar value={p as number} barClass={b as string} /></div>
        ))}
      </div>
    ),
  },
];

function Features() {
  const [id, setId] = useState(FEATURES[0].id);
  const f = FEATURES.find((x) => x.id === id)!;
  return (
    <section id="features" className="scroll-mt-20 border-y border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Everything you track, in one place</h2>
        <p className="mt-3 max-w-xl text-slate-600 dark:text-slate-400">Pick a part of the app to see how it looks.</p>
        <div className="mt-10 grid gap-6 lg:grid-cols-[320px_1fr]">
          <div role="tablist" aria-label="Features" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {FEATURES.map(({ id: fid, label, icon: Icon }) => (
              <button key={fid} role="tab" aria-selected={id === fid} aria-controls="feature-panel" onClick={() => setId(fid)}
                className={cn("flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition-colors", id === fid ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900")}>
                <Icon className="size-[18px]" />{label}
              </button>
            ))}
          </div>
          <div id="feature-panel" role="tabpanel" className={cn(panel, "p-5 sm:p-7")}>
            <h3 className="text-lg font-semibold">{f.title}</h3>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.text}</p>
            <div key={f.id} className="anim-fade mt-6 rounded-xl border border-slate-100 p-4 dark:border-slate-800">{f.view}</div>
            <p className="mt-3 text-xs text-slate-400">Sample data</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- calculator */
function Calculator() {
  const [target, setTarget] = useState("15000");
  const [amount, setAmount] = useState(300);
  const [freq, setFreq] = useState<Frequency>("daily");
  const [now] = useState(() => Date.now());
  const t = Number(target) || 0;
  const days = t > 0 ? daysToReach(t, amount, freq) : null;
  const when = days == null ? "" : days < 60 ? `${days} ${days === 1 ? "day" : "days"}` : `about ${Math.round(days / 30.4)} months`;
  const date = days == null ? "" : new Date(now + days * 86_400_000).toLocaleDateString(process.env.NEXT_PUBLIC_LOCALE || "en-PH", { year: "numeric", month: "long", day: "numeric" });
  const max = freq === "daily" ? 2000 : freq === "weekly" ? 10000 : 30000;
  const step = freq === "daily" ? 50 : 100;
  const word = { daily: "day", weekly: "week", monthly: "month" }[freq];
  return (
    <section className="py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:px-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">How long until you get it?</h2>
          <p className="mt-3 max-w-md leading-relaxed text-slate-600 dark:text-slate-400">Try a goal and a saving habit. Budget Tracker works out your ETA, and keeps it updated as you save.</p>
        </div>
        <div className={cn(panel, "p-5 sm:p-7")}>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300" htmlFor="calc-target">I want to save</label>
          <input id="calc-target" inputMode="numeric" value={target} onChange={(e) => setTarget(e.target.value.replace(/[^\d]/g, "").slice(0, 9))} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-lg font-semibold tabular outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900" />
          <div className="mt-6 flex items-center justify-between gap-3">
            <label htmlFor="calc-amount" className="text-xs font-medium text-slate-600 dark:text-slate-300">By saving <span className="tabular text-sm font-semibold text-slate-900 dark:text-slate-100">{money(amount)}</span> every</label>
            <Segmented size="sm" value={freq} onChange={(v) => { setFreq(v); setAmount(v === "daily" ? 300 : v === "weekly" ? 2000 : 8000); }} options={[{ value: "daily", label: "Day" }, { value: "weekly", label: "Week" }, { value: "monthly", label: "Month" }]} />
          </div>
          <input id="calc-amount" type="range" min={step} max={max} step={step} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="mt-4 w-full accent-emerald-600" />
          <div className="mt-6 rounded-xl bg-emerald-50 p-4 dark:bg-emerald-500/10" aria-live="polite">
            {days == null ? <p className="text-sm text-emerald-800 dark:text-emerald-200">Enter a target to see your ETA.</p> : (
              <>
                <p className="text-sm text-emerald-800 dark:text-emerald-200">You’ll reach {money(t)} in</p>
                <p className="tabular mt-0.5 text-2xl font-semibold text-emerald-900 dark:text-emerald-100">{when}</p>
                <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300" suppressHydrationWarning>Around {date}, saving {money(amount)} per {word}.</p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------- how + email + faq */
const STEPS = [
  { t: "Create your account", d: "Sign up with Google or your email in under a minute." },
  { t: "Add your numbers", d: "Log what comes in and goes out, or plan your usual day, week and month." },
  { t: "Set a goal and save", d: "Choose a target and a habit. Quick-save as you go and watch the ETA." },
  { t: "Get the good news", d: "The moment you reach your target, you get a congratulations email." },
];

function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 border-y border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 md:px-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">From sign-up to “you did it”</h2>
          <ol className="mt-8 space-y-6">
            {STEPS.map((s, i) => (
              <li key={s.t} className="flex gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">{i + 1}</span>
                <div><p className="font-medium">{s.t}</p><p className="mt-0.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{s.d}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <div className="self-center">
          <div className={cn(panel, "overflow-hidden")} aria-label="Example congratulations email">
            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3 text-xs text-slate-500 dark:border-slate-800"><Mail className="size-4" />Inbox · Budget Tracker</div>
            <div className="p-5 sm:p-6">
              <p className="text-sm font-semibold">🎉 Congratulations! You reached your “TV” savings goal</p>
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
                <p className="text-xs text-emerald-700 dark:text-emerald-300">Total saved</p>
                <p className="tabular mt-0.5 text-2xl font-bold text-emerald-900 dark:text-emerald-100">{money(15000)}</p>
                <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">Target {money(15000)} · Kept in Bank account</p>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">You did it. That takes real discipline, and it’s worth celebrating. Ready for the next one?</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const FAQ = [
  { q: "Can I sign in with Google?", a: "Yes. Use Continue with Google to sign up or sign in. If you already have an account with the same email, Google sign-in links to it." },
  { q: "I forgot my password. What now?", a: "Choose Forgot password on the sign-in page. We’ll email you a link that works for one hour so you can set a new one." },
  { q: "When do I get the savings email?", a: "As soon as the total you’ve saved reaches your goal’s target amount, we send one congratulations email to your account address." },
  { q: "Is my data private?", a: "Every record belongs to your account and is only ever shown to you. Passwords are stored hashed, never in plain text." },
  { q: "Can I use another currency?", a: "Yes. The currency and number format are set once for the whole app (Philippine peso by default)." },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="scroll-mt-20 py-20">
      <div className="mx-auto max-w-3xl px-4 md:px-8">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Questions, answered</h2>
        <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q}>
                <h3>
                  <button aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? null : i)} className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium">
                    {f.q}<ChevronDown className={cn("size-5 shrink-0 text-slate-400 transition-transform", isOpen && "rotate-180")} />
                  </button>
                </h3>
                <div id={`faq-${i}`} role="region" className={cn("grid transition-[grid-template-rows] duration-300", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <div className="overflow-hidden"><p className="pb-5 pr-8 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.a}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------ developer + cta */
function Developer() {
  return (
    <section id="developer" className="scroll-mt-20 border-t border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <div className={cn(panel, "flex flex-col items-start gap-6 p-6 sm:flex-row sm:items-center sm:p-8")}>
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-xl font-semibold text-white shadow-lg shadow-emerald-600/30" aria-hidden>AA</div>
          <div>
            <p className="text-sm text-slate-500">Developer</p>
            <h2 className="text-2xl font-semibold tracking-tight">{DEVELOPER}</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">Budget Tracker is designed and developed by {DEVELOPER}, built to make everyday money habits easy to keep.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="px-4 pb-20 md:px-8">
      <div className="mx-auto max-w-6xl rounded-3xl bg-emerald-600 px-6 py-14 text-center text-white shadow-lg shadow-emerald-600/20 sm:px-12">
        <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Start your first goal today</h2>
        <p className="mx-auto mt-3 max-w-lg text-emerald-50">Create an account, add your numbers, and let the ETA do the counting.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/register" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Create your account<ArrowRight className="size-4" /></Link>
          <Link href="/login" className="inline-flex h-11 items-center justify-center rounded-xl border border-white/40 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Sign in</Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-slate-200 py-8 dark:border-slate-800">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-sm text-slate-500 sm:flex-row md:px-8">
        <p className="flex items-center gap-2"><Check className="size-4 text-emerald-600" />Budget Tracker</p>
        <p>Developed by <span className="font-medium text-slate-700 dark:text-slate-300">{DEVELOPER}</span></p>
        <nav aria-label="Footer" className="flex gap-4"><Link href="/login" className="hover:text-slate-900 dark:hover:text-slate-100">Sign in</Link><Link href="/register" className="hover:text-slate-900 dark:hover:text-slate-100">Create account</Link></nav>
      </div>
    </footer>
  );
}

export default function Landing() {
  return (
    <div className="min-h-dvh">
      <Nav />
      <main>
        <Hero />
        <Features />
        <Calculator />
        <HowItWorks />
        <Faq />
        <Developer />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
