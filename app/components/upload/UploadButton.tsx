// app/components/upload/UploadButton.tsx
"use client"

import { useRef, useState } from "react"

type UploadButtonProps = {
  onUploaded?: (image: { id: string; url: string }) => void
}

export default function UploadButton({ onUploaded }: UploadButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setError(null)
    setUploading(true)

    try {
      const formData = new FormData()
      formData.append("file", file)

      // 💡 VIGTIGT: INGEN "Content-Type"-header her.
      const res = await fetch("/api/profile/images/upload", {
        method: "POST",
        body: formData,
      })

      const data = await res.json().catch(() => null)

      if (!res.ok || !data?.image) {
        throw new Error(data?.error || "Kunne ikke uploade billede.")
      }

      onUploaded?.(data.image)
    } catch (err: any) {
      console.error("UPLOAD ERROR", err)
      setError(err.message || "Der skete en fejl ved upload.")
    } finally {
      setUploading(false)
      if (inputRef.current) {
        inputRef.current.value = ""
      }
    }
  }

  return (
    <div className="space-y-2">
      <label className="inline-flex cursor-pointer items-center justify-center rounded-full border border-pink-200 bg-white px-4 py-2 text-sm font-semibold text-pink-600 shadow-sm transition hover:bg-pink-50">
        Vælg billede
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleChange}
        />
      </label>

      {uploading && (
        <p className="text-xs text-gray-500">Uploader billede…</p>
      )}

      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
