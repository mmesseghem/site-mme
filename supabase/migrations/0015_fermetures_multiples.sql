-- 0015 — Plusieurs fermetures par bandeau (demande de Michaël du 14/12/2026 : ex. le 24 ET le 31 décembre, à 16 h).
-- La liste remplace les trois colonnes de 0012 (gardées vides, pour compatibilité) :
--   fermetures = [ { "du": "AAAA-MM-JJ", "au": "AAAA-MM-JJ", "heure": 16 | null }, … ] (10 au plus ; null = toute la journée).
-- Le détail est vérifié par l'espace d'administration ; la base vérifie la forme. Aucune donnée personnelle.
-- À appliquer AVANT la mise en ligne du code qui s'en sert.

alter table public.bandeaux
  add column if not exists fermetures jsonb not null default '[]'::jsonb;
alter table public.bandeaux drop constraint if exists bandeaux_fermetures_liste;
alter table public.bandeaux add constraint bandeaux_fermetures_liste
  check (jsonb_typeof(fermetures) = 'array' and jsonb_array_length(fermetures) <= 10);

-- Reprise d'une éventuelle fermeture déjà saisie avec 0012.
update public.bandeaux
  set fermetures = jsonb_build_array(jsonb_build_object('du', fermeture_du, 'au', fermeture_au, 'heure', fermeture_heure)),
      fermeture_du = null, fermeture_au = null, fermeture_heure = null
  where fermeture_du is not null and fermetures = '[]'::jsonb;

-- Vérification (lecture seule) : « fermetures | jsonb ».
-- select column_name, data_type from information_schema.columns
--   where table_schema = 'public' and table_name = 'bandeaux' and column_name = 'fermetures';
