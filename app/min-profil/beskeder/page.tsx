import { PrismaClient } from "@prisma/client"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { notFound } from "next/navigation"

const prisma = new PrismaClient()

export default async function MyMessagesPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return notFound()

  const profile = await prisma.profile.findFirst({
    where: { userId: session.user.id },
  })

  if (!profile) return notFound()

  const messages = await prisma.contactRequest.findMany({
    where: { profileId: profile.id },
    orderBy: { createdAt: "desc" },
  })

  return (
    <main className="p-4 space-y-4">
      <h1 className="text-xl font-semibold">Henvendelser</h1>

      {messages.length === 0 && (
        <p className="text-sm text-gray-600">Ingen henvendelser endnu.</p>
      )}

      {messages.map((m) => (
        <div key={m.id} className="border rounded p-3 space-y-1">
          <div className="text-sm font-medium">{m.senderName}</div>
          <div className="text-xs text-gray-500">{m.senderEmail}</div>
          <div className="text-sm whitespace-pre-wrap mt-2">{m.message}</div>
          <div className="text-xs text-gray-400 mt-1">
            {new Date(m.createdAt).toLocaleString("da-DK")}
          </div>
        </div>
      ))}
    </main>
  )
}
