// app/min-profil/page.tsx
import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

type UserSession = {
  id?: string
  name?: string | null
  email?: string | null
  role?: string | null
}

export const metadata: Metadata = {
  title: "Min profil | HunVælger",
}

export default async function MinProfilPage() {
  const session = await getServerSession(authOptions)

  // Hvis ikke logget ind → send til login
  if (!session || !session.user) {
    redirect("/login?from=/min-profil")
  }

  const user = session.user as UserSession

  if (!user.id) {
    redirect("/login?from=/min-profil")
  }

  // Hent bruger + profil + billeder + interesser
  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: {
      profile: {
        include: {
          images: {
            orderBy: { sortOrder: "asc" },
          },
          interests: {
            include: { interest: true },
          },
        },
      },
    },
  })

  const profile = dbUser?.profile

  const name = profile?.name ?? user.name ?? "Ukendt"
  const email = user.email ?? "—"
  const role = user.role ?? "USER"
  const id = user.id ?? "—"

  const sexualOrientation = profile?.sexualOrientation ?? null
  const showOrientation = profile?.showOrientation ?? false
  const age = profile?.age ?? null
  const city = profile?.city ?? null
  const bio = profile?.bio ?? ""

  const orientationLabel =
    !sexualOrientation || !showOrientation
      ? null
      : sexualOrientation === "HETERO"
      ? "Heteroseksuel"
      : sexualOrientation === "BI"
      ? "Biseksuel"
      : sexualOrientation === "LESBIAN"
      ? "Lesbisk"
      : sexualOrientation

  const interests = profile?.interests.map((pi) => pi.interest.name).sort() ?? []

  const images = profile?.images ?? []

  return (
    <div className="bg-pink-50/40">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
        {/* Sektion label */}
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-pink-500">
          Min profil
        </p>

        {/* Hilsen */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-3 text-3xl font-bold text-gray-900 sm:text-4xl">
            Hej, {name}
            <span className="text-3xl sm:text-4xl">👋</span>
          </h1>

          <Link
            href="/min-profil/rediger"
            className="inline-flex items-center justify-center rounded-full bg-pink-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-pink-600"
          >
            Rediger profil
          </Link>
        </div>

        <p className="mt-3 max-w-2xl text-sm text-gray-600 sm:text-base">
          Her kan du se dine oplysninger, som andre vil kunne se senere.
          Du kan altid ændre dem under{" "}
          <span className="font-semibold">“Rediger profil”</span>.
        </p>

        {/* Hovedkort */}
        <div className="mt-8 rounded-3xl bg-white shadow-sm ring-1 ring-pink-100/70">
          <div className="flex flex-col gap-8 px-6 py-6 sm:px-8 sm:py-8 lg:flex-row lg:items-start lg:justify-between">
            {/* VENSTRE SIDE */}
            <div className="flex-1">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-sm font-semibold tracking-wide text-gray-900">
                  Profiloplysninger
                </h2>
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                  <span className="mr-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Aktiv bruger
                </span>
              </div>

              <dl className="mt-6 grid gap-4 text-sm text-gray-700 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Navn
                  </dt>
                  <dd className="mt-1">{name}</dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Alder
                  </dt>
                  <dd className="mt-1">{age ? `${age} år` : "Ikke angivet"}</dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    By
                  </dt>
                  <dd className="mt-1">{city || "Ikke angivet"}</dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    E-mail
                  </dt>
                  <dd className="mt-1 break-all">{email}</dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Rolle
                  </dt>
                  <dd className="mt-1">
                    <span className="inline-flex rounded-full bg-gray-900 px-3 py-1 text-xs font-semibold text-white">
                      {role}
                    </span>
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Seksuel orientering
                  </dt>
                  <dd className="mt-1">
                    {orientationLabel ?? "Skjult / ikke angivet"}
                  </dd>
                </div>
              </dl>

              {/* Bio */}
              <div className="mt-6">
                <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Om dig
                </dt>
                <dd className="mt-1 text-sm text-gray-700 whitespace-pre-line">
                  {bio && bio.trim().length > 0
                    ? bio
                    : "Du har endnu ikke skrevet en beskrivelse."}
                </dd>
              </div>

              {/* Interesser */}
              <div className="mt-6">
                <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Interesser
                </dt>
                {interests.length === 0 ? (
                  <dd className="mt-1 text-sm text-gray-700">
                    Du har endnu ikke valgt interesser.
                  </dd>
                ) : (
                  <dd className="mt-2 flex flex-wrap gap-2">
                    {interests.map((label) => (
                      <span
                        key={label}
                        className="inline-flex items-center rounded-full bg-pink-50 px-3 py-1 text-xs font-medium text-pink-700 ring-1 ring-pink-100"
                      >
                        {label}
                      </span>
                    ))}
                  </dd>
                )}
              </div>
            </div>

            {/* HØJRE SIDE */}
            <div className="w-full border-t border-pink-50 pt-6 lg:w-72 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              {/* Billeder */}
              <div>
                <h2 className="text-sm font-semibold tracking-wide text-gray-900">
                  Dine billeder
                </h2>
                {images.length === 0 ? (
                  <p className="mt-3 text-sm text-gray-600">
                    Du har endnu ikke tilføjet billeder.
                  </p>
                ) : (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {images.slice(0, 3).map((img) => (
                      <div
                        key={img.id}
                        className="relative aspect-square overflow-hidden rounded-2xl border border-pink-100 bg-pink-50/60"
                      >
                        <img
                          src={img.url}
                          alt="Profilbillede"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Konto-info */}
              <div className="mt-6 border-t border-pink-100 pt-5 text-sm text-gray-700">
                <h2 className="text-sm font-semibold tracking-wide text-gray-900">
                  Konto
                </h2>

                <dl className="mt-4 space-y-4">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Bruger-id
                    </dt>
                    <dd className="mt-1 break-all font-mono text-xs text-gray-800 sm:text-sm">
                      {id}
                    </dd>
                  </div>

                  <div className="text-xs text-gray-600 sm:text-sm">
                    Flere funktioner kommer løbende – fx filtrering, match og præferencer.
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-pink-200 bg-pink-50/60 px-4 py-4 sm:px-6">
          <div className="text-sm text-gray-700">
            Klar til at finpudse din profil?
          </div>
          <Link
            href="/min-profil/rediger"
            className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-pink-600 shadow-sm ring-1 ring-pink-200 hover:bg-pink-50"
          >
            Rediger din profil
          </Link>
        </div>
      </div>
    </div>
  )
}
