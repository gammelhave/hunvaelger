import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import crypto from "crypto"

const prisma = new PrismaClient()

function newToken() {
  return crypto.randomBytes(24).toString("base64url")
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)

  // 🔐 ADMIN check (robust)
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const url = new URL(req.url)
  const profileId = url.searchParams.get("profileId")

  if (!profileId) {
    return NextResponse.json({ error: "Missing profileId" }, { status: 400 })
  }

  await prisma.profileQrToken.upsert({
    where: { profileId },
    update: {
      token: newToken(),
      isActive: true,
    },
    create: {
      profileId,
      token: newToken(),
      isActive: true,
    },
  })

  return NextResponse.redirect(new URL("/admin/overblik", req.url))
}
