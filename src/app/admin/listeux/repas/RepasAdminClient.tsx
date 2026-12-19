"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import type { MealSignup } from "@/lib/supabase";

export function RepasAdminClient({
  date,
  service,
  initialSignups,
  canDelete = false,
}: {
  date: string;
  service: string;
  initialSignups: MealSignup[];
  canDelete?: boolean;
}) {
  const [signups, setSignups] = useState(initialSignups);

  async function toggleDelivered(id: string, delivered: boolean) {
    const { error } = await supabase
      .from("meal_signups")
      .update({ delivered })
      .eq("id", id);
    if (!error) {
      setSignups((prev) => prev.map((s) => (s.id === id ? { ...s, delivered } : s)));
    }
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("meal_signups").delete().eq("id", id);
    if (!error) setSignups((prev) => prev.filter((s) => s.id !== id));
  }

  const aLivrer = signups.filter((s) => !s.delivered);
  const livrees = signups.filter((s) => s.delivered);

  function Row({ s }: { s: MealSignup }) {
    return (
      <li className="flex items-center justify-between gap-3 rounded-sm border border-ink-border bg-ink-raised px-4 py-3">
        <span className="text-paper-dim">
          {s.first_name} {s.full_name} — <span className="text-brass-bright">{s.delivery_location}</span>
        </span>
        <span className="flex gap-3">
          <button
            type="button"
            onClick={() => toggleDelivered(s.id, !s.delivered)}
            className="text-sm text-brass-bright hover:underline"
          >
            {s.delivered ? "Remettre à livrer" : "Marquer livré"}
          </button>
          {canDelete && (
            <button
              type="button"
              onClick={() => handleDelete(s.id)}
              className="text-sm text-oxblood hover:underline"
            >
              Supprimer
            </button>
          )}
        </span>
      </li>
    );
  }

  return (
    <div className="flex flex-col gap-10" key={`${date}-${service}`}>
      <div className="flex flex-col gap-3">
        <h2 className="font-display text-xl text-paper">
          Personnes à livrer ({aLivrer.length})
        </h2>
        {aLivrer.length === 0 ? (
          <p className="text-fog">Personne à livrer pour l&apos;instant.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {aLivrer.map((s) => (
              <Row key={s.id} s={s} />
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="font-display text-xl text-paper">
          Personnes livrées ({livrees.length})
        </h2>
        {livrees.length === 0 ? (
          <p className="text-fog">Personne livrée pour l&apos;instant.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {livrees.map((s) => (
              <Row key={s.id} s={s} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
