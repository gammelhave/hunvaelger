"use client"

import { useEffect, useState } from "react"

type Image = {
  id: string
  url: string
  sortOrder: number
  profile: {
    id: string
    name: string
  } | null
}

export default function AdminImages() {
  const [images, setImages] = useState<Image[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    const res = await fetch("/api/images")
    const data = await res.json()
    if (!res.ok) {
      setError("Kunne ikke hente billeder")
    } else {
      setImages(data.images)
    }
    setLoading(false)
  }

  async function remove(id: string) {
    const ok = confirm("Vil du slette dette billede?")
    if (!ok) return

    const res = await fetch(`/api/images?id=${id}`, {
      method: "DELETE"
    })

    if (res.ok) {
      setImages((prev) => prev.filter((i) => i.id !== id))
    } else {
      alert("Kunne ikke slette billedet")
    }
  }

  useEffect(() => {
    load()
  }, [])

  if (loading) {
    return <p className="text-sm text-slate-400">Henter billeder…</p>
  }

  if (error) {
    return <p className="text-sm text-red-500">{error}</p>
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {images.map((img) => (
        <div
          key={img.id}
          className="rounded-2xl border border-slate-800 bg-slate-900/40 p-3"
        >
          <img
            src={img.url}
            alt=""
            className="aspect-square w-full rounded-xl object-cover"
          />

          <div className="mt-2 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              {img.profile?.name || "Ukendt profil"}
              {img.sortOrder === 0 && (
                <span className="ml-2 rounded-full bg-yellow-400 px-2 py-0.5 text-[10px] font-semibold text-black">
                  Primær
                </span>
              )}
            </div>

            <button
              onClick={() => remove(img.id)}
              className="rounded bg-red-500/10 px-2 py-1 text-xs text-red-500 hover:bg-red-500/20"
            >
              Slet
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
