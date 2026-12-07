"use client";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Eye, EyeOff, Wallet } from "lucide-react";
import { Input, cn } from "../ui";

/** Same centered card layout the app already used, plus a way back to the landing page. */
export function AuthLayout({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link href="/" aria-label="Budget Tracker home" className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 transition-transform hover:scale-105">
            <Wallet className="size-6" />
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
        {children}
        {footer && <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>}
        <p className="mt-6 text-center text-xs text-slate-400">
          <Link href="/" className="inline-flex items-center gap-1 hover:text-slate-600 dark:hover:text-slate-300"><ArrowLeft className="size-3" />Back to home</Link>
        </p>
      </div>
    </div>
  );
}

export const cardCls = "space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,.04)] dark:border-slate-800 dark:bg-slate-900/60";
export const linkCls = "font-medium text-emerald-600 hover:underline dark:text-emerald-400";

export function GoogleButton({ label }: { label: string }) {
  return (
    <a
      href="/api/auth/google"
      className="inline-flex h-10 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      <svg viewBox="0 0 48 48" className="size-[18px]" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
      </svg>
      {label}
    </a>
  );
}

export function Divider({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-xs text-slate-400" role="separator">
      <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />{children}<span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}

export function PasswordInput(p: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input {...p} type={show ? "text" : "password"} className={cn("pr-10", p.className)} />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-1.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

const rules = [
  { label: "8+ characters", test: (s: string) => s.length >= 8 },
  { label: "Upper & lowercase", test: (s: string) => /[a-z]/.test(s) && /[A-Z]/.test(s) },
  { label: "A number", test: (s: string) => /\d/.test(s) },
];

/** Live password-strength hint. Only the 8-character rule is enforced by the server. */
export function PasswordStrength({ value }: { value: string }) {
  if (!value) return null;
  const passed = rules.filter((r) => r.test(value)).length;
  const tone = passed <= 1 ? "bg-rose-500" : passed === 2 ? "bg-amber-500" : "bg-emerald-500";
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1">{rules.map((_, i) => <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors", i < passed ? tone : "bg-slate-200 dark:bg-slate-800")} />)}</div>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
        {rules.map((r) => (
          <li key={r.label} className={cn("flex items-center gap-1", r.test(value) && "text-emerald-600 dark:text-emerald-400")}><Check className={cn("size-3", !r.test(value) && "opacity-30")} />{r.label}</li>
        ))}
      </ul>
    </div>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">{children}</p>;
}
