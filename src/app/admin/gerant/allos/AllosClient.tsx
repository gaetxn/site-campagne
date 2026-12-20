"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import type { AlloType } from "@/lib/supabase";
import { uploadPhoto } from "@/lib/upload-photo";

function PhotoCell({
  allo,
  onUpdated,
}: {
  allo: AlloType;
  onUpdated: (url: string | null) => void;
}) {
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

  async function handleRemove() {
    setBusy(true);
    const { error } = await supabase.from("allo_types").update({ photo_url: null }).eq("id", allo.id);
    if (!error) onUpdated(null);
    setBusy(false);
  }

  return (
    <div className="flex items-center gap-3">
      {allo.photo_url && (
        <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-sm border border-ink-border">
          <Image src={allo.photo_url} alt={allo.name} fill sizes="80px" className="object-cover" />
        </div>
      )}
      <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="text-sm text-brass-bright hover:underline disabled:opacity-60"
      >
        {busy ? "Envoi..." : allo.photo_url ? "Changer la photo" : "Ajouter une photo"}
      </button>
      {allo.photo_url && (
        <button
          type="button"
          disabled={busy}
          onClick={handleRemove}
          className="text-sm text-oxblood hover:underline disabled:opacity-60"
        >
          Retirer
        </button>
      )}
    </div>
  );
}

function ActiveAlloRow({
  allo,
  onChange,
  onArchive,
}: {
  allo: AlloType;
  onChange: (next: AlloType) => void;
  onArchive: (id: string) => void;
}) {
  const [name, setName] = useState(allo.name);
  const [description, setDescription] = useState(allo.description);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [archiving, setArchiving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    const { error } = await supabase
      .from("allo_types")
      .update({ name, description })
      .eq("id", allo.id);
    if (!error) {
      onChange({ ...allo, name, description });
      setStatus("saved");
    } else {
      setStatus("idle");
    }
  }

  async function handleArchive() {
    if (!confirm(`Supprimer "${allo.name}" ? Il disparaîtra du menu Allo (les demandes déjà faites restent intactes).`)) return;
    setArchiving(true);
    const { error } = await supabase.from("allo_types").update({ active: false }).eq("id", allo.id);
    if (!error) onArchive(allo.id);
    setArchiving(false);
  }

  return (
    <li className="flex flex-col gap-3 rounded-sm border border-ink-border bg-ink-raised p-5">
      <form onSubmit={handleSave} className="flex flex-col gap-3">
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setStatus("idle");
          }}
          className="rounded-sm border border-ink-border bg-ink px-4 py-2 font-display text-lg text-brass-bright outline-none focus:border-brass"
        />
        <textarea
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setStatus("idle");
          }}
          rows={2}
          className="rounded-sm border border-ink-border bg-ink px-4 py-2 text-sm text-paper-dim outline-none focus:border-brass"
        />
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={status === "saving"}
            className="rounded-sm bg-brass px-4 py-2 text-sm text-ink hover:bg-brass-bright disabled:opacity-60"
          >
            {status === "saving" ? "Enregistrement..." : status === "saved" ? "Enregistré ✓" : "Enregistrer"}
          </button>
          <PhotoCell allo={allo} onUpdated={(photoUrl) => onChange({ ...allo, photo_url: photoUrl })} />
          <button
            type="button"
            disabled={archiving}
            onClick={handleArchive}
            className="ml-auto text-sm text-oxblood hover:underline disabled:opacity-60"
          >
            Supprimer
          </button>
        </div>
      </form>
    </li>
  );
}

function ArchivedAlloRow({ allo, onRestore }: { allo: AlloType; onRestore: (next: AlloType) => void }) {
  const [restoring, setRestoring] = useState(false);

  async function handleRestore() {
    setRestoring(true);
    const { error } = await supabase.from("allo_types").update({ active: true }).eq("id", allo.id);
    if (!error) onRestore({ ...allo, active: true });
    setRestoring(false);
  }

  return (
    <li className="flex items-center justify-between gap-3 rounded-sm border border-ink-border bg-ink-raised/40 px-5 py-3 opacity-70">
      <span className="text-paper-dim">{allo.name}</span>
      <button
        type="button"
        disabled={restoring}
        onClick={handleRestore}
        className="text-sm text-moss hover:underline disabled:opacity-60"
      >
        {restoring ? "..." : "Restaurer"}
      </button>
    </li>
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

  function updateOne(next: AlloType) {
    setAlloTypes((prev) => prev.map((a) => (a.id === next.id ? next : a)));
  }

  const actifs = alloTypes.filter((a) => a.active);
  const archives = alloTypes.filter((a) => !a.active);

  return (
    <div className="flex flex-col gap-10">
      <ul className="flex flex-col gap-3">
        {actifs.map((allo) => (
          <ActiveAlloRow
            key={allo.id}
            allo={allo}
            onChange={updateOne}
            onArchive={(id) => setAlloTypes((prev) => prev.map((a) => (a.id === id ? { ...a, active: false } : a)))}
          />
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

      {archives.length > 0 && (
        <>
          <div className="engraved-rule" />
          <div className="flex flex-col gap-3">
            <h2 className="font-display text-lg text-fog">Allos supprimés</h2>
            <ul className="flex flex-col gap-2">
              {archives.map((allo) => (
                <ArchivedAlloRow key={allo.id} allo={allo} onRestore={updateOne} />
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
