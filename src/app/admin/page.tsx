"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (!res.ok) {
      setError("Mot de passe incorrect.");
      setSubmitting(false);
      return;
    }

    const { role } = await res.json();
    const next = searchParams.get("next");
    router.push(next ?? (role === "gerant" ? "/admin/gerant/allos" : "/admin/listeux/demandes"));
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-sm flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-sm text-fog">
          Mot de passe
        </label>
        <input
          id="password"
          type="password"
          autoFocus
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
        />
      </div>
      {error && <p className="text-sm text-oxblood">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="self-start rounded-sm bg-brass px-6 py-3 font-display text-lg text-ink transition-colors hover:bg-brass-bright disabled:opacity-60"
      >
        {submitting ? "Connexion..." : "Se connecter"}
      </button>
    </form>
  );
}

export default function AdminPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-4xl text-paper">Admin</h1>
        <p className="text-fog">Réservé aux listeux et gérants de la liste.</p>
      </header>
      <Suspense fallback={null}>
        <AdminLoginForm />
      </Suspense>
    </div>
  );
}
