"use client"

import { useEffect, useState } from "react"

type Profile = {
  id: string
  name: string
  age: number
  completeness: number
  isActive: boolean
}

export default function HiddenProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    const res = await fetch("/api/admin/profiles")
    const data = await res.json()
    setProfiles(data.profiles || [])
    setLoading(false)
  }

  async function toggle(id: string, isActive: boolean) {
    await fetch(`/api/profiles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    })
    load()
  }

  useEffect(() => {
    load()
  }, [])

  if (loading) {
    return <p className="text-sm text-slate-400">Henter profiler…</p>
  }

  if (profiles.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        Der er ingen skjulte profiler 🎉
      </p>
    )
  }

  return (
    <div className="space-y-3">
      {profiles.map((p) => (
        <div
          key={p.id}
          className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/40 p-3"
        >
          <div>
            <div className="text-sm font-medium">
              {p.name}, {p.age}
            </div>
            <div className="text-xs text-slate-400">
              Profil færdiggrad: {p.completeness} %
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => toggle(p.id, true)}
              className="rounded bg-emerald-500/10 px-2 py-1 text-xs text-emerald-500 hover:bg-emerald-500/20"
            >
              Aktiver
            </button>
            <button
              onClick={() => toggle(p.id, false)}
              className="rounded bg-red-500/10 px-2 py-1 text-xs text-red-500 hover:bg-red-500/20"
            >
              Skjul
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
