"use client";

import React, { useEffect, useState } from "react";

type Profile = {
  id: string;
  name: string;
  age: number;
  bio?: string | null;
  city?: string | null;
};

type Image = {
  id: string;
  url: string;
  sortOrder: number;
};

export default function ProfileImageUploader() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [images, setImages] = useState<Image[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 1) Hent "min profil" + billeder
  useEffect(() => {
    const loadProfileAndImages = async () => {
      try {
        setLoading(true);
        setError(null);

        // Hent profil knyttet til logget bruger
        const resProfile = await fetch("/api/profile/me");
        if (!resProfile.ok) {
          throw new Error("Kunne ikke hente profil");
        }
        const dataProfile = await resProfile.json();
        const p: Profile | null = dataProfile.profile ?? null;
        setProfile(p);

        if (p) {
          const resImages = await fetch(
            `/api/profile/images?profileId=${p.id}`
          );
          if (resImages.ok) {
            const dataImages = await resImages.json();
            setImages(dataImages.images ?? []);
          }
        }
      } catch (err) {
        console.error(err);
        setError("Kunne ikke hente din profil");
      } finally {
        setLoading(false);
      }
    };

    loadProfileAndImages();
  }, []);

  // 2) Upload håndtering
  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!profile) return;
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("profileId", profile.id);

      const res = await fetch("/api/profile/images", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Upload-fejl:", text);
        setError("Kunne ikke uploade billede");
        return;
      }

      const data = await res.json();
      if (data.image) {
        setImages((prev) => [...prev, data.image as Image]);
      }
    } catch (err) {
      console.error(err);
      setError("Kunne ikke uploade billede");
    } finally {
      setUploading(false);
      event.target.value = ""; // så man kan uploade samme fil igen
    }
  };

  // 3) Slet billede
  const handleDelete = async (imageId: string) => {
    if (!confirm("Er du sikker på, at du vil slette dette billede?")) return;

    setError(null);
    setDeletingId(imageId);

    try {
      const res = await fetch(`/api/profile/images/${imageId}`, {
        method: "DELETE",
      });

      if (!res.ok && res.status !== 204) {
        const text = await res.text();
        console.error("Slet-fejl:", text);
        setError("Kunne ikke slette billede");
        return;
      }

      setImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err) {
      console.error(err);
      setError("Kunne ikke slette billede");
    } finally {
      setDeletingId(null);
    }
  };

  // 4) Render

  if (loading) {
    return (
      <div className="mt-6 text-sm text-gray-500">
        Henter din profil og billeder...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mt-6 text-sm text-red-600">
        Kunne ikke finde en profil knyttet til din bruger.
      </div>
    );
  }

  return (
    <section className="mt-2">
      <p className="text-sm text-gray-600 mb-4">
        Upload billeder til din profil. De vises på din offentlige side.
      </p>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex items-center gap-3 mb-4">
        <label className="inline-flex items-center px-4 py-2 rounded-full bg-pink-500 text-white text-sm font-medium cursor-pointer hover:bg-pink-600 transition">
          {uploading ? "Uploader..." : "Upload nyt billede"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            disabled={uploading}
          />
        </label>
        <span className="text-xs text-gray-500">
          Vælg et billede fra din computer eller telefon.
        </span>
      </div>

      {images.length === 0 ? (
        <p className="mt-2 text-sm text-gray-500">
          Du har endnu ikke uploadet nogen billeder.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {images.map((img) => (
            <div
              key={img.id}
              className="border rounded-lg overflow-hidden bg-white shadow-sm flex flex-col"
            >
              <img
                src={img.url}
                alt="Profilbillede"
                className="w-full h-40 object-cover"
              />
              <button
                type="button"
                onClick={() => handleDelete(img.id)}
                disabled={deletingId === img.id}
                className="text-xs text-red-600 hover:text-red-700 py-2 border-t border-gray-100"
              >
                {deletingId === img.id ? "Sletter..." : "Slet billede"}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
