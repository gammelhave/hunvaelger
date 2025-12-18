"use client";

import { useState } from "react";

export default function ImageUploader({ images, onUploaded }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Filen skal være et billede");
      return;
    }

    setUploading(true);
    setError("");

    const form = new FormData();
    form.append("file", file);

    const res = await fetch("/api/images/upload", {
      method: "POST",
      body: form,
    });

    const data = await res.json();

    setUploading(false);

    if (!res.ok) {
      setError(data.error || "Fejl ved upload");
      return;
    }

    onUploaded(data.image);
  }

  return (
    <div className="space-y-4">
      {/* Upload-knap */}
      <label className="block w-full cursor-pointer rounded-xl border border-pink-200 bg-pink-50 p-4 text-center text-sm font-medium text-pink-700 hover:bg-pink-100">
        + Upload billede
        <input type="file" className="hidden" onChange={handleUpload} />
      </label>

      {uploading && <p className="text-pink-600 text-sm">Uploader...</p>}
      {error && <p className="text-red-600 text-sm">{error}</p>}

      {/* Eksisterende billeder */}
      <div className="grid grid-cols-3 gap-3">
        {images.map((img) => (
          <div key={img.id}>
            <img
              src={img.url}
              className="w-full rounded-xl object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
