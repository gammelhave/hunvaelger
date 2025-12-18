import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { PrismaClient, ProfileStatus } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
  if (!token || token.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { profileId, status } = await req.json() as {
    profileId: string
    status: ProfileStatus
  }

  if (!profileId || !status) {
    return NextResponse.json({ error: "Missing data" }, { status: 400 })
  }

  const profile = await prisma.profile.update({
    where: { id: profileId },
    data: { status },
  })

  return NextResponse.json({ ok: true, profile })
}
