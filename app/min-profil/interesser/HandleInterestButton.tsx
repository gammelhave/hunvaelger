"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"

type Props = {
  id: string
}

export default function HandleInterestButton({ id }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  async function handleClick() {
    setError(null)

    startTransition(async () => {
      try {
        const res = await fetch(`/api/interests/${id}/handle`, {
          method: "POST",
        })

        if (!res.ok) {
          let message = "Ukendt fejl"

          try {
            const data = await res.json()
            if (data?.error) message = data.error
          } catch {
            // ignore JSON-fejl
          }

          throw new Error(message)
        }

        // Hent siden igen, så interessen flyttes til “Tidligere henvendelser”
        router.refresh()
      } catch (err: any) {
        console.error(err)
        setError(err?.message ?? "Der skete en fejl. Prøv igen.")
      }
    })
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="rounded-full border border-pink-300 px-4 py-1 text-sm font-medium text-pink-700 hover:bg-pink-50 disabled:opacity-60"
      >
        {isPending ? "Markerer..." : "Markér som håndteret"}
      </button>

      {error && (
        <p className="text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  )
}
