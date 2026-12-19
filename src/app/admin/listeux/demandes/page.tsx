import { supabase } from "@/lib/supabase";
import { getCurrentAdminRole } from "@/lib/current-role";
import { DemandesClient, type AlloRequestWithType } from "./DemandesClient";

export const dynamic = "force-dynamic";

async function getPendingRequests(): Promise<AlloRequestWithType[]> {
  const { data, error } = await supabase
    .from("allo_requests")
    .select("*, allo_types(name, is_custom)")
    .eq("status", "pending")
    .order("requested_at", { ascending: true })
    .order("submitted_at", { ascending: true });
  if (error) {
    console.error(error);
    return [];
  }
  return data as unknown as AlloRequestWithType[];
}

export default async function DemandesPage() {
  const [requests, role] = await Promise.all([getPendingRequests(), getCurrentAdminRole()]);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl text-paper">Demandes d&apos;allo</h1>
        <p className="text-fog">
          Triées par créneau demandé, puis par date d&apos;envoi de la demande.
        </p>
      </header>
      <DemandesClient initialRequests={requests} canDelete={role === "gerant"} />
    </div>
  );
}
