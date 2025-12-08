// app/api/images/route.ts
import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

async function requireAdminApi() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true }
  })

  if (user?.role !== "ADMIN") return null
  return session
}

/**
 * GET – hent alle billeder (admin)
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
          name: true
        }
      }
    },
    orderBy: [
      { profileId: "asc" },
      { sortOrder: "asc" }
    ]
  })

  return NextResponse.json({ images })
}

/**
 * DELETE – slet billede (admin)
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
    where: { id }
  })

  return NextResponse.json({ ok: true })
}
