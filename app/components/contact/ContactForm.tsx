"use client"

import { useState } from "react"

export default function ContactForm({ profileId }: { profileId: string }) {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const form = e.currentTarget
    const data = {
      profileId,
      senderName: form.senderName.value,
      senderEmail: form.senderEmail.value,
      message: form.message.value,
    }

    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })

    if (!res.ok) {
      setError("Kun personer der har scannet QR-koden kan skrive.")
      return
    }

    setSent(true)
  }

  if (sent) {
    return (
      <div className="border rounded p-4 text-sm text-green-700">
        Tak – din henvendelse er sendt ✅
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="border rounded p-4 space-y-3">
      <h2 className="font-medium">Skriv en henvendelse</h2>

      <input
        name="senderName"
        placeholder="Dit navn"
        required
        className="w-full border rounded px-3 py-2 text-sm"
      />

      <input
        name="senderEmail"
        type="email"
        placeholder="Din email"
        required
        className="w-full border rounded px-3 py-2 text-sm"
      />

      <textarea
        name="message"
        placeholder="Din besked"
        required
        rows={4}
        className="w-full border rounded px-3 py-2 text-sm"
      />

      {error && <div className="text-sm text-red-600">{error}</div>}

      <button
        type="submit"
        className="px-4 py-2 rounded bg-black text-white text-sm"
      >
        Send
      </button>
    </form>
  )
}
