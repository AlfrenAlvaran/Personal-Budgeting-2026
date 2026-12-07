import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { cookies } from "next/headers";
import AppShell from "@/components/AppShell";
import { COOKIE, verifyToken } from "@/lib/session";

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };

export const metadata: Metadata = {
  title: "Budget Tracker",
  description: "Track daily and monthly income, expenses and savings goals.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const signedIn = !!(await verifyToken((await cookies()).get(COOKIE)?.value));
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full"><AppShell signedIn={signedIn}>{children}</AppShell></body>
    </html>
  );
}
