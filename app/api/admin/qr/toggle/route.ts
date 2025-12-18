import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { profileId } = await req.json()
  if (!profileId) {
    return NextResponse.json({ error: "Missing profileId" }, { status: 400 })
  }

  const qr = await prisma.profileQrToken.findUnique({
    where: { profileId },
  })

  if (!qr) {
    return NextResponse.json({ error: "QR not found" }, { status: 404 })
  }

  await prisma.profileQrToken.update({
    where: { profileId },
    data: { isActive: !qr.isActive },
  })

  return NextResponse.json({ ok: true, isActive: !qr.isActive })
}
