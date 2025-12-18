// app/api/images/route.ts
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { put } from "@vercel/blob"

import prisma from "@/lib/prisma"
import { authOptions } from "@/lib/auth"

async function requireAdminApi() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  })

  if (user?.role !== "ADMIN") return null
  return session
}

/**
 * POST – upload nyt profilbillede for den **loggede bruger**
 * Body: multipart/form-data med field "file"
 */
export async function POST(req: Request) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Find bruger + tilhørende profil
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      profile: {
        select: { id: true },
      },
    },
  })

  const profileId = user?.profile?.id

  if (!profileId) {
    return NextResponse.json(
      { error: "Profile not found for user" },
      { status: 400 },
    )
  }

  // Maks 3 billeder pr. profil
  const existingCount = await prisma.image.count({
    where: { profileId },
  })

  if (existingCount >= 3) {
    return NextResponse.json(
      { error: "Du kan maks. uploade 3 billeder." },
      { status: 400 },
    )
  }

  const formData = await req.formData()
  const file = formData.get("file")

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Manglende eller ugyldig fil" },
      { status: 400 },
    )
  }

  // Rens filnavn lidt
  const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_")
  const blobPath = `profiles/${profileId}/${Date.now()}-${safeName}`

  // Upload til Vercel Blob (bruger BLOB_READ_WRITE_TOKEN fra .env)
  const blob = await put(blobPath, file, {
    access: "public",
  })

  // Opret image-record i databasen
  const image = await prisma.image.create({
    data: {
      url: blob.url,
      profileId,
      sortOrder: existingCount,
    },
  })

  return NextResponse.json({ image }, { status: 201 })
}

/**
 * GET – hent alle billeder (ADMIN)
 */
export async function GET() {
  const session = await requireAdminApi()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const images = await prisma.image.findMany({
    include: {
      profile: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: [{ profileId: "asc" }, { sortOrder: "asc" }],
  })

  return NextResponse.json({ images })
}

/**
 * DELETE – slet billede (ADMIN)
 * ?id=IMAGE_ID
 */
export async function DELETE(req: Request) {
  const session = await requireAdminApi()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 })
  }

  await prisma.image.delete({
    where: { id },
  })

  return NextResponse.json({ ok: true })
}
