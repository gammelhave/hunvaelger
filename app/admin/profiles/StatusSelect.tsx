"use client"

import { ProfileStatus } from "@prisma/client"
import { useState } from "react"

export default function StatusSelect({
  profileId,
  status,
}: {
  profileId: string
  status: ProfileStatus
}) {
  const [value, setValue] = useState(status)

  async function update(next: ProfileStatus) {
    setValue(next)
    await fetch("/app/api/admin/profiles/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, status: next }),
    })
  }

  return (
    <select
      value={value}
      onChange={(e) => update(e.target.value as ProfileStatus)}
      className="border rounded px-2 py-1 text-sm"
    >
      {Object.values(ProfileStatus).map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  )
}
