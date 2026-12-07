"use client";
import { useState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { Button, ErrorNote, Field, Input } from "../ui";
import { send } from "@/lib/client";
import { AuthLayout, cardCls, linkCls } from "./parts";

export default function ForgotForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try { await send("POST", "/api/auth/forgot", { email }); setSent(true); }
    catch (err) { setError(err instanceof Error ? err.message : "Something went wrong"); }
    finally { setBusy(false); }
  }

  return (
    <AuthLayout title="Reset your password" subtitle="Enter your email and we’ll send you a reset link." footer={<>Remembered it? <Link href="/login" className={linkCls}>Back to sign in</Link></>}>
      {sent ? (
        <div className={`${cardCls} text-center`}>
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"><MailCheck className="size-6" /></div>
          <p className="text-sm font-medium">Check your inbox</p>
          <p className="text-sm text-slate-500">If an account exists for <span className="font-medium text-slate-700 dark:text-slate-200">{email}</span>, a reset link is on its way. It expires in 1 hour.</p>
          <Button type="button" className="w-full" onClick={() => setSent(false)}>Use a different email</Button>
        </div>
      ) : (
        <form onSubmit={submit} className={cardCls}>
          <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required autoFocus /></Field>
          <ErrorNote error={error} />
          <Button type="submit" variant="primary" className="w-full" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</Button>
        </form>
      )}
    </AuthLayout>
  );
}
