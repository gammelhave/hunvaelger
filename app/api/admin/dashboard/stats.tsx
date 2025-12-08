"use client"

import { useEffect, useState } from "react"

type Stats = {
  total: number
  active: number
  hidden: number
  dead: number
  created7: number
  created30: number
  readyProfiles: number
  avgCompleteness: number
}

export default function AdminStats() {
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    fetch("/api/admin/stats")
      .then(res => res.json())
      .then(setStats)
  }, [])

  if (!stats) {
    return <p className="text-sm text-slate-400">Henter statistik…</p>
  }

  const Card = ({ label, value }: { label: string; value: any }) => (
    <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-1 text-xl font-semibold">{value}</div>
    </div>
  )

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card label="Profiler i alt" value={stats.total} />
      <Card label="Offentligt synlige" value={stats.active} />
      <Card label="Skjulte" value={stats.hidden} />
      <Card label="Døde profiler" value={stats.dead} />
      <Card label="Nye (7 dage)" value={stats.created7} />
      <Card label="Nye (30 dage)" value={stats.created30} />
      <Card label="Klar profiler" value={stats.readyProfiles} />
      <Card label="Gns. færdiggrad" value={`${stats.avgCompleteness}%`} />
    </div>
  )
}
