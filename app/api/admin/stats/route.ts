// app/api/admin/stats/route.ts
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

function completeness(profile: any) {
  const checks = [
    !!profile.name,
    !!profile.age,
    !!profile.bio,
    !!profile.city,
    !!profile.sexualOrientation,
    profile.images.length > 0,
    profile.interests.length > 0,
  ]
  return Math.round(
    (checks.filter(Boolean).length / checks.length) * 100
  )
}

export async function GET() {
  const ok = await requireAdmin()
  if (!ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const now = Date.now()

  const profiles = await prisma.profile.findMany({
    include: {
      images: true,
      interests: true,
    },
  })

  const total = profiles.length
  const active = profiles.filter(p => p.isActive).length
  const hidden = total - active
  const dead = profiles.filter(
    p => now - p.updatedAt.getTime() >= 180 * DAY
  ).length

  const created7 = profiles.filter(
    p => now - p.createdAt.getTime() <= 7 * DAY
  ).length

  const created30 = profiles.filter(
    p => now - p.createdAt.getTime() <= 30 * DAY
  ).length

  const avgCompleteness =
    profiles.reduce((sum, p) => sum + completeness(p), 0) /
    (total || 1)

  const readyProfiles = profiles.filter(
    p => completeness(p) >= 60
  ).length

  return NextResponse.json({
    total,
    active,
    hidden,
    dead,
    created7,
    created30,
    readyProfiles,
    avgCompleteness: Math.round(avgCompleteness),
  })
}
