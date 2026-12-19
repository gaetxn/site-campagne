"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import type { AlloRequest } from "@/lib/supabase";

export type AlloRequestWithType = AlloRequest & {
  allo_types: { name: string; is_custom: boolean } | null;
};

const DATE_FORMATTER = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});

function RequestRow({
  request,
  canDelete,
  onAccept,
  onDelete,
}: {
  request: AlloRequestWithType;
  canDelete: boolean;
  onAccept: (id: string, acceptedBy: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [accepting, setAccepting] = useState(false);
  const [acceptedBy, setAcceptedBy] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <li className="flex flex-col gap-3 rounded-sm border border-ink-border bg-ink-raised p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-display text-lg text-brass-bright">
          {request.allo_types?.name ?? "Allo"}
        </span>
        <span className="text-sm text-fog">
          Créneau demandé : {DATE_FORMATTER.format(new Date(request.requested_at))}
        </span>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm text-paper-dim">
        <dt className="text-fog">Nom</dt>
        <dd>{request.full_name}</dd>
        <dt className="text-fog">Téléphone</dt>
        <dd>{request.phone}</dd>
        <dt className="text-fog">Lieu</dt>
        <dd>{request.location}</dd>
        {request.custom_detail && (
          <>
            <dt className="text-fog">Détail</dt>
            <dd>{request.custom_detail}</dd>
          </>
        )}
        <dt className="text-fog">Envoyée le</dt>
        <dd>{DATE_FORMATTER.format(new Date(request.submitted_at))}</dd>
      </dl>

      {accepting ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            await onAccept(request.id, acceptedBy);
            setBusy(false);
          }}
          className="flex flex-wrap items-end gap-3 pt-2"
        >
          <div className="flex flex-col gap-1">
            <label className="text-xs text-fog">Allo effectué par</label>
            <input
              required
              autoFocus
              value={acceptedBy}
              onChange={(e) => setAcceptedBy(e.target.value)}
              className="rounded-sm border border-ink-border bg-ink px-3 py-2 text-sm text-paper outline-none focus:border-brass"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-sm bg-brass px-4 py-2 text-sm text-ink hover:bg-brass-bright disabled:opacity-60"
          >
            Confirmer
          </button>
          <button
            type="button"
            onClick={() => setAccepting(false)}
            className="text-sm text-fog hover:text-paper"
          >
            Annuler
          </button>
        </form>
      ) : (
        <div className="flex gap-4 pt-2">
          <button
            type="button"
            onClick={() => setAccepting(true)}
            className="rounded-sm bg-brass px-4 py-2 text-sm text-ink hover:bg-brass-bright"
          >
            Accepter
          </button>
          {canDelete && (
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                await onDelete(request.id);
              }}
              className="text-sm text-oxblood hover:underline"
            >
              Supprimer
            </button>
          )}
        </div>
      )}
    </li>
  );
}

export function DemandesClient({
  initialRequests,
  canDelete,
}: {
  initialRequests: AlloRequestWithType[];
  canDelete: boolean;
}) {
  const [requests, setRequests] = useState(initialRequests);

  async function handleAccept(id: string, acceptedBy: string) {
    const { error } = await supabase
      .from("allo_requests")
      .update({ status: "accepted", accepted_by: acceptedBy, accepted_at: new Date().toISOString() })
      .eq("id", id);
    if (!error) setRequests((prev) => prev.filter((r) => r.id !== id));
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("allo_requests").delete().eq("id", id);
    if (!error) setRequests((prev) => prev.filter((r) => r.id !== id));
  }

  if (requests.length === 0) {
    return <p className="text-fog">Aucune demande en attente.</p>;
  }

  return (
    <ul className="flex flex-col gap-4">
      {requests.map((request) => (
        <RequestRow
          key={request.id}
          request={request}
          canDelete={canDelete}
          onAccept={handleAccept}
          onDelete={handleDelete}
        />
      ))}
    </ul>
  );
}
