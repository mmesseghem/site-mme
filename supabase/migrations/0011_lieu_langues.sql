-- 0011 — Lieu d'une activité traduit en néerlandais et en anglais (12/12/2026, demande de Michaël).
-- Le lieu en français reste dans la colonne « lieu » ; les traductions vont dans « lieu_langues » : { "nl": "…", "en": "… " }.
-- Sans traduction, le site affiche le lieu en français (rien ne casse pour les activités existantes).
-- Ajout seulement : aucune donnée existante n'est modifiée. Les droits de lecture et d'écriture de la table s'appliquent tels quels.

alter table public.activites
  add column if not exists lieu_langues jsonb not null default '{}'::jsonb;

alter table public.activites drop constraint if exists activites_lieu_langues_valide;
alter table public.activites
  add constraint activites_lieu_langues_valide
  check (jsonb_typeof(lieu_langues) = 'object' and length(lieu_langues::text) <= 1000);
