import { supabase } from "@/lib/supabase";
import type { AlloType } from "@/lib/supabase";
import { AlloForm } from "./AlloForm";

export const dynamic = "force-dynamic";

async function getAlloTypes(): Promise<AlloType[]> {
  const { data, error } = await supabase
    .from("allo_types")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) {
    console.error(error);
    return [];
  }
  return data as AlloType[];
}

export default async function AlloPage() {
  const alloTypes = await getAlloTypes();

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <h1 className="font-display text-4xl text-paper">Allo</h1>
        <p className="rounded-sm border border-ink-border bg-ink-raised px-5 py-4 text-paper-dim">
          Faites ici vos demandes d&apos;allo, nous répondrons à vos demandes
          sous réserve de listeux disponibles.
        </p>
      </header>

      <AlloForm alloTypes={alloTypes} />
    </div>
  );
}
