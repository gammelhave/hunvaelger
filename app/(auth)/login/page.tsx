"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function UserLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (!res?.ok) {
      setError("Forkert email eller adgangskode");
      return;
    }

    // Hvis brugeren er admin → send til /admin
    if (email === "admin@hunvaelger.dk") {
      router.push("/admin");
      return;
    }

    // Almindelig bruger → til profiler
    router.push("/p");
  }

  return (
    <div className="max-w-md mx-auto py-20">
      <h1 className="text-2xl font-bold mb-6">Log ind</h1>

      <form onSubmit={handleLogin} className="space-y-4">
        {error && (
          <p className="p-3 bg-red-100 text-red-700 rounded">{error}</p>
        )}

        <input
          type="email"
          placeholder="Email"
          className="w-full border p-2 rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Kodeord"
          className="w-full border p-2 rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          type="submit"
          className="w-full bg-pink-600 text-white p-2 rounded"
        >
          Log ind
        </button>
      </form>
    </div>
  );
}
