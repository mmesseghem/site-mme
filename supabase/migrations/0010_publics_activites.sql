-- 0010 — Planning : « Pour qui ? » en cases à cocher (décision de Séverine du 10/12/2026, option B).
-- La catégorie reste le thème de l'activité ; le public se coche à part, parmi une liste fixe,
-- et les visiteurs peuvent filtrer dessus sur la page du planning.
--   « 0-3 »      : 0–3 ans
--   « enfants »  : enfants à partir de 3 ans
--   « adultes »  : adultes et seniors
-- Aucune case cochée = tout public (l'activité apparaît dans tous les filtres).
-- Uniquement un ajout : sans effet sur les activités existantes (leur liste est vide).
-- Les droits de lecture et d'écriture existants de la table « activites » s'appliquent à la nouvelle colonne.

alter table public.activites
  add column if not exists publics text[] not null default '{}';

alter table public.activites
  drop constraint if exists activites_publics_valides;
alter table public.activites
  add constraint activites_publics_valides
  check (publics <@ array['0-3', 'enfants', 'adultes']::text[]);
