import { supabase } from "@/lib/supabase";
import { CalendrierClient } from "./CalendrierClient";
import type { AlloRequestWithType } from "../demandes/DemandesClient";

export const dynamic = "force-dynamic";

async function getAcceptedRequests(): Promise<AlloRequestWithType[]> {
  const { data, error } = await supabase
    .from("allo_requests")
    .select("*, allo_types(name, is_custom)")
    .eq("status", "accepted")
    .order("requested_at", { ascending: true });
  if (error) {
    console.error(error);
    return [];
  }
  return data as unknown as AlloRequestWithType[];
}

export default async function CalendrierPage() {
  const requests = await getAcceptedRequests();

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl text-paper">Calendrier</h1>
        <p className="text-fog">Tous les allos acceptés. Clique sur une ligne pour le détail.</p>
      </header>
      <CalendrierClient requests={requests} />
    </div>
  );
}
