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
  const { imageId } = body as { imageId: string }

  if (!imageId) {
    return NextResponse.json({ error: "Missing imageId" }, { status: 400 })
  }

  const image = await prisma.image.findUnique({ where: { id: imageId } })
  if (!image) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  await prisma.image.delete({ where: { id: imageId } })

  // Reorder remaining images
  const remaining = await prisma.image.findMany({
    where: { profileId: image.profileId },
    orderBy: { sortOrder: "asc" },
  })

  await Promise.all(
    remaining.map((img, idx) =>
      prisma.image.update({
        where: { id: img.id },
        data: { sortOrder: idx },
      })
    )
  )

  return NextResponse.json({ ok: true })
}
