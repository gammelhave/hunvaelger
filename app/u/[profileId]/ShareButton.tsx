// app/u/[profileId]/ShareButton.tsx
"use client"

import { useState } from "react"

export default function ShareButton() {
  const [copied, setCopied] = useState(false)

  const handleClick = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Kunne ikke kopiere link", err)
      alert(
        "Kunne ikke kopiere linket automatisk – kopier adressen fra browserens adresselinje i stedet."
      )
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium border border-pink-300 text-pink-700 bg-white hover:bg-pink-50 transition"
      >
        {copied ? "Link kopieret ✅" : "Del profil"}
      </button>

      {copied && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50">
          <div className="rounded-full bg-black/80 text-white text-sm px-4 py-2 shadow-lg">
            Link til profilen er kopieret ✨
          </div>
        </div>
      )}
    </>
  )
}
