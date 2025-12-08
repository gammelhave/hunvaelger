"use client";

import { useState } from "react";

type ProfileImage = {
  id: string;
  url: string;
};

type ProfileFormProps = {
  initialProfile: {
    id: string;
    name: string;
    age: number;
    bio: string;
    imageUrl: string | null;
    images: ProfileImage[];
  };
};

export default function ProfileForm({ initialProfile }: ProfileFormProps) {
  const [name, setName] = useState(initialProfile.name);
  const [age, setAge] = useState(initialProfile.age.toString());
  const [bio, setBio] = useState(initialProfile.bio ?? "");
  const [imageUrl, setImageUrl] = useState(initialProfile.imageUrl ?? "");
  const [images, setImages] = useState<ProfileImage[]>(
    initialProfile.images || []
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const maxImages = 3;
  const canUploadMore = images.length < maxImages;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch("/api/profile/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          age,
          bio,
          imageUrl: imageUrl || null,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.ok === false) {
        throw new Error(data.message || data.error || "Kunne ikke gemme profilen");
      }

      setMessage("Profilen er gemt ✅");
    } catch (err: any) {
      setError(err.message ?? "Der skete en fejl");
    } finally {
      setSaving(false);
    }
  }

  async function handleUploadChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Filen skal være et billede");
      return;
    }

    setUploading(true);
    setError(null);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/profile/images", {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.ok === false) {
        throw new Error(data.message || data.error || "Kunne ikke uploade billede");
      }

      // API sender { ok: true, image }
      setImages((prev) => [...prev, data.image]);
      setMessage("Billedet er uploadet ✅");
    } catch (err: any) {
      setError(err.message ?? "Der skete en fejl ved upload");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleDeleteImage(id: string) {
    if (!confirm("Vil du slette dette billede?")) return;

    setError(null);
    setMessage(null);

    try {
      const res = await fetch(`/api/profile/images/${id}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.ok === false) {
        throw new Error(
          data.message || data.error || "Kunne ikke slette billede"
        );
      }

      // Fjern billedet lokalt
      setImages((prev) => prev.filter((img) => img.id !== id));
      setMessage("Billedet er slettet ✅");
    } catch (err: any) {
      setError(err.message ?? "Der skete en fejl ved sletning");
    }
  }

  return (
    <div className="space-y-8 max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        {message && (
          <p className="p-3 rounded bg-green-100 text-green-800">{message}</p>
        )}
        {error && (
          <p className="p-3 rounded bg-red-100 text-red-800">{error}</p>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">Navn</label>
          <input
            type="text"
            className="w-full border rounded px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Alder</label>
          <input
            type="number"
            min={18}
            className="w-full border rounded px-3 py-2"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Kort tekst / bio
          </label>
          <textarea
            className="w-full border rounded px-3 py-2 min-h-[100px]"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </div>

        {/* Valgfrit enkelt "cover" imageUrl-felt */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Cover-billede (URL, valgfrit)
          </label>
          <input
            type="text"
            className="w-full border rounded px-3 py-2"
            placeholder="https://..."
            value={imageUrl ?? ""}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <p className="text-xs text-gray-500 mt-1">
            Du kan indsætte et link til et billede her, hvis du vil. Ellers
            bruger vi de uploadede billeder nedenfor.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center px-4 py-2 rounded bg-pink-600 text-white font-medium disabled:opacity-60"
        >
          {saving ? "Gemmer..." : "Gem ændringer"}
        </button>
      </form>

      <section className="border-t pt-6">
        <h2 className="text-lg font-semibold mb-3">Billeder</h2>
        <p className="text-sm text-gray-600 mb-3">
          Du kan uploade op til {maxImages} billeder. Nuværende: {images.length}
          /{maxImages}
        </p>

        <div className="flex flex-wrap gap-4 mb-4">
          {images.map((img) => (
            <div key={img.id} className="relative">
              <img
                src={img.url}
                alt="Profilbillede"
                className="w-32 h-32 object-cover rounded-md border"
              />
              <button
                type="button"
                onClick={() => handleDeleteImage(img.id)}
                className="absolute -top-2 -right-2 rounded-full bg-red-600 text-white text-xs px-2 py-1"
              >
                X
              </button>
            </div>
          ))}
          {images.length === 0 && (
            <p className="text-sm text-gray-500">Ingen billeder endnu.</p>
          )}
        </div>

        {canUploadMore ? (
          <div>
            <label className="block text-sm font-medium mb-1">
              Upload nyt billede
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleUploadChange}
              disabled={uploading}
            />
            {uploading && (
              <p className="text-sm text-gray-600 mt-1">Uploader...</p>
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            Du har allerede {maxImages} billeder. Slet et for at uploade nyt.
          </p>
        )}
      </section>
    </div>
  );
}
