// app/api/admin/login/route.ts
import { NextResponse } from "next/server";
import db from "@/app/lib/db";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: "Manglende email eller kodeord" },
        { status: 400 }
      );
    }

    // Vi bruger User-modellen, hvor admin har role = ADMIN
    const user = await db.user.findUnique({
      where: { email },
    });

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { ok: false, error: "Forkert login" },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "Forkert login" },
        { status: 401 }
      );
    }

    // Opret session + cookie
    await createSession(user.id);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { ok: false, error: "Serverfejl" },
      { status: 500 }
    );
  }
}
