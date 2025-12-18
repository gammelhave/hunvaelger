// app/u/[profileId]/page.tsx
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import prisma from "@/lib/prisma"

type PageProps = {
  params: { profileId: string }
}

// Dynamisk title til browser / SEO
export async function generateMetadata(
  { params }: PageProps
): Promise<Metadata> {
  const profile = await prisma.profile.findUnique({
    where: { id: params.profileId },
    select: { name: true, age: true },
  })

  if (!profile) {
    return {
      title: "Profil ikke fundet | HunVælger",
      description: "Den ønskede profil findes ikke.",
    }
  }

  const age = profile.age ? `, ${profile.age}` : ""
  return {
    title: `${profile.name}${age} | HunVælger`,
    description: `Se ${profile.name}${age} sin profil på HunVælger.`,
  }
}

export default async function PublicProfilePage({ params }: PageProps) {
  const { profileId } = params

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: {
      user: {
        select: {
          email: true,
        },
      },
      images: {
        orderBy: { sortOrder: "asc" },
      },
      interests: {
        include: {
          interest: true,
        },
      },
    },
  })

  // Ikke fundet eller deaktiveret → 404 side
  if (!profile || profile.isActive === false) {
    notFound()
  }

  const primaryImage = profile.images[0] ?? null
  const otherImages = profile.images.slice(1)
  const interestNames = profile.interests.map((pi) => pi.interest.name)
  const email = profile.user?.email ?? null

  // Evt. vis seksuel orientering hvis felt + flag er sat
  let orientationLabel: string | null = null
  if (profile.sexualOrientation && profile.showOrientation) {
    switch (profile.sexualOrientation) {
      case "HETERO":
        orientationLabel = "Heteroseksuel"
        break
      case "BI":
        orientationLabel = "Biseksuel"
        break
      case "LESBIAN":
        orientationLabel = "Lesbisk"
        break
      default:
        orientationLabel = null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/60 via-white to-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 sm:py-14 lg:flex-row">
        {/* VENSTRE: Billede + basic info */}
        <section className="w-full lg:w-2/5">
          <div className="overflow-hidden rounded-3xl border border-pink-100 bg-white shadow-sm">
            {primaryImage ? (
              <div className="relative aspect-[4/5] w-full">
                <Image
                  src={primaryImage.url}
                  alt={profile.name}
                  fill
                  className="object-cover"
                  sizes="(min-width: 1024px) 40vw, 100vw"
                />
              </div>
            ) : (
              <div className="flex aspect-[4/5] w-full items-center justify-center bg-pink-50 text-pink-300">
                <span className="text-6xl">💕</span>
              </div>
            )}

            <div className="border-t border-pink-50 px-5 py-4">
              <h1 className="text-xl font-semibold text-gray-900">
                {profile.name}
                {profile.age ? (
                  <span className="ml-1 text-gray-700">· {profile.age}</span>
                ) : null}
              </h1>
              {profile.city && (
                <p className="mt-1 text-sm text-gray-600">{profile.city}</p>
              )}

              {orientationLabel && (
                <p className="mt-2 inline-flex items-center rounded-full bg-pink-50 px-3 py-1 text-xs font-medium text-pink-700">
                  {orientationLabel}
                </p>
              )}
            </div>
          </div>

          {/* Små thumbnails hvis flere billeder */}
          {otherImages.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-3">
              {otherImages.map((img) => (
                <div
                  key={img.id}
                  className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-pink-100 bg-pink-50"
                >
                  <Image
                    src={img.url}
                    alt={profile.name}
                    fill
                    className="object-cover"
                    sizes="(min-width: 1024px) 12vw, 33vw"
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* HØJRE: Tekst, interesser, kontakt */}
        <section className="w-full lg:w-3/5">
          {/* Intro / bio */}
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-pink-100/70 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-pink-500">
              Profil
            </p>

            <h2 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
              Lidt om {profile.name}
            </h2>

            <p className="mt-3 whitespace-pre-line text-sm text-gray-700 sm:text-base">
              {profile.bio && profile.bio.trim().length > 0
                ? profile.bio
                : `${profile.name} har endnu ikke skrevet en længere tekst om sig selv.`}
            </p>

            {/* Interesser */}
            {interestNames.length > 0 && (
              <div className="mt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Interesser
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {interestNames.map((name) => (
                    <span
                      key={name}
                      className="inline-flex items-center rounded-full bg-pink-50 px-3 py-1 text-xs font-medium text-pink-700"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Kontakt-kort */}
          <div className="mt-5 rounded-3xl border border-pink-100 bg-gradient-to-r from-pink-50/80 via-white to-rose-50/70 p-5 shadow-sm sm:p-6">
            <h3 className="text-sm font-semibold text-gray-900">
              Kunne du tænke dig at sige hej?
            </h3>
            <p className="mt-2 text-sm text-gray-700">
              Denne side er lavet til dig, der har fået vist denne profil –
              fx via et kort, et QR-kode klistermærke eller lignende.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {email ? (
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center justify-center rounded-full bg-pink-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-pink-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-2"
                >
                  Skriv en mail til {profile.name}
                </a>
              ) : (
                <p className="text-sm text-gray-600">
                  Kontaktmetoden er endnu ikke sat op.
                </p>
              )}

              <Link
                href="/"
                className="text-sm font-medium text-pink-600 underline-offset-4 hover:underline"
              >
                Til forsiden
              </Link>
            </div>
          </div>

          {/* Lille note i bunden */}
          <p className="mt-4 text-xs text-gray-500">
            HunVælger beskytter dine data. Hvis du mener, at denne profil skal
            fjernes eller ændres, så kontakt os via{" "}
            <Link
              href="/kontakt"
              className="font-medium text-pink-600 underline-offset-4 hover:underline"
            >
              kontaktformularen
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  )
}
