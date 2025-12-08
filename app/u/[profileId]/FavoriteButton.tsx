// app/u/[profileId]/FavoriteButton.tsx
"use client"

import { useEffect, useState } from "react"

type FavoriteButtonProps = {
  profileId: string
}

export default function FavoriteButton({ profileId }: FavoriteButtonProps) {
  const [isInterested, setIsInterested] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(false)

  // Hent nuværende interesse-status fra backend
  useEffect(() => {
    let cancelled = false

    const fetchStatus = async () => {
      try {
        const res = await fetch(
          `/api/interests?profileId=${encodeURIComponent(profileId)}`,
          { method: "GET" }
        )

        if (!res.ok) {
          console.error("Fejl ved GET /api/interests")
          if (!cancelled) setIsInterested(false)
          return
        }

        const data = await res.json()
        if (!cancelled) {
          setIsInterested(!!data.isInterested)
        }
      } catch (err) {
        console.error("Kunne ikke hente interesse-status", err)
        if (!cancelled) setIsInterested(false)
      }
    }

    fetchStatus()

    return () => {
      cancelled = true
    }
  }, [profileId])

  const handleClick = async () => {
    if (loading) return
    setLoading(true)

    try {
      const res = await fetch("/api/interests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ profileId }),
      })

      if (!res.ok) {
        console.error("Fejl ved POST /api/interests")
        return
      }

      const data = await res.json()
      setIsInterested(!!data.isInterested)
    } catch (err) {
      console.error("Kunne ikke opdatere interesse", err)
      alert("Der skete en fejl. Prøv igen.")
    } finally {
      setLoading(false)
    }
  }

  const label =
    isInterested === null
      ? "Henter..."
      : isInterested
      ? "⭐ Jeg har vist interesse"
      : "☆ Vis interesse"

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading || isInterested === null}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium border transition ${
        isInterested
          ? "border-yellow-400 bg-yellow-50 text-yellow-700"
          : "border-gray-300 bg-white text-gray-800 hover:bg-gray-50"
      } ${loading ? "opacity-60 cursor-wait" : ""}`}
    >
      {label}
    </button>
  )
}
