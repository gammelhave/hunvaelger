// app/p/PageClient.jsx
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";

export default function PageClient({ profiles }) {
  const [search, setSearch] = useState("");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");

  const filteredProfiles = useMemo(() => {
    return profiles.filter((p) => {
      const age = typeof p.age === "number" ? p.age : 0;

      if (minAge !== "" && age < Number(minAge)) return false;
      if (maxAge !== "" && age > Number(maxAge)) return false;

      if (search.trim() !== "") {
        const q = search.toLowerCase();
        const haystack = `${p.name ?? ""} ${p.bio ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [profiles, search, minAge, maxAge]);

  return (
    <div className="space-y-6">
      {/* Filterpanel */}
      <section className="rounded-2xl bg-white/70 p-4 shadow-sm border border-pink-50">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-1">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Søg (navn / tekst)
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Fx heste, natur, Aarhus, Mia..."
              className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Minimum alder
            </label>
            <input
              type="number"
              min={18}
              value={minAge}
              onChange={(e) => setMinAge(e.target.value)}
              placeholder="Fx 25"
              className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Maksimum alder
            </label>
            <input
              type="number"
              min={18}
              value={maxAge}
              onChange={(e) => setMaxAge(e.target.value)}
              placeholder="Fx 40"
              className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
          </div>
        </div>

        <p className="mt-3 text-xs text-gray-500">
          Viser {filteredProfiles.length} profil
          {filteredProfiles.length === 1 ? "" : "er"} ud af {profiles.length}.
        </p>
      </section>

      {/* Liste med profiler */}
      {filteredProfiles.length === 0 ? (
        <p className="text-sm text-gray-500">
          Der er ingen profiler, der matcher dine filtre lige nu.
        </p>
      ) : (
        <section className="grid gap-4 md:grid-cols-2">
          {filteredProfiles.map((profile) => {
            const primaryImage =
              profile.images?.find((img) => img.isPrimary) ??
              profile.images?.[0] ??
              null;

            return (
              <article
                key={profile.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm"
              >
                {primaryImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={primaryImage.url}
                    alt={primaryImage.alt || profile.name || "Profilbillede"}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="h-48 w-full bg-pink-50 flex items-center justify-center text-pink-300 text-sm">
                    Intet billede endnu
                  </div>
                )}

                <div className="flex flex-1 flex-col p-4">
                  <div className="mb-1 flex items-baseline justify-between gap-2">
                    <h2 className="text-lg font-semibold text-gray-900">
                      {profile.name || "Ukendt navn"}
                    </h2>
                    <span className="text-sm text-gray-600">
                      {profile.age ? `${profile.age} år` : ""}
                    </span>
                  </div>

                  <p className="mb-3 line-clamp-3 text-sm text-gray-700">
                    {profile.bio || "Ingen beskrivelse endnu."}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-2">
                    <span className="text-xs text-gray-400">
                      Profil-ID: {profile.id.slice(0, 8)}…
                    </span>
                    <Link
                      href={`/u/${profile.id}`}
                      className="inline-flex items-center rounded-full bg-pink-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-pink-600 transition"
                    >
                      Se profil
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
