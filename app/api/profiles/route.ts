// app/api/admin/profiles/route.ts
import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

function calculateCompleteness(profile: {
  name: string
  age: number
  bio: string | null
  city: string | null
  sexualOrientation: string | null
  images: { id: string }[]
  interests: { interestId: string }[]
}) {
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

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  })

  if (user?.role !== "ADMIN") return null
  return session
}

export async function GET() {
  const session = await requireAdmin()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const profiles = await prisma.profile.findMany({
    where: {
      OR: [
        { isActive: false },
      ],
    },
    include: {
      images: { select: { id: true } },
      interests: { select: { interestId: true } },
    },
    orderBy: {
      updatedAt: "desc",
    },
  })

  const result = profiles.map((p) => ({
    id: p.id,
    name: p.name,
    age: p.age,
    isActive: p.isActive,
    completeness: calculateCompleteness(p),
  }))

  return NextResponse.json({ profiles: result })
}
