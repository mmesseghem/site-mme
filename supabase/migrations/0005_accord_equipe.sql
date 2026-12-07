-- Fiches de l'équipe, partie 2 : accord par e-mail (nom affiché et photo).
--
-- À exécuter une fois dans Supabase (SQL Editor), APRÈS 0004_equipe.sql, avec l'accord de Michaël.
-- Aucun secret, aucune donnée de patient. Décisions du 2/12/2026 (fichier de contexte du projet).
--
-- Principe :
--   - depuis une fiche, la gestion de l'équipe envoie une demande : un e-mail avec un lien personnel, valable 30 jours ;
--   - le lien ouvre une page qui montre la photo et le nom proposé ; la personne choisit son nom affiché
--     et accepte ou refuse la photo (deux réponses indépendantes) ;
--   - OUVRIR le lien n'enregistre rien (Outlook ouvre parfois les liens tout seul pour les vérifier) :
--     seul le clic sur le bouton, après la case cochée, enregistre la réponse ;
--   - la personne peut retirer son accord à tout moment avec le même lien, même après les 30 jours :
--     la photo disparaît alors du site ;
--   - trace gardée : date et heure, réponse, version du texte accepté (tant que la fiche existe).
--
-- Le lien contient un code tiré au hasard (impossible à deviner). La base n'en garde que l'empreinte
-- (une sorte de signature à sens unique) : même quelqu'un qui lirait la base ne pourrait pas refaire le lien.

create table public.demandes_accord (
  id uuid primary key default gen_random_uuid(),
  fiche_id uuid not null references public.fiches_equipe (id) on delete cascade,
  jeton_empreinte text not null unique check (jeton_empreinte ~ '^[0-9a-f]{64}$'),
  langue text not null default 'fr' check (langue in ('fr', 'nl', 'en')),
  nom_propose text not null check (length(btrim(nom_propose)) between 1 and 60),
  photo_chemin text,                       -- la photo montrée dans la demande (l'accord ne vaut que pour elle)
  envoyee_le timestamptz not null default now(),
  envoyee_par uuid default auth.uid() references auth.users (id) on delete set null,
  expire_le timestamptz not null default now() + interval '30 days',
  remplacee boolean not null default false, -- une nouvelle demande remplace la précédente
  repondu_le timestamptz,
  nom_choisi text,
  photo_reponse text check (photo_reponse in ('acceptee', 'refusee')),
  version_texte text check (length(version_texte) <= 40),
  retire_le timestamptz
);
create index demandes_accord_fiche on public.demandes_accord (fiche_id, envoyee_le desc);
alter table public.demandes_accord enable row level security;

create policy "demandes d'accord : la gestion de l'équipe voit" on public.demandes_accord
  for select to authenticated using (public.je_gere_equipe());
create policy "demandes d'accord : la gestion de l'équipe envoie" on public.demandes_accord
  for insert to authenticated with check (public.je_gere_equipe());
create policy "demandes d'accord : la gestion de l'équipe remplace" on public.demandes_accord
  for update to authenticated using (public.je_gere_equipe()) with check (public.je_gere_equipe());
-- La gestion de l'équipe ne peut changer que la case « remplacee » (jamais une réponse).
grant select, insert on public.demandes_accord to authenticated;
grant update (remplacee) on public.demandes_accord to authenticated;
grant all on public.demandes_accord to service_role;

create trigger journal_demandes_accord
  after insert or update or delete on public.demandes_accord
  for each row execute function public.noter_action();

-- Empreinte d'un code de lien.
create or replace function public.empreinte_jeton(jeton text)
returns text
language sql
immutable
set search_path = ''
as $$
  select encode(extensions.digest(convert_to(jeton, 'UTF8'), 'sha256'), 'hex')
$$;
revoke all on function public.empreinte_jeton(text) from public, anon, authenticated;

-- ---------- Pour la page du lien (sans connexion) ----------
-- Lire une demande : seulement ce qui doit s'afficher à la personne.
create or replace function public.accord_lire(jeton text)
returns table (
  nom_propose text, nom_actuel text, photo_chemin text, photo_a_change boolean, langue text,
  expire_le timestamptz, expiree boolean, remplacee boolean,
  repondu_le timestamptz, nom_choisi text, photo_reponse text, retire_le timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select d.nom_propose, f.nom_affiche, d.photo_chemin,
         d.photo_chemin is distinct from f.photo_chemin,
         d.langue, d.expire_le, d.expire_le < now(), d.remplacee,
         d.repondu_le, d.nom_choisi, d.photo_reponse, d.retire_le
  from public.demandes_accord d
  join public.fiches_equipe f on f.id = d.fiche_id
  where jeton is not null and length(jeton) between 20 and 100
    and d.jeton_empreinte = public.empreinte_jeton(jeton)
$$;

-- Répondre : nom affiché, et accord ou refus pour la photo. Renvoie « ok » ou la raison du refus.
-- Possible tant que le lien est valable (30 jours) ; on peut changer d'avis pendant ce temps.
create or replace function public.accord_repondre(jeton text, nom text, photo_acceptee boolean, version text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  d public.demandes_accord%rowtype;
  f public.fiches_equipe%rowtype;
  n text := btrim(coalesce(nom, ''));
  aujourdhui date := (now() at time zone 'Europe/Brussels')::date;
begin
  if jeton is null or length(jeton) not between 20 and 100 then return 'introuvable'; end if;
  select * into d from public.demandes_accord where jeton_empreinte = public.empreinte_jeton(jeton) for update;
  if not found then return 'introuvable'; end if;
  if d.remplacee then return 'remplacee'; end if;
  if d.expire_le < now() then return 'expiree'; end if;
  if length(n) not between 1 and 60 then return 'nom'; end if;
  if photo_acceptee is null or version is null or length(version) > 40 then return 'incomplet'; end if;
  select * into f from public.fiches_equipe where id = d.fiche_id for update;
  if not found then return 'introuvable'; end if;
  -- L'accord vaut pour la photo montrée dans la demande : si la fiche a changé de photo entre-temps, il faut une nouvelle demande.
  if photo_acceptee and (d.photo_chemin is null or d.photo_chemin is distinct from f.photo_chemin) then return 'photo_changee'; end if;

  update public.fiches_equipe
  set nom_affiche = n,
      accord_photo_le = case
        when photo_acceptee then aujourdhui
        when d.photo_chemin is not distinct from f.photo_chemin then null
        else f.accord_photo_le
      end
  where id = f.id;

  update public.demandes_accord
  set repondu_le = now(), nom_choisi = n,
      photo_reponse = case when d.photo_chemin is null then null when photo_acceptee then 'acceptee' else 'refusee' end,
      version_texte = version,
      retire_le = null
  where id = d.id;
  return 'ok';
end;
$$;

-- Retirer son accord pour la photo : toujours possible, même après les 30 jours, même si la demande a été remplacée.
create or replace function public.accord_retirer(jeton text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  d public.demandes_accord%rowtype;
begin
  if jeton is null or length(jeton) not between 20 and 100 then return 'introuvable'; end if;
  select * into d from public.demandes_accord where jeton_empreinte = public.empreinte_jeton(jeton) for update;
  if not found then return 'introuvable'; end if;
  -- La photo de cette demande ne s'affiche plus (si c'est toujours celle de la fiche).
  update public.fiches_equipe set accord_photo_le = null
  where id = d.fiche_id and photo_chemin is not distinct from d.photo_chemin;
  update public.demandes_accord set retire_le = now(), photo_reponse = 'refusee' where id = d.id;
  return 'ok';
end;
$$;

revoke all on function public.accord_lire(text), public.accord_repondre(text, text, boolean, text), public.accord_retirer(text) from public;
grant execute on function public.accord_lire(text), public.accord_repondre(text, text, boolean, text), public.accord_retirer(text) to anon, authenticated;
