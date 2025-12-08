// app/admin/dashboard/page.tsx
import { requireAdmin } from "@/lib/guards"
import AdminStats from "./stats"
import AdminTrends from "./trends"

export default async function AdminDashboardPage() {
  await requireAdmin()

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 sm:p-6">
        <h2 className="text-lg font-semibold">
          Statistik & overblik
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Systemstatus og tidsmæssig udvikling.
        </p>
      </section>

      <AdminStats />
      <AdminTrends />
    </div>
  )
}
