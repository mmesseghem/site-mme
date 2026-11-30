-- Planning : nom des animateurs et places restantes (mises à jour à la main).
--
-- À exécuter une fois dans Supabase (SQL Editor), APRÈS 0002_planning.sql, avec l'accord de Michaël (donné le 30/11/2026).
-- Aucun secret, aucune donnée de patient. Les noms des animateurs sont publiés sur le site : avec leur accord.
-- « places_restantes » est tenu à la main en attendant l'inscription en ligne (qui le calculera elle-même).

alter table public.activites
  add column anime_par jsonb not null default '{}'::jsonb,   -- { "fr": "Marie, kinésithérapeute", "nl": "...", "en": "..." }
  add column places_restantes integer,                      -- vide = on n'affiche que le total ; 0 = « Complet »
  add constraint activites_places_restantes check (
    places_restantes is null or (places_restantes >= 0 and (places is null or places_restantes <= places))
  );
