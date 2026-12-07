"use client";
import useSWR, { mutate } from "swr";
import type { DepositItem, GoalItem, PlanItem, Summary, Tx } from "./types";

const onAuthPage = () => typeof window !== "undefined" && ["/login", "/register", "/forgot-password", "/reset-password"].includes(window.location.pathname);
const toLogin = () => {
  if (typeof window !== "undefined" && !onAuthPage()) window.location.assign("/login");
};


export async function fetcher<T>(url: string): Promise<T> {
  const r = await fetch(url);
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) toLogin();
  if (!r.ok) throw new Error(j.error || `Request failed (${r.status})`);
  return j as T;
}

export async function send<T = unknown>(method: "POST" | "PATCH" | "DELETE", url: string, data?: unknown): Promise<T> {
  const r = await fetch(url, {
    method,
    headers: data === undefined ? undefined : { "Content-Type": "application/json" },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && !url.startsWith("/api/auth/login")) toLogin();
  if (!r.ok) throw new Error(j.error || `Request failed (${r.status})`);
  return j as T;
}

/** Revalidate every cached query after a change. */
export const refreshAll = () => mutate(() => true);

export const useMe = (enabled = true) => useSWR<{ id: string; name: string; email: string }>(enabled ? "/api/auth/me" : null, fetcher);
export const useSummary = () => useSWR<Summary>("/api/summary", fetcher);
export const usePlans = () => useSWR<PlanItem[]>("/api/plans", fetcher);
export const useGoals = () => useSWR<GoalItem[]>("/api/goals", fetcher);
export const useDeposits = (id: string | null) => useSWR<DepositItem[]>(id ? `/api/goals/${id}/deposits` : null, fetcher);
export const useTransactions = (from: string, to: string) => useSWR<Tx[]>(`/api/transactions?from=${from}&to=${to}`, fetcher);

export async function loadSample() {
  await send("POST", "/api/seed");
  await refreshAll();
}
