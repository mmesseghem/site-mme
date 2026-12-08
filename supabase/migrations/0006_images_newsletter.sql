-- Newsletter : rangement des photos (blocs « photo », « photo + texte », « galerie »).
--
-- À exécuter une fois dans Supabase (SQL Editor), APRÈS 0005_accord_equipe.sql (indépendant de 0004 et 0005), avec l'accord de Michaël.
-- Aucun secret, aucune donnée de patient. Demande de Michaël et Séverine du 8/12/2026.
--
-- Rangement public « images-newsletter » : une photo s'affiche sans connexion (la newsletter est publique),
-- mais son nom est tiré au hasard. 2 Mo au plus, JPEG seulement (la photo est réduite et nettoyée de ses
-- informations cachées avant l'envoi). Ajout et retrait : rôles « administrateur » et « contenu ».

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('images-newsletter', 'images-newsletter', true, 2097152, array['image/jpeg'])
on conflict (id) do nothing;

create policy "images-newsletter : contenu et administrateur ajoutent" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'images-newsletter' and public.mon_role() in ('administrateur', 'contenu'));
create policy "images-newsletter : contenu et administrateur voient" on storage.objects
  for select to authenticated
  using (bucket_id = 'images-newsletter' and public.mon_role() in ('administrateur', 'contenu'));
create policy "images-newsletter : contenu et administrateur retirent" on storage.objects
  for delete to authenticated
  using (bucket_id = 'images-newsletter' and public.mon_role() in ('administrateur', 'contenu'));
