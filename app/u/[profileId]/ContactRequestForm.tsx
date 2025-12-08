"use client";

import React, { useState, FormEvent } from "react";

type ContactRequestFormProps = {
  profileId: string;
  profileName?: string | null;
};

export default function ContactRequestForm({
  profileId,
  profileName,
}: ContactRequestFormProps) {
  const [guestName, setGuestName] = useState("");
  const [guestContact, setGuestContact] = useState("");
  const [guestMessage, setGuestMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/interests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profileId,
          guestName,
          guestContact,
          guestMessage,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        console.error("Error from /api/interests:", data);
        setError("Kunne ikke sende henvendelsen. Prøv igen.");
        setSubmitting(false);
        return;
      }

      setSuccess("Din henvendelse er sendt til profilen 💌");
      setGuestName("");
      setGuestContact("");
      setGuestMessage("");
    } catch (err) {
      console.error("Network/unknown error in contact request:", err);
      setError("Teknisk fejl. Prøv igen om lidt.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-8 rounded-2xl bg-pink-50/80 p-6">
      <h2 className="mb-2 text-xl font-semibold text-pink-700">
        Kontakt {profileName || "profilen"}
      </h2>
      <p className="mb-4 text-sm text-gray-600">
        Skriv en kort besked og dine kontaktoplysninger, så kan hun vende tilbage
        til dig.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="guestName"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Dit navn
          </label>
          <input
            id="guestName"
            type="text"
            className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Fx Mads, 34 år"
          />
        </div>

        <div>
          <label
            htmlFor="guestContact"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Kontaktoplysninger
          </label>
          <input
            id="guestContact"
            type="text"
            className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
            value={guestContact}
            onChange={(e) => setGuestContact(e.target.value)}
            placeholder="Telefon, email eller andet"
          />
        </div>

        <div>
          <label
            htmlFor="guestMessage"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Besked
          </label>
          <textarea
            id="guestMessage"
            rows={4}
            className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
            value={guestMessage}
            onChange={(e) => setGuestMessage(e.target.value)}
            placeholder="Skriv et par linjer om dig selv og hvorfor du skriver 🙂"
          />
        </div>

        {error && (
          <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        {success && (
          <p className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-pink-600 py-2 text-sm font-semibold text-white hover:bg-pink-700 disabled:opacity-60"
        >
          {submitting ? "Sender henvendelse..." : "Send henvendelse"}
        </button>
      </form>
    </div>
  );
}
