"use client";
import { useState } from "react";
import Link from "next/link";
import { Button, ErrorNote, Field } from "../ui";
import { send } from "@/lib/client";
import { AuthLayout, PasswordInput, PasswordStrength, cardCls, linkCls } from "./parts";

export default function ResetForm({ token }: { token?: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setError("Passwords don’t match");
    setBusy(true); setError(null);
    try {
      await send("POST", "/api/auth/reset", { token, password });
      window.location.assign("/login?reset=1");
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong"); setBusy(false); }
  }

  if (!token) {
    return (
      <AuthLayout title="Link not valid" subtitle="This reset link is missing or incomplete.">
        <div className={cardCls}><Link href="/forgot-password" className="block"><Button type="button" variant="primary" className="w-full">Request a new link</Button></Link></div>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title="Choose a new password" subtitle="Pick something you haven’t used before." footer={<Link href="/login" className={linkCls}>Back to sign in</Link>}>
      <form onSubmit={submit} className={cardCls}>
        <Field label="New password"><PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required minLength={8} autoFocus /></Field>
        <PasswordStrength value={password} />
        <Field label="Confirm password"><PasswordInput value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required minLength={8} /></Field>
        <ErrorNote error={error} />
        <Button type="submit" variant="primary" className="w-full" disabled={busy}>{busy ? "Saving…" : "Reset password"}</Button>
      </form>
    </AuthLayout>
  );
}
