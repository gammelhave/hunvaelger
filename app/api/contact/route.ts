// app/api/contact/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);

    if (!body) {
      return NextResponse.json(
        { ok: false, message: "Ugyldigt request-body" },
        { status: 400 }
      );
    }

    const { profileId, senderName, senderEmail, message } = body;

    if (!profileId || typeof profileId !== "string") {
      return NextResponse.json(
        { ok: false, message: "Manglende profil-id" },
        { status: 400 }
      );
    }

    if (!message || typeof message !== "string" || message.trim().length < 5) {
      return NextResponse.json(
        { ok: false, message: "Skriv en lidt længere besked" },
        { status: 400 }
      );
    }

    // Tjek at profilen findes
    const profile = await prisma.profile.findUnique({
      where: { id: profileId },
      select: { id: true },
    });

    if (!profile) {
      return NextResponse.json(
        { ok: false, message: "Profil ikke fundet" },
        { status: 404 }
      );
    }

    await prisma.message.create({
      data: {
        profileId: profile.id,
        senderName: senderName ? String(senderName).trim() : null,
        senderEmail: senderEmail ? String(senderEmail).trim() : null,
        text: String(message).trim(),
      },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err: any) {
    console.error("KONTAKT FEJL:", err);
    return NextResponse.json(
      {
        ok: false,
        message: "Der skete en fejl på serveren",
        detail: err?.message ?? String(err),
      },
      { status: 500 }
    );
  }
}
