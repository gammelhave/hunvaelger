import { NextRequest, NextResponse } from "next/server"
import { PrismaClient, ProfileStatus } from "@prisma/client"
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

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
  })

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 })
  }

  const nextStatus =
    profile.status === ProfileStatus.HIDDEN
      ? ProfileStatus.READY
      : ProfileStatus.HIDDEN

  await prisma.profile.update({
    where: { id: profileId },
    data: { status: nextStatus },
  })

  return NextResponse.json({ ok: true, status: nextStatus })
}
