// components/ProfileImageUploader.tsx
"use client"

import { FormEvent, useState } from "react"

type ProfileImage = {
  id: string
  url: string
}

type Props = {
  profileId: string
  initialImages: ProfileImage[]
}

export default function ProfileImageUploader({ profileId, initialImages }: Props) {
  const [images, setImages] = useState<ProfileImage[]>(initialImages ?? [])
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleUpload(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (!file) {
      setError("Vælg først et billede.")
      return
    }

    try {
      setUploading(true)

      const formData = new FormData()
      formData.append("file", file)
      formData.append("profileId", profileId)

      // ⭐ NY ROUTE: /api/images
      const res = await fetch("/api/images", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()

      if (!res.ok || !data?.ok) {
        setError(data?.error || "Kunne ikke uploade billede.")
        return
      }

      // Tilføj det nye billede til listen
      setImages((prev) => [...prev, data.image])
      setFile(null)
    } catch (err) {
      console.error(err)
      setError("Teknisk fejl ved upload.")
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(imageId: string) {
    setError(null)
    setDeletingId(imageId)

    try {
      // ⭐ NY ROUTE: /api/images/[id]
      const res = await fetch(`/api/images/${imageId}`, {
        method: "DELETE",
      })

      const data = await res.json()

      if (!res.ok || !data?.ok) {
        setError(data?.error || "Kunne ikke slette billede.")
        return
      }

      // Fjern billedet fra UI
      setImages((prev) => prev.filter((img) => img.id !== imageId))
    } catch (err) {
      console.error(err)
      setError("Teknisk fejl ved sletning.")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="mt-6 space-y-4">
      {/* Eksisterende billeder med SLET-knap */}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-4">
          {images.map((img) => (
            <div key={img.id} className="relative">
              <img
                src={img.url}
                alt="Profilbillede"
                className="h-52 w-52 rounded-lg object-cover shadow-sm"
              />
              <button
                type="button"
                onClick={() => handleDelete(img.id)}
                disabled={deletingId === img.id}
                className="absolute right-2 top-2 rounded-md bg-red-600 px-3 py-1 text-xs font-semibold text-white shadow hover:bg-red-700 disabled:opacity-60"
              >
                {deletingId === img.id ? "Sletter..." : "Slet billede"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload-formular */}
      <form onSubmit={handleUpload} className="flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0] || null
            setFile(f)
          }}
          className="text-sm"
        />

        <button
          type="submit"
          disabled={uploading}
          className="rounded-md bg-pink-500 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-pink-600 disabled:opacity-60"
        >
          {uploading ? "Uploader..." : "Upload billede"}
        </button>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}
