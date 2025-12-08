// app/api/profiles/[id]/route.ts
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

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  })

  // Hent fuld profil
  const profile = await prisma.profile.findUnique({
    where: { id: params.id },
    include: {
      images: { select: { id: true } },
      interests: { select: { interestId: true } },
    },
  })

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 })
  }

  const completeness = calculateCompleteness(profile)

  // Admin må manuelt styre isActive
  if (user?.role === "ADMIN") {
    const body = await req.json()
    const isActive =
      typeof body.isActive === "boolean"
        ? body.isActive
        : profile.isActive

    await prisma.profile.update({
      where: { id: profile.id },
      data: { isActive },
    })

    return NextResponse.json({ ok: true, isActive })
  }

  // Almindelig bruger: automatisk gate
  const shouldBeActive = completeness >= 60

  if (profile.isActive !== shouldBeActive) {
    await prisma.profile.update({
      where: { id: profile.id },
      data: { isActive: shouldBeActive },
    })
  }

  return NextResponse.json({
    ok: true,
    isActive: shouldBeActive,
    completeness,
  })
}
