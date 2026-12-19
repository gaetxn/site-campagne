import Link from "next/link";
import {
  MEAL_DATES,
  MEAL_SERVICES,
  formatMealDate,
  formatServiceLabel,
  getShotgunOpensAt,
  isShotgunOpen,
} from "@/lib/meal-days";

const TIME_FORMATTER = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});

export const dynamic = "force-dynamic";

export default function RepasIndexPage() {
  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-4xl text-paper">Repas</h1>
        <p className="text-fog">
          Choisis un jour et un service pour voir le menu et t&apos;inscrire au shotgun.
        </p>
      </header>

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
                const open = isShotgunOpen(date, service);
                return (
                  <Link
                    key={service}
                    href={`/repas/${date}/${service}`}
                    className="flex flex-col items-center gap-0.5 rounded-sm border border-ink-border px-4 py-2 text-sm text-paper transition-colors hover:border-brass hover:text-brass-bright"
                  >
                    <span>{formatServiceLabel(service)}</span>
                    <span className={`text-xs ${open ? "text-moss" : "text-fog"}`}>
                      {open ? "ouvert" : `dès ${TIME_FORMATTER.format(getShotgunOpensAt(date, service))}`}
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
