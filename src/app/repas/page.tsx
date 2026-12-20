import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  MEAL_DATES,
  MEAL_SERVICES,
  formatMealDate,
  formatServiceLabel,
  getShotgunOpensAt,
  isShotgunOpen,
} from "@/lib/meal-days";

const TIME_FORMATTER = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});

export const dynamic = "force-dynamic";

export default async function RepasIndexPage() {
  const { data: menus, error } = await supabase
    .from("meal_menus")
    .select("meal_date, service, shotgun_opens_at");

  const overrides = new Map<string, string | null>();
  (menus ?? []).forEach((m) => overrides.set(`${m.meal_date}-${m.service}`, m.shotgun_opens_at));

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-4xl text-paper">Repas</h1>
        <p className="text-fog">
          Choisis un jour et un service pour voir le menu et t&apos;inscrire au shotgun.
        </p>
      </header>

      {error && (
        <p className="rounded-sm border border-oxblood/50 bg-ink-raised px-5 py-4 text-sm text-oxblood">
          Erreur de connexion à la base : {error.message} (code {error.code ?? "?"})
        </p>
      )}

      <ul className="flex flex-col gap-3">
        {MEAL_DATES.map((date) => (
          <li
            key={date}
            className="flex flex-col gap-2 rounded-sm border border-ink-border bg-ink-raised p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="font-display text-xl text-paper">
              {formatMealDate(date)}
            </span>
            <div className="flex gap-3">
              {MEAL_SERVICES.map((service) => {
                const override = overrides.get(`${date}-${service}`) ?? null;
                const open = isShotgunOpen(date, service, override);
                return (
                  <Link
                    key={service}
                    href={`/repas/${date}/${service}`}
                    className="flex flex-col items-center gap-0.5 rounded-sm border border-ink-border px-4 py-2 text-sm text-paper transition-colors hover:border-brass hover:text-brass-bright"
                  >
                    <span>{formatServiceLabel(service)}</span>
                    <span className={`text-xs ${open ? "text-moss" : "text-fog"}`}>
                      {open ? "ouvert" : `dès ${TIME_FORMATTER.format(getShotgunOpensAt(date, service, override))}`}
                    </span>
                  </Link>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
