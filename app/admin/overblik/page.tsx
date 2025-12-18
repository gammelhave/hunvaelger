import { PrismaClient } from "@prisma/client"
import AdminToggleButtons from "./AdminToggleButtons"

const prisma = new PrismaClient()

export default async function AdminOverviewPage() {
  const profiles = await prisma.profile.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      qrToken: true,
      _count: {
        select: {
          contacts: true,
          qrScans: true,
          images: true,
        },
      },
    },
  })

  return (
    <main className="p-4 md:p-6 space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl md:text-2xl font-semibold">Admin overblik</h1>
        <a className="text-sm underline" href="/admin/profiles">
          Profiler (status)
        </a>
      </div>

      <div className="space-y-2">
        {profiles.map((p) => {
          const scanUrl = p.qrToken?.token ? `/scan/${p.qrToken.token}` : null
          const printHref = p.qrToken?.token
            ? `/admin/qr/print?token=${p.qrToken.token}`
            : null

          return (
            <div key={p.id} className="border rounded p-3 space-y-2">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-medium">
                    {p.name}, {p.age}{" "}
                    <span className="text-xs text-gray-500">({p.status})</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {p.city ?? "—"} · {p._count.images} billeder
                  </div>
                </div>

                <div className="text-right text-xs text-gray-500">
                  <div>Scans: {p._count.qrScans}</div>
                  <div>Henv.: {p._count.contacts}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                <a className="text-sm underline" href={`/admin/profiles/${p.id}`}>
                  Rediger profil
                </a>

                <a className="text-sm underline" href={`/u/${p.id}`}>
                  Se som admin
                </a>

                <a
                  className="text-sm underline"
                  href={printHref ?? "#"}
                  style={{
                    opacity: printHref ? 1 : 0.4,
                    pointerEvents: printHref ? "auto" : "none",
                  }}
                >
                  Print QR
                </a>

                {scanUrl && (
                  <span className="text-xs text-gray-500 break-all">
                    {scanUrl}
                  </span>
                )}
              </div>

              {/* Eksisterende knapper/links */}
              <div className="flex flex-wrap gap-2">
                <form
                  action={`/admin/overblik/rotate?profileId=${p.id}`}
                  method="post"
                >
                  <button className="px-3 py-1 text-sm border rounded">
                    Opret/rotér QR
                  </button>
                </form>

                <a
                  className="px-3 py-1 text-sm border rounded"
                  href={`/admin/overblik/scans?profileId=${p.id}`}
                >
                  Se scans
                </a>

                <a
                  className="px-3 py-1 text-sm border rounded"
                  href={`/admin/overblik/henvendelser?profileId=${p.id}`}
                >
                  Se henvendelser
                </a>

                {/* ✅ TRIN D6: Toggle knapper (client) */}
                <AdminToggleButtons
                  profileId={p.id}
                  profileStatus={p.status}
                  qrIsActive={p.qrToken?.isActive ?? null}
                />
              </div>
            </div>
          )
        })}
      </div>
    </main>
  )
}
