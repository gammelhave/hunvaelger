// app/admin/layout.tsx
import type { ReactNode } from "react";
import Link from "next/link";

export const metadata = {
  title: "HunVælger – Admin",
  description: "Adminområde til håndtering af profiler, interesser og billeder.",
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold tracking-wide text-pink-500">
              HUNVÆLGER
            </span>
            <span className="text-xs uppercase tracking-wide text-slate-500">
              Admin
            </span>
          </div>

          <nav className="flex gap-4 text-sm">
            <Link
              href="/admin/profiles"
              className="text-slate-600 hover:text-pink-500"
            >
              Profiler
            </Link>
            <Link
              href="/admin/interesser"
              className="text-slate-600 hover:text-pink-500"
            >
              Interesser
            </Link>
            <Link
              href="/admin/billeder"
              className="text-slate-600 hover:text-pink-500"
            >
              Billeder
            </Link>
            <Link
              href="/admin/login"
              className="text-slate-500 hover:text-pink-500"
            >
              Login
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
