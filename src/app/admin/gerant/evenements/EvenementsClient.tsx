"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import type { EventItem } from "@/lib/supabase";
import { uploadPhoto } from "@/lib/upload-photo";

function EventEditor({
  event,
  onChange,
  onDelete,
}: {
  event: EventItem;
  onChange: (next: EventItem) => void;
  onDelete: (id: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(event.name);
  const [description, setDescription] = useState(event.description ?? "");
  const [eventLabel, setEventLabel] = useState(event.event_label ?? "");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    const { error } = await supabase
      .from("events")
      .update({ name, description, event_label: eventLabel })
      .eq("id", event.id);
    if (!error) {
      onChange({ ...event, name, description, event_label: eventLabel });
      setStatus("saved");
    } else {
      setStatus("idle");
    }
  }

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPhoto(file, `events/${event.id}`);
      const nextPhotos = [...event.photo_urls, url];
      const { error } = await supabase
        .from("events")
        .update({ photo_urls: nextPhotos })
        .eq("id", event.id);
      if (!error) onChange({ ...event, photo_urls: nextPhotos });
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  }

  async function handleRemovePhoto(url: string) {
    const nextPhotos = event.photo_urls.filter((p) => p !== url);
    const { error } = await supabase
      .from("events")
      .update({ photo_urls: nextPhotos })
      .eq("id", event.id);
    if (!error) onChange({ ...event, photo_urls: nextPhotos });
  }

  async function handleDeleteEvent() {
    if (!confirm(`Supprimer définitivement l'événement "${event.name}" ?`)) return;
    setDeleting(true);
    const { error } = await supabase.from("events").delete().eq("id", event.id);
    if (!error) onDelete(event.id);
    else setDeleting(false);
  }

  return (
    <li className="flex flex-col gap-4 rounded-sm border border-ink-border bg-ink-raised p-5">
      <form onSubmit={handleSave} className="flex flex-col gap-3">
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setStatus("idle");
          }}
          className="rounded-sm border border-ink-border bg-ink px-4 py-2 font-display text-lg text-brass-bright outline-none focus:border-brass"
        />
        <input
          value={eventLabel}
          onChange={(e) => {
            setEventLabel(e.target.value);
            setStatus("idle");
          }}
          placeholder="Ex : Samedi 24 janvier 2027, 14h-17h"
          className="rounded-sm border border-ink-border bg-ink px-4 py-2 text-sm text-paper-dim outline-none focus:border-brass"
        />
        <textarea
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setStatus("idle");
          }}
          rows={2}
          placeholder="Description (optionnelle)"
          className="rounded-sm border border-ink-border bg-ink px-4 py-2 text-paper-dim outline-none focus:border-brass"
        />
        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={status === "saving"}
            className="rounded-sm bg-brass px-4 py-2 text-sm text-ink hover:bg-brass-bright disabled:opacity-60"
          >
            {status === "saving" ? "Enregistrement..." : status === "saved" ? "Enregistré ✓" : "Enregistrer"}
          </button>
          <input ref={inputRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="text-sm text-brass-bright hover:underline disabled:opacity-60"
          >
            {uploading ? "Envoi..." : "Ajouter une photo"}
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDeleteEvent}
            className="ml-auto text-sm text-oxblood hover:underline disabled:opacity-60"
          >
            Supprimer l&apos;événement
          </button>
        </div>
      </form>
      {event.photo_urls.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {event.photo_urls.map((url) => (
            <div key={url} className="group relative h-20 w-28 overflow-hidden rounded-sm border border-ink-border">
              <Image src={url} alt={name} fill sizes="112px" className="object-cover" />
              <button
                type="button"
                onClick={() => handleRemovePhoto(url)}
                aria-label="Retirer cette photo"
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink/80 text-xs text-paper opacity-0 transition-opacity group-hover:opacity-100 hover:bg-oxblood"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </li>
  );
}

export function EvenementsClient({ initialEvents }: { initialEvents: EventItem[] }) {
  const [events, setEvents] = useState(initialEvents);
  const [name, setName] = useState("");
  const [eventLabel, setEventLabel] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const { data, error } = await supabase
      .from("events")
      .insert({
        name,
        event_label: eventLabel || null,
        description: description || null,
        sort_order: events.length,
      })
      .select()
      .single();
    setSubmitting(false);
    if (!error && data) {
      setEvents((prev) => [...prev, data as EventItem]);
      setName("");
      setEventLabel("");
      setDescription("");
    }
  }

  return (
    <div className="flex flex-col gap-10">
      <ul className="flex flex-col gap-4">
        {events.map((event) => (
          <EventEditor
            key={event.id}
            event={event}
            onChange={(next) =>
              setEvents((prev) => prev.map((e) => (e.id === next.id ? next : e)))
            }
            onDelete={(id) => setEvents((prev) => prev.filter((e) => e.id !== id))}
          />
        ))}
      </ul>

      <div className="engraved-rule" />

      <form onSubmit={handleAdd} className="flex flex-col gap-4">
        <h2 className="font-display text-xl text-paper">Ajouter un événement</h2>
        <div className="flex flex-col gap-2">
          <label htmlFor="new-event-name" className="text-sm text-fog">
            Nom (obligatoire)
          </label>
          <input
            id="new-event-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="new-event-label" className="text-sm text-fog">
            Date / horaire (optionnel)
          </label>
          <input
            id="new-event-label"
            value={eventLabel}
            onChange={(e) => setEventLabel(e.target.value)}
            placeholder="Ex : Samedi 7 février 2027, 20h"
            className="rounded-sm border border-ink-border bg-ink px-4 py-3 text-paper outline-none focus:border-brass"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="new-event-description" className="text-sm text-fog">
            Description (optionnelle)
          </label>
          <textarea
            id="new-event-description"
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
          {submitting ? "Ajout..." : "Ajouter l'événement"}
        </button>
      </form>
    </div>
  );
}
