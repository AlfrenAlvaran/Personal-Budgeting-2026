"use client";
import { useState } from "react";
import Link from "next/link";
import { Button, ErrorNote, Field, Input } from "./ui";
import { send } from "@/lib/client";
import { AuthLayout, Divider, GoogleButton, Notice, PasswordInput, PasswordStrength, cardCls, linkCls } from "./auth/parts";

export default function AuthForm({ mode, notice, initialError }: { mode: "login" | "register"; notice?: string; initialError?: string }) {
  const register = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await send("POST", `/api/auth/${mode}`, register ? { name, email, password } : { email, password });
      window.location.assign("/"); // full reload so every cached query starts clean for this user
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title={register ? "Create your account" : "Welcome back"}
      subtitle={register ? "Track income, expenses and savings in one place." : "Sign in to your Budget Tracker."}
      footer={<>{register ? "Already have an account? " : "New here? "}<Link href={register ? "/login" : "/register"} className={linkCls}>{register ? "Sign in" : "Create an account"}</Link></>}
    >
      <div className={cardCls}>
        <GoogleButton label={register ? "Sign up with Google" : "Sign in with Google"} />
        <Divider>or {register ? "sign up" : "continue"} with email</Divider>
        <form onSubmit={submit} className="space-y-4">
          {notice && <Notice>{notice}</Notice>}
          {register && <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required maxLength={80} /></Field>}
          <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></Field>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="pw" className="text-xs font-medium text-slate-600 dark:text-slate-300">Password</label>
              {!register && <Link href="/forgot-password" className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400">Forgot password?</Link>}
            </div>
            <PasswordInput id="pw" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={register ? "new-password" : "current-password"} required minLength={register ? 8 : 1} />
            {register && <PasswordStrength value={password} />}
          </div>
          <ErrorNote error={error} />
          <Button type="submit" variant="primary" className="w-full" disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Sign in"}</Button>
        </form>
      </div>
    </AuthLayout>
  );
}
