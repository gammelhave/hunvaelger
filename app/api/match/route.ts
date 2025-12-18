import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { PrismaClient, ProfileStatus } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Find brugerens profil
  const myProfile = await prisma.profile.findFirst({
    where: { userId: token.sub },
    include: { interests: true },
  })

  if (!myProfile) {
    return NextResponse.json({ matches: [] })
  }

  const myInterestIds = myProfile.interests.map((i) => i.interestId)

  if (myInterestIds.length === 0) {
    return NextResponse.json({ matches: [] })
  }

  // Find andre profiler med READY status
  const candidates = await prisma.profile.findMany({
    where: {
      status: ProfileStatus.READY,
      id: { not: myProfile.id },
      interests: {
        some: {
          interestId: { in: myInterestIds },
        },
      },
    },
    include: {
      interests: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
  })

  const matches = candidates
    .map((p) => {
      const shared = p.interests.filter((i) =>
        myInterestIds.includes(i.interestId)
      ).length

      return {
        profileId: p.id,
        name: p.name,
        age: p.age,
        city: p.city,
        image: p.images[0]?.url ?? null,
        score: shared,
      }
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)

  return NextResponse.json({ matches })
}
