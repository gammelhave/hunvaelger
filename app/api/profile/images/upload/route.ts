import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
  if (!token || token.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const { profileId, url } = body as { profileId: string; url: string }

  if (!profileId || !url) {
    return NextResponse.json({ error: "Missing data" }, { status: 400 })
  }

  const count = await prisma.image.count({ where: { profileId } })
  if (count >= 3) {
    return NextResponse.json({ error: "Max 3 images" }, { status: 400 })
  }

  const image = await prisma.image.create({
    data: {
      profileId,
      url,
      sortOrder: count,
    },
  })

  return NextResponse.json({ ok: true, image })
}
