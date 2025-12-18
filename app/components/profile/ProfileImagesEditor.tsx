"use client"

import Image from "next/image"
import { useState } from "react"

type Img = {
  id: string
  url: string
  sortOrder: number
}

export default function ProfileImagesEditor({
  profileId,
  images,
}: {
  profileId: string
  images: Img[]
}) {
  const [items, setItems] = useState(
    [...images].sort((a, b) => a.sortOrder - b.sortOrder)
  )

  async function deleteImage(id: string) {
    await fetch("/app/api/profile/images/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageId: id }),
    })
    setItems(items.filter((i) => i.id !== id))
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2">
        {items.map((img) => (
          <div key={img.id} className="relative border rounded">
            <Image
              src={img.url}
              alt=""
              width={300}
              height={300}
              className="object-cover"
            />
            <button
              onClick={() => deleteImage(img.id)}
              className="absolute top-1 right-1 bg-red-600 text-white text-xs px-2 py-1 rounded"
            >
              Slet
            </button>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-500">
        {items.length}/3 billeder
      </p>
    </div>
  )
}
