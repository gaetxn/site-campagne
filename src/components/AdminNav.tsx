import Link from "next/link";
import type { AdminRole } from "@/lib/admin-session";
import { LogoutButton } from "./LogoutButton";

const LISTEUX_LINKS = [
  { href: "/admin/listeux/demandes", label: "Demandes d'allo" },
  { href: "/admin/listeux/calendrier", label: "Calendrier" },
  { href: "/admin/listeux/repas", label: "Repas" },
];

const GERANT_LINKS = [
  { href: "/admin/gerant/allos", label: "Gestion allos" },
  { href: "/admin/gerant/repas", label: "Gestion repas" },
  { href: "/admin/gerant/evenements", label: "Gestion événements" },
];

export function AdminNav({ role }: { role: AdminRole }) {
  const links = role === "gerant" ? [...LISTEUX_LINKS, ...GERANT_LINKS] : LISTEUX_LINKS;

  return (
    <div className="mb-10 flex flex-col gap-4 border-b border-ink-border pb-6">
      <div className="flex items-center justify-between">
        <span className="text-xs tracking-wide text-fog">
          Connecté en tant que {role === "gerant" ? "gérant" : "listeux"}
        </span>
        <LogoutButton />
      </div>
      <nav className="flex flex-wrap gap-2">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-sm border border-ink-border px-4 py-2 text-sm text-paper transition-colors hover:border-brass hover:text-brass-bright"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
