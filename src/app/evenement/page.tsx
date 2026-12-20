import Image from "next/image";
import { supabase } from "@/lib/supabase";
import type { EventItem } from "@/lib/supabase";

export const dynamic = "force-dynamic";

async function getEvents(): Promise<{ events: EventItem[]; errorMessage: string | null }> {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) {
    console.error(error);
    return { events: [], errorMessage: `${error.message} (code ${error.code ?? "?"})` };
  }
  return { events: (data ?? []) as EventItem[], errorMessage: null };
}

export default async function EvenementPage() {
  const { events, errorMessage } = await getEvents();

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-4xl text-paper">Nos événements</h1>
        <p className="text-fog">Ce qu&apos;organise la liste prochainement.</p>
      </header>

      {errorMessage && (
        <p className="rounded-sm border border-oxblood/50 bg-ink-raised px-5 py-4 text-sm text-oxblood">
          Erreur de connexion à la base : {errorMessage}
        </p>
      )}

      {events.length === 0 ? (
        <p className="text-fog">
          Aucun événement pour l&apos;instant — reviens bientôt.
        </p>
      ) : (
        <ul className="flex flex-col gap-6">
          {events.map((event) => (
            <li
              key={event.id}
              className="flex flex-col gap-3 rounded-sm border border-ink-border bg-ink-raised p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl text-brass-bright">
                  {event.name}
                </h2>
                {event.event_label && (
                  <span className="text-sm text-fog">{event.event_label}</span>
                )}
              </div>
              {event.description && (
                <p className="text-paper-dim">{event.description}</p>
              )}
              {event.photo_urls.length > 0 && (
                <div className="flex flex-wrap gap-3 pt-2">
                  {event.photo_urls.map((url) => (
                    <div
                      key={url}
                      className="relative h-48 w-64 max-w-full overflow-hidden rounded-sm border border-ink-border bg-ink"
                    >
                      <Image
                        src={url}
                        alt={`Photo de ${event.name}`}
                        fill
                        sizes="(min-width: 640px) 256px, 90vw"
                        className="object-contain"
                      />
                    </div>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
