-- Fiches de l'équipe : le lien d'accord par e-mail reste valable sans limite de durée (décision du 17/12/2026).
--
-- À exécuter une fois dans Supabase (SQL Editor), avec l'accord de Michaël.
-- Aucun secret, aucune donnée de patient.
--
-- Avant : le lien permettait de répondre pendant 30 jours (le retrait de l'accord restait toujours possible).
-- Maintenant : avec son lien, la personne peut modifier sa réponse (nom affiché, photo) ou retirer son accord à tout moment.
-- Rien d'autre ne change :
--   - envoyer une nouvelle demande depuis la fiche (« Renvoyer une demande ») remplace toujours l'ancien lien,
--     qui ne permet plus alors que de retirer l'accord (utile si un lien a fuité) ;
--   - l'accord ne vaut que pour la photo montrée dans la demande.
--
-- « infinity » est une valeur spéciale de la base : une date « jamais atteinte ».
-- Les fonctions de 0005 (accord_lire, accord_repondre) comparent expire_le à maintenant : elles n'ont pas besoin de changer.

-- Nouvelles demandes : sans date d'expiration.
alter table public.demandes_accord alter column expire_le set default 'infinity';

-- Demandes déjà envoyées (y compris celles dont les 30 jours sont dépassés) : elles redeviennent valables.
update public.demandes_accord set expire_le = 'infinity' where expire_le <> 'infinity';
