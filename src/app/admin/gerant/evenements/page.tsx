import { supabase } from "@/lib/supabase";
import type { EventItem } from "@/lib/supabase";
import { EvenementsClient } from "./EvenementsClient";

export const dynamic = "force-dynamic";

async function getEvents(): Promise<{ events: EventItem[]; errorMessage: string | null }> {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) {
    console.error(error);
    return { events: [], errorMessage: `${error.message} (code ${error.code ?? "?"})` };
  }
  return { events: (data ?? []) as EventItem[], errorMessage: null };
}

export default async function GerantEvenementsPage() {
  const { events, errorMessage } = await getEvents();

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl text-paper">Gestion des événements</h1>
        <p className="text-fog">Modifie un événement existant ou ajoutes-en un nouveau.</p>
      </header>
      {errorMessage && (
        <p className="rounded-sm border border-oxblood/50 bg-ink-raised px-5 py-4 text-sm text-oxblood">
          Erreur de connexion à la base : {errorMessage}
        </p>
      )}
      <EvenementsClient initialEvents={events} />
    </div>
  );
}
