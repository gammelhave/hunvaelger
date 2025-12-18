import { PrismaClient } from "@prisma/client"
import { notFound } from "next/navigation"

const prisma = new PrismaClient()

export default async function AdminScansPage({
  searchParams,
}: {
  searchParams?: { profileId?: string }
}) {
  const profileId = searchParams?.profileId
  if (!profileId) return notFound()

  const profile = await prisma.profile.findUnique({ where: { id: profileId } })
  if (!profile) return notFound()

  const scans = await prisma.qrScanEvent.findMany({
    where: { profileId },
    orderBy: { scannedAt: "desc" },
    take: 200,
  })

  return (
    <main className="p-4 md:p-6 space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-semibold">Scans – {profile.name}</h1>
        <a className="text-sm underline" href="/admin/overblik">
          Tilbage
        </a>
      </div>

      {scans.length === 0 && (
        <p className="text-sm text-gray-600">Ingen scans endnu.</p>
      )}

      <div className="space-y-2">
        {scans.map((s) => (
          <div key={s.id} className="border rounded p-3 text-sm space-y-1">
            <div className="text-xs text-gray-500 break-all">
              Token: {s.token}
            </div>
            <div className="text-xs text-gray-500">
              Tid: {new Date(s.scannedAt).toLocaleString("da-DK")}
            </div>
            <div className="text-xs text-gray-500 break-all">
              IP: {s.ip ?? "—"}
            </div>
            <div className="text-xs text-gray-500 break-all">
              UA: {s.userAgent ?? "—"}
            </div>
            <div className="text-xs text-gray-500">
              ScannerUserId: {s.scannerUserId ?? "—"}
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
