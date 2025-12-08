// app/api/admin/stats/trends/route.ts
import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

const DAY = 24 * 60 * 60 * 1000

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return false

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  })

  return user?.role === "ADMIN"
}

export async function GET() {
  const ok = await requireAdmin()
  if (!ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const now = Date.now()
  const start = now - 30 * DAY

  // hent profiler oprettet eller opdateret i perioden
  const profiles = await prisma.profile.findMany({
    where: {
      createdAt: { lte: new Date() },
    },
    select: {
      createdAt: true,
      isActive: true,
      updatedAt: true,
    },
  })

  const days: any[] = []

  for (let i = 29; i >= 0; i--) {
    const from = start + i * DAY
    const to = from + DAY

    const created = profiles.filter(
      p => p.createdAt.getTime() >= from && p.createdAt.getTime() < to
    ).length

    const active = profiles.filter(
      p => p.updatedAt.getTime() <= to && p.isActive
    ).length

    const hidden = profiles.filter(
      p => p.updatedAt.getTime() <= to && !p.isActive
    ).length

    days.push({
      date: new Date(from).toLocaleDateString("da-DK", {
        day: "2-digit",
        month: "2-digit",
      }),
      created,
      active,
      hidden,
    })
  }

  return NextResponse.json({ days })
}
