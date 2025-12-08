// app/api/images/reorder/route.ts
import { NextResponse } from "next/server";
import db from "@/app/lib/db";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { ok: false, error: "Ikke autoriseret" },
        { status: 401 }
      );
    }

    const { orderedIds } = await req.json();

    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Mangler orderedIds" },
        { status: 400 }
      );
    }

    // Opdater sortOrder baseret på rækkefølgen
    await Promise.all(
      orderedIds.map((id: string, index: number) =>
        db.image.update({
          where: { id },
          data: { sortOrder: index },
        })
      )
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Fejl i /api/images/reorder:", err);
    return NextResponse.json(
      { ok: false, error: "Serverfejl" },
      { status: 500 }
    );
  }
}
