"use client";

import { useRouter } from "next/navigation";

type AdminTopbarProps = {
  email?: string | null;
};

export default function AdminTopbar({ email }: AdminTopbarProps) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", {
      method: "POST",
    });

    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="w-full bg-white border-b">
      <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <span className="font-bold text-lg">HunVælger – Admin</span>
          {email && (
            <span className="text-xs text-gray-500 break-all">
              {email}
            </span>
          )}
        </div>

        <button
          onClick={handleLogout}
          className="text-sm border rounded-full px-3 py-1 hover:bg-gray-50"
        >
          Log ud
        </button>
      </div>
    </header>
  );
}
