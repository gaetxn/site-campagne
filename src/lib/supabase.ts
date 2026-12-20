import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  // On ne jette pas d'erreur bloquante au build : on préfère un message clair
  // à l'exécution plutôt qu'un crash silencieux de la build Vercel.
  console.warn(
    "NEXT_PUBLIC_SUPABASE_URL ou NEXT_PUBLIC_SUPABASE_ANON_KEY manquant(e) : " +
      "ajoute ces variables dans .env.local (dev) ou Vercel > Settings > Environment Variables (prod)."
  );
}

// createClient() exige une URL valide : si la variable d'env est absente, on
// retombe sur un placeholder pour ne jamais faire planter le build entier.
// Les appels réseau échoueront proprement à l'exécution avec un message
// clair dans la console, au lieu de casser la compilation de toutes les pages.
export const supabase = createClient(
  url && url.length > 0 ? url : "https://placeholder.supabase.co",
  anonKey && anonKey.length > 0 ? anonKey : "placeholder-anon-key",
  { auth: { persistSession: false } }
);

export type AlloType = {
  id: string;
  name: string;
  description: string;
  photo_url: string | null;
  is_custom: boolean;
  sort_order: number;
  active: boolean;
};

export type AlloRequest = {
  id: string;
  allo_type_id: string;
  custom_detail: string | null;
  requested_at: string;
  full_name: string;
  phone: string;
  location: string;
  submitted_at: string;
  status: "pending" | "accepted" | "deleted";
  accepted_by: string | null;
  accepted_at: string | null;
};

export type EventItem = {
  id: string;
  name: string;
  description: string | null;
  event_label: string | null;
  photo_urls: string[];
  sort_order: number;
};

export type MealMenu = {
  meal_date: string;
  service: "midi" | "soir";
  menu_text: string | null;
  shotgun_opens_at: string | null;
};

export type MealSignup = {
  id: string;
  meal_date: string;
  service: "midi" | "soir";
  full_name: string;
  first_name: string;
  delivery_location: string;
  submitted_at: string;
  delivered: boolean;
};
