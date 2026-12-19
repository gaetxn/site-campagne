"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import type { MealService } from "@/lib/meal-days";
import type { MealSignup } from "@/lib/supabase";

type Status = "idle" | "submitting" | "done" | "error";

export function ShotgunClient({
  date,
  service,
  initialSignups,
}: {
  date: string;
  service: MealService;
  initialSignups: MealSignup[];
}) {
  const [signups, setSignups] = useState(initialSignups);
  const [fullName, setFullName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage(null);

    const { data, error } = await supabase
      .from("meal_signups")
      .insert({
        meal_date: date,
        service,
        full_name: fullName,
        first_name: firstName,
        delivery_location: deliveryLocation,
      })
      .select()
      .single();

    if (error || !data) {
      console.error(error);
      setErrorMessage("L'inscription a échoué, réessaie dans un instant.");
      setStatus("error");
      return;
    }

    setSignups((prev) => [...prev, data as MealSignup].slice(0, 100));
    setStatus("done");
  }

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-3">
        <h2 className="font-display text-xl text-paper">
          Résultat du shotgun — {signups.length} / 100
        </h2>
        {signups.length === 0 ? (
          <p className="text-fog">Personne ne s&apos;est encore inscrit.</p>
        ) : (
          <ol className="flex flex-col gap-1 text-paper-dim">
            {signups.map((s, i) => (
              <li key={s.id} className="flex gap-3">
                <span className="w-8 shrink-0 text-right text-fog">{i + 1}.</span>
                <span>
                  {s.first_name} {s.full_name}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="engraved-rule" />

      {status === "done" ? (
        <div className="rounded-sm border border-moss/40 bg-ink-raised px-6 py-6 text-center">
          <p className="font-display text-xl text-paper">Inscription prise en compte !</p>
        </div>
      ) : signups.length >= 100 ? (
        <p className="text-fog">
          Les 100 premières places sont prises pour ce service.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <h2 className="font-display text-xl text-paper">S&apos;inscrire au shotgun</h2>
          <div className="flex flex-col gap-2">
            <label htmlFor="full-name" className="text-sm text-fog">
              Nom
            </label>
            <input
              id="full-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="first-name" className="text-sm text-fog">
              Prénom
            </label>
            <input
              id="first-name"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="delivery-location" className="text-sm text-fog">
              Lieu de livraison
            </label>
            <input
              id="delivery-location"
              required
              value={deliveryLocation}
              onChange={(e) => setDeliveryLocation(e.target.value)}
              className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
            />
          </div>
          {errorMessage && <p className="text-sm text-oxblood">{errorMessage}</p>}
          <button
            type="submit"
            disabled={status === "submitting"}
            className="self-start rounded-sm bg-brass px-6 py-3 font-display text-lg text-ink transition-colors hover:bg-brass-bright disabled:opacity-60"
          >
            {status === "submitting" ? "Envoi..." : "S'inscrire"}
          </button>
        </form>
      )}
    </div>
  );
}
