import { supabase } from "@/lib/supabase";
import type { AlloType } from "@/lib/supabase";
import { AllosClient } from "./AllosClient";

export const dynamic = "force-dynamic";

async function getAlloTypes(): Promise<{ alloTypes: AlloType[]; errorMessage: string | null }> {
  const { data, error } = await supabase
    .from("allo_types")
    .select("*")
    .order("active", { ascending: false })
    .order("sort_order", { ascending: true });
  if (error) {
    console.error(error);
    return { alloTypes: [], errorMessage: `${error.message} (code ${error.code ?? "?"})` };
  }
  return { alloTypes: (data ?? []) as AlloType[], errorMessage: null };
}

export default async function GerantAllosPage() {
  const { alloTypes, errorMessage } = await getAlloTypes();

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl text-paper">Gestion des allos</h1>
        <p className="text-fog">
          Ajoute un nouvel allo ou une photo descriptive pour un allo existant.
        </p>
      </header>
      {errorMessage && (
        <p className="rounded-sm border border-oxblood/50 bg-ink-raised px-5 py-4 text-sm text-oxblood">
          Erreur de connexion à la base : {errorMessage}
        </p>
      )}
      <AllosClient initialAlloTypes={alloTypes} />
    </div>
  );
}
