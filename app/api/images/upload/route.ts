// app/api/images/upload/route.ts
import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Du skal være logget ind." },
        { status: 401 }
      );
    }

    const form = await req.formData();
    const file = form.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "Intet billede modtaget." },
        { status: 400 }
      );
    }

    // Upload til Vercel Blob
    const blob = await put(`profile-${session.user.id}-${Date.now()}`, file, {
      access: "public",
    });

    // Gem i DB
    const image = await prisma.image.create({
      data: {
        url: blob.url,
        profile: {
          connect: { userId: session.user.id },
        },
      },
    });

    return NextResponse.json({ ok: true, image });
  } catch (err) {
    console.error("UPLOAD ERROR:", err);
    return NextResponse.json(
      { error: "Fejl ved upload." },
      { status: 500 }
    );
  }
}
