// app/admin/billeder/[profileId]/ImageManagerClient.tsx
"use client"

import { useState } from "react"
import Image from "next/image"

type ImageItem = {
  id: string
  url: string
}

type Props = {
  profileId: string
  profileName: string
  initialImages: ImageItem[]
}

export default function ImageManagerClient({
  profileId,
  profileName,
  initialImages,
}: Props) {
  const [images, setImages] = useState<ImageItem[]>(initialImages)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDelete(id: string) {
    setError(null)

    try {
      const res = await fetch(`/api/admin/images/${id}`, {
        method: "DELETE",
      })

      if (!res.ok) {
        throw new Error("Kunne ikke slette billedet.")
      }

      setImages((prev) => prev.filter((img) => img.id !== id))
    } catch (err: any) {
      setError(err.message ?? "Der skete en fejl ved sletning.")
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (images.length >= 3) {
      setError("Der må maks være 3 billeder.")
      return
    }

    setError(null)
    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("profileId", profileId)

      const res = await fetch("/api/admin/images", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) {
        throw new Error("Upload fejlede.")
      }

      const data = (await res.json()) as { id: string; url: string }

      setImages((prev) => [...prev, data])
    } catch (err: any) {
      setError(err.message ?? "Der skete en fejl ved upload.")
    } finally {
      setIsUploading(false)
      e.target.value = ""
    }
  }

  return (
    <div className="space-y-6">
      {/* Topsektion */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-pink-300/80">
            Rediger billeder
          </p>
          <h2 className="text-lg font-semibold tracking-tight">
            {profileName || "Profil"} – billeder
          </h2>
          <p className="text-xs text-slate-400">
            Maks 3 billeder. De vises i den rækkefølge, du uploader dem.
          </p>
        </div>

        <label className="relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-pink-400/80 bg-pink-500/90 px-4 py-2 text-xs font-medium text-white shadow-md shadow-pink-900/40 transition hover:bg-pink-400 active:translate-y-[1px] sm:text-sm">
          <input
            type="file"
            accept="image/*"
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={handleUpload}
            disabled={isUploading || images.length >= 3}
          />
          {isUploading
            ? "Uploader..."
            : images.length >= 3
            ? "Maks 3 billeder"
            : "Upload nyt billede"}
        </label>
      </div>

      {/* Fejlbesked */}
      {error && (
        <div className="rounded-xl border border-red-500/50 bg-red-950/60 px-3 py-2 text-xs text-red-50">
          {error}
        </div>
      )}

      {/* Grid med billeder */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((img) => (
          <div
            key={img.id}
            className="group relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70"
          >
            <div className="relative aspect-[4/5]">
              <Image
                src={img.url}
                alt=""
                fill
                sizes="(max-width: 640px) 50vw, 33vw"
                className="object-cover"
              />
            </div>

            {/* Slet-knap */}
            <button
              type="button"
              onClick={() => handleDelete(img.id)}
              className="absolute right-2 top-2 inline-flex items-center justify-center rounded-full bg-black/75 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-red-100 opacity-0 shadow-md shadow-black/80 transition group-hover:opacity-100"
            >
              Slet
            </button>
          </div>
        ))}

        {images.length === 0 && (
          <div className="col-span-2 flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 px-4 py-6 text-center text-xs text-slate-400 sm:col-span-3">
            <p>Ingen billeder endnu.</p>
            <p>Tryk på “Upload nyt billede” for at tilføje det første.</p>
          </div>
        )}
      </div>
    </div>
  )
}
