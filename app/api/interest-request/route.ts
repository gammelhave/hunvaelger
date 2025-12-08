import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { put } from "@vercel/blob"

const prisma = new PrismaClient()
export const runtime = "nodejs"

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()

    const profileId = formData.get("profileId") as string | null
    const name = formData.get("name")?.toString() || null
    const contact = formData.get("contact")?.toString() || null
    const message = formData.get("message")?.toString() || null
    const file = formData.get("image") as File | null

    if (!profileId || !contact) {
      return NextResponse.json(
        { ok: false, error: "Manglende profil eller kontaktinformation" },
        { status: 400 }
      )
    }

    let imageUrl: string | null = null

    // Upload billede hvis valgt
    if (file && file.size > 0) {
      if (file.size > 2 * 1024 * 1024) {
        return NextResponse.json(
          { ok: false, error: "Billedet må maks være 2MB" },
          { status: 400 }
        )
      }

      const ext = file.name.split(".").pop() || "jpg"

      const blob = await put(
        `interest-${profileId}-${Date.now()}.${ext}`,
        file,
        { access: "public" }
      )

      imageUrl = blob.url
    }

    // ✅ Matcher nu din Prisma-model
    const interest = await prisma.interest.create({
      data: {
        profileId,
        guestId: `guest_${Date.now()}`,
        guestName: name,
        contactInfo: contact,
        message: message,
        guestImage: imageUrl,
      },
    })

    return NextResponse.json({ ok: true, id: interest.id })
  } catch (err: any) {
    console.error("🔥 Interesse-fejl:", err)

    return NextResponse.json(
      {
        ok: false,
        error: err?.message || "Serverfejl ved oprettelse af interesse",
      },
      { status: 500 }
    )
  }
}
