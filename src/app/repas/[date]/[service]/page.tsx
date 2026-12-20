import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { MealSignup } from "@/lib/supabase";
import {
  formatMealDate,
  formatServiceLabel,
  getShotgunOpensAt,
  isShotgunOpen,
  isValidMealSlot,
} from "@/lib/meal-days";
import { ShotgunClient } from "./ShotgunClient";

export const dynamic = "force-dynamic";

const TIME_FORMATTER = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});

export default async function RepasDetailPage({
  params,
}: {
  params: Promise<{ date: string; service: string }>;
}) {
  const { date, service } = await params;
  if (!isValidMealSlot(date, service)) notFound();

  const { data: menu, error: menuError } = await supabase
    .from("meal_menus")
    .select("menu_text, shotgun_opens_at")
    .eq("meal_date", date)
    .eq("service", service)
    .maybeSingle();

  const open = isShotgunOpen(date, service, menu?.shotgun_opens_at);

  let signups: MealSignup[] = [];
  let signupsError: string | null = null;
  if (open) {
    const { data, error } = await supabase
      .from("meal_signups")
      .select("*")
      .eq("meal_date", date)
      .eq("service", service)
      .order("submitted_at", { ascending: true })
      .limit(100);
    if (error) signupsError = `${error.message} (code ${error.code ?? "?"})`;
    signups = (data as MealSignup[]) ?? [];
  }

  const errorMessage = menuError
    ? `${menuError.message} (code ${menuError.code ?? "?"})`
    : signupsError;

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm text-fog">
          {formatMealDate(date)} — {formatServiceLabel(service)}
        </p>
        <h1 className="font-display text-3xl text-paper">
          {menu?.menu_text ?? "Le menu n'a pas encore été décidé"}
        </h1>
      </header>

      {errorMessage && (
        <p className="rounded-sm border border-oxblood/50 bg-ink-raised px-5 py-4 text-sm text-oxblood">
          Erreur de connexion à la base : {errorMessage}
        </p>
      )}

      <p className="rounded-sm border border-ink-border bg-ink-raised px-5 py-4 text-sm text-paper-dim">
        Pas la peine de vous inscrire deux fois au shotgun, on supprimera les
        doublons avant livraison :)
      </p>

      {open ? (
        <ShotgunClient date={date} service={service} initialSignups={signups} />
      ) : (
        <p className="rounded-sm border border-brass/30 bg-ink-raised px-5 py-6 text-paper-dim">
          Le shotgun ouvre à{" "}
          {TIME_FORMATTER.format(getShotgunOpensAt(date, service, menu?.shotgun_opens_at))}
          , reviens à ce moment-là pour t&apos;inscrire.
        </p>
      )}
    </div>
  );
}
