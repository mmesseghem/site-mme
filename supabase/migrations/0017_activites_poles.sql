-- Planning : lier une activité à un ou plusieurs pôles de l'équipe (décision de Michaël du 17/12/2026).
--
-- À exécuter une fois dans Supabase (SQL Editor), avec l'accord de Michaël, AVANT la mise en ligne du code qui s'en sert
-- (sinon la lecture du planning échoue et le site n'affiche plus les activités).
-- Aucun secret, aucune donnée personnelle : seulement le nom des pages de pôle (ex. « kinesitherapie »).
--
-- Usage : dans l'éditeur d'activité, « Pôles concernés » (cases à cocher). La page de chaque pôle affiche alors
-- automatiquement ses activités collectives, et la fiche de l'activité indique « Proposé par » avec un lien vers ces pôles.
-- Rien de coché = l'activité n'apparaît sur aucune page de pôle (seulement dans le planning, comme avant).

alter table public.activites
  add column if not exists poles text[] not null default '{}';

alter table public.activites drop constraint if exists activites_poles_valides;
alter table public.activites add constraint activites_poles_valides check (
  cardinality(poles) <= 10
  and poles <@ array['accueil', 'medecine-generale', 'kinesitherapie', 'pole-infirmier', 'psychologue',
                     'assistante-sociale', 'logopedie', 'ergotherapie', 'actrices-en-sante', 'pole-administratif']::text[]
);

-- Vérification (lecture seule) : 1 ligne attendue, « poles | ARRAY ».
-- select column_name, data_type from information_schema.columns
--   where table_schema = 'public' and table_name = 'activites' and column_name = 'poles';
