import { supabase } from "./supabase";

export type LeaderboardEntry = {
  pseudo: string;
  score: number;
};

// Bornes (UTC) du jour calendaire actuel, en heure de Paris (+01:00, pas de
// changement d'heure d'été à cette période de l'année — cohérent avec le
// reste du site qui est de toute façon scopé à janvier 2027).
function getParisDayBoundsUTC(now: Date = new Date()): { startISO: string; endISO: string } {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(now);
  const y = parts.find((p) => p.type === "year")!.value;
  const m = parts.find((p) => p.type === "month")!.value;
  const d = parts.find((p) => p.type === "day")!.value;
  const start = new Date(`${y}-${m}-${d}T00:00:00+01:00`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { startISO: start.toISOString(), endISO: end.toISOString() };
}

// "Classement des joueurs" = une ligne par pseudo (son meilleur score du jour),
// pas une ligne par partie. On récupère un paquet large de parties du jour,
// déjà triées par score, puis on garde la première occurrence de chaque
// pseudo (= son meilleur score, grâce au tri).
export async function fetchTodayLeaderboard(): Promise<{
  entries: LeaderboardEntry[];
  errorMessage: string | null;
}> {
  const { startISO, endISO } = getParisDayBoundsUTC();
  const { data, error } = await supabase
    .from("game_scores")
    .select("pseudo, score")
    .gte("played_at", startISO)
    .lt("played_at", endISO)
    .order("score", { ascending: false })
    .limit(300);

  if (error) {
    return { entries: [], errorMessage: `${error.message} (code ${error.code ?? "?"})` };
  }

  const bestByPseudo = new Map<string, LeaderboardEntry>();
  for (const row of data ?? []) {
    const key = row.pseudo.trim().toLowerCase();
    if (!bestByPseudo.has(key)) {
      bestByPseudo.set(key, { pseudo: row.pseudo, score: row.score });
    }
  }

  return { entries: [...bestByPseudo.values()].slice(0, 10), errorMessage: null };
}

export async function submitScore(pseudo: string, score: number): Promise<string | null> {
  const { error } = await supabase.from("game_scores").insert({ pseudo, score });
  return error ? `${error.message} (code ${error.code ?? "?"})` : null;
}
