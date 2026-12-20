"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  fromParisInputValue,
  getShotgunOpensAt,
  toParisInputValue,
  type MealService,
} from "@/lib/meal-days";

export function MenuEditForm({
  date,
  service,
  initialMenuText,
  initialShotgunOpensAt,
}: {
  date: string;
  service: string;
  initialMenuText: string | null;
  initialShotgunOpensAt: string | null;
}) {
  const [menuText, setMenuText] = useState(initialMenuText ?? "");
  const defaultOpensAt = getShotgunOpensAt(date, service as MealService).toISOString();
  const [opensAtInput, setOpensAtInput] = useState(
    toParisInputValue(initialShotgunOpensAt ?? defaultOpensAt)
  );
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    const { error } = await supabase.from("meal_menus").upsert(
      {
        meal_date: date,
        service,
        menu_text: menuText,
        shotgun_opens_at: fromParisInputValue(opensAtInput),
      },
      { onConflict: "meal_date,service" }
    );
    setStatus(error ? "idle" : "saved");
  }

  function resetToDefault() {
    setOpensAtInput(toParisInputValue(defaultOpensAt));
    setStatus("idle");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" key={`${date}-${service}`}>
      <div className="flex flex-col gap-2">
        <label htmlFor="menu-text" className="font-display text-xl text-paper">
          Menu du jour
        </label>
        <textarea
          id="menu-text"
          rows={2}
          value={menuText}
          onChange={(e) => {
            setMenuText(e.target.value);
            setStatus("idle");
          }}
          placeholder="Ex : Gratin dauphinois et salade verte"
          className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="opens-at" className="text-sm text-fog">
          Heure d&apos;ouverture du shotgun (par défaut : midi 12h00, soir 19h30 le jour même)
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <input
            id="opens-at"
            type="datetime-local"
            value={opensAtInput}
            onChange={(e) => {
              setOpensAtInput(e.target.value);
              setStatus("idle");
            }}
            className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
          />
          <button
            type="button"
            onClick={resetToDefault}
            className="text-sm text-fog underline decoration-dotted underline-offset-4 hover:text-brass-bright"
          >
            Remettre l&apos;horaire par défaut
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={status === "saving"}
        className="self-start rounded-sm bg-brass px-5 py-2 text-sm text-ink hover:bg-brass-bright disabled:opacity-60"
      >
        {status === "saving" ? "Enregistrement..." : status === "saved" ? "Enregistré ✓" : "Enregistrer"}
      </button>
    </form>
  );
}
