// app/admin/page.tsx
import { requireAdmin } from "@/lib/guards";

export default async function AdminHomePage() {
  // Sørg for at kun admin kan se denne side
  await requireAdmin();

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          Velkommen til admin
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Her kan du håndtere billeder, profiler og andre administrative
          funktioner for HunVælger.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <a
          href="/admin/billeder"
          className="flex flex-col rounded-2xl border border-pink-200 bg-pink-50 p-4 transition hover:bg-pink-100"
        >
          <span className="text-sm font-medium text-pink-700">
            Rediger billeder
          </span>
          <span className="mt-1 text-xs text-pink-700/80">
            Tilføj, slet og organiser profilbilleder.
          </span>
        </a>

        <a
          href="/admin/profiles"
          className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 transition hover:bg-slate-50"
        >
          <span className="text-sm font-medium text-slate-900">
            Administrér profiler
          </span>
          <span className="mt-1 text-xs text-slate-500">
            Få overblik over aktive og skjulte profiler.
          </span>
        </a>
      </section>
    </div>
  );
}
