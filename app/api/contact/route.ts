import { NextRequest, NextResponse } from "next/server"
import { PrismaClient, ProfileStatus } from "@prisma/client"
import { cookies } from "next/headers"
import { getToken } from "next-auth/jwt"

const prisma = new PrismaClient()

const COOKIE_NAME = "hv_allowed_profiles"

function readAllowed(cookieValue: string | undefined): string[] {
  if (!cookieValue) return []
  try {
    const arr = JSON.parse(cookieValue)
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { profileId, senderName, senderEmail, message } = body

  if (!profileId || !senderName || !senderEmail || !message) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 })
  }

  // QR-adgang: må kun skrive til profiler der er scannet
  const allowed = readAllowed(cookies().get(COOKIE_NAME)?.value)
  if (!allowed.includes(profileId)) {
    return NextResponse.json({ error: "No access" }, { status: 403 })
  }

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
  })

  if (!profile || profile.status !== ProfileStatus.READY) {
    return NextResponse.json({ error: "Profile unavailable" }, { status: 404 })
  }

  const auth = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })

  const contact = await prisma.contactRequest.create({
    data: {
      profileId,
      senderName,
      senderEmail,
      message,
      senderUserId: auth?.sub ?? null,
    },
  })

  return NextResponse.json({ ok: true, id: contact.id })
}
