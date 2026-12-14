-- Planning : inscription en ligne aux activités, avec places, liste d'attente et décompte en temps réel.
-- Aussi : plus de couleurs pour les catégories (décision de Michaël du 9/12/2026).
--
-- À exécuter une fois dans Supabase (SQL Editor), APRÈS 0006, avec l'accord de Michaël.
-- Ce fichier ne contient aucun secret ni aucune donnée personnelle.
--
-- Principes (décisions du 9/12/2026) :
--   - Pour chaque activité, l'équipe choisit : inscription en ligne ou non ; au cycle entier ou séance par séance ;
--     nombre de places (« places », déjà existant) ; liste d'attente ou non ; inscriptions fermées à la main.
--   - On demande le minimum : nom, prénom, téléphone, e-mail facultatif (pour la confirmation et l'annulation).
--   - Une inscription = une place.
--   - Le public n'a AUCUN accès direct à la table des inscriptions. Le site inscrit les gens par une fonction
--     (inscrire_activite) qui verrouille l'activité le temps de compter : deux personnes ne peuvent pas prendre
--     la dernière place en même temps.
--   - Le public voit seulement des NOMBRES (inscrits, en attente), recalculés à chaque changement dans
--     activites.compte_inscriptions. Jamais un nom.
--   - L'équipe (administrateur, contenu, accueil) voit et gère les inscriptions ; chaque changement est noté au journal.
--   - Effacement automatique : 30 jours après la séance (ou après la dernière séance pour un cycle),
--     et 30 jours après une annulation (décision de Michaël du 9/12/2026).
--   - Liste d'attente automatique (décision du 9/12/2026) : quand une place se libère, la première personne en
--     attente passe en « place proposée » ; elle a 48 heures pour confirmer (moins si la séance a lieu avant).
--     Sans réponse, la proposition expire et la place passe à la suivante. Une place proposée compte comme prise.
--     La fonction traiter_listes_attente fait ce travail ; le site l'appelle après chaque changement et chaque nuit,
--     puis envoie les e-mails (la base n'envoie aucun e-mail).
--   - Chaque activité a un·e organisateur·rice (un compte de l'équipe), prévenu·e par e-mail des changements.

-- ---------- Couleurs des catégories ----------
alter table public.categories_activites drop constraint if exists categories_activites_couleur_check;
alter table public.categories_activites add constraint categories_activites_couleur_check check (couleur in (
  'bordeaux', 'vert', 'gris', 'bleu', 'turquoise', 'jaune', 'orange', 'rose', 'violet', 'brun'
));

-- ---------- Réglages d'inscription de chaque activité ----------
alter table public.activites
  add column inscription_en_ligne boolean not null default false,
  add column inscription_mode text not null default 'cycle' check (inscription_mode in ('cycle', 'seance')),
  add column liste_attente boolean not null default false,
  add column inscriptions_fermees boolean not null default false,  -- fermées à la main, même s'il reste des places
  -- Décompte lu par le site : { "cycle": { "inscrits": 5, "attente": 1 } } ou { "2027-01-12": { ... }, ... }
  add column compte_inscriptions jsonb not null default '{}'::jsonb;

-- Organisateur·rice de l'activité (table à part : le public lit la table « activites », pas celle-ci).
create table public.activites_organisation (
  activite_id uuid primary key references public.activites (id) on delete cascade,
  organisateur_id uuid references public.profils (id) on delete set null,
  notifier boolean not null default true    -- e-mail à chaque changement dans les inscriptions
);
alter table public.activites_organisation enable row level security;
create policy "organisation : l'équipe voit" on public.activites_organisation
  for select to authenticated using (public.mon_role() in ('administrateur', 'contenu', 'accueil'));
create policy "organisation : contenu et administrateur gèrent" on public.activites_organisation
  for all to authenticated
  using (public.mon_role() in ('administrateur', 'contenu'))
  with check (public.mon_role() in ('administrateur', 'contenu'));
create trigger journal_activites_organisation
  after insert or update or delete on public.activites_organisation
  for each row execute function public.noter_action();

-- L'inscription en ligne suppose « inscription obligatoire » et un nombre de places.
alter table public.activites add constraint activites_inscription_en_ligne check (
  not inscription_en_ligne or (inscription_requise and places is not null)
);

-- ---------- Inscriptions ----------
create table public.inscriptions (
  id uuid primary key default gen_random_uuid(),
  activite_id uuid not null references public.activites (id) on delete cascade,
  seance date,                        -- vide = inscription au cycle entier
  nom text not null check (char_length(nom) between 1 and 120),
  prenom text not null check (char_length(prenom) between 1 and 120),
  telephone text not null check (char_length(telephone) between 6 and 30),
  email text check (email is null or char_length(email) <= 200),
  langue text not null default 'fr' check (langue in ('fr', 'nl', 'en')),  -- langue des e-mails envoyés à la personne
  statut text not null default 'inscrit' check (statut in ('inscrit', 'attente', 'proposee', 'annule')),
  source text not null default 'site' check (source in ('site', 'equipe')),
  code_annulation text not null unique default replace(gen_random_uuid()::text, '-', ''),
  cree_le timestamptz not null default now(),
  modifie_le timestamptz not null default now(),
  annule_le timestamptz,
  annule_par text check (annule_par in ('personne', 'equipe', 'delai')),  -- qui a annulé (le délai = proposition expirée)
  propose_le timestamptz,              -- place proposée depuis la liste d'attente
  proposee_jusqua timestamptz,         -- date limite pour confirmer
  confirme_le timestamptz              -- place proposée, confirmée
);
create index inscriptions_activite on public.inscriptions (activite_id, seance, statut, cree_le);
-- Pas deux inscriptions actives avec le même téléphone pour la même séance (ou le même cycle).
create unique index inscriptions_pas_de_doublon on public.inscriptions (
  activite_id, coalesce(seance, '1900-01-01'::date), regexp_replace(telephone, '\D', '', 'g')
) where statut <> 'annule';

alter table public.inscriptions enable row level security;
create policy "inscriptions : l'équipe voit" on public.inscriptions
  for select to authenticated using (public.mon_role() in ('administrateur', 'contenu', 'accueil'));
create policy "inscriptions : l'équipe gère" on public.inscriptions
  for update to authenticated
  using (public.mon_role() in ('administrateur', 'contenu', 'accueil'))
  with check (public.mon_role() in ('administrateur', 'contenu', 'accueil'));
create policy "inscriptions : l'équipe supprime" on public.inscriptions
  for delete to authenticated using (public.mon_role() in ('administrateur', 'contenu', 'accueil'));
-- Aucune règle de création : on ne crée une inscription QUE par la fonction inscrire_activite (ci-dessous).

create trigger journal_inscriptions
  after insert or update or delete on public.inscriptions
  for each row execute function public.noter_action();

-- ---------- Décompte public ----------
create or replace function public.recompter_inscriptions(p_activite uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.activites a set compte_inscriptions = coalesce((
    select jsonb_object_agg(cle, jsonb_build_object('inscrits', inscrits, 'attente', attente))
    from (
      select coalesce(i.seance::text, 'cycle') as cle,
             count(*) filter (where i.statut in ('inscrit', 'proposee')) as inscrits,  -- une place proposée est prise
             count(*) filter (where i.statut = 'attente') as attente
      from public.inscriptions i
      where i.activite_id = p_activite and i.statut <> 'annule'
      group by 1
    ) c
  ), '{}'::jsonb)
  where a.id = p_activite
$$;
revoke all on function public.recompter_inscriptions(uuid) from public, anon, authenticated;

create or replace function public.apres_changement_inscription()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    new.modifie_le := now();
    if new.statut = 'annule' and old.statut <> 'annule' then
      new.annule_le := now();
      new.annule_par := coalesce(new.annule_par, 'equipe');
    end if;
    if new.statut <> 'annule' then new.annule_le := null; new.annule_par := null; end if;
    if new.statut = 'proposee' and old.statut <> 'proposee' then new.propose_le := now(); end if;
    if new.statut = 'inscrit' and old.statut = 'proposee' then new.confirme_le := now(); end if;
    if new.statut <> 'proposee' then new.proposee_jusqua := null; end if;
    -- On ne change jamais d'activité ni de séance : on annule et on réinscrit.
    if new.activite_id <> old.activite_id or new.seance is distinct from old.seance or new.code_annulation <> old.code_annulation then
      raise exception 'Une inscription ne change pas d''activité ni de séance.';
    end if;
  end if;
  return new;
end;
$$;
create trigger inscriptions_avant_maj
  before update on public.inscriptions
  for each row execute function public.apres_changement_inscription();

create or replace function public.recompter_apres_changement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.recompter_inscriptions(coalesce(new.activite_id, old.activite_id));
  return null;
end;
$$;
create trigger inscriptions_recompter
  after insert or update or delete on public.inscriptions
  for each row execute function public.recompter_apres_changement();

-- ---------- Inscrire quelqu'un (site ou équipe) ----------
-- Renvoie le statut obtenu (« inscrit » ou « attente ») et le code d'annulation.
-- Erreurs possibles (le site les traduit) : FERME, COMPLET, DOUBLON, SEANCE, INTERDIT.
-- Les dates de séance valides sont vérifiées par le site (lib/planning.ts calcule les séances à partir de la règle) ;
-- la fonction vérifie tout le reste : activité publiée, inscription ouverte, date limite, places.
create or replace function public.inscrire_activite(
  p_activite uuid, p_seance date, p_nom text, p_prenom text, p_telephone text, p_email text,
  p_forcer boolean default false,  -- équipe seulement : inscrire même si c'est complet
  p_langue text default 'fr'
)
returns table (statut text, code_annulation text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  a public.activites;
  equipe boolean := coalesce(public.mon_role() in ('administrateur', 'contenu', 'accueil'), false);
  service boolean := coalesce(auth.jwt() ->> 'role', '') = 'service_role';  -- le serveur du site (clé de service)
  occupees integer;
  file boolean;
  s text;
  c text;
begin
  if not equipe and not service then raise exception 'INTERDIT'; end if;
  select * into a from public.activites where id = p_activite for update;  -- verrou : une inscription à la fois
  if not found then raise exception 'FERME'; end if;
  if not equipe then
    if not a.publiee or not a.inscription_en_ligne or a.inscriptions_fermees then raise exception 'FERME'; end if;
    if a.inscription_avant is not null and (now() at time zone 'Europe/Brussels')::date > a.inscription_avant then raise exception 'FERME'; end if;
    if p_seance is not null and p_seance < (now() at time zone 'Europe/Brussels')::date then raise exception 'FERME'; end if;
  end if;
  if (a.inscription_mode = 'seance') <> (p_seance is not null) then raise exception 'SEANCE'; end if;

  select count(*) into occupees from public.inscriptions i
  where i.activite_id = p_activite and i.seance is not distinct from p_seance and i.statut in ('inscrit', 'proposee');
  -- Quelqu'un attend déjà ? Le nouveau venu passe après lui (sauf choix explicite de l'équipe).
  select exists (select 1 from public.inscriptions i where i.activite_id = p_activite
    and i.seance is not distinct from p_seance and i.statut = 'attente') into file;

  if (equipe and p_forcer) or ((a.places is null or occupees < a.places) and not file) then s := 'inscrit';
  elsif a.liste_attente or file then s := 'attente';
  else raise exception 'COMPLET';
  end if;

  begin
    insert into public.inscriptions (activite_id, seance, nom, prenom, telephone, email, langue, statut, source)
    values (p_activite, p_seance, btrim(p_nom), btrim(p_prenom), btrim(p_telephone), nullif(btrim(coalesce(p_email, '')), ''),
            case when p_langue in ('fr', 'nl', 'en') then p_langue else 'fr' end, s,
            case when equipe then 'equipe' else 'site' end)
    returning inscriptions.code_annulation into c;
  exception when unique_violation then
    raise exception 'DOUBLON';
  end;
  return query select s, c;
end;
$$;
revoke all on function public.inscrire_activite(uuid, date, text, text, text, text, boolean, text) from public, anon;
grant execute on function public.inscrire_activite(uuid, date, text, text, text, text, boolean, text) to authenticated, service_role;

-- ---------- Annuler avec le lien reçu par e-mail (site seulement) ----------
-- Renvoie l'activité et la séance annulées, ou rien si le code est inconnu ou déjà annulé.
create or replace function public.annuler_par_code(p_code text)
returns table (activite_id uuid, seance date, etait text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  return query
  update public.inscriptions i set statut = 'annule', annule_par = 'personne'
  from (select x.id, x.statut as avant from public.inscriptions x where x.code_annulation = p_code and x.statut <> 'annule' for update) v
  where i.id = v.id
  returning i.activite_id, i.seance, v.avant;
end;
$$;
revoke all on function public.annuler_par_code(text) from public, anon, authenticated;
grant execute on function public.annuler_par_code(text) to service_role;

-- Lire une inscription par son code (page d'annulation : montrer de quelle activité il s'agit, sans nom).
create or replace function public.inscription_par_code(p_code text)
returns table (activite_id uuid, seance date, statut text, proposee_jusqua timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select i.activite_id, i.seance, i.statut, i.proposee_jusqua from public.inscriptions i where i.code_annulation = p_code
$$;

-- ---------- Confirmer une place proposée, avec le lien reçu par e-mail (site seulement) ----------
create or replace function public.confirmer_par_code(p_code text)
returns table (activite_id uuid, seance date)
language sql
security definer
set search_path = ''
as $$
  update public.inscriptions i set statut = 'inscrit'
  where i.code_annulation = p_code and i.statut = 'proposee' and i.proposee_jusqua >= now()
  returning i.activite_id, i.seance
$$;
revoke all on function public.confirmer_par_code(text) from public, anon, authenticated;
grant execute on function public.confirmer_par_code(text) to service_role;

-- ---------- Liste d'attente automatique ----------
-- 1. Les propositions dont le délai est dépassé sont annulées (annule_par = « delai »).
-- 2. Pour chaque séance (ou cycle) avec des places libres et des personnes en attente, la première en attente
--    passe en « place proposée », avec 48 heures pour confirmer, mais au plus tard au début de la séance.
--    On ne propose plus rien moins d'une heure avant la séance, ni après la fin d'un cycle.
-- Renvoie ce qui a changé, pour que le site envoie les e-mails. p_activite vide = toutes les activités.
create or replace function public.traiter_listes_attente(p_activite uuid default null)
returns table (inscription_id uuid, evenement text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  equipe boolean := coalesce(public.mon_role() in ('administrateur', 'contenu', 'accueil'), false);
  service boolean := coalesce(auth.jwt() ->> 'role', '') = 'service_role';
  g record;
  libres integer;
  limite timestamptz;
  debut timestamptz;
  suivant uuid;
begin
  if not equipe and not service then raise exception 'INTERDIT'; end if;

  -- 1. Délais dépassés
  return query
  update public.inscriptions i set statut = 'annule', annule_par = 'delai'
  where i.statut = 'proposee' and i.proposee_jusqua < now() and (p_activite is null or i.activite_id = p_activite)
  returning i.id, 'expiree'::text;

  -- 2. Places libres : une personne à la fois, dans l'ordre d'arrivée
  for g in
    select distinct i.activite_id, i.seance from public.inscriptions i
    join public.activites a on a.id = i.activite_id
    where i.statut = 'attente' and a.inscription_en_ligne and a.places is not null
      and (p_activite is null or i.activite_id = p_activite)
  loop
    perform 1 from public.activites a where a.id = g.activite_id for update;  -- même verrou que inscrire_activite
    select a.places - count(i.id) filter (where i.statut in ('inscrit', 'proposee')),
           case when g.seance is null then null
                else ((g.seance + a.heure_debut) at time zone 'Europe/Brussels') end
      into libres, debut
      from public.activites a left join public.inscriptions i
        on i.activite_id = a.id and i.seance is not distinct from g.seance
      where a.id = g.activite_id
      group by a.places, a.heure_debut;
    if g.seance is null then
      if exists (select 1 from public.activites a where a.id = g.activite_id
                 and a.derniere_date is not null and a.derniere_date < (now() at time zone 'Europe/Brussels')::date) then continue; end if;
      limite := now() + interval '48 hours';
    else
      if debut <= now() + interval '1 hour' then continue; end if;
      limite := least(now() + interval '48 hours', debut);
    end if;
    while libres > 0 loop
      select i.id into suivant from public.inscriptions i
      where i.activite_id = g.activite_id and i.seance is not distinct from g.seance and i.statut = 'attente'
      order by i.cree_le limit 1;
      exit when suivant is null;
      update public.inscriptions set statut = 'proposee', proposee_jusqua = limite where id = suivant;
      inscription_id := suivant; evenement := 'proposee';
      return next;
      libres := libres - 1;
      suivant := null;
    end loop;
  end loop;
end;
$$;
revoke all on function public.traiter_listes_attente(uuid) from public, anon;
grant execute on function public.traiter_listes_attente(uuid) to authenticated, service_role;
revoke all on function public.inscription_par_code(text) from public, anon, authenticated;
grant execute on function public.inscription_par_code(text) to service_role;

-- ---------- Effacement automatique, chaque nuit à 3 h 30 ----------
select cron.schedule(
  'effacer-inscriptions-anciennes',
  '30 3 * * *',
  $$
  delete from public.inscriptions i
  using public.activites a
  where a.id = i.activite_id and (
    (i.statut = 'annule' and i.annule_le < now() - interval '30 days')
    or (i.seance is not null and i.seance < current_date - interval '30 days')
    or (i.seance is null and a.derniere_date is not null and a.derniere_date < current_date - interval '30 days')
  )
  $$
);

-- ---------- Autorisations d'accès ----------
grant select, update, delete on public.inscriptions to authenticated;
grant all on public.inscriptions to service_role;
grant select, insert, update, delete on public.activites_organisation to authenticated;
grant all on public.activites_organisation to service_role;

-- Organisateur·rice des activités existantes : à choisir dans l'éditeur (sinon, la personne qui enregistre).
