"use client";

import { useEffect, useState } from "react";
import { fetchTodayLeaderboard, submitScore, type LeaderboardEntry } from "@/lib/game-leaderboard";
import { DodgeGame } from "./DodgeGame";

const PSEUDO_STORAGE_KEY = "pb_espace_detente_pseudo";

type Phase = "pseudo" | "ready" | "playing" | "result";

function Leaderboard({ entries, lastScore }: { entries: LeaderboardEntry[]; lastScore: number | null }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="font-display text-xl text-paper">Classement du jour</h2>
      {entries.length === 0 ? (
        <p className="text-fog">Personne n&apos;a encore joué aujourd&apos;hui.</p>
      ) : (
        <ol className="flex flex-col gap-1">
          {entries.map((entry, i) => (
            <li
              key={`${entry.pseudo}-${i}`}
              className="flex items-center justify-between rounded-sm border border-ink-border bg-ink-raised px-4 py-2"
            >
              <span className="flex items-center gap-3">
                <span className="w-6 text-right text-fog">{i + 1}.</span>
                <span className="text-paper-dim">{entry.pseudo}</span>
              </span>
              <span className="font-display text-brass-bright">{entry.score}</span>
            </li>
          ))}
        </ol>
      )}
      {lastScore !== null && (
        <p className="mt-2 rounded-sm border border-brass/40 bg-ink-raised px-4 py-3 text-center">
          Ton score : <span className="font-display text-xl text-brass-bright">{lastScore}</span>
        </p>
      )}
    </div>
  );
}

export function EspaceDetenteClient() {
  const [phase, setPhase] = useState<Phase>("pseudo");
  const [pseudo, setPseudo] = useState("");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem(PSEUDO_STORAGE_KEY);
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronisation ponctuelle depuis localStorage au montage, pas de rendu en cascade réel
      setPseudo(saved);
      setPhase("ready");
    }
    fetchTodayLeaderboard().then(({ entries, errorMessage }) => {
      setEntries(entries);
      if (errorMessage) setErrorMessage(errorMessage);
    });
  }, []);

  function handlePseudoSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = pseudo.trim();
    if (!trimmed) return;
    window.localStorage.setItem(PSEUDO_STORAGE_KEY, trimmed);
    setPseudo(trimmed);
    setPhase("ready");
  }

  async function handleGameOver(score: number) {
    setLastScore(score);
    const submitError = await submitScore(pseudo, score);
    if (submitError) setErrorMessage(submitError);
    const { entries, errorMessage: fetchError } = await fetchTodayLeaderboard();
    setEntries(entries);
    if (fetchError) setErrorMessage(fetchError);
    setPhase("result");
  }

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-4xl text-paper">Espace détente</h1>
        <p className="text-fog">
          Esquive les cibles qui tombent le plus longtemps possible.
        </p>
      </header>

      {errorMessage && (
        <p className="rounded-sm border border-oxblood/50 bg-ink-raised px-5 py-4 text-sm text-oxblood">
          Erreur de connexion à la base : {errorMessage}
        </p>
      )}

      {phase === "pseudo" && (
        <form onSubmit={handlePseudoSubmit} className="flex max-w-sm flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="pseudo" className="text-sm text-fog">
              Choisis un pseudo pour jouer
            </label>
            <input
              id="pseudo"
              required
              maxLength={24}
              autoFocus
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
            />
          </div>
          <button
            type="submit"
            className="self-start rounded-sm bg-brass px-6 py-3 font-display text-lg text-ink transition-colors hover:bg-brass-bright"
          >
            Valider
          </button>
        </form>
      )}

      {phase === "ready" && (
        <div className="flex flex-col items-start gap-4">
          <p className="text-paper-dim">
            Prêt(e), <span className="text-brass-bright">{pseudo}</span> ?
          </p>
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => setPhase("playing")}
              className="rounded-sm bg-brass px-6 py-3 font-display text-lg text-ink transition-colors hover:bg-brass-bright"
            >
              Jouer
            </button>
            <button
              type="button"
              onClick={() => setPhase("pseudo")}
              className="text-sm text-fog underline decoration-dotted underline-offset-4 hover:text-brass-bright"
            >
              Changer de pseudo
            </button>
          </div>
          <Leaderboard entries={entries} lastScore={null} />
        </div>
      )}

      {phase === "playing" && <DodgeGame onGameOver={handleGameOver} />}

      {phase === "result" && (
        <div className="flex flex-col items-start gap-6">
          <Leaderboard entries={entries} lastScore={lastScore} />
          <button
            type="button"
            onClick={() => setPhase("playing")}
            className="rounded-sm bg-brass px-6 py-3 font-display text-lg text-ink transition-colors hover:bg-brass-bright"
          >
            Rejouer
          </button>
        </div>
      )}
    </div>
  );
}
