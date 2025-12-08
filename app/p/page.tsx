// app/p/page.tsx
import Image from "next/image"

type Profile = {
  id: string
  name: string
  age: number
  city: string | null
  images: { id: string; url: string }[]
  completeness: number
}

export default async function PublicProfilesPage() {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/profiles`,
    { cache: "no-store" }
  )
  const data = await res.json()

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4">
      <h1 className="text-xl font-semibold">Profiler</h1>

      {data.profiles.length === 0 && (
        <p className="text-sm text-slate-500">
          Der er endnu ingen profiler klar til visning.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.profiles.map((p: Profile) => (
          <div
            key={p.id}
            className="rounded-2xl border border-slate-800 bg-slate-900/40 p-3"
          >
            {/* BILLEDE */}
            {p.images[0] && (
              <Image
                src={p.images[0].url}
                alt=""
                width={400}
                height={400}
                className="aspect-square w-full rounded-xl object-cover"
              />
            )}

            <div className="mt-2 space-y-1">
              {/* NAVN + BADGE */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  {p.name}, {p.age}
                </span>

                {p.completeness >= 60 && (
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                    Klar profil
                  </span>
                )}
              </div>

              {p.city && (
                <div className="text-xs text-slate-400">
                  {p.city}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
