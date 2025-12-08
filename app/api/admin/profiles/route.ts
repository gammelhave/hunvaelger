// app/api/admin/profiles/route.ts
import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

const DAYS_180 = 180 * 24 * 60 * 60 * 1000

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  })

  return user?.role === "ADMIN" ? session : null
}

export async function GET() {
  const session = await requireAdmin()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const now = Date.now()

  const profiles = await prisma.profile.findMany({
    include: {
      images: { select: { id: true } },
      interests: { select: { interestId: true } },
    },
    orderBy: { updatedAt: "asc" },
  })

  const result = profiles.map((p) => {
    const ageDays = Math.floor(
      (now - p.updatedAt.getTime()) / (1000 * 60 * 60 * 24)
    )

    return {
      id: p.id,
      name: p.name,
      age: p.age,
      isActive: p.isActive,
      ageDays,
      isDead: ageDays >= 180,
    }
  })

  return NextResponse.json({ profiles: result })
}
