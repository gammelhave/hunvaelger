// app/min-profil/interesser/[interestId]/page.tsx
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import MarkHandledButton from "./MarkHandledButton"

type PageProps = {
  params: {
    interestId: string
  }
}

export const metadata = {
  title: "Interesse – HunVælger",
}

export default async function InterestDetailPage({ params }: PageProps) {
  const session = await getServerSession(authOptions)
  const userEmail = session?.user?.email
  if (!userEmail) notFound()

  // 1) Find bruger via email
  const user = await prisma.user.findFirst({
    where: { email: userEmail },
    select: { id: true },
  })
  if (!user) notFound()

  // 2) Find kvindens profil
  const profile = await prisma.profile.findFirst({
    where: { ownerId: user.id },
    select: { id: true, name: true },
  })
  if (!profile) notFound()

  // 3) Find den specifikke interesse
  const interest = await prisma.interest.findFirst({
    where: {
      id: params.interestId,
      profileId: profile.id,
    },
  })

  if (!interest) notFound()

  const createdAt = new Intl.DateTimeFormat("da-DK", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(interest.createdAt)

  const handledAtFormatted =
    interest.handledAt &&
    new Intl.DateTimeFormat("da-DK", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(interest.handledAt)

  return (
    <main className="max-w-3xl mx-auto py-12 px-4">
      <Link
        href="/min-profil/interesser"
        className="text-sm text-pink-600 hover:underline"
      >
        ← Tilbage til mine interesser
      </Link>

      <h1 className="text-2xl font-semibold mt-4 mb-2">
        Henvendelse fra {interest.guestName || "en interesseret mand"}
      </h1>

      <p className="text-sm text-gray-600 mb-2">Modtaget: {createdAt}</p>

      <p className="text-sm mb-6">
        Status:{" "}
        {interest.handled ? (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Håndteret{handledAtFormatted ? ` (${handledAtFormatted})` : ""}
          </span>
        ) : (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            Ny / ikke håndteret
          </span>
        )}
      </p>

      <section className="rounded-xl border border-pink-100 bg-white/80 p-6 shadow-sm space-y-4">
        <div>
          <h2 className="font-semibold mb-1">Navn</h2>
          <p>{interest.guestName || "Ikke angivet"}</p>
        </div>

        <div>
          <h2 className="font-semibold mb-1">Hvordan kan du kontakte ham?</h2>
          <p>{interest.guestContact || "Ikke angivet"}</p>
        </div>

        <div>
          <h2 className="font-semibold mb-1">Kort besked fra ham</h2>
          <p>{interest.guestMessage || "Han har ikke skrevet en besked."}</p>
        </div>

        {interest.guestImageUrl && (
          <div>
            <h2 className="font-semibold mb-2">Billede af ham</h2>
            <div className="relative w-40 h-40 rounded-full overflow-hidden border border-pink-200">
              <Image
                src={interest.guestImageUrl}
                alt={`Billede af ${interest.guestName || "gæst"}`}
                fill
                className="object-cover"
              />
            </div>
          </div>
        )}
      </section>

      {/* Knap til at markere som håndteret */}
      <MarkHandledButton
        interestId={interest.id}
        initialHandled={interest.handled}
      />
    </main>
  )
}
