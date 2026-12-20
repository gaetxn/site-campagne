import { supabase } from "@/lib/supabase";
import { getCurrentAdminRole } from "@/lib/current-role";
import { CalendrierClient } from "./CalendrierClient";
import type { AlloRequestWithType } from "../demandes/DemandesClient";

export const dynamic = "force-dynamic";

async function getAcceptedRequests(): Promise<{ requests: AlloRequestWithType[]; errorMessage: string | null }> {
  const { data, error } = await supabase
    .from("allo_requests")
    .select("*, allo_types(name, is_custom)")
    .eq("status", "accepted")
    .order("requested_at", { ascending: true });
  if (error) {
    console.error(error);
    return { requests: [], errorMessage: `${error.message} (code ${error.code ?? "?"})` };
  }
  return { requests: data as unknown as AlloRequestWithType[], errorMessage: null };
}

export default async function CalendrierPage() {
  const [{ requests, errorMessage }, role] = await Promise.all([
    getAcceptedRequests(),
    getCurrentAdminRole(),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl text-paper">Calendrier</h1>
        <p className="text-fog">Tous les allos acceptés. Clique sur une ligne pour le détail.</p>
      </header>
      {errorMessage && (
        <p className="rounded-sm border border-oxblood/50 bg-ink-raised px-5 py-4 text-sm text-oxblood">
          Erreur de connexion à la base : {errorMessage}
        </p>
      )}
      <CalendrierClient requests={requests} canDelete={role === "gerant"} />
    </div>
  );
}
