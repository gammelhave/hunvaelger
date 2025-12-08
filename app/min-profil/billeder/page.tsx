import prisma from "@/lib/prisma"
import ImageUpload from "./ImageUpload"
import { requireProfile } from "@/lib/guards"

export default async function Page() {
  const profile = await requireProfile()

  const fullProfile = await prisma.profile.findUnique({
    where: { id: profile.id },
    include: { images: { orderBy: { sortOrder: "asc" } } }
  })

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-xl font-semibold">Dine billeder</h1>

      <ImageUpload images={fullProfile?.images ?? []} />
    </div>
  )
}
