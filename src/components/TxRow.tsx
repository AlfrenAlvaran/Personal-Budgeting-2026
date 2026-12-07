"use client";
import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from "lucide-react";
import { IconButton, cn } from "./ui";
import { money } from "@/lib/money";
import type { Tx } from "@/lib/types";

export default function TxRow({ tx, onEdit, onDelete, showDate }: { tx: Tx; onEdit?: (t: Tx) => void; onDelete?: (t: Tx) => void; showDate?: string }) {
  const income = tx.type === "income";
  return (
    <li className="group flex items-center gap-3 px-5 py-3">
      <div className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", income ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" : "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400")}>
        {income ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{tx.category}</p>
        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
          {showDate && <>{showDate} · </>}
          {income ? "Income" : tx.group === "monthly" ? "Monthly bill" : "Everyday"}
          {tx.note ? ` · ${tx.note}` : ""}
        </p>
      </div>
      <p className={cn("tabular text-sm font-semibold", income ? "text-emerald-600 dark:text-emerald-400" : "text-slate-900 dark:text-slate-100")}>
        {income ? "+" : "−"}{money(tx.amount)}
      </p>
      {(onEdit || onDelete) && (
        <div className="flex shrink-0 gap-0.5 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          {onEdit && <IconButton label="Edit" onClick={() => onEdit(tx)}><Pencil className="size-3.5" /></IconButton>}
          {onDelete && <IconButton label="Delete" onClick={() => onDelete(tx)} className="hover:text-rose-600"><Trash2 className="size-3.5" /></IconButton>}
        </div>
      )}
    </li>
  );
}
