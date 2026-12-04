-- Fiches de l'équipe (trombinoscope, pages des pôles) tenues dans l'espace d'administration.
--
-- À exécuter une fois dans Supabase (SQL Editor), APRÈS 0003_animateurs_places.sql, avec l'accord de Michaël.
-- Aucun secret, aucune donnée de patient. Décisions du 2/12 et du 4/12/2026 (fichier de contexte du projet).
--
-- Ce que ce fichier crée :
--   1. une case « Gère l'équipe » sur chaque compte (en plus du rôle) ; l'administrateur l'a toujours ;
--   2. les 7 pôles du trombinoscope (fixes : on les renomme avec Claude, par un nouveau fichier comme celui-ci) ;
--   3. les fiches : nom affiché, fonction FR/NL/EN, pôle(s), photo, date de l'accord, arrivée et départ ;
--   4. les informations internes (nom complet, e-mail) dans une table à part, jamais lisible par le public ;
--   5. le rangement des photos « photos-equipe » (Supabase Storage).
--
-- Règles de publication (appliquées par la base elle-même, pas seulement par le site) :
--   - le public ne voit que les personnes présentes (arrivée passée, pas encore parties) ;
--   - le public ne reçoit l'adresse d'une photo QUE si l'accord est noté ; sinon le site montre les initiales ;
--   - changer la photo efface l'accord, sauf si l'accord est confirmé en même temps (l'accord vaut pour UNE photo).
--
-- Photos : le rangement est « public » (une photo s'affiche par son adresse, sans connexion), mais chaque photo
-- porte un nom tiré au hasard, impossible à deviner, et la base ne donne cette adresse qu'après l'accord.
-- Les fichiers ne font jamais plus de 1 Mo (photos allégées) et ne sont que des JPEG ou WebP.
-- 30 jours après un départ, le site efface la photo (tâche quotidienne du site, à faire à l'étape suivante :
-- un fichier ne s'efface proprement que par Supabase Storage, pas par une simple ligne de SQL).

-- ---------- 1. La case « Gère l'équipe » ----------
alter table public.profils
  add column gere_equipe boolean not null default false;
-- Seul l'administrateur modifie les comptes (règles de 0001) : personne ne peut se donner la case lui-même.

-- Vrai si la personne connectée peut gérer les fiches : compte actif, code validé, et administrateur ou case cochée.
create or replace function public.je_gere_equipe()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select p.role = 'administrateur' or p.gere_equipe
    from public.profils p
    where p.id = auth.uid()
      and p.actif
      and coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
  ), false)
$$;
revoke all on function public.je_gere_equipe() from public, anon;
grant execute on function public.je_gere_equipe() to authenticated;

-- Séverine reçoit la case dès maintenant (décision du 4/12).
update public.profils
set gere_equipe = true
where id in (select u.id from auth.users u where lower(u.email) = 'severine.declercq@mmesseghem.be');

-- ---------- 2. Les pôles (fixes) ----------
create table public.poles_equipe (
  slug text primary key check (slug ~ '^[a-z-]{1,40}$'),
  nom jsonb not null,            -- { "fr": "...", "nl": "...", "en": "..." }
  couleur text not null check (couleur ~ '^#[0-9A-Fa-f]{6}$'),
  page text check (page ~ '^[a-z-]{1,40}$'),  -- page du pôle ; vide pour « Psychosocial et paramédical » (une page par personne)
  ordre integer not null
);
alter table public.poles_equipe enable row level security;
create policy "pôles : tout le monde les voit" on public.poles_equipe
  for select to anon, authenticated using (true);
-- Aucune règle d'écriture : les pôles ne changent que par un fichier comme celui-ci.

insert into public.poles_equipe (slug, nom, couleur, page, ordre) values
  ('accueil', '{"fr":"Accueil","nl":"Onthaal","en":"Reception"}', '#6C0E0F', 'accueil', 1),
  ('medecine-generale', '{"fr":"Médecine générale","nl":"Huisartsgeneeskunde","en":"General practice"}', '#189144', 'medecine-generale', 2),
  ('kinesitherapie', '{"fr":"Kinésithérapie","nl":"Kinesitherapie","en":"Physiotherapy"}', '#B4636A', 'kinesitherapie', 3),
  ('pole-infirmier', '{"fr":"Pôle infirmier","nl":"Verpleegkunde","en":"Nursing"}', '#5E5F62', 'pole-infirmier', 4),
  ('psychosocial', '{"fr":"Psychosocial et paramédical","nl":"Psychosociaal en paramedisch","en":"Psychosocial and allied health"}', '#137A39', null, 5),
  ('actrices-en-sante', '{"fr":"Actrices en santé","nl":"Gezondheidswerkers","en":"Community health workers"}', '#8F3B3C', 'actrices-en-sante', 6),
  ('pole-administratif', '{"fr":"Pôle administratif","nl":"Administratie","en":"Administration"}', '#7FA88C', 'pole-administratif', 7);

-- ---------- 3. Les fiches ----------
create table public.fiches_equipe (
  id uuid primary key default gen_random_uuid(),
  nom_affiche text not null check (length(btrim(nom_affiche)) between 1 and 60),  -- « Bernadette », « Dr Legros »…
  fonction jsonb not null default '{}'::jsonb,   -- { "fr": "Logopède", "nl": "Logopediste", "en": "Speech therapist" }
  page text check (page ~ '^[a-z-]{1,40}$'),    -- page propre à la personne (logopédie, psychologue…), sinon vide
  photo_chemin text check (photo_chemin ~ '^[0-9a-f-]{36}\.(jpg|webp)$'),  -- nom du fichier dans « photos-equipe »
  accord_photo_le date,                          -- date de l'accord pour CETTE photo ; vide = initiales sur le site
  -- Adresse de la photo telle que le public la reçoit : seulement si l'accord est noté.
  photo_publique text generated always as (
    case when accord_photo_le is not null then photo_chemin end
  ) stored,
  arrivee_le date,                               -- vide = déjà présente
  depart_le date,                                -- vide = toujours présente ; à partir de cette date, retirée du site
  cree_le timestamptz not null default now(),
  modifiee_le timestamptz not null default now(),
  constraint fiches_dates check (arrivee_le is null or depart_le is null or depart_le >= arrivee_le)
);
alter table public.fiches_equipe enable row level security;

-- Personne présente aujourd'hui (heure de Bruxelles).
create or replace function public.fiche_presente(arrivee date, depart date)
returns boolean
language sql
stable
set search_path = ''
as $$
  select (arrivee is null or arrivee <= (now() at time zone 'Europe/Brussels')::date)
     and (depart is null or depart > (now() at time zone 'Europe/Brussels')::date)
$$;
grant execute on function public.fiche_presente(date, date) to anon, authenticated;

create policy "fiches : le public voit les personnes présentes" on public.fiches_equipe
  for select to anon, authenticated using (public.fiche_presente(arrivee_le, depart_le));
create policy "fiches : la gestion de l'équipe voit tout" on public.fiches_equipe
  for select to authenticated using (public.je_gere_equipe());
create policy "fiches : la gestion de l'équipe crée et modifie" on public.fiches_equipe
  for insert to authenticated with check (public.je_gere_equipe());
create policy "fiches : la gestion de l'équipe modifie" on public.fiches_equipe
  for update to authenticated using (public.je_gere_equipe()) with check (public.je_gere_equipe());
-- Supprimer une fiche demande l'administrateur (garde-fou) ; d'habitude, on note un départ.
create policy "fiches : seul l'administrateur supprime" on public.fiches_equipe
  for delete to authenticated using (public.mon_role() = 'administrateur');

-- Date de modification, et l'accord qui tombe quand la photo change (sauf s'il est confirmé en même temps).
create or replace function public.fiches_equipe_avant_modification()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.modifiee_le := now();
  if new.photo_chemin is distinct from old.photo_chemin
     and new.accord_photo_le is not distinct from old.accord_photo_le then
    new.accord_photo_le := null;
  end if;
  if new.photo_chemin is null then
    new.accord_photo_le := null;
  end if;
  return new;
end;
$$;
create trigger fiches_equipe_avant_modification
  before update on public.fiches_equipe
  for each row execute function public.fiches_equipe_avant_modification();
create trigger journal_fiches_equipe
  after insert or update or delete on public.fiches_equipe
  for each row execute function public.noter_action();

-- Pôle(s) d'une personne. Le pôle « principal » fixe sa place sur la sphère ; « ordre » range les personnes dans un pôle.
create table public.fiches_poles (
  id bigint generated always as identity primary key,
  fiche_id uuid not null references public.fiches_equipe (id) on delete cascade,
  pole text not null references public.poles_equipe (slug) on update cascade on delete restrict,
  principal boolean not null default false,
  ordre integer not null default 0,
  unique (fiche_id, pole)
);
create unique index fiches_poles_un_principal on public.fiches_poles (fiche_id) where principal;
alter table public.fiches_poles enable row level security;
-- Le public voit les pôles des personnes qu'il voit (la règle des fiches s'applique dans la sous-requête).
create policy "fiches_poles : comme les fiches" on public.fiches_poles
  for select to anon, authenticated
  using (exists (select 1 from public.fiches_equipe f where f.id = fiche_id));
create policy "fiches_poles : la gestion de l'équipe gère" on public.fiches_poles
  for all to authenticated
  using (public.je_gere_equipe())
  with check (public.je_gere_equipe());
create trigger journal_fiches_poles
  after insert or update or delete on public.fiches_poles
  for each row execute function public.noter_action();

-- ---------- 4. Informations internes (jamais affichées) ----------
create table public.fiches_equipe_interne (
  id uuid primary key references public.fiches_equipe (id) on delete cascade,
  nom_complet text check (length(nom_complet) <= 120),
  email text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$')
);
alter table public.fiches_equipe_interne enable row level security;
create policy "interne : la gestion de l'équipe seulement" on public.fiches_equipe_interne
  for all to authenticated
  using (public.je_gere_equipe())
  with check (public.je_gere_equipe());
create trigger journal_fiches_equipe_interne
  after insert or update or delete on public.fiches_equipe_interne
  for each row execute function public.noter_action();

-- ---------- 5. Rangement des photos ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos-equipe', 'photos-equipe', true, 1048576, array['image/jpeg', 'image/webp'])
on conflict (id) do nothing;

create policy "photos-equipe : la gestion de l'équipe ajoute" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'photos-equipe' and public.je_gere_equipe());
create policy "photos-equipe : la gestion de l'équipe voit" on storage.objects
  for select to authenticated
  using (bucket_id = 'photos-equipe' and public.je_gere_equipe());
create policy "photos-equipe : la gestion de l'équipe remplace" on storage.objects
  for update to authenticated
  using (bucket_id = 'photos-equipe' and public.je_gere_equipe())
  with check (bucket_id = 'photos-equipe' and public.je_gere_equipe());
create policy "photos-equipe : la gestion de l'équipe retire" on storage.objects
  for delete to authenticated
  using (bucket_id = 'photos-equipe' and public.je_gere_equipe());

-- ---------- Autorisations d'accès ----------
-- Le public ne lit que ces colonnes : jamais le nom du fichier d'une photo sans accord, ni la date de l'accord.
grant select on public.poles_equipe to anon, authenticated;
grant select (id, nom_affiche, fonction, page, photo_publique, arrivee_le, depart_le) on public.fiches_equipe to anon;
grant select (id, fiche_id, pole, principal, ordre) on public.fiches_poles to anon;
grant select, insert, update, delete on public.fiches_equipe, public.fiches_poles, public.fiches_equipe_interne to authenticated;
grant all on public.poles_equipe, public.fiches_equipe, public.fiches_poles, public.fiches_equipe_interne to service_role;
grant usage, select on all sequences in schema public to service_role;
