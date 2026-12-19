import { supabase } from "@/lib/supabase";
import type { AlloType } from "@/lib/supabase";
import { AllosClient } from "./AllosClient";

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

export default async function GerantAllosPage() {
  const alloTypes = await getAlloTypes();

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl text-paper">Gestion des allos</h1>
        <p className="text-fog">
          Ajoute un nouvel allo ou une photo descriptive pour un allo existant.
        </p>
      </header>
      <AllosClient initialAlloTypes={alloTypes} />
    </div>
  );
}
