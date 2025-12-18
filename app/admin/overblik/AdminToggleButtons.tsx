"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Toast from "@/app/components/ui/Toast"

export default function AdminToggleButtons({
  profileId,
  profileStatus,
  qrIsActive,
}: {
  profileId: string
  profileStatus: string
  qrIsActive: boolean | null
}) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  async function runAction(
    question: string,
    url: string,
    successMessage: string
  ) {
    if (!confirm(question)) return

    setBusy(true)
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId }),
      })

      if (!res.ok) {
        setToast("Noget gik galt – tjek at du er logget ind som admin.")
        return
      }

      setToast(successMessage)
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  const profileIsHidden = profileStatus === "HIDDEN"

  return (
    <>
      {/* QR toggle */}
      <button
        type="button"
        className="px-3 py-1 text-sm border rounded disabled:opacity-50"
        disabled={busy || qrIsActive === null}
        title={
          qrIsActive === null
            ? "Opret QR først"
            : "Slå QR til eller fra"
        }
        onClick={() =>
          runAction(
            qrIsActive
              ? "Vil du slå QR-koden FRA? Ingen kan scanne profilen."
              : "Vil du slå QR-koden TIL igen?",
            "/api/admin/qr/toggle",
            qrIsActive ? "QR slået fra" : "QR slået til"
          )
        }
      >
        {qrIsActive === null
          ? "QR mangler"
          : qrIsActive
          ? "Slå QR fra"
          : "Slå QR til"}
      </button>

      {/* Profile toggle */}
      <button
        type="button"
        className="px-3 py-1 text-sm border rounded disabled:opacity-50"
        disabled={busy}
        onClick={() =>
          runAction(
            profileIsHidden
              ? "Vil du aktivere profilen igen?"
              : "Vil du deaktivere profilen? Den kan ikke ses eller kontaktes.",
            "/api/admin/profile/toggle",
            profileIsHidden
              ? "Profil aktiveret"
              : "Profil deaktiveret"
          )
        }
      >
        {profileIsHidden ? "Aktivér profil" : "Deaktivér profil"}
      </button>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </>
  )
}
