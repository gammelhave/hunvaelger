// app/admin/interesser/HandleInterestButton.tsx
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

type Props = {
  interestId: string
}

export default function HandleInterestButton({ interestId }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleClick() {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch(`/api/interests/${interestId}/handle`, {
        method: "POST",
      })

      const data = await res.json()

      if (!res.ok || !data.ok) {
        throw new Error(data?.error || "Ukendt fejl")
      }

      // Genindlæs server component-data
      router.refresh()
    } catch (err: any) {
      console.error(err)
      setError("Der skete en fejl. Prøv igen.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="inline-flex items-center rounded-full border border-pink-400 px-4 py-1 text-sm font-medium text-pink-600 hover:bg-pink-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Markerer..." : "Markér som håndteret"}
      </button>
      {error && (
        <span className="text-xs text-red-500">
          {error}
        </span>
      )}
    </div>
  )
}
