# Peaky Blind'as

Site de la liste BDS Peaky Blind'as (IMT Atlantique). Next.js + Supabase, déployé sur Vercel.

## Mise en route

1. Copier `.env.example` en `.env.local` et remplir les valeurs (voir Vercel > Settings > Environment Variables pour les valeurs de prod).
2. Coller le contenu de `supabase/schema.sql` dans Supabase > SQL Editor > Run (script idempotent, relançable sans risque).
3. `npm install && npm run dev`

## Comptes admin

Deux rôles, mots de passe définis via les variables d'env `ADMIN_PASSWORD_LISTEUX` et `ADMIN_PASSWORD_GERANT`. Le gérant a accès à tout ce que voit un listeux, plus 3 sous-menus de gestion.

## Sécurité — à savoir

Il n'y a pas de clé `service_role` Supabase dans ce projet (volontairement : elle donne un accès total à la base et ne doit jamais être exposée côté client ou partagée). Résultat : les policies RLS sont permissives, et la vraie barrière admin est le mot de passe + cookie de session géré par l'app (voir commentaire en tête de `supabase/schema.sql`). Suffisant pour un outil interne d'asso étudiante sans données sensibles, mais à durcir si les besoins évoluent (vrais comptes Supabase Auth par ex.).

## Structure

- `src/app/` — pages (accueil, allo, repas, evenement, admin)
- `src/lib/` — client Supabase, sessions admin, helpers dates repas
- `src/proxy.ts` — protège les routes `/admin/listeux` et `/admin/gerant`
- `supabase/schema.sql` — schéma complet + données de départ
