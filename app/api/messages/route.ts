// app/api/messages/route.ts
import { NextResponse } from "next/server";
import prisma from "@/app/lib/db";

export async function POST(req: Request) {
  try {
    const { profileId, senderName, senderEmail, text } = await req.json();

    if (!profileId || !text || typeof text !== "string") {
      return NextResponse.json(
        { ok: false, message: "Manglende profil eller tekst." },
        { status: 400 }
      );
    }

    const cleanText = text.trim();
    if (!cleanText) {
      return NextResponse.json(
        { ok: false, message: "Beskeden må ikke være tom." },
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
        { ok: false, message: "Profil findes ikke." },
        { status: 404 }
      );
    }

    await prisma.message.create({
      data: {
        profileId,
        text: cleanText.slice(0, 1000),
        senderName:
          typeof senderName === "string" && senderName.trim()
            ? senderName.trim().slice(0, 200)
            : null,
        senderEmail:
          typeof senderEmail === "string" && senderEmail.trim()
            ? senderEmail.trim().slice(0, 200)
            : null,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/messages error", err);
    return NextResponse.json(
      { ok: false, message: "Serverfejl. Prøv igen senere." },
      { status: 500 }
    );
  }
}
