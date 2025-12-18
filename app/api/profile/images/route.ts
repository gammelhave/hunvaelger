// app/api/profile/images/route.ts
import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { url, profileId } = await req.json()
  if (!url || !profileId) {
    return NextResponse.json({ error: "Missing data" }, { status: 400 })
  }

  const count = await prisma.image.count({ where: { profileId } })
  if (count >= 3) {
    return NextResponse.json({ error: "Max 3 billeder" }, { status: 400 })
  }

  const image = await prisma.image.create({
    data: {
      url,
      profileId,
      sortOrder: count
    }
  })

  return NextResponse.json({ ok: true, image })
}
