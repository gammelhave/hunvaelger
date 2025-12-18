import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { put } from "@vercel/blob"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  const form = await req.formData()
  const file = form.get("file") as File
  if (!file) return NextResponse.json({ ok: false }, { status: 400 })

  // Upload til Vercel Blob
  const uploaded = await put(`profile-${Date.now()}.jpg`, file, {
    access: "public",
  })

  // Gem i database
  const image = await prisma.image.create({
    data: {
      url: uploaded.url,
      profile: {
        connect: { userId: session.user.id },
      },
    },
  })

  return NextResponse.json({ ok: true, image })
}
