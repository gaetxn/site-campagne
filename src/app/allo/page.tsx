import { supabase } from "@/lib/supabase";
import type { AlloType } from "@/lib/supabase";
import { AlloForm } from "./AlloForm";

export const dynamic = "force-dynamic";

async function getAlloTypes(): Promise<{ data: AlloType[]; errorMessage: string | null }> {
  const { data, error } = await supabase
    .from("allo_types")
    .select("*")
    .eq("active", true)
    .order("sort_order", { ascending: true });
  if (error) {
    console.error(error);
    return { data: [], errorMessage: `${error.message} (code ${error.code ?? "?"})` };
  }
  return { data: (data ?? []) as AlloType[], errorMessage: null };
}

export default async function AlloPage() {
  const { data: alloTypes, errorMessage } = await getAlloTypes();

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <h1 className="font-display text-4xl text-paper">Allo</h1>
        <p className="rounded-sm border border-ink-border bg-ink-raised px-5 py-4 text-paper-dim">
          Faites ici vos demandes d&apos;allo, nous répondrons à vos demandes
          sous réserve de listeux disponibles.
        </p>
      </header>

      {errorMessage && (
        <p className="rounded-sm border border-oxblood/50 bg-ink-raised px-5 py-4 text-sm text-oxblood">
          Erreur de connexion à la base : {errorMessage}
        </p>
      )}

      <AlloForm alloTypes={alloTypes} />
    </div>
  );
}
