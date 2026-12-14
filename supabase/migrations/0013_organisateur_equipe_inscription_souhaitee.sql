-- 0013 — Demandes de Michaël du 14/12/2026 :
-- 1. L'organisateur·rice d'une activité peut être n'importe quel membre de l'équipe (fiche de l'équipe),
--    et plus seulement une personne qui a un compte dans l'espace d'administration.
--    Son adresse reste dans la partie interne de sa fiche (fiches_equipe_interne), jamais dans l'activité.
-- 2. Inscription « souhaitée » : conseillée mais pas obligatoire (ex. initiation aux techniques de combat).
-- Aucune nouvelle donnée personnelle. À appliquer AVANT la mise en ligne du code qui s'en sert.

alter table public.activites_organisation
  add column if not exists organisateur_fiche uuid references public.fiches_equipe (id) on delete set null;
alter table public.activites_organisation drop constraint if exists activites_organisation_une_personne;
alter table public.activites_organisation add constraint activites_organisation_une_personne
  check (organisateur_id is null or organisateur_fiche is null);

alter table public.activites
  add column if not exists inscription_souhaitee boolean not null default false;

-- Vérification (lecture seule) : 2 lignes attendues.
-- select table_name, column_name, data_type from information_schema.columns
--   where table_schema = 'public' and column_name in ('organisateur_fiche', 'inscription_souhaitee') order by table_name;
