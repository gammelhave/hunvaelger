"use client";

export default function AdminImageItem({ image, onDelete }) {
  return (
    <div className="relative group">
      <img
        src={image.url}
        alt=""
        className="w-32 h-32 object-cover rounded border"
      />

      <button
        onClick={() => onDelete(image.id)}
        className="absolute top-1 right-1 bg-red-600 text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition"
      >
        Slet
      </button>
    </div>
  );
}
