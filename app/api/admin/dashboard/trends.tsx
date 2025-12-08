"use client"

import { useEffect, useState } from "react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts"

type Day = {
  date: string
  created: number
  active: number
  hidden: number
}

export default function AdminTrends() {
  const [data, setData] = useState<Day[]>([])

  useEffect(() => {
    fetch("/api/admin/stats/trends")
      .then(res => res.json())
      .then(d => setData(d.days))
  }, [])

  if (!data.length) {
    return <p className="text-sm text-slate-400">Henter grafer…</p>
  }

  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold">Udvikling (30 dage)</h3>

      <div className="h-72 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />

            <Line
              type="monotone"
              dataKey="created"
              stroke="#22c55e"
              strokeWidth={2}
              name="Nye profiler"
            />
            <Line
              type="monotone"
              dataKey="active"
              stroke="#3b82f6"
              strokeWidth={2}
              name="Aktive profiler"
            />
            <Line
              type="monotone"
              dataKey="hidden"
              stroke="#f59e0b"
              strokeWidth={2}
              name="Skjulte profiler"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
