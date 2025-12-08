// app/admin/images/ImageManager.tsx
"use client"

import { useEffect, useState } from "react"

type Image = {
  id: string
  url: string
  sortOrder: number
  createdAt: string
}

export default function ImageManager() {
  const [images, setImages] = useState<Image[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function loadImages() {
    setIsLoading(true)
    const res = await fetch("/api/images")
    if (!res.ok) {
      setError("Kunne ikke hente billeder")
      setIsLoading(false)
      return
    }
    const data = await res.json()
    setImages(data.images ?? [])
    setIsLoading(false)
  }

  useEffect(() => {
    loadImages()
  }, [])

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    setSelectedFile(file)
    setError(null)

    if (file) {
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    } else {
      setPreviewUrl(null)
    }
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedFile) {
      setError("Vælg et billede først")
      return
    }

    setIsUploading(true)
    setError(null)

    const formData = new FormData()
    formData.append("file", selectedFile)

    const res = await fetch("/api/images", {
      method: "POST",
      body: formData,
    })

    setIsUploading(false)

    if (!res.ok) {
      setError("Fejl under upload")
      return
    }

    setSelectedFile(null)
    setPreviewUrl(null)
    await loadImages()
  }

  async function handleDelete(id: string) {
    if (!confirm("Er du sikker på, at du vil slette dette billede?")) return

    const res = await fetch(`/api/images/${id}`, { method: "DELETE" })
    if (!res.ok) {
      alert("Kunne ikke slette billedet")
      return
    }
    setImages((prev) => prev.filter((img) => img.id !== id))
  }

  return (
    <div className="space-y-6">
      {/* Upload-boks */}
      <section className="rounded-2xl border border-pink-500/40 bg-pink-500/10 p-4 sm:p-6">
        <h2 className="text-base font-semibold text-pink-100 sm:text-lg">
          Upload nyt billede
        </h2>
        <p className="mt-1 text-xs text-pink-100/80 sm:text-sm">
          Max én fil ad gangen. (Backenden kan udvides til flere senere)
        </p>

        <form
          onSubmit={handleUpload}
          className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center"
        >
          <label className="flex flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-pink-300/50 bg-pink-950/30 px-4 py-6 text-center text-xs text-pink-100/80 sm:text-sm">
            <span className="font-medium">Vælg billede fra din enhed</span>
            <span className="mt-1 text-[11px] text-pink-100/70">
              Klik her eller slip filen
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          <button
            type="submit"
            disabled={isUploading || !selectedFile}
            className="inline-flex items-center justify-center rounded-full bg-pink-500 px-5 py-2 text-sm font-semibold text-white shadow-md disabled:cursor-not-allowed disabled:bg-pink-500/50"
          >
            {isUploading ? "Uploader..." : "Upload"}
          </button>
        </form>

        {previewUrl && (
          <div className="mt-4 flex items-center gap-3">
            <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border border-pink-300/40 bg-black/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Forhåndsvisning"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="text-xs text-pink-100/80">
              <div className="font-medium">Forhåndsvisning</div>
              <div className="opacity-80">
                {selectedFile?.name} ({Math.round(
                  (selectedFile?.size ?? 0) / 1024
                )}
                kB)
              </div>
            </div>
          </div>
        )}

        {error && (
          <p className="mt-3 text-xs text-red-300">
            {error}
          </p>
        )}
      </section>

      {/* Liste over billeder */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold sm:text-lg">Eksisterende billeder</h2>
          <button
            type="button"
            onClick={loadImages}
            className="self-start rounded-full border border-slate-700 px-3 py-1 text-xs hover:bg-slate-800"
          >
            Opdater liste
          </button>
        </div>

        {isLoading ? (
          <p className="mt-4 text-sm text-slate-400">Henter billeder…</p>
        ) : images.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">
            Der er ingen billeder endnu.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {images.map((img) => (
              <div
                key={img.id}
                className="flex flex-col rounded-2xl border border-slate-800 bg-slate-950/60 p-2"
              >
                <div className="relative mb-2 aspect-[3/4] overflow-hidden rounded-xl bg-black/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt="Profilbillede"
                    className="h-full w-full object-cover"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(img.id)}
                  className="mt-auto inline-flex justify-center rounded-full bg-red-500/90 px-3 py-1 text-[11px] font-semibold text-white hover:bg-red-500"
                >
                  Slet billede
                </button>
                <span className="mt-1 text-[10px] text-slate-500">
                  ID: {img.id.slice(0, 6)}… ·{" "}
                  {new Date(img.createdAt).toLocaleDateString("da-DK")}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
