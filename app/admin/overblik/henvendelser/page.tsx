import { PrismaClient } from "@prisma/client"
import { notFound } from "next/navigation"

const prisma = new PrismaClient()

export default async function AdminContactsPage({
  searchParams,
}: {
  searchParams?: { profileId?: string }
}) {
  const profileId = searchParams?.profileId
  if (!profileId) return notFound()

  const profile = await prisma.profile.findUnique({ where: { id: profileId } })
  if (!profile) return notFound()

  const messages = await prisma.contactRequest.findMany({
    where: { profileId },
    orderBy: { createdAt: "desc" },
    take: 200,
  })

  return (
    <main className="p-4 md:p-6 space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-semibold">
          Henvendelser – {profile.name}
        </h1>
        <a className="text-sm underline" href="/admin/overblik">
          Tilbage
        </a>
      </div>

      {messages.length === 0 && (
        <p className="text-sm text-gray-600">Ingen henvendelser endnu.</p>
      )}

      <div className="space-y-2">
        {messages.map((m) => (
          <div key={m.id} className="border rounded p-3 space-y-1">
            <div className="text-sm font-medium">{m.senderName}</div>
            <div className="text-xs text-gray-500 break-all">{m.senderEmail}</div>
            <div className="text-sm whitespace-pre-wrap mt-2">{m.message}</div>
            <div className="text-xs text-gray-400 mt-2">
              {new Date(m.createdAt).toLocaleString("da-DK")} · senderUserId:{" "}
              {m.senderUserId ?? "—"}
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
