// app/min-profil/page.tsx
import prisma from "@/lib/prisma"
import { requireProfile } from "@/lib/guards"
import Link from "next/link"

function calculateCompleteness(profile: {
  name: string
  age: number
  bio: string | null
  city: string | null
  sexualOrientation: string | null
  images: { id: string }[]
  interests: { interestId: string }[]
}) {
  const checks = [
    !!profile.name,
    !!profile.age,
    !!profile.bio,
    !!profile.city,
    !!profile.sexualOrientation,
    profile.images.length > 0,
    profile.interests.length > 0,
  ]

  const done = checks.filter(Boolean).length
  return Math.round((done / checks.length) * 100)
}

export default async function MinProfilPage() {
  const profile = await requireProfile()

  const full = await prisma.profile.findUnique({
    where: { id: profile.id },
    include: {
      images: { select: { id: true } },
      interests: { select: { interestId: true } },
    },
  })

  if (!full) return null

  const completeness = calculateCompleteness(full)
  const isReady = completeness >= 60 && full.isActive

  return (
    <div className="mx-auto max-w-md space-y-6 px-4">
      <h1 className="text-xl font-semibold">Min profil</h1>

      {/* BADGE */}
      {isReady && (
        <div className="rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-3 text-sm">
          ✅ Din profil er markeret som <strong>Klar profil</strong>
        </div>
      )}

      {!isReady && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-sm">
          ⚠️ Din profil er under klargøring og vises ikke offentligt endnu.
        </div>
      )}

      {/* STATUS */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Profilstatus</span>
          <span className="text-sm font-semibold">
            {completeness} %
          </span>
        </div>

        <div className="mt-2 h-2 rounded-full bg-slate-700">
          <div
            className="h-2 rounded-full bg-pink-500"
            style={{ width: `${completeness}%` }}
          />
        </div>
      </section>

      {!isReady && (
        <div className="grid gap-2">
          <Link href="/min-profil/rediger" className="btn">
            ✏️ Rediger profil
          </Link>
          <Link href="/min-profil/billeder" className="btn">
            📸 Billeder
          </Link>
          <Link href="/min-profil/interesser" className="btn">
            ⭐ Interesser
          </Link>
        </div>
      )}
    </div>
  )
}
