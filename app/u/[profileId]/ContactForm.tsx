"use client"

import React, { useState } from "react"

export default function ContactForm({ profileId }: { profileId: string }) {
  const [guestName, setGuestName] = useState("")
  const [guestContact, setGuestContact] = useState("")
  const [guestMessage, setGuestMessage] = useState("")
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const res = await fetch("/api/interests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profileId,
        guestName,
        guestContact,
        guestMessage,
      }),
    })

    const data = await res.json()

    if (data.ok) {
      setSuccess(true)
      setGuestName("")
      setGuestContact("")
      setGuestMessage("")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      <div>
        <label className="block text-sm font-medium">Navn</label>
        <input
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          className="border rounded-md px-3 py-2 w-full"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Kontaktoplysninger</label>
        <input
          value={guestContact}
          onChange={(e) => setGuestContact(e.target.value)}
          className="border rounded-md px-3 py-2 w-full"
          placeholder="Telefon, email eller andet"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Besked</label>
        <textarea
          value={guestMessage}
          onChange={(e) => setGuestMessage(e.target.value)}
          className="border rounded-md px-3 py-2 w-full"
          rows={4}
          required
        />
      </div>

      <button
        type="submit"
        className="bg-pink-600 hover:bg-pink-700 text-white font-semibold px-4 py-2 rounded-md"
      >
        Send henvendelse
      </button>

      {success && (
        <p className="text-green-600 mt-2">Din henvendelse er sendt! 💖</p>
      )}
    </form>
  )
}
