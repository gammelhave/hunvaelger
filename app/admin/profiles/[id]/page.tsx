// app/admin/profiles/[id]/page.tsx
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ProfileStatus } from "@prisma/client"
import DeleteProfileButton from "./DeleteProfileButton"

export const dynamic = "force-dynamic"

interface Props {
  params: { id: string }
}

// Helper: profil-completeness
function calculateProfileCompleteness(profile: {
  name: string
  age: number
  bio: string | null
  sexualOrientation: string | null
  images: { id: string }[]
  interests: { interestId: string }[]
}) {
  const checks = [
    { key: "name", label: "Navn udfyldt", done: !!profile.name },
    { key: "age", label: "Alder sat", done: !!profile.age },
    { key: "bio", label: "Profiltekst (bio)", done: !!profile.bio },
    {
      key: "images",
      label: "Mindst ét profilbillede",
      done: profile.images.length > 0,
    },
    {
      key: "interests",
      label: "Mindst én interesse valgt",
      done: profile.interests.length > 0,
    },
    {
      key: "orientation",
      label: "Seksuel orientering valgt",
      done: !!profile.sexualOrientation,
    },
  ]

  const total = checks.length
  const completed = checks.filter((c) => c.done).length
  const percentage = Math.round((completed / total) * 100)

  return { checks, total, completed, percentage }
}

export default async function AdminProfileDetailPage({ params }: Props) {
  const profile = await prisma.profile.findUnique({
    where: { id: params.id },
    include: {
      user: {
        select: {
          email: true,
          role: true,
        },
      },
      images: {
        select: { id: true },
      },
      interests: {
        select: {
          interestId: true,
          interest: { select: { name: true } },
        },
      },
    },
  })

  if (!profile) notFound()

  const { checks, completed, total, percentage } =
    calculateProfileCompleteness({
      name: profile.name,
      age: profile.age,
      bio: profile.bio,
      sexualOrientation: profile.sexualOrientation,
      images: profile.images,
      interests: profile.interests,
    })

  const isActive = profile.status === ProfileStatus.READY

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Profil-detaljer
            </h1>
            <p className="text-sm text-slate-500">
              Admin-oversigt for én profil
            </p>
          </div>

          <Link
            href="/admin/profiles"
            className="rounded-full border bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            ← Tilbage
          </Link>
        </div>

        {/* Completeness */}
        <section className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Profil-completeness</h2>
              <p className="text-sm text-slate-500">
                {completed === total
                  ? "Profilen er helt udfyldt"
                  : "Overblik over manglende felter"}
              </p>
            </div>

            <div className="text-right">
              <div className="text-2xl font-bold text-pink-600">
                {percentage}%
              </div>
              <div className="text-xs text-slate-500">
                {completed} / {total}
              </div>
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-pink-500 transition-all"
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {checks.map((c) => (
              <div key={c.key} className="flex items-center gap-2 text-sm">
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                    c.done
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {c.done ? "✓" : "•"}
                </span>
                <span
                  className={c.done ? "line-through text-slate-400" : ""}
                >
                  {c.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Info */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-2">
            <h2 className="font-semibold">Profil</h2>
            <dl className="text-sm space-y-1">
              <div className="flex justify-between">
                <dt className="text-slate-500">Navn</dt>
                <dd className="font-medium">{profile.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Alder</dt>
                <dd className="font-medium">{profile.age}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">By</dt>
                <dd className="font-medium">{profile.city || "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Status</dt>
                <dd>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      isActive
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {isActive ? "Aktiv" : "Skjult"}
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm space-y-2">
            <h2 className="font-semibold">Bruger</h2>
            <dl className="text-sm space-y-1">
              <div className="flex justify-between">
                <dt className="text-slate-500">Email</dt>
                <dd className="font-medium">
                  {profile.user?.email || "—"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Rolle</dt>
                <dd className="font-medium">
                  {profile.user?.role || "USER"}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Bio + actions */}
        <section className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
          <h2 className="font-semibold">Profiltekst</h2>
          <p className="whitespace-pre-wrap text-sm text-slate-700">
            {profile.bio || "Ingen profiltekst"}
          </p>

          <div className="pt-4 flex gap-3">
            <DeleteProfileButton id={profile.id} name={profile.name} />
          </div>
        </section>
      </div>
    </main>
  )
}
