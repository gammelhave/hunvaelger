// app/admin/profiles/page.tsx
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/guards"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function AdminProfilesPage() {
  await requireAdmin()

  const profiles = await prisma.profile.findMany({
    include: {
      user: {
        select: { email: true },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <main className="space-y-6">
      <section className="rounded-2xl border bg-white p-4 sm:p-6">
        <h2 className="text-lg font-semibold">Profiler</h2>
        <p className="mt-1 text-sm text-slate-500">
          Oversigt over alle profiler i systemet.
        </p>
      </section>

      <p className="text-sm text-slate-600">
        Der er {profiles.length} profil
        {profiles.length === 1 ? "" : "er"} i systemet.
      </p>

      {profiles.length === 0 ? (
        <p className="text-slate-500">Der er endnu ingen profiler.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Navn</th>
                <th className="px-4 py-2 text-left font-medium">Alder</th>
                <th className="px-4 py-2 text-left font-medium">Email</th>
                <th className="px-4 py-2 text-left font-medium">Bio</th>
                <th className="px-4 py-2 text-left font-medium">Detaljer</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((p) => (
                <tr key={p.id} className="border-t hover:bg-slate-50">
                  <td className="px-4 py-2">
                    <Link
                      href={`/admin/profiles/${p.id}`}
                      className="text-pink-600 hover:underline"
                    >
                      {p.name || "–"}
                    </Link>
                  </td>
                  <td className="px-4 py-2">{p.age ?? "–"}</td>
                  <td className="px-4 py-2">
                    {p.user?.email ?? (
                      <span className="text-slate-400">ingen</span>
                    )}
                  </td>
                  <td className="px-4 py-2 max-w-xs truncate">
                    {p.bio || (
                      <span className="text-slate-400">ingen</span>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    <Link
                      href={`/admin/profiles/${p.id}`}
                      className="text-pink-600 hover:underline"
                    >
                      Åbn
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
