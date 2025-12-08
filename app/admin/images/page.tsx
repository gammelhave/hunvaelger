/// app/admin/images/page.tsx
import ImageManager from "./ImageManager"

export const dynamic = "force-dynamic"

export default function AdminImagesPage() {
  return (
    <div className="space-y-4 sm:space-y-6">
      <header>
        <h1 className="text-lg font-semibold sm:text-xl">
          Rediger billeder
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Upload nye profilbilleder, se eksisterende, og slet dem der ikke længere skal bruges.
        </p>
      </header>

      <ImageManager />
    </div>
  )
}
