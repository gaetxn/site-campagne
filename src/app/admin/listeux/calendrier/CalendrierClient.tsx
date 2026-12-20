"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import type { AlloRequestWithType } from "../demandes/DemandesClient";

const DATE_FORMATTER = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});

export function CalendrierClient({
  requests: initialRequests,
  canDelete = false,
}: {
  requests: AlloRequestWithType[];
  canDelete?: boolean;
}) {
  const [requests, setRequests] = useState(initialRequests);
  const [openId, setOpenId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete(request: AlloRequestWithType) {
    if (
      !confirm(
        `Supprimer cet allo du calendrier (${request.allo_types?.name ?? "Allo"} — ${request.location}) ?`
      )
    )
      return;
    setDeleting(true);
    const { error } = await supabase.from("allo_requests").delete().eq("id", request.id);
    if (!error) setRequests((prev) => prev.filter((r) => r.id !== request.id));
    setDeleting(false);
  }

  if (requests.length === 0) {
    return <p className="text-fog">Aucun allo accepté pour l&apos;instant.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {requests.map((request) => {
        const open = openId === request.id;
        return (
          <li key={request.id} className="rounded-sm border border-ink-border bg-ink-raised">
            <button
              type="button"
              onClick={() => setOpenId(open ? null : request.id)}
              className="flex w-full flex-wrap items-center justify-between gap-2 px-5 py-4 text-left"
            >
              <span className="font-display text-lg text-brass-bright">
                {request.allo_types?.name ?? "Allo"}
              </span>
              <span className="text-sm text-paper-dim">
                {DATE_FORMATTER.format(new Date(request.requested_at))} · {request.location}
              </span>
              <span className="text-sm text-fog">par {request.accepted_by}</span>
            </button>
            {open && (
              <div className="border-t border-ink-border px-5 py-4">
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm text-paper-dim">
                  <dt className="text-fog">Demandeur</dt>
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
                  <dt className="text-fog">Accepté par</dt>
                  <dd>{request.accepted_by}</dd>
                </dl>
                {canDelete && (
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => handleDelete(request)}
                    className="mt-4 text-sm text-oxblood hover:underline disabled:opacity-60"
                  >
                    Supprimer du calendrier
                  </button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
