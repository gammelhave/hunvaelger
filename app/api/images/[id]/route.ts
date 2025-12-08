// app/api/images/[id]/route.ts
import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth"

interface RouteParams {
  params: { id: string }
}

export async function DELETE(_req: Request, { params }: RouteParams) {
  const user = await requireAdmin()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = params

  try {
    await prisma.image.delete({
      where: { id },
    })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json(
      { error: "Kunne ikke slette billedet" },
      { status: 400 }
    )
  }
}
