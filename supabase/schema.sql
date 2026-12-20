-- ============================================================================
-- Schéma Peaky Blind'as — à coller une fois dans Supabase > SQL Editor > Run
-- ============================================================================
-- Ce script est idempotent (tu peux le relancer sans tout casser) grâce aux
-- "if not exists" / "on conflict". Si tu veux repartir de zéro, supprime
-- d'abord les tables depuis le SQL editor.

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- ALLOS (menu "Allo")
-- ----------------------------------------------------------------------------
create table if not exists allo_types (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  photo_url text,
  is_custom boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- "Supprimer" un allo est en réalité un archivage (active=false) : ça évite de
-- casser les demandes déjà passées qui référencent cet allo_type_id.
alter table allo_types add column if not exists active boolean not null default true;

create table if not exists allo_requests (
  id uuid primary key default gen_random_uuid(),
  allo_type_id uuid not null references allo_types(id),
  custom_detail text, -- rempli seulement pour l'allo personnalisé
  requested_at timestamptz not null
    check (requested_at >= '2027-01-15' and requested_at < '2027-01-25'), -- plage autorisée par le cahier des charges
  full_name text not null,
  phone text not null,
  location text not null,
  submitted_at timestamptz not null default now(), -- horodatage de l'envoi du formulaire
  status text not null default 'pending' check (status in ('pending', 'accepted', 'deleted')),
  accepted_by text, -- nom du listeux qui a accepté ("Allo effectué par")
  accepted_at timestamptz
);

create index if not exists idx_allo_requests_sort
  on allo_requests (requested_at, submitted_at);

-- ----------------------------------------------------------------------------
-- EVENEMENTS
-- ----------------------------------------------------------------------------
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  event_label text, -- ex "samedi 24 janvier 2027, 14h-17h"
  photo_urls text[] not null default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- REPAS
-- ----------------------------------------------------------------------------
create table if not exists meal_menus (
  meal_date date not null,
  service text not null check (service in ('midi', 'soir')),
  menu_text text,
  primary key (meal_date, service)
);

-- Si rempli, remplace l'horaire par défaut (12h pour midi, 19h30 pour soir,
-- le jour même) pour ce créneau précis. Laisser vide = comportement par défaut.
alter table meal_menus add column if not exists shotgun_opens_at timestamptz;

create table if not exists meal_signups (
  id uuid primary key default gen_random_uuid(),
  meal_date date not null,
  service text not null check (service in ('midi', 'soir')),
  full_name text not null,
  first_name text not null,
  delivery_location text not null,
  submitted_at timestamptz not null default now(),
  delivered boolean not null default false
);

create index if not exists idx_meal_signups_order
  on meal_signups (meal_date, service, submitted_at);

-- ----------------------------------------------------------------------------
-- ESPACE DETENTE (mini-jeu + classement du jour)
-- ----------------------------------------------------------------------------
create table if not exists game_scores (
  id uuid primary key default gen_random_uuid(),
  pseudo text not null,
  score integer not null check (score >= 0),
  played_at timestamptz not null default now()
);

create index if not exists idx_game_scores_played_at on game_scores (played_at desc);

-- ----------------------------------------------------------------------------
-- RLS — NOTE IMPORTANTE DE SECURITE
-- ----------------------------------------------------------------------------
-- On n'a pas de clé "service_role" côté serveur (volontairement : cette clé
-- donne un accès total à la base et ne doit jamais être partagée avec un
-- assistant ou être exposée au navigateur). Sans elle, impossible de faire
-- des policies RLS qui distinguent vraiment "visiteur" / "listeux" / "gérant"
-- au niveau de la base de données.
--
-- Donc : la vraie barrière admin est le mot de passe + le cookie de session
-- gérés côté serveur par l'appli Next.js (voir middleware.ts). Les policies
-- ci-dessous sont volontairement permissives pour que l'appli fonctionne.
-- Limite à connaitre : quelqu'un de très technique qui inspecte les requêtes
-- réseau pourrait en théorie appeler directement l'API Supabase pour écrire
-- des données, en contournant le mot de passe. Acceptable pour un outil
-- interne d'asso étudiante (aucune donnée sensible/bancaire), mais à garder
-- en tête. Si vous voulez durcir ça plus tard, on peut mettre en place de
-- vrais comptes Supabase Auth pour les 2 rôles.

alter table allo_types enable row level security;
alter table allo_requests enable row level security;
alter table events enable row level security;
alter table meal_menus enable row level security;
alter table meal_signups enable row level security;
alter table game_scores enable row level security;

drop policy if exists "public read allo_types" on allo_types;
create policy "public read allo_types" on allo_types for select using (true);
drop policy if exists "public write allo_types" on allo_types;
create policy "public write allo_types" on allo_types for all using (true) with check (true);

drop policy if exists "public read allo_requests" on allo_requests;
create policy "public read allo_requests" on allo_requests for select using (true);
drop policy if exists "public insert allo_requests" on allo_requests;
create policy "public insert allo_requests" on allo_requests for insert with check (true);
drop policy if exists "public update allo_requests" on allo_requests;
create policy "public update allo_requests" on allo_requests for update using (true) with check (true);

drop policy if exists "public read events" on events;
create policy "public read events" on events for select using (true);
drop policy if exists "public write events" on events;
create policy "public write events" on events for all using (true) with check (true);

drop policy if exists "public read meal_menus" on meal_menus;
create policy "public read meal_menus" on meal_menus for select using (true);
drop policy if exists "public write meal_menus" on meal_menus;
create policy "public write meal_menus" on meal_menus for all using (true) with check (true);

drop policy if exists "public read meal_signups" on meal_signups;
create policy "public read meal_signups" on meal_signups for select using (true);
drop policy if exists "public insert meal_signups" on meal_signups;
create policy "public insert meal_signups" on meal_signups for insert with check (true);
drop policy if exists "public update meal_signups" on meal_signups;
create policy "public update meal_signups" on meal_signups for update using (true) with check (true);
drop policy if exists "public delete meal_signups" on meal_signups;
create policy "public delete meal_signups" on meal_signups for delete using (true);

-- ----------------------------------------------------------------------------
-- DROITS D'ACCES (GRANT) — différent des policies RLS au-dessus !
-- ----------------------------------------------------------------------------
-- Important : une policy RLS "using (true)" ne suffit pas à elle seule. En
-- Postgres, le rôle doit d'abord avoir le droit de base sur la table (GRANT)
-- ; RLS ne fait que restreindre ensuite *parmi* ce que ce droit autorise déjà.
-- Quand une table est créée depuis le Dashboard Supabase, ces GRANT sont
-- faits automatiquement pour toi. Depuis le SQL Editor (notre cas), il faut
-- les écrire explicitement, sinon : "permission denied for table ..." (42501).

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on allo_types to anon, authenticated;
grant select, insert, update, delete on allo_requests to anon, authenticated;
grant select, insert, update, delete on events to anon, authenticated;
grant select, insert, update, delete on meal_menus to anon, authenticated;
grant select, insert, update, delete on meal_signups to anon, authenticated;
grant select, insert on game_scores to anon, authenticated;

drop policy if exists "public read game_scores" on game_scores;
create policy "public read game_scores" on game_scores for select using (true);
drop policy if exists "public insert game_scores" on game_scores;
create policy "public insert game_scores" on game_scores for insert with check (true);

-- ----------------------------------------------------------------------------
-- STOCKAGE DES PHOTOS (allos et événements)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

drop policy if exists "public read photos" on storage.objects;
create policy "public read photos" on storage.objects
  for select using (bucket_id = 'photos');

drop policy if exists "public upload photos" on storage.objects;
create policy "public upload photos" on storage.objects
  for insert with check (bucket_id = 'photos');

drop policy if exists "public update photos" on storage.objects;
create policy "public update photos" on storage.objects
  for update using (bucket_id = 'photos') with check (bucket_id = 'photos');

grant usage on schema storage to anon, authenticated;
grant select, insert, update on storage.objects to anon, authenticated;

-- ----------------------------------------------------------------------------
-- DONNEES DE DEPART
-- ----------------------------------------------------------------------------

insert into allo_types (name, description, is_custom, sort_order)
select * from (values
  ('Allo vaisselle', 'Pas envie de faire ta vaisselle ? On s''en occupe', false, 0),
  ('Allo ménage', 'Pas envie de faire le ménage ? On s''en occupe', false, 1),
  ('Allo personnalisé', 'Dis-nous ce que tu veux qu''on fasse, on s''adapte', true, 99)
) as v(name, description, is_custom, sort_order)
where not exists (select 1 from allo_types where allo_types.name = v.name);

insert into events (name, event_label, description, sort_order)
select * from (values
  ('Après-midi sportive', 'Samedi 24 janvier 2027, 14h-17h', null, 0),
  ('Afterwork', 'Mardi 20 janvier 2027, 17h-20h', null, 1),
  ('Brunch', 'Dimanche 18 janvier 2027, 10h-14h', null, 2)
) as v(name, event_label, description, sort_order)
where not exists (select 1 from events where events.name = v.name);

insert into meal_menus (meal_date, service)
select d::date, s
from generate_series('2027-01-16'::date, '2027-01-24'::date, interval '1 day') d
cross join (values ('midi'), ('soir')) as services(s)
on conflict (meal_date, service) do nothing;
