// app/min-profil/interesser/page.tsx
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import React from "react"

// ---------- Server action: markér som håndteret ----------
export async function markInterestHandled(formData: FormData) {
  "use server"

  const interestId = formData.get("interestId")?.toString()
  if (!interestId) return

  // Sæt handledAt, så den flyttes ned i "Tidligere henvendelser"
  await prisma.interest.update({
    where: { id: interestId },
    data: { handledAt: new Date() },
  })

  // Opdater siden
  revalidatePath("/min-profil/interesser")
}

// ---------- Hjælper til at formatere dato ----------
function formatDateTime(date: Date) {
  return date.toLocaleString("da-DK", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

// ---------- Side-komponent ----------
export default async function MyInterestsPage() {
  const session = await getServerSession(authOptions)

  if (!session || !session.user?.email) {
    // Hvis man ikke er logget ind, sendes man til login
    redirect("/api/auth/signin")
  }

  const userEmail = session.user.email

  // 1) Find brugeren via e-mail
  const user = await prisma.user.findFirst({
    where: { email: userEmail },
    select: { id: true },
  })

  if (!user) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-semibold mb-4">Mine interesser</h1>
        <p>Vi kunne ikke finde en bruger tilknyttet din konto.</p>
      </main>
    )
  }

  // 2) Find hendes profil via ownerId
  const profile = await prisma.profile.findFirst({
    where: { ownerId: user.id },
    select: { id: true },
  })

  if (!profile) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-semibold mb-4">Mine interesser</h1>
        <p>
          Du har endnu ikke en offentlig profil, så der kan ikke modtages
          henvendelser endnu.
        </p>
      </main>
    )
  }

  // 3) Find alle interesser tilknyttet denne profil
  const interests = await prisma.interest.findMany({
    where: { profileId: profile.id },
    orderBy: { createdAt: "desc" },
  })

  const newInterests = interests.filter((i) => !i.handledAt)
  const handledInterests = interests.filter((i) => i.handledAt)

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-semibold mb-2">Mine interesser</h1>
      <p className="text-sm text-gray-600 mb-8">
        Her kan du se en oversigt over de mænd, der har sendt en henvendelse
        til din profil. Det er kun dig, der kan se denne liste.
      </p>

      {/* Nye henvendelser */}
      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Nye henvendelser</h2>

        {newInterests.length === 0 ? (
          <p className="text-sm text-gray-600">
            Du har ingen nye henvendelser lige nu.
          </p>
        ) : (
          <div className="space-y-4">
            {newInterests.map((interest) => (
              <article
                key={interest.id}
                className="border border-pink-100 rounded-xl p-4 bg-white shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-lg">
                      {interest.guestName || "Ukendt navn"}
                    </h3>

                    <p className="mt-2 text-sm font-medium">
                      Kontaktoplysninger:
                    </p>
                    <p className="text-sm text-gray-700">
                      {interest.contactInfo && interest.contactInfo.trim() !== ""
                        ? interest.contactInfo
                        : "—"}
                    </p>

                    <p className="mt-2 text-sm font-medium">Besked:</p>
                    <p className="text-sm text-gray-700 whitespace-pre-line">
                      {interest.message && interest.message.trim() !== ""
                        ? interest.message
                        : "Der er ikke skrevet nogen besked."}
                    </p>

                    <p className="mt-3 text-xs text-gray-500">
                      Modtaget: {formatDateTime(interest.createdAt)}
                    </p>
                  </div>

                  <form action={markInterestHandled}>
                    <input
                      type="hidden"
                      name="interestId"
                      value={interest.id}
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center rounded-full bg-pink-500 px-4 py-2 text-sm font-medium text-white hover:bg-pink-600 transition"
                    >
                      Markér som håndteret
                    </button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Tidligere henvendelser */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Tidligere henvendelser</h2>

        {handledInterests.length === 0 ? (
          <p className="text-sm text-gray-600">
            Du har endnu ikke markeret nogen henvendelser som håndteret.
          </p>
        ) : (
          <div className="space-y-4">
            {handledInterests.map((interest) => (
              <article
                key={interest.id}
                className="border border-gray-100 rounded-xl p-4 bg-gray-50"
              >
                <h3 className="font-semibold text-lg">
                  {interest.guestName || "Ukendt navn"}
                </h3>

                <p className="mt-2 text-sm font-medium">Kontaktoplysninger:</p>
                <p className="text-sm text-gray-700">
                  {interest.contactInfo && interest.contactInfo.trim() !== ""
                    ? interest.contactInfo
                    : "—"}
                </p>

                <p className="mt-2 text-sm font-medium">Besked:</p>
                <p className="text-sm text-gray-700 whitespace-pre-line">
                  {interest.message && interest.message.trim() !== ""
                    ? interest.message
                    : "Der er ikke skrevet nogen besked."}
                </p>

                <p className="mt-3 text-xs text-gray-500">
                  Modtaget: {formatDateTime(interest.createdAt)}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
