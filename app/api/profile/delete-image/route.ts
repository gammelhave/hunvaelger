import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  const id = new URL(req.url).searchParams.get("id")
  if (!id) return NextResponse.json({ ok: false }, { status: 400 })

  // Slet kun hvis billedet tilhører brugeren
  await prisma.image.deleteMany({
    where: {
      id,
      profile: { userId: session.user.id },
    },
  })

  return NextResponse.json({ ok: true })
}
