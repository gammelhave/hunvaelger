// app/api/interests/route.ts
import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { sendNewInterestEmail } from "@/lib/email"

const prisma = new PrismaClient()

// GET: liste over henvendelser (bruges evt. andre steder, kan også bare returnere tomt)
export async function GET() {
  const interests = await prisma.interest.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      profile: true,
    },
  })

  return NextResponse.json({ ok: true, interests })
}

// POST: opret ny henvendelse
export async function POST(req: Request) {
  try {
    const body = await req.json()

    const {
      profileId,
      guestName,
      guestContact,
      guestMessage,
    }: {
      profileId: string
      guestName?: string
      guestContact?: string
      guestMessage?: string
    } = body

    if (!profileId) {
      return NextResponse.json(
        { ok: false, error: "profileId mangler" },
        { status: 400 }
      )
    }

    // Opret henvendelse i databasen
    const interest = await prisma.interest.create({
      data: {
        profileId,
        status: "new",
        guestName: guestName || "",
        guestContact: guestContact || "",
        guestMessage: guestMessage || "",
      },
      include: {
        profile: true,
      },
    })

    // Forbered link til admin-siden
    const baseUrl =
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
    const adminLink = `${baseUrl}/admin/interesser`

    // Fire-and-forget: vi venter ikke på mailen for at svare klienten
    sendNewInterestEmail({
      to: process.env.ADMIN_EMAIL || "admin@hunvaelger.dk",
      profileName: interest.profile?.name || "Ukendt profil",
      guestName: interest.guestName || "Ukendt gæst",
      guestContact: interest.guestContact,
      guestMessage: interest.guestMessage,
      adminLink,
    }).catch((err) =>
      console.error("[email] Failed to send new interest email", err)
    )

    return NextResponse.json({ ok: true, interest })
  } catch (error) {
    console.error("Error in POST /api/interests:", error)
    return NextResponse.json(
      { ok: false, error: "Serverfejl ved oprettelse af henvendelse" },
      { status: 500 }
    )
  }
}
