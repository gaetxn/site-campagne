import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { MealSignup } from "@/lib/supabase";
import {
  MEAL_DATES,
  MEAL_SERVICES,
  formatMealDate,
  formatServiceLabel,
  isValidMealSlot,
} from "@/lib/meal-days";
import { RepasAdminClient } from "@/app/admin/listeux/repas/RepasAdminClient";
import { MenuEditForm } from "./MenuEditForm";

export const dynamic = "force-dynamic";

export default async function GerantRepasPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; service?: string }>;
}) {
  const { date, service } = await searchParams;
  const slotValid = date && service && isValidMealSlot(date, service);

  let menuText: string | null = null;
  let shotgunOpensAt: string | null = null;
  let signups: MealSignup[] = [];
  let errorMessage: string | null = null;
  if (slotValid) {
    const [{ data: menu, error: menuError }, { data: signupData, error: signupError }] = await Promise.all([
      supabase
        .from("meal_menus")
        .select("menu_text, shotgun_opens_at")
        .eq("meal_date", date)
        .eq("service", service)
        .maybeSingle(),
      supabase
        .from("meal_signups")
        .select("*")
        .eq("meal_date", date)
        .eq("service", service)
        .order("delivery_location", { ascending: true }),
    ]);
    menuText = menu?.menu_text ?? null;
    shotgunOpensAt = menu?.shotgun_opens_at ?? null;
    signups = (signupData as MealSignup[]) ?? [];
    const firstError = menuError ?? signupError;
    if (firstError) errorMessage = `${firstError.message} (code ${firstError.code ?? "?"})`;
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl text-paper">Gestion des repas</h1>
        <p className="text-fog">Choisis un jour et un service.</p>
      </header>

      <div className="flex flex-col gap-3">
        {MEAL_DATES.map((d) => (
          <div key={d} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-paper">{formatMealDate(d)}</span>
            <div className="flex gap-2">
              {MEAL_SERVICES.map((s) => (
                <Link
                  key={s}
                  href={`/admin/gerant/repas?date=${d}&service=${s}`}
                  className={`rounded-sm border px-3 py-1.5 text-sm transition-colors ${
                    date === d && service === s
                      ? "border-brass text-brass-bright"
                      : "border-ink-border text-paper-dim hover:border-brass"
                  }`}
                >
                  {formatServiceLabel(s)}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      {errorMessage && (
        <p className="rounded-sm border border-oxblood/50 bg-ink-raised px-5 py-4 text-sm text-oxblood">
          Erreur de connexion à la base : {errorMessage}
        </p>
      )}

      {slotValid && (
        <>
          <div className="engraved-rule" />
          <MenuEditForm
            date={date}
            service={service}
            initialMenuText={menuText}
            initialShotgunOpensAt={shotgunOpensAt}
          />
          <div className="engraved-rule" />
          <RepasAdminClient date={date} service={service} initialSignups={signups} canDelete />
        </>
      )}
    </div>
  );
}
