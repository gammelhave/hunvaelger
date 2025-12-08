// app/page.tsx
import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-pink-50/60 via-white to-white">
      {/* HERO */}
      <section className="border-b border-pink-100/60 bg-white/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 pb-16 pt-10 md:flex-row md:items-center md:gap-12 md:pb-20 md:pt-14">
          {/* Tekstside */}
          <div className="md:w-1/2 space-y-6">
            <div className="inline-flex items-center rounded-full bg-pink-50 px-3 py-1 text-xs font-medium text-pink-700 ring-1 ring-pink-100">
              Når hun vælger – på den trygge måde
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
  Hun har{" "}
  <span className="text-pink-600">
    kontrollen
  </span>{" "}
  – scan hendes QR-kode.
</h1>


            <p className="max-w-xl text-sm leading-relaxed text-gray-700 sm:text-base">
              HunVælger er et enkelt og trygt kontaktkoncept:
              Kvinder viser deres profil via en QR-kode i den
              virkelige verden – og mænd, der scanner koden, kan
              sende en diskret henvendelse gennem os. Ingen
              offentlige matches, ingen besked-kaos. Bare{" "}
              <strong>rolige, ærlige henvendelser</strong>, hvor
              hun altid siger ja eller nej.
            </p>

            {/* Primære knapper */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/tilmeld"
                className="inline-flex items-center justify-center rounded-full bg-pink-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-pink-300/40 transition hover:bg-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2"
              >
                Opret profil
              </Link>

              <Link
                href="/p"
                className="inline-flex items-center justify-center rounded-full border border-pink-200 bg-white px-5 py-2.5 text-sm font-semibold text-pink-700 shadow-sm transition hover:border-pink-300 hover:bg-pink-50"
              >
                Se profiler (for interesserede)
              </Link>
            </div>

            {/* Lille infotekst */}
            <p className="max-w-md text-xs text-gray-500">
              Passer særligt godt til modne og senior kvinder, der
              ønsker en tryg måde at blive kontaktet på – og til
              mænd, der sætter pris på respektfuld og tydelig
              kontakt.
            </p>
          </div>

          {/* Billedside */}
          <div className="md:w-1/2">
            <div className="relative mx-auto flex max-w-md items-center justify-center">
              {/* Telefon-mockup */}
              <div className="relative z-10 w-64 sm:w-72 rounded-[2.2rem] bg-black/90 p-3 shadow-2xl shadow-pink-300/50">
                <div className="rounded-[1.8rem] bg-white p-3">
                  <div className="mb-3 flex items-center gap-2">
                    <div className="h-8 w-8 overflow-hidden rounded-full bg-pink-100">
                      <Image
                        src="/hero-phone.png"
                        alt="Eksempel på HunVælger-profil på en telefon"
                        width={128}
                        height={128}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-900">
                        Charlotte, 58 år
                      </p>
                      <p className="text-[11px] text-gray-500">
                        “Leder efter en rolig, nærværende mand”
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 rounded-xl bg-pink-50/80 p-3 text-[11px] text-gray-700">
                    <p>
                      • QR-kode bæres på smykke, kort eller taske –
                      kun dem, der scanner, kan kontakte hende.
                    </p>
                    <p>
                      • Hun godkender alle henvendelser gennem
                      HunVælger – før kontaktoplysninger deles.
                    </p>
                  </div>
                </div>
              </div>

              {/* QR-kort */}
              <div className="absolute -right-4 top-12 w-36 sm:-right-8 sm:w-40 rounded-2xl border border-pink-100 bg-white p-3 shadow-lg shadow-pink-200/60">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                  Hendes QR-kort
                </p>
                <div className="mt-1 h-20 w-full overflow-hidden rounded-lg bg-pink-50">
                  <Image
                    src="/qr-card.png"
                    alt="Eksempel på HunVælger QR-kort"
                    width={160}
                    height={160}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="mt-1 text-[10px] text-gray-500">
                  Scan → send rolig henvendelse.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SÅDAN FUNGERER DET */}
      <section className="bg-pink-50/40">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-14">
          <div className="mb-8 max-w-3xl">
            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Sådan fungerer HunVælger
            </h2>
            <p className="mt-2 text-sm text-gray-700 sm:text-base">
              Konceptet er enkelt: Kvinden har kontrollen hele
              vejen – fra første scan til den endelige “ja tak”
              eller “nej tak”.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
              <div className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-pink-600 text-xs font-semibold text-white">
                1
              </div>
              <h3 className="text-sm font-semibold text-gray-900">
                Hun opretter sin profil
              </h3>
              <p className="mt-2 text-sm text-gray-700">
                En kort, ærlig profil med alder, interesser og
                hvad hun søger. Hun vælger selv, om seksuel
                orientering skal vises.
              </p>
            </div>

            <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
              <div className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-pink-600 text-xs font-semibold text-white">
                2
              </div>
              <h3 className="text-sm font-semibold text-gray-900">
                Hun bærer sin QR-kode
              </h3>
              <p className="mt-2 text-sm text-gray-700">
                QR-koden kan være på et kort, et smykke, et cover
                eller noget helt fjerde. Kun dem, der scanner
                koden, kan finde netop hendes profil.
              </p>
            </div>

            <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
              <div className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-pink-600 text-xs font-semibold text-white">
                3
              </div>
              <h3 className="text-sm font-semibold text-gray-900">
                Han scanner og sender henvendelse
              </h3>
              <p className="mt-2 text-sm text-gray-700">
                Den interesserede udfylder en kort, respektfuld
                besked. HunVælger videresender – og hun bestemmer,
                om kontakten skal fortsætte.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TRYGHED / FORDELE */}
      <section>
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-14">
          <div className="mb-8 max-w-3xl">
            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Tryg, stille og ordentlig kontakt
            </h2>
            <p className="mt-2 text-sm text-gray-700 sm:text-base">
              HunVælger er skabt til kvinder, der gerne vil kunne
              sige “hej” til verden – uden at blive oversvømmet af
              beskeder. Og til mænd, der ønsker en moden og
              respektfuld vej ind.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
              <div className="mb-3 text-2xl">🛡️</div>
              <h3 className="text-sm font-semibold text-gray-900">
                Hun deler aldrig mere, end hun vil
              </h3>
              <p className="mt-2 text-sm text-gray-700">
                Kontaktoplysninger deles først, når hun siger ja.
                Alt starter via hendes profil – ikke via
                tilfældige beskeder på sociale medier.
              </p>
            </div>

            <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
              <div className="mb-3 text-2xl">🎯</div>
              <h3 className="text-sm font-semibold text-gray-900">
                Kun dem, der scanner, kan skrive
              </h3>
              <p className="mt-2 text-sm text-gray-700">
                Hun møder folk i virkeligheden – i byen, til
                arrangementer, på café. QR-koden sikrer, at kun dem
                der reelt har mødt hende, kan kontakte hende.
              </p>
            </div>

            <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
              <div className="mb-3 text-2xl">🤝</div>
              <h3 className="text-sm font-semibold text-gray-900">
                God til modne &amp; senior relationer
              </h3>
              <p className="mt-2 text-sm text-gray-700">
                Roligt tempo, klare rammer og fokus på respekt.
                Især velegnet til dig, der gerne vil møde nogen
                uden at “være på” i en almindelig dating-app.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BUND-CTA */}
      <section className="border-t border-pink-100 bg-pink-50/60">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-10 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
              Klar til at lade ham scanne – når du selv er klar?
            </h2>
            <p className="mt-1 text-sm text-gray-700">
              Opret din profil på få minutter, og få din egen
              HunVælger-QR klar til smykke, kort eller taske.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/tilmeld"
              className="inline-flex items-center justify-center rounded-full bg-pink-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-pink-300/40 transition hover:bg-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2"
            >
              Opret profil nu
            </Link>
            <Link
              href="/om"
              className="inline-flex items-center justify-center rounded-full border border-pink-200 bg-white px-5 py-2.5 text-sm font-semibold text-pink-700 shadow-sm transition hover:border-pink-300 hover:bg-pink-50"
            >
              Læs mere om HunVælger
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
