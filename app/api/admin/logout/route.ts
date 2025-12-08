// app/api/admin/logout/route.ts
import { NextResponse } from "next/server";
import { destroySession } from "@/lib/auth";

export async function POST() {
  try {
    await destroySession();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Logout error:", err);
    return NextResponse.json(
      { ok: false, error: "Serverfejl" },
      { status: 500 }
    );
  }
}
