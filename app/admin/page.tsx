// app/admin/page.tsx
import { requireAdmin } from "@/lib/guards"

export default async function AdminHomePage() {
  // 🔒 ADMIN-LOCK (må IKKE ligge i layout)
  await requireAdmin()

  return (
    <div className="space-y-6">
      {/* Velkomst */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 sm:p-6">
        <h2 className="text-lg font-semibold">Velkommen til admin</h2>
        <p className="mt-1 text-sm text-slate-400">
          Her kan du håndtere billeder, profiler og andre administrative
          funktioner for HunVælger.
        </p>
      </section>

      {/* Hurtige genveje */}
      <section className="grid gap-4 sm:grid-cols-2">
        <a
          href="/admin/billeder"
          className="flex flex-col rounded-2xl border border-pink-500/40 bg-pink-500/10 p-4 transition hover:bg-pink-500/20"
        >
          <span className="text-sm font-medium text-pink-100">
            Rediger billeder
          </span>
          <span className="mt-1 text-xs text-pink-100/80">
            Tilføj, slet og organiser profilbilleder.
          </span>
        </a>

        <a
          href="/admin/profiles"
          className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/40 p-4 transition hover:bg-slate-900"
        >
          <span className="text-sm font-medium">
            Administrer profiler
          </span>
          <span className="mt-1 text-xs text-slate-400">
            Se og administrér oprettede profiler.
          </span>
        </a>

        <a
          href="/p"
          className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/40 p-4 transition hover:bg-slate-900"
        >
          <span className="text-sm font-medium">
            Se offentlige profiler
          </span>
          <span className="mt-1 text-xs text-slate-400">
            Åbner den side brugerne ser.
          </span>
        </a>
      </section>
    </div>
  )
}
