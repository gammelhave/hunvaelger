// app/api/my-profile/route.ts
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

// Hent nuværende brugers profil (med billeder)
export async function GET() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: {
      images: {
        orderBy: { sortOrder: "asc" },
      },
    },
  })

  if (!profile) {
    return NextResponse.json(
      { error: "Profil ikke fundet" },
      { status: 404 }
    )
  }

  return NextResponse.json({ ok: true, profile })
}

// Opdater nuværende brugers profil (tekstfelter)
export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()

  const { name, age, bio, city, sexualOrientation, showOrientation } = body

  // Simpel validering
  if (!name || !age) {
    return NextResponse.json(
      { error: "Navn og alder er påkrævet" },
      { status: 400 }
    )
  }

  const profile = await prisma.profile.update({
    where: { userId: session.user.id },
    data: {
      name,
      age: Number(age),
      bio,
      city,
      sexualOrientation: sexualOrientation || null,
      showOrientation: Boolean(showOrientation),
    },
    include: {
      images: {
        orderBy: { sortOrder: "asc" },
      },
    },
  })

  return NextResponse.json({ ok: true, profile })
}
