// app/admin/billeder/[profileId]/page.tsx
import { notFound } from "next/navigation"
import { PrismaClient } from "@prisma/client"
import ImageManagerClient from "./ImageManagerClient"

const prisma = new PrismaClient()

type PageProps = {
  params: {
    profileId: string
  }
}

export default async function AdminImagesPage({ params }: PageProps) {
  const profile = await prisma.profile.findUnique({
    where: { id: params.profileId },
    include: {
      images: {
        orderBy: { createdAt: "asc" },
      },
    },
  })

  if (!profile) {
    notFound()
  }

  return (
    <ImageManagerClient
      profileId={profile.id}
      profileName={profile.name ?? ""}
      initialImages={profile.images.map((img) => ({
        id: img.id,
        url: img.url,
      }))}
    />
  )
}
