'use client';

import { QRCodeCanvas } from 'qrcode.react';
import { useSearchParams } from 'next/navigation';

export default function AdminQRPrintPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  if (!token) {
    return (
      <main style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>QR-print</h1>
        <p style={{ marginTop: 12, color: '#b00020' }}>
          Mangler token. Denne side skal åbnes via admin (QR-rotation).
        </p>
      </main>
    );
  }

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://hunvaelger.dk';

  // 🔐 KUN scan-endpoint – aldrig /p eller /u
  const value = `${origin}/scan/${token}`;

  const Item = ({ size, label }: { size: number; label: string }) => (
    <div
      style={{
        border: '1px dashed #ddd',
        padding: 12,
        borderRadius: 12,
        background: '#fff',
      }}
    >
      <div
        style={{
          fontSize: 12,
          color: '#666',
          marginBottom: 8,
          textAlign: 'center',
        }}
      >
        HunVælger • {label}
      </div>

      <div style={{ display: 'grid', placeItems: 'center' }}>
        <QRCodeCanvas value={value} size={size} includeMargin />
      </div>

      <div
        style={{
          fontSize: 10,
          color: '#666',
          marginTop: 8,
          textAlign: 'center',
          wordBreak: 'break-all',
        }}
      >
        {value}
      </div>
    </div>
  );

  return (
    <main
      style={{
        padding: 24,
        background: '#FFF8F3',
        minHeight: '100vh',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <h1
        style={{
          color: '#132C3A',
          fontWeight: 800,
          fontSize: 24,
          marginBottom: 12,
        }}
      >
        QR-print (ADMIN)
      </h1>

      <p style={{ marginBottom: 16, color: '#444', maxWidth: 720 }}>
        Denne QR-kode giver <strong>kun adgang via scanning</strong>.
        Personen kan herefter <strong>kun se denne ene profil</strong>
        og sende en henvendelse.
        <br />
        <br />
        Tip: Brug browserens <strong>Print</strong> (Ctrl+P).
        Laminér eller sæt i keyhanger.
      </p>

      <div
        style={{
          display: 'grid',
          gap: 16,
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        }}
      >
        <Item size={160} label="S" />
        <Item size={220} label="M" />
        <Item size={300} label="L" />
      </div>
    </main>
  );
}
