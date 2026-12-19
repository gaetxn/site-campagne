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
export function getShotgunOpensAt(date: string, service: MealService): Date {
  const time = service === "midi" ? "12:00:00" : "19:30:00";
  return new Date(`${date}T${time}+01:00`);
}

export function isShotgunOpen(date: string, service: MealService, now: Date = new Date()): boolean {
  return now.getTime() >= getShotgunOpensAt(date, service).getTime();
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
