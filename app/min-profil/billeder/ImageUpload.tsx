"use client"

import { useState } from "react"

type Image = {
  id: string
  url: string
}

export default function ImageUpload({ images }: { images: Image[] }) {
  const [items, setItems] = useState<Image[]>(images)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function upload(file: File) {
    if (items.length >= 3) {
      setError("Du kan max uploade 3 billeder")
      return
    }

    setLoading(true)
    setError(null)

    const reader = new FileReader()
    reader.onloadend = async () => {
      try {
        const res = await fetch("/api/profile-images", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: reader.result })
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Upload fejlede")

        setItems((prev) => [...prev, data.image])
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }

    reader.readAsDataURL(file)
  }

  async function persistOrder(newItems: Image[]) {
    setItems(newItems)

    const order = newItems.map((i) => i.id)
    const res = await fetch("/api/profile-images", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order })
    })

    if (!res.ok) {
      setError("Kunne ikke gemme rækkefølgen")
      setItems(items) // rollback
    }
  }

  function moveUp(index: number) {
    if (index === 0) return
    const copy = [...items]
    ;[copy[index - 1], copy[index]] = [copy[index], copy[index - 1]]
    persistOrder(copy)
  }

  function moveDown(index: number) {
    if (index === items.length - 1) return
    const copy = [...items]
    ;[copy[index], copy[index + 1]] = [copy[index + 1], copy[index]]
    persistOrder(copy)
  }

  async function remove(id: string) {
    const backup = items
    const filtered = items.filter((i) => i.id !== id)
    setItems(filtered)

    const res = await fetch("/api/profile-images", {
      method: "DELETE",
      body: JSON.stringify({ imageId: id }),
      headers: { "Content-Type": "application/json" }
    })

    if (!res.ok) {
      setError("Kunne ikke slette billedet")
      setItems(backup)
    }
  }

  return (
    <div className="space-y-6">
      {/* Upload */}
      <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center">
        <input
          type="file"
          accept="image/*"
          hidden
          disabled={loading}
          onChange={(e) => e.target.files && upload(e.target.files[0])}
        />
        <div className="text-sm font-medium">Tryk for at vælge billede</div>
        <div className="text-xs text-gray-400">(max 3 billeder)</div>
      </label>

      {error && <p className="text-center text-sm text-red-600">{error}</p>}

      {/* Sorterbart grid */}
      <div className="space-y-3">
        {items.map((img, index) => (
          <div
            key={img.id}
            className="flex items-center gap-3 rounded-xl border p-2"
          >
            <img
              src={img.url}
              className="h-20 w-20 rounded-lg object-cover"
            />

            <div className="flex flex-1 flex-col gap-2">
              {index === 0 && (
                <span className="text-xs font-semibold text-yellow-600">
                  ⭐ Primært billede
                </span>
              )}

              <div className="flex gap-2">
                <button
                  disabled={index === 0}
                  onClick={() => moveUp(index)}
                  className="rounded bg-gray-100 px-2 py-1 text-xs disabled:opacity-40"
                >
                  ↑ Op
                </button>
                <button
                  disabled={index === items.length - 1}
                  onClick={() => moveDown(index)}
                  className="rounded bg-gray-100 px-2 py-1 text-xs disabled:opacity-40"
                >
                  ↓ Ned
                </button>
                <button
                  onClick={() => remove(img.id)}
                  className="ml-auto rounded bg-red-500/10 px-2 py-1 text-xs text-red-600"
                >
                  Slet
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
