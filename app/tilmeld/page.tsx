// app/tilmeld/page.tsx
"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"

type SessionState = "loading" | "loggedOut" | "loggedIn"

export default function SignupPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [session, setSession] = useState<SessionState>("loading")

  const next = searchParams.get("next") || "/min-profil"

  useEffect(() => {
    fetch("/api/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.ok) {
          setSession("loggedIn")
          router.replace(next)
        } else {
          setSession("loggedOut")
        }
      })
      .catch(() => setSession("loggedOut"))
  }, [router, next])

  if (session === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-gray-500">
        Indlæser…
      </div>
    )
  }

  // Her vises din nuværende /tilmeld formular
  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/70 via-white to-white">
      {/* DIN EKSISTERENDE TILMELD-UI HER */}
    </div>
  )
}
