"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, CalendarRange, LayoutDashboard, LogOut, PiggyBank, Wallet } from "lucide-react";
import { useMe, send } from "@/lib/client";
import { cn } from "./ui";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/planner", label: "Planner", icon: CalendarRange },
  { href: "/savings", label: "Savings", icon: PiggyBank },
];

const BARE = ["/login", "/register", "/forgot-password", "/reset-password"];

export default function AppShell({ children, signedIn }: { children: React.ReactNode; signedIn: boolean }) {
  const path = usePathname();
  const { data: me } = useMe(signedIn);
  if (!signedIn || BARE.includes(path)) return <>{children}</>;
  async function logout() {
    await send("POST", "/api/auth/logout").catch(() => {});
    window.location.assign("/login");
  }
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <div className="min-h-dvh md:pl-64">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white px-4 py-6 md:flex dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/30">
            <Wallet className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-none">Budget Tracker</p>
            <p className="mt-1 text-xs text-slate-500">Income · Expenses · Savings</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1" aria-label="Main">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={active(href) ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active(href)
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900",
              )}
            >
              <Icon className="size-[18px]" />
              {label}
            </Link>
          ))}
        </nav>
        {me && (
          <div className="flex items-center gap-3 border-t border-slate-200 px-2 pt-4 dark:border-slate-800">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold uppercase dark:bg-slate-800">{me.name[0]}</div>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{me.name}</p><p className="truncate text-xs text-slate-500">{me.email}</p></div>
            <button onClick={logout} aria-label="Sign out" title="Sign out" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><LogOut className="size-4" /></button>
          </div>
        )}
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center gap-2.5 border-b border-slate-200 bg-white/85 px-4 py-3 backdrop-blur md:hidden dark:border-slate-800 dark:bg-slate-950/85">
        <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-600 text-white"><Wallet className="size-4" /></div>
        <span className="flex-1 text-sm font-semibold">Budget Tracker</span>
        {me && <button onClick={logout} aria-label="Sign out" className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><LogOut className="size-4" />Sign out</button>}
      </div>

      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 md:px-8 md:pb-12 md:pt-10">{children}</main>

      {/* Mobile bottom nav */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden dark:border-slate-800 dark:bg-slate-950/95">
        <ul className="grid grid-cols-4">
          {NAV.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={active(href) ? "page" : undefined}
                className={cn("flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium", active(href) ? "text-emerald-600 dark:text-emerald-400" : "text-slate-500")}
              >
                <Icon className="size-5" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
