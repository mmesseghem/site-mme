-- Annonces (fenêtres « pop-up ») : de vrais petits articles qui s'ouvrent au-dessus du site.
-- Lancement du site, campagne de santé, événement du planning, recrutement, changement pratique…
--
-- À exécuter une fois dans Supabase (SQL Editor), APRÈS 0008_bandeau_alerte.sql, avec l'accord de Michaël.
-- Aucun secret, aucune donnée personnelle (seulement des contenus publics). Demande de Michaël du 9/12/2026.
--
-- Chaque annonce : un titre et un contenu en blocs (texte, intertitre, encadré, bouton, photos — comme la newsletter),
-- en FR/NL/EN ; un bouton principal (visite guidée, une activité du planning, un lien, ou aucun) ; les pages où elle
-- s'ouvre ; une date de début et de fin ; l'option « festif » (confettis). Le site ne l'affiche qu'une fois par
-- visiteur : le navigateur retient « déjà vu » (aucune donnée personnelle). « version » : augmentée pour la remontrer
-- à tout le monde après une modification importante. Chaque annonce publiée a aussi sa page (/fr/annonce/…),
-- pour la partager ou la relire.
-- Gestion : rôles « administrateur » et « contenu ». Le public ne voit que les annonces publiées et pas encore terminées.

create table public.popups (
  id uuid primary key default gen_random_uuid(),
  titre jsonb not null default '{}'::jsonb,          -- { "fr": "...", "nl": "...", "en": "..." }
  blocs jsonb not null default '[]'::jsonb,          -- même forme que les blocs de la newsletter
  bouton text not null default 'aucun' check (bouton in ('aucun', 'visite', 'activite', 'lien')),
  bouton_texte jsonb not null default '{}'::jsonb,   -- libellé du bouton (facultatif : un libellé par défaut existe)
  lien text check (lien is null or lien ~ '^(/[^\s]*|https://[^\s]+|mailto:[^\s@]+@[^\s@]+)$'),
  activite_id uuid references public.activites (id) on delete set null,
  festif boolean not null default false,
  pages text[] not null default array['accueil']
    check (cardinality(pages) between 1 and 6
      and pages <@ array['accueil', 'toutes', 'equipe', 'pratique', 'planning', 'petite-enfance']),
  debut timestamptz not null default now(),
  fin timestamptz not null default (now() + interval '21 days'),
  publie boolean not null default false,
  version integer not null default 1 check (version between 1 and 1000),
  cree_le timestamptz not null default now(),
  modifie_le timestamptz not null default now(),
  constraint popups_periode check (fin > debut)
);
alter table public.popups enable row level security;

create policy "popups : le public voit les annonces publiées non terminées" on public.popups
  for select to anon using (publie and fin > now());
create policy "popups : l'équipe voit tout" on public.popups
  for select to authenticated using (public.mon_role() is not null);
create policy "popups : contenu et administrateur gèrent" on public.popups
  for all to authenticated
  using (public.mon_role() in ('administrateur', 'contenu'))
  with check (public.mon_role() in ('administrateur', 'contenu'));

create trigger journal_popups
  after insert or update or delete on public.popups
  for each row execute function public.noter_action();

grant select on public.popups to anon;
grant select, insert, update, delete on public.popups to authenticated;
grant all on public.popups to service_role;
