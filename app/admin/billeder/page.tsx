// app/admin/billeder/page.tsx
import { requireAdmin } from "@/lib/guards"
import AdminImages from "./AdminImages"

export default async function AdminImagesPage() {
  await requireAdmin()

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 sm:p-6">
        <h2 className="text-lg font-semibold">Admin – Billeder</h2>
        <p className="mt-1 text-sm text-slate-400">
          Gennemse alle profilbilleder. Primært billede vises øverst pr. profil.
        </p>
      </section>

      <AdminImages />
    </div>
  )
}
