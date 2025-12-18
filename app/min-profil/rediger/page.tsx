// app/min-profil/rediger/page.tsx
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import prisma from "@/lib/prisma"
import ProfileImagesEditor from "../../components/profile/ProfileImagesEditor"

export default async function RedigerProfilPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    redirect("/login?from=/min-profil/rediger")
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: {
      images: {
        orderBy: { sortOrder: "asc" },
      },
    },
  })

  // Bruges af billed-editoren til at reloade siden efter upload/slet
  async function refresh() {
    "use server"
    redirect("/min-profil/rediger")
  }

  return (
    <div className="bg-pink-50/40">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
        <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
          Rediger profil
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-gray-600 sm:text-base">
          Her kan du opdatere dine profilbilleder. Senere udvider vi med tekst,
          interesser og præferencer.
        </p>

        <div className="mt-8 rounded-3xl bg-white shadow-sm ring-1 ring-pink-100/70 p-6 sm:p-8">
          <ProfileImagesEditor
            images={profile?.images ?? []}
            onChange={refresh}
          />
        </div>
      </div>
    </div>
  )
}
