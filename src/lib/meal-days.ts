export type MealService = "midi" | "soir";

// Les repas concernés vont du 16 au 24 janvier 2027 inclus.
export const MEAL_DATES: string[] = [
  "2027-01-16",
  "2027-01-17",
  "2027-01-18",
  "2027-01-19",
  "2027-01-20",
  "2027-01-21",
  "2027-01-22",
  "2027-01-23",
  "2027-01-24",
];

export const MEAL_SERVICES: MealService[] = ["midi", "soir"];

export function isValidMealSlot(date: string, service: string): service is MealService {
  return MEAL_DATES.includes(date) && (service === "midi" || service === "soir");
}

// Heure d'ouverture du shotgun, exprimée en heure de Paris (UTC+1 en janvier,
// pas de changement d'heure d'été à cette période de l'année).
// `override` permet au gérant de remplacer l'horaire par défaut pour un
// créneau précis (colonne meal_menus.shotgun_opens_at).
export function getShotgunOpensAt(
  date: string,
  service: MealService,
  override?: string | null
): Date {
  if (override) return new Date(override);
  const time = service === "midi" ? "12:00:00" : "19:30:00";
  return new Date(`${date}T${time}+01:00`);
}

export function isShotgunOpen(
  date: string,
  service: MealService,
  override?: string | null,
  now: Date = new Date()
): boolean {
  return now.getTime() >= getShotgunOpensAt(date, service, override).getTime();
}

// Convertit un timestamptz (ISO, UTC) en valeur affichable dans un
// <input type="datetime-local">, en heure de Paris.
export function toParisInputValue(isoString: string): string {
  const formatter = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return formatter.format(new Date(isoString)).replace(" ", "T");
}

// Convertit la valeur d'un <input type="datetime-local"> (ex "2027-01-16T12:00"),
// interprétée en heure de Paris, vers un ISO string UTC pour la base.
export function fromParisInputValue(value: string): string {
  return new Date(`${value}:00+01:00`).toISOString();
}

const DAY_FORMATTER = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "Europe/Paris",
});

export function formatMealDate(date: string): string {
  const label = DAY_FORMATTER.format(new Date(`${date}T12:00:00+01:00`));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatServiceLabel(service: MealService): string {
  return service === "midi" ? "Midi" : "Soir";
}
