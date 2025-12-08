"use client"

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"

type SexualOrientation = "HETERO" | "BI" | "LESBIAN"

export default function SignupPage() {
  const router = useRouter()

  const [name, setName] = useState("")
  const [age, setAge] = useState("")
  const [bio, setBio] = useState("")
  const [sexualOrientation, setSexualOrientation] =
    useState<SexualOrientation>("HETERO")
  const [showOrientation, setShowOrientation] = useState(true)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [passwordConfirm, setPasswordConfirm] = useState("")

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setInfo(null)

    // Basic validering
    if (!name.trim() || !email.trim() || !password) {
      setError("Udfyld venligst navn, e-mail og adgangskode.")
      return
    }

    if (password.length < 8) {
      setError("Adgangskoden skal være mindst 8 tegn.")
      return
    }

    if (password !== passwordConfirm) {
      setError("Adgangskoderne er ikke ens. Prøv igen.")
      return
    }

    const ageNumber = age ? Number(age) : null
    if (age && (Number.isNaN(ageNumber) || ageNumber! < 18)) {
      setError("Alder skal være et tal og mindst 18.")
      return
    }

    setIsSubmitting(true)

    try {
      // 1) Opret bruger + profil
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          age: ageNumber,
          bio: bio.trim() || null,
          sexualOrientation,
          showOrientation,
          email: email.trim().toLowerCase(),
          password,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => null)
        const message =
          data?.error || "Der opstod en fejl under oprettelse af kontoen."
        setError(message)
        setIsSubmitting(false)
        return
      }

      // 2) Auto-login med credentials
      const signInResult = await signIn("credentials", {
        redirect: false,
        email: email.trim().toLowerCase(),
        password,
      })

      if (signInResult?.error) {
        // Konto er oprettet, men login fejlede
        setInfo("Konto oprettet, men login fejlede. Log ind manuelt.")
        setIsSubmitting(false)
        return
      }

      // 3) Redirect til Min profil
      router.push("/min-profil")
    } catch (err) {
      console.error("SIGNUP ERROR", err)
      setError("Uventet fejl. Prøv igen om lidt.")
      setIsSubmitting(false)
    }
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-pink-700">Opret profil</h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {info && (
          <div className="rounded-md border border-yellow-200 bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
            {info}
          </div>
        )}

        {/* Navn */}
        <div className="space-y-1">
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700"
          >
            Navn
          </label>
          <input
            id="name"
            type="text"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        {/* Alder */}
        <div className="space-y-1">
          <label
            htmlFor="age"
            className="block text-sm font-medium text-gray-700"
          >
            Alder
          </label>
          <input
            id="age"
            type="number"
            min={18}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="Fx 28"
          />
        </div>

        {/* Kort beskrivelse */}
        <div className="space-y-1">
          <label
            htmlFor="bio"
            className="block text-sm font-medium text-gray-700"
          >
            Kort beskrivelse
          </label>
          <textarea
            id="bio"
            className="min-h-[100px] w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Skriv et par linjer om dig selv…"
          />
        </div>

        {/* Seksuel orientering */}
        <div className="space-y-1">
          <label
            htmlFor="orientation"
            className="block text-sm font-medium text-gray-700"
          >
            Seksuel orientering
          </label>
          <select
            id="orientation"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500"
            value={sexualOrientation}
            onChange={(e) =>
              setSexualOrientation(e.target.value as SexualOrientation)
            }
          >
            <option value="HETERO">Heteroseksuel</option>
            <option value="BI">Biseksuel</option>
            <option value="LESBIAN">Lesbisk</option>
          </select>

          <label className="flex items-center gap-2 pt-1 text-sm text-gray-700">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-gray-300 text-pink-600 focus:ring-pink-500"
              checked={showOrientation}
              onChange={(e) => setShowOrientation(e.target.checked)}
            />
            <span>Vis min orientering offentligt</span>
          </label>
        </div>

        <hr className="border-gray-200" />

        {/* E-mail */}
        <div className="space-y-1">
          <label
            htmlFor="email"
            className="block text-sm font-medium text-gray-700"
          >
            E-mail
          </label>
          <input
            id="email"
            type="email"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {/* Password */}
        <div className="space-y-1">
          <label
            htmlFor="password"
            className="block text-sm font-medium text-gray-700"
          >
            Adgangskode
          </label>
          <input
            id="password"
            type="password"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <p className="text-xs text-gray-500">
            Minimum 8 tegn. Brug gerne både bogstaver og tal.
          </p>
        </div>

        {/* Password gentagelse */}
        <div className="space-y-1">
          <label
            htmlFor="passwordConfirm"
            className="block text-sm font-medium text-gray-700"
          >
            Gentag adgangskode
          </label>
          <input
            id="passwordConfirm"
            type="password"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            required
          />
        </div>

        {/* Submit-knap */}
        <div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center rounded-full bg-pink-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-pink-700 disabled:cursor-not-allowed disabled:bg-pink-300"
          >
            {isSubmitting ? "Opretter profil…" : "Opret profil"}
          </button>
        </div>
      </form>
    </main>
  )
}
