"use client"

import { useEffect } from "react"

export default function Toast({
  message,
  onClose,
}: {
  message: string
  onClose: () => void
}) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000)
    return () => clearTimeout(t)
  }, [onClose])

  return (
    <div
      className="
        fixed bottom-4 right-4 z-50
        bg-black text-white text-sm
        px-4 py-2 rounded shadow-lg
        animate-fade-in
      "
    >
      {message}
    </div>
  )
}
