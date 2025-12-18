// app/api/profile-images/route.ts
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { put } from "@vercel/blob"

async function requireUserProfile() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) return null

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  })

  if (!profile) return null
  return { session, profile }
}

/**
 * POST – upload nyt billede til nuværende brugers profil
 * forventer formData med 'file'
 */
export async function POST(req: Request) {
  const ctx = await requireUserProfile()
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { profile } = ctx

  const formData = await req.formData()
  const file = formData.get("file")

  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { error: "Mangler billedfil" },
      { status: 400 }
    )
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { error: "BLOB_READ_WRITE_TOKEN mangler i .env" },
      { status: 500 }
    )
  }

  // Upload til Vercel Blob
  const blob = await put(
    `profile-${profile.id}-${Date.now()}`,
    file,
    {
      access: "public",
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }
  )

  // Find næste sortOrder
  const last = await prisma.image.findFirst({
    where: { profileId: profile.id },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  })

  const nextOrder = (last?.sortOrder ?? 0) + 1

  const image = await prisma.image.create({
    data: {
      url: blob.url,
      profileId: profile.id,
      sortOrder: nextOrder,
    },
  })

  return NextResponse.json({ ok: true, image })
}

/**
 * DELETE – slet billede tilhørende nuværende brugers profil
 * /api/profile-images?id=IMAGE_ID
 */
export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")

  if (!id) {
    return NextResponse.json({ error: "Mangler id" }, { status: 400 })
  }

  // Tjek at billedet faktisk tilhører denne brugers profil
  const image = await prisma.image.findUnique({
    where: { id },
    include: {
      profile: {
        select: { userId: true },
      },
    },
  })

  if (!image || image.profile?.userId !== session.user.id) {
    return NextResponse.json({ error: "Ikke tilladt" }, { status: 403 })
  }

  await prisma.image.delete({ where: { id } })

  return NextResponse.json({ ok: true })
}
