// app/api/signup/route.ts
import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(req: Request) {
  try {
    const {
      email,
      password,
      name,
      age,
      bio,
      sexualOrientation,
      showOrientation,
    } = await req.json()

    const hashedPassword = await bcrypt.hash(password, 10)

    // Opret USER + PROFILE
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role: "USER",
        profile: {
          create: {
            name,
            age,
            bio,
            sexualOrientation,
            showOrientation,
          },
        },
      },
      include: {
        profile: true,
      },
    })

    return NextResponse.json({ ok: true, user }, { status: 201 })
  } catch (err) {
    console.error("SIGNUP ERROR", err)
    return NextResponse.json(
      { error: "Kunne ikke oprette bruger" },
      { status: 500 }
    )
  }
}
