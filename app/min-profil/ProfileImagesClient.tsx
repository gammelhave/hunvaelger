// app/min-profil/ProfileImagesClient.tsx
"use client"

import { useState } from "react"

type ProfileImage = {
  id: string
  url: string
  sortOrder: number
}

interface Props {
  initialImages: ProfileImage[]
}

export default function ProfileImagesClient({ initialImages }: Props) {
  const [images, setImages] = useState<ProfileImage[]>(initialImages ?? [])
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isSavingOrder, setIsSavingOrder] = useState(false)

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    setUploadError(null)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const res = await fetch("/api/profile/images", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) {
        let message = "Kunne ikke uploade billedet"
        try {
          const data = await res.json()
          if (data?.error) message = data.error
        } catch {
          // ignore
        }
        throw new Error(message)
      }

      const data = await res.json()
      setImages((prev) => [...prev, data.image])
    } catch (err: any) {
      console.error(err)
      setUploadError(
        err?.message ?? "Der skete en fejl under upload af billedet"
      )
    } finally {
      setIsUploading(false)
      // så den kan vælge samme fil igen
      e.target.value = ""
    }
  }

  function move(index: number, direction: "up" | "down") {
    const newIndex = direction === "up" ? index - 1 : index + 1
    if (newIndex < 0 || newIndex >= images.length) return

    const copy = [...images]
    const [item] = copy.splice(index, 1)
    copy.splice(newIndex, 0, item)

    saveOrder(copy)
  }

  async function saveOrder(newImages: ProfileImage[]) {
    setIsSavingOrder(true)
    try {
      const res = await fetch("/api/images/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: newImages.map((img) => img.id) }),
      })

      if (!res.ok) {
        console.error("Fejl ved gem rækkefølge")
        return
      }

      setImages(newImages)
    } catch (err) {
      console.error(err)
    } finally {
      setIsSavingOrder(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Er du sikker på, at du vil slette dette billede?")) return

    try {
      const res = await fetch(`/api/profile/images?id=${id}`, {
        method: "DELETE",
      })

      if (!res.ok) {
        throw new Error("Kunne ikke slette billedet")
      }

      setImages((prev) => prev.filter((img) => img.id !== id))
    } catch (err) {
      console.error(err)
      alert("Der skete en fejl under sletning af billedet")
    }
  }

  return (
    <div className="space-y-4">
      {/* Upload-knap */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm text-gray-700">
            Vælg et billede fra din telefon eller computer.
          </p>
          <p className="text-xs text-gray-500">
            Det er bedst med stående billeder, hvor du tydeligt kan ses.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center justify-center rounded-full bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60">
          {isUploading ? "Uploader..." : "Upload billede"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleUpload}
            disabled={isUploading}
          />
        </label>
      </div>

      {uploadError && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded px-3 py-2">
          {uploadError}
        </p>
      )}

      {/* Liste af billeder */}
      {images.length === 0 ? (
        <p className="text-sm text-gray-500">
          Du har endnu ikke uploadet nogle billeder.
        </p>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-gray-500">
            Træk i pilene for at ændre rækkefølgen. Første billede vil blive
            brugt som dit primære profilbillede.
          </p>

          <ul className="space-y-3">
            {images.map((img, index) => (
              <li
                key={img.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 p-2"
              >
                <div className="flex items-center gap-3">
                  <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md bg-gray-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url}
                      alt={`Billede ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      Billede #{index + 1}
                    </p>
                    <p className="text-xs text-gray-500">
                      Sortering: {img.sortOrder}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => move(index, "up")}
                    disabled={index === 0 || isSavingOrder}
                    className="rounded-full border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, "down")}
                    disabled={
                      index === images.length - 1 || isSavingOrder
                    }
                    className="rounded-full border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(img.id)}
                    className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                  >
                    Slet
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
