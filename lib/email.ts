// lib/email.ts
import { Resend } from "resend"

const resendApiKey = process.env.RESEND_API_KEY

if (!resendApiKey) {
  console.warn(
    "[email] RESEND_API_KEY is not set – emails will NOT be sent (this is fine for lokal udvikling)."
  )
}

const resend = resendApiKey ? new Resend(resendApiKey) : null

type NewInterestEmailParams = {
  to: string
  profileName: string
  guestName: string
  guestContact?: string | null
  guestMessage?: string | null
  adminLink?: string
}

export async function sendNewInterestEmail(params: NewInterestEmailParams) {
  // Hvis vi ikke har API-key, så gør vi ingenting:
  if (!resend) {
    console.log("[email] Skipper sendNewInterestEmail – ingen RESEND_API_KEY sat.")
    return
  }

  const from = process.env.FROM_EMAIL || "no-reply@hunvaelger.dk"

  const { to, profileName, guestName, guestContact, guestMessage, adminLink } =
    params

  const subject = `Ny henvendelse til profil: ${profileName}`

  const html = `
    <h2>Ny henvendelse på HunVælger</h2>
    <p><strong>Profil:</strong> ${profileName}</p>
    <p><strong>Fra:</strong> ${guestName || "Ukendt gæst"}</p>
    <p><strong>Kontaktoplysninger:</strong> ${
      guestContact || "ikke oplyst"
    }</p>
    <p><strong>Besked:</strong><br/>${
      guestMessage?.replace(/\n/g, "<br/>") || "—"
    }</p>
    ${
      adminLink
        ? `<p>Se henvendelsen i admin: <a href="${adminLink}">${adminLink}</a></p>`
        : ""
    }
  `

  await resend.emails.send({
    from,
    to,
    subject,
    html,
  })
}
