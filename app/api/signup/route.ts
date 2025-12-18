// app/api/signup/route.ts
import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const {
      name,
      age,
      bio,
      // orientationLabel, // bruges ikke endnu
      email,
      password,
    } = body

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: "E-mail og adgangskode er påkrævet." },
        { status: 400 }
      )
    }

    // Tjek om brugeren allerede findes
    const existing = await prisma.user.findUnique({
      where: { email },
    })

    if (existing) {
      return NextResponse.json(
        { ok: false, error: "Der findes allerede en bruger med den e-mail." },
        { status: 409 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    // ✅ Opret USER + PROFILE (VIGTIGT: name sættes begge steder)
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role: "USER",
        name: name || null, // ✅ NØGLEN TIL AT STOPPE REDIRECT-LOOP
        profile: {
          create: {
            name,
            age,
            bio,
          },
        },
      },
      include: {
        profile: true,
      },
    })

    return NextResponse.json(
      {
        ok: true,
        user,
        profile: user.profile,
      },
      { status: 201 }
    )
  } catch (err) {
    console.error("SIGNUP ERROR", err)
    return NextResponse.json(
      {
        ok: false,
        error: "Der skete en fejl under oprettelse af profil.",
      },
      { status: 500 }
    )
  }
}
