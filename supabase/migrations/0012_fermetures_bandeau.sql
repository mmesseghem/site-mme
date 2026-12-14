-- 0012 — Fermeture liée à un bandeau d'alerte (décision de Michaël du 14/12/2026).
-- Quand un bandeau annonce une fermeture, on peut indiquer les jours concernés : le statut d'ouverture de l'accueil
-- (« Ouvert, ferme à… » sur la page d'accueil) en tient compte, sans intervention technique.
--   fermeture_du / fermeture_au : premier et dernier jour (heure de Bruxelles) ;
--   fermeture_heure : fermeture anticipée à cette heure (9 à 18), ou vide = fermé toute la journée.
-- Aucune donnée personnelle. Les règles d'accès existantes des bandeaux s'appliquent telles quelles.
-- À appliquer AVANT la mise en ligne du code qui s'en sert.

alter table public.bandeaux
  add column if not exists fermeture_du date,
  add column if not exists fermeture_au date,
  add column if not exists fermeture_heure smallint;

alter table public.bandeaux drop constraint if exists bandeaux_fermeture_valide;
alter table public.bandeaux add constraint bandeaux_fermeture_valide check (
  (fermeture_du is null and fermeture_au is null and fermeture_heure is null)
  or (
    fermeture_du is not null and fermeture_au is not null
    and fermeture_au >= fermeture_du
    and fermeture_au - fermeture_du <= 62
    and (fermeture_heure is null or fermeture_heure between 9 and 18)
  )
);

-- Vérification (lecture seule) : 3 lignes attendues.
-- select column_name, data_type from information_schema.columns
--   where table_schema = 'public' and table_name = 'bandeaux' and column_name like 'fermeture%' order by column_name;
