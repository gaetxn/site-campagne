import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const MENUS = [
  {
    href: "/allo",
    label: "Allo",
    description: "Besoin d'un coup de main pour la vaisselle, le ménage ou autre chose ? Demande un allo.",
  },
  {
    href: "/repas",
    label: "Repas",
    description: "Le menu du jour, midi et soir, et les inscriptions pour être livré.",
  },
  {
    href: "/evenement",
    label: "Nos événements",
    description: "Tout ce qu'organise la liste dans les prochaines semaines.",
  },
  {
    href: "/espace-detente",
    label: "Espace détente",
    description: "Un petit jeu pour souffler entre deux cours, avec classement du jour.",
  },
];

export default function AccueilPage() {
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <div className="relative shrink-0">
          <div
            aria-hidden
            className="absolute inset-0 -z-10 scale-150 rounded-full bg-brass/20 blur-3xl"
          />
          <div className="relative h-24 w-24 overflow-hidden rounded-full border border-brass/40 shadow-[0_0_40px_rgba(177,144,79,0.25)] sm:h-28 sm:w-28">
            <Image
              src="/logo.png"
              alt="Logo de la liste Peaky Blind'as"
              fill
              priority
              sizes="112px"
              className="object-cover"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-4xl leading-none text-paper sm:text-5xl">
            Peaky Blind&apos;as
          </h1>
          <p className="text-balance text-fog">
            La liste qui s&apos;occupe de toi.
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="engraved-rule" />
        <ul className="flex flex-col gap-4">
          {MENUS.map((menu) => (
            <li key={menu.href}>
              <Link
                href={menu.href}
                className="group flex items-center justify-between gap-4 rounded-sm border border-ink-border bg-ink-raised px-6 py-5 transition-colors hover:border-brass"
              >
                <span className="flex flex-col gap-1">
                  <span className="font-display text-2xl text-paper group-hover:text-brass-bright">
                    {menu.label}
                  </span>
                  <span className="text-sm text-fog">{menu.description}</span>
                </span>
                <ArrowRight
                  size={20}
                  className="shrink-0 text-fog transition-transform group-hover:translate-x-1 group-hover:text-brass-bright"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
