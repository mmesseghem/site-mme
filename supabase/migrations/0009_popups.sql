-- Fenêtres d'annonce (« pop-up ») : lancement du nouveau site, campagne, information à mettre en avant.
--
-- À exécuter une fois dans Supabase (SQL Editor), APRÈS 0008_bandeau_alerte.sql, avec l'accord de Michaël.
-- Aucun secret, aucune donnée personnelle (seulement des textes publics). Demande de Michaël du 9/12/2026.
--
-- Chaque fenêtre : titre et texte en FR/NL/EN, une date de début et de fin, l'option « festif » (confettis),
-- un bouton principal (lancer la visite guidée, ouvrir un lien, ou aucun), et où l'afficher (accueil ou toutes les pages).
-- Le site ne l'affiche qu'une fois par visiteur : le navigateur retient « déjà vu » (aucune donnée personnelle).
-- Gestion : rôles « administrateur » et « contenu ». Le public ne voit que les fenêtres publiées et pas encore terminées.

create table public.popups (
  id uuid primary key default gen_random_uuid(),
  titre jsonb not null default '{}'::jsonb,         -- { "fr": "...", "nl": "...", "en": "..." }
  texte jsonb not null default '{}'::jsonb,
  bouton text not null default 'aucun' check (bouton in ('aucun', 'visite', 'lien')),
  bouton_texte jsonb not null default '{}'::jsonb,  -- libellé du bouton « lien »
  lien text check (lien is null or lien ~ '^(/[^\s]*|https://[^\s]+)$'),
  festif boolean not null default false,
  pages text not null default 'accueil' check (pages in ('accueil', 'toutes')),
  debut timestamptz not null default now(),
  fin timestamptz not null,
  publie boolean not null default false,
  cree_le timestamptz not null default now(),
  modifie_le timestamptz not null default now(),
  constraint popups_periode check (fin > debut),
  constraint popups_lien check (bouton <> 'lien' or lien is not null)
);
alter table public.popups enable row level security;

create policy "popups : le public voit les fenêtres publiées non terminées" on public.popups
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
