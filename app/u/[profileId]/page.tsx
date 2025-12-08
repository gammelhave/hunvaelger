// app/u/[profileId]/page.tsx
import { notFound } from "next/navigation"
import { PrismaClient } from "@prisma/client"
import Image from "next/image"
import ProfileImageUploader from "@/components/ProfileImageUploader"
import ContactRequestForm from "./ContactRequestForm"

const prisma = new PrismaClient()
export const dynamic = "force-dynamic"

type PageProps = {
  params: Promise<{ profileId: string }>
  searchParams: Promise<{ edit?: string }>
}

export default async function ProfilePage({ params, searchParams }: PageProps) {
  const { profileId } = await params
  const { edit } = await searchParams
  const isEditMode = edit === "1"

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: {
      images: true,
    },
  })

  if (!profile) {
    notFound()
  }

  const images = profile.images ?? []

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      {/* HEADER */}
      <header className="mb-6 flex items-baseline justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-pink-700">
            {profile.name}{" "}
            {profile.age != null && (
              <span className="font-normal text-gray-700">
                ({profile.age} år)
              </span>
            )}
          </h1>

          {/* Bio */}
          {profile.bio && (
            <p className="mt-1 text-sm text-gray-700">{profile.bio}</p>
          )}

          {/* Seksuel orientering – vises KUN hvis kvinden selv har valgt det */}
          {profile.showOrientation && profile.sexualOrientation && (
            <p className="mt-2 flex items-center gap-2 text-sm font-medium text-pink-700">

              {profile.sexualOrientation === "HETERO" && <span>🌈</span>}
              {profile.sexualOrientation === "BI" && <span>⚥</span>}
              {profile.sexualOrientation === "LESBIAN" && <span>♀︎♀︎</span>}

              {profile.sexualOrientation === "HETERO" && "Heteroseksuel"}
              {profile.sexualOrientation === "BI" && "Biseksuel"}
              {profile.sexualOrientation === "LESBIAN" && "Lesbisk"}
            </p>
          )}
        </div>

        {/* ADMIN TOGGLE */}
        <div className="flex gap-3">
          {isEditMode ? (
            <a
              href={`/u/${profile.id}`}
              className="rounded-full border border-pink-200 px-4 py-1 text-xs font-medium text-pink-600 hover:bg-pink-50"
            >
              Se som besøgende
            </a>
          ) : (
            <a
              href={`/u/${profile.id}?edit=1`}
              className="rounded-full border border-pink-200 px-4 py-1 text-xs font-medium text-pink-600 hover:bg-pink-50"
            >
              Admin: redigér billeder
            </a>
          )}
        </div>
      </header>

      {/* BILLEDER / UPLOAD */}
      <section className="mb-10">
        {isEditMode ? (
          <ProfileImageUploader profileId={profile.id} images={images} />
        ) : (
          <>
            {images.length === 0 ? (
              <div className="flex h-64 items-center justify-center rounded-2xl bg-pink-50 text-sm text-pink-500">
                Intet billede endnu
              </div>
            ) : (
              <div className="flex flex-wrap gap-4">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className="overflow-hidden rounded-xl border border-pink-100 bg-pink-50"
                  >
                    <Image
                      src={img.url}
                      alt={profile.name ?? "Profilbillede"}
                      width={800}
                      height={800}
                      className="h-64 w-64 object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* VIS DIN INTERESSE – KUN OFFENTLIG MODE */}
      {!isEditMode && (
        <section className="rounded-3xl bg-pink-50/60 p-6">
          <h2 className="mb-2 text-xl font-semibold text-gray-800">
            Vis din interesse
          </h2>
          <p className="mb-6 text-sm text-gray-600">
            Udfyld formularen herunder, så sendes din henvendelse videre til
            HunVælger-administrationen, som tager den derfra.
          </p>

          <ContactRequestForm profileId={profile.id} />
        </section>
      )}
    </main>
  )
}
