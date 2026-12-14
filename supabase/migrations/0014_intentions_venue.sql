-- 0014 — « Je compte venir » (décision de Michaël du 12/12/2026, construit le 14/12) :
-- pour une activité sans inscription en ligne, le public peut signaler qu'il compte venir à une séance, sans obligation,
-- pour donner une idée de la fréquentation. Données : prénom + contact facultatif (pour prévenir en cas d'annulation).
-- Aucun accès du public à la table : le site enregistre par le serveur (clé de service), après ses contrôles anti-spam.
-- Effacement automatique 30 jours après la séance. À appliquer AVANT la mise en ligne du code qui s'en sert.

alter table public.activites
  add column if not exists intention_venue boolean not null default false;

create table if not exists public.intentions_venue (
  id uuid primary key default gen_random_uuid(),
  activite_id uuid not null references public.activites (id) on delete cascade,
  seance date not null,                                                      -- date d'origine de la séance
  prenom text not null check (length(btrim(prenom)) between 1 and 60),
  contact text check (contact is null or length(contact) between 1 and 120),  -- téléphone ou e-mail, facultatif
  cree_le timestamptz not null default now()
);
create index if not exists intentions_venue_activite on public.intentions_venue (activite_id, seance);

alter table public.intentions_venue enable row level security;
drop policy if exists "intentions : l'équipe voit" on public.intentions_venue;
create policy "intentions : l'équipe voit" on public.intentions_venue
  for select to authenticated using (public.mon_role() in ('administrateur', 'contenu', 'accueil'));
drop policy if exists "intentions : contenu et administrateur effacent" on public.intentions_venue;
create policy "intentions : contenu et administrateur effacent" on public.intentions_venue
  for delete to authenticated using (public.mon_role() in ('administrateur', 'contenu'));

revoke all on public.intentions_venue from anon;
grant select, delete on public.intentions_venue to authenticated;
grant all on public.intentions_venue to service_role;

-- Effacement automatique chaque nuit à 3 h 35 : 30 jours après la séance.
select cron.schedule(
  'effacer-intentions-anciennes',
  '35 3 * * *',
  $$ delete from public.intentions_venue where seance < current_date - interval '30 days' $$
);

-- Vérification (lecture seule) : « intentions_venue | 1 », « intention_venue | 1 », « tache | 1 ».
-- select 'intentions_venue' as quoi, count(*) from information_schema.tables where table_schema = 'public' and table_name = 'intentions_venue'
-- union all select 'intention_venue', count(*) from information_schema.columns where table_schema = 'public' and table_name = 'activites' and column_name = 'intention_venue'
-- union all select 'tache', count(*) from cron.job where jobname = 'effacer-intentions-anciennes';
