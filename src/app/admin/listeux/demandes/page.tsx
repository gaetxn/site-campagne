import { supabase } from "@/lib/supabase";
import { getCurrentAdminRole } from "@/lib/current-role";
import { DemandesClient, type AlloRequestWithType } from "./DemandesClient";

export const dynamic = "force-dynamic";

async function getPendingRequests(): Promise<{ requests: AlloRequestWithType[]; errorMessage: string | null }> {
  const { data, error } = await supabase
    .from("allo_requests")
    .select("*, allo_types(name, is_custom)")
    .eq("status", "pending")
    .order("requested_at", { ascending: true })
    .order("submitted_at", { ascending: true });
  if (error) {
    console.error(error);
    return { requests: [], errorMessage: `${error.message} (code ${error.code ?? "?"})` };
  }
  return { requests: data as unknown as AlloRequestWithType[], errorMessage: null };
}

export default async function DemandesPage() {
  const [{ requests, errorMessage }, role] = await Promise.all([
    getPendingRequests(),
    getCurrentAdminRole(),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl text-paper">Demandes d&apos;allo</h1>
        <p className="text-fog">
          Triées par créneau demandé, puis par date d&apos;envoi de la demande.
        </p>
      </header>
      {errorMessage && (
        <p className="rounded-sm border border-oxblood/50 bg-ink-raised px-5 py-4 text-sm text-oxblood">
          Erreur de connexion à la base : {errorMessage}
        </p>
      )}
      <DemandesClient initialRequests={requests} canDelete={role === "gerant"} />
    </div>
  );
}
