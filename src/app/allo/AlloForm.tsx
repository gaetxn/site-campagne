"use client";

import { useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import type { AlloType } from "@/lib/supabase";

const MIN_DATETIME = "2027-01-15T00:00";
const MAX_DATETIME = "2027-01-24T23:59";

type Status = "idle" | "submitting" | "done" | "error";

export function AlloForm({ alloTypes }: { alloTypes: AlloType[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [customDetail, setCustomDetail] = useState("");
  const [requestedAt, setRequestedAt] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selected = alloTypes.find((a) => a.id === selectedId) ?? null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setStatus("submitting");
    setErrorMessage(null);

    const { error } = await supabase.from("allo_requests").insert({
      allo_type_id: selected.id,
      custom_detail: selected.is_custom ? customDetail : null,
      requested_at: new Date(requestedAt).toISOString(),
      full_name: fullName,
      phone,
      location,
    });

    if (error) {
      console.error(error);
      setErrorMessage(
        "L'envoi a échoué. Vérifie la date choisie (entre le 15 et le 24 janvier 2027) et réessaie."
      );
      setStatus("error");
      return;
    }

    setStatus("done");
  }

  if (status === "done") {
    return (
      <div className="rounded-sm border border-moss/40 bg-ink-raised px-6 py-8 text-center">
        <p className="font-display text-2xl text-paper">Demande envoyée !</p>
        <p className="mt-2 text-paper-dim">
          On revient vers toi dès qu&apos;un listeux est disponible pour ton
          créneau.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 font-display text-xl text-paper">
          Choisis un allo
        </legend>
        {alloTypes.length === 0 && (
          <p className="text-fog">Aucun allo disponible pour l&apos;instant.</p>
        )}
        {alloTypes.map((allo) => (
          <label
            key={allo.id}
            className={`flex cursor-pointer flex-col gap-1 rounded-sm border px-5 py-4 transition-colors ${
              selectedId === allo.id
                ? "border-brass bg-ink-raised"
                : "border-ink-border bg-ink-raised/60 hover:border-brass/60"
            }`}
          >
            <span className="flex items-start gap-4">
              {allo.photo_url && (
                <span className="relative block h-20 w-28 shrink-0 overflow-hidden rounded-sm border border-ink-border sm:h-24 sm:w-32">
                  <Image
                    src={allo.photo_url}
                    alt={allo.name}
                    fill
                    sizes="(min-width: 640px) 128px, 112px"
                    className="object-cover"
                  />
                </span>
              )}
              <span className="flex flex-1 flex-col gap-1">
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="allo-type"
                    value={allo.id}
                    checked={selectedId === allo.id}
                    onChange={() => setSelectedId(allo.id)}
                    className="h-4 w-4 accent-[var(--color-brass)]"
                  />
                  <span className="font-display text-lg text-brass-bright">
                    {allo.name}
                  </span>
                </span>
                <span className="pl-7 text-sm text-paper-dim">{allo.description}</span>
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      {selected && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="engraved-rule" />

          {selected.is_custom && (
            <div className="flex flex-col gap-2">
              <label htmlFor="custom-detail" className="text-sm text-fog">
                Qu&apos;est-ce que tu veux qu&apos;on fasse ?
              </label>
              <textarea
                id="custom-detail"
                required
                value={customDetail}
                onChange={(e) => setCustomDetail(e.target.value)}
                rows={3}
                className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
              />
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label htmlFor="requested-at" className="text-sm text-fog">
              Créneau souhaité (entre le 15 et le 24 janvier 2027)
            </label>
            <input
              id="requested-at"
              type="datetime-local"
              required
              min={MIN_DATETIME}
              max={MAX_DATETIME}
              value={requestedAt}
              onChange={(e) => setRequestedAt(e.target.value)}
              className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="full-name" className="text-sm text-fog">
              Nom
            </label>
            <input
              id="full-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="phone" className="text-sm text-fog">
              Numéro de téléphone
            </label>
            <input
              id="phone"
              type="tel"
              required
              pattern="[0-9+\s().-]{6,}"
              title="Un numéro de téléphone valide (chiffres, espaces, +, - acceptés)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="location" className="text-sm text-fog">
              Lieu
            </label>
            <input
              id="location"
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
            />
          </div>

          {errorMessage && (
            <p className="text-sm text-oxblood">{errorMessage}</p>
          )}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="self-start rounded-sm bg-brass px-6 py-3 font-display text-lg text-ink transition-colors hover:bg-brass-bright disabled:opacity-60"
          >
            {status === "submitting" ? "Envoi..." : "Envoyer la demande"}
          </button>
        </form>
      )}
    </div>
  );
}
