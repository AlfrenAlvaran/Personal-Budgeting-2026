"use client";
import { useMemo, useState } from "react";
import { Button, ErrorNote, Field, Input, Modal, MoneyInput, Segmented, cn } from "./ui";
import { refreshAll, send, usePlans } from "@/lib/client";
import { todayISO } from "@/lib/dates";
import type { Tx } from "@/lib/types";

const DEFAULT_CATS = { income: ["Salary", "Freelance", "Other income"], expense: ["Food", "Transport", "Rent", "Internet", "Utility", "Other"] };

interface Props { open: boolean; onClose: () => void; initial?: Tx | null; defaultType?: "income" | "expense"; defaultDate?: string }

/** Mounts the form fresh every time it opens, so state always starts from the right values. */
export default function TransactionModal(props: Props) {
  return props.open ? <TransactionForm {...props} /> : null;
}

function TransactionForm({ open, onClose, initial, defaultType = "expense", defaultDate }: Props) {
  const { data: plans } = usePlans();
  const [type, setType] = useState<"income" | "expense">(initial?.type ?? defaultType);
  const [group, setGroup] = useState<"daily" | "monthly">(initial?.group ?? "daily");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [date, setDate] = useState(initial?.date ?? defaultDate ?? todayISO());
  const [note, setNote] = useState(initial?.note ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chips = useMemo(() => (plans ?? []).filter((p) => p.type === type && p.active), [plans, type]);
  const cats = useMemo(() => [...new Set([...chips.map((c) => c.name), ...DEFAULT_CATS[type]])], [chips, type]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const payload = { type, group: type === "expense" ? group : "daily", category, amount: Number(amount), date, note };
      if (initial) await send("PATCH", `/api/transactions/${initial._id}`, payload);
      else await send("POST", "/api/transactions", payload);
      await refreshAll();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Edit transaction" : "Add transaction"}
      footer={
        <>
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="tx-form" variant="primary" className="flex-1" disabled={busy}>{busy ? "Saving…" : initial ? "Save changes" : "Add"}</Button>
        </>
      }
    >
      <form id="tx-form" onSubmit={submit} className="space-y-4">
        <Segmented
          className="w-full [&>button]:flex-1"
          value={type}
          onChange={setType}
          options={[{ value: "expense", label: "Expense" }, { value: "income", label: "Income" }]}
        />
        {type === "expense" && (
          <Field label="Kind of expense">
            <Segmented
              size="sm"
              className="w-full [&>button]:flex-1"
              value={group}
              onChange={setGroup}
              options={[{ value: "daily", label: "Everyday" }, { value: "monthly", label: "Monthly bill" }]}
            />
          </Field>
        )}
        {chips.length > 0 && !initial && (
          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">Quick fill from planner</span>
            <div className="flex flex-wrap gap-1.5">
              {chips.map((c) => (
                <button
                  key={c._id}
                  type="button"
                  onClick={() => {
                    setCategory(c.name);
                    setAmount(String(c.amount));
                    if (c.type === "expense") setGroup(c.frequency === "monthly" ? "monthly" : "daily");
                  }}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-xs transition-colors",
                    category === c.name ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800",
                  )}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}
        <Field label={type === "income" ? "Source" : "Category"}>
          <Input list="cat-list" value={category} onChange={(e) => setCategory(e.target.value)} placeholder={type === "income" ? "e.g. Gcash Commission" : "e.g. Bus Fare"} required maxLength={80} />
          <datalist id="cat-list">{cats.map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Amount"><MoneyInput value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required min="0.01" /></Field>
          <Field label="Date"><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></Field>
        </div>
        <Field label="Note (optional)"><Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="Add a short note" /></Field>
        <ErrorNote error={error} />
      </form>
    </Modal>
  );
}
