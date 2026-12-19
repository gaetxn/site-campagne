"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export function MenuEditForm({
  date,
  service,
  initialMenuText,
}: {
  date: string;
  service: string;
  initialMenuText: string | null;
}) {
  const [menuText, setMenuText] = useState(initialMenuText ?? "");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    const { error } = await supabase
      .from("meal_menus")
      .upsert({ meal_date: date, service, menu_text: menuText }, { onConflict: "meal_date,service" });
    setStatus(error ? "idle" : "saved");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" key={`${date}-${service}`}>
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
