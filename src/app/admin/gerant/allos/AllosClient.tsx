"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import type { AlloType } from "@/lib/supabase";
import { uploadPhoto } from "@/lib/upload-photo";

function PhotoCell({ allo, onUpdated }: { allo: AlloType; onUpdated: (url: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadPhoto(file, `allos/${allo.id}`);
      const { error } = await supabase
        .from("allo_types")
        .update({ photo_url: url })
        .eq("id", allo.id);
      if (!error) onUpdated(url);
    } catch (err) {
      console.error(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      {allo.photo_url && (
        <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-sm border border-ink-border">
          <Image src={allo.photo_url} alt={allo.name} fill sizes="80px" className="object-cover" />
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="text-sm text-brass-bright hover:underline disabled:opacity-60"
      >
        {busy ? "Envoi..." : allo.photo_url ? "Changer la photo" : "Ajouter une photo"}
      </button>
    </div>
  );
}

export function AllosClient({ initialAlloTypes }: { initialAlloTypes: AlloType[] }) {
  const [alloTypes, setAlloTypes] = useState(initialAlloTypes);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const { data, error } = await supabase
      .from("allo_types")
      .insert({ name, description, sort_order: alloTypes.length })
      .select()
      .single();
    setSubmitting(false);
    if (!error && data) {
      setAlloTypes((prev) => [...prev, data as AlloType]);
      setName("");
      setDescription("");
    }
  }

  return (
    <div className="flex flex-col gap-10">
      <ul className="flex flex-col gap-3">
        {alloTypes.map((allo) => (
          <li
            key={allo.id}
            className="flex flex-col gap-3 rounded-sm border border-ink-border bg-ink-raised p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex flex-col gap-1">
              <span className="font-display text-lg text-brass-bright">{allo.name}</span>
              <span className="text-sm text-paper-dim">{allo.description}</span>
            </div>
            <PhotoCell
              allo={allo}
              onUpdated={(url) =>
                setAlloTypes((prev) =>
                  prev.map((a) => (a.id === allo.id ? { ...a, photo_url: url } : a))
                )
              }
            />
          </li>
        ))}
      </ul>

      <div className="engraved-rule" />

      <form onSubmit={handleAdd} className="flex flex-col gap-4">
        <h2 className="font-display text-xl text-paper">Ajouter un allo</h2>
        <div className="flex flex-col gap-2">
          <label htmlFor="new-allo-name" className="text-sm text-fog">
            Nom
          </label>
          <input
            id="new-allo-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="new-allo-description" className="text-sm text-fog">
            Description
          </label>
          <textarea
            id="new-allo-description"
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="self-start rounded-sm bg-brass px-6 py-3 font-display text-lg text-ink transition-colors hover:bg-brass-bright disabled:opacity-60"
        >
          {submitting ? "Ajout..." : "Ajouter"}
        </button>
      </form>
    </div>
  );
}
