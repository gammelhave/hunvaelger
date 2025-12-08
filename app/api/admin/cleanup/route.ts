// app/api/admin/cleanup/route.ts
import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

const DAYS_90 = 90 * 24 * 60 * 60 * 1000
const DAYS_180 = 180 * 24 * 60 * 60 * 1000

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return false

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  })

  return user?.role === "ADMIN"
}

export async function POST() {
  const isAdmin = await requireAdmin()
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const now = Date.now()

  const profiles = await prisma.profile.findMany({
    select: {
      id: true,
      updatedAt: true,
      isActive: true,
    },
  })

  let hidden = 0
  let markedDead = 0

  for (const p of profiles) {
    const age = now - p.updatedAt.getTime()

    // 🔴 Over 180 dage → markeres som død (stadig ikke slettet)
    if (age > DAYS_180) {
      markedDead++
      continue
    }

    // 🟡 Over 90 dage → skjules
    if (age > DAYS_90 && p.isActive) {
      await prisma.profile.update({
        where: { id: p.id },
        data: { isActive: false },
      })
      hidden++
    }
  }

  return NextResponse.json({
    ok: true,
    hidden,
    markedDead,
  })
}
