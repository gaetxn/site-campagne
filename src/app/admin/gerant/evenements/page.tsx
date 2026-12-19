import { supabase } from "@/lib/supabase";
import type { EventItem } from "@/lib/supabase";
import { EvenementsClient } from "./EvenementsClient";

export const dynamic = "force-dynamic";

async function getEvents(): Promise<EventItem[]> {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) {
    console.error(error);
    return [];
  }
  return data as EventItem[];
}

export default async function GerantEvenementsPage() {
  const events = await getEvents();

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl text-paper">Gestion des événements</h1>
        <p className="text-fog">Modifie un événement existant ou ajoutes-en un nouveau.</p>
      </header>
      <EvenementsClient initialEvents={events} />
    </div>
  );
}
