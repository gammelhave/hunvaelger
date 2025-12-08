// app/api/interests/[id]/archive/route.ts
import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params

  try {
    const updated = await prisma.interest.update({
      where: { id },
      data: {
        status: "archived",
        handledAt: new Date(), // bevar tidspunkt for “færdig”
      },
    })

    return NextResponse.json({ ok: true, interest: updated })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { ok: false, error: "Update failed" },
      { status: 500 }
    )
  }
}
