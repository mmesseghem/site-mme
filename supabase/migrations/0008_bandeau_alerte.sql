-- Bandeau d'alerte en haut de toutes les pages du site (fermeture exceptionnelle, congés, campagne urgente…).
--
-- À exécuter une fois dans Supabase (SQL Editor), APRÈS 0007_inscriptions_activites.sql, avec l'accord de Michaël.
-- Aucun secret, aucune donnée personnelle (seulement des textes publics). Demande de Michaël du 9/12/2026.
--
-- Chaque bandeau : un message en FR/NL/EN, une couleur, un lien facultatif, une date de début et de fin.
-- Plusieurs bandeaux peuvent être programmés à l'avance ; le site affiche ceux dont la période est en cours.
-- Option « attirer l'œil » : animation courte à l'arrivée sur le site (voir components/BandeauAlerte.tsx).
-- Gestion : rôles « administrateur » et « contenu ». Le public ne voit que les bandeaux publiés et pas encore terminés.

create table public.bandeaux (
  id uuid primary key default gen_random_uuid(),
  message jsonb not null default '{}'::jsonb,   -- { "fr": "...", "nl": "...", "en": "..." }
  lien text check (lien is null or lien ~ '^(/[^\s]*|https://[^\s]+)$'),  -- page du site (/fr/…) ou adresse https://
  couleur text not null default 'bordeaux'
    check (couleur in ('bordeaux', 'vert', 'orange', 'jaune', 'bleu', 'gris')),
  debut timestamptz not null default now(),
  fin timestamptz not null,
  attirer_oeil boolean not null default true,
  publie boolean not null default false,
  cree_le timestamptz not null default now(),
  modifie_le timestamptz not null default now(),
  constraint bandeaux_periode check (fin > debut)
);
alter table public.bandeaux enable row level security;

create policy "bandeaux : le public voit les bandeaux publiés non terminés" on public.bandeaux
  for select to anon using (publie and fin > now());
create policy "bandeaux : l'équipe voit tout" on public.bandeaux
  for select to authenticated using (public.mon_role() is not null);
create policy "bandeaux : contenu et administrateur gèrent" on public.bandeaux
  for all to authenticated
  using (public.mon_role() in ('administrateur', 'contenu'))
  with check (public.mon_role() in ('administrateur', 'contenu'));

create trigger journal_bandeaux
  after insert or update or delete on public.bandeaux
  for each row execute function public.noter_action();

grant select on public.bandeaux to anon;
grant select, insert, update, delete on public.bandeaux to authenticated;
grant all on public.bandeaux to service_role;
