"use client";
// Fiche d'une personne de l'équipe : ce qui s'affiche sur le site, ce qui reste interne, la photo et l'accord, l'arrivée et le départ.
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Textes } from "@/lib/newsletter";
import { estPresente, initiales, pagesPossibles, urlPhoto, type Pole } from "@/lib/equipe";
import { maintenantBruxelles } from "@/lib/planning";
import {
  abandonnerPhoto, enregistrerFiche, supprimerFiche, televerserPhoto, traduireFonction, type DonneesFiche,
} from "../../equipe-actions";
import Recadrage from "./Recadrage";

const nomsPages: Record<string, string> = {
  accueil: "Accueil", "medecine-generale": "Médecine générale", kinesitherapie: "Kinésithérapie", "pole-infirmier": "Pôle infirmier",
  psychologue: "Psychologue", "assistante-sociale": "Assistante sociale", logopedie: "Logopédie", ergotherapie: "Ergothérapie",
  "actrices-en-sante": "Actrices en santé", "pole-administratif": "Pôle administratif",
};

const dateFr = (d: string) => d.split("-").reverse().join("/");

type Props = {
  id: string | null;
  initiale: DonneesFiche;
  modifieeLe?: string;
  poles: Pole[];
  intitules: Textes[];
  estAdmin: boolean;
};

export default function EditeurFiche({ id, initiale, modifieeLe, poles, intitules, estAdmin }: Props) {
  const [f, setF] = useState<DonneesFiche>(initiale);
  const [recadrer, setRecadrer] = useState(false);
  const [photoEnvoyee, setPhotoEnvoyee] = useState<string | null>(null); // photo envoyée, pas encore enregistrée sur la fiche
  const [apercuLocal, setApercuLocal] = useState<{ chemin: string; url: string } | null>(null); // la photo recadrée, affichée sans attendre Supabase
  const [message, setMessage] = useState<{ ok?: string; erreur?: string }>({});
  const [enCours, demarrer] = useTransition();
  const router = useRouter();
  const aujourdhui = maintenantBruxelles().date;
  const maj = (x: Partial<DonneesFiche>) => { setF((v) => ({ ...v, ...x })); setMessage({}); };
  // Libère la copie locale de la photo quand elle ne sert plus.
  useEffect(() => () => { if (apercuLocal) URL.revokeObjectURL(apercuLocal.url); }, [apercuLocal]);
  /** Adresse à afficher : la copie locale pour une photo qu'on vient de recadrer, sinon celle de Supabase. */
  const src = (chemin: string | null) => (!chemin ? null : apercuLocal?.chemin === chemin ? apercuLocal.url : urlPhoto(chemin));

  // ----- Fonction -----
  const majFonction = (l: keyof Textes, v: string) => {
    const fonction = { ...f.fonction, [l]: v };
    // Un intitulé déjà utilisé : on reprend ses traductions (si NL et EN sont encore vides).
    const connu = l === "fr" ? intitules.find((t) => t.fr === v) : undefined;
    if (connu && !f.fonction.nl && !f.fonction.en) Object.assign(fonction, { nl: connu.nl, en: connu.en });
    maj({ fonction });
  };
  const traduire = () => demarrer(async () => {
    const r = await traduireFonction(f.fonction.fr);
    if (r.erreur) setMessage({ erreur: r.erreur });
    else maj({ fonction: { ...f.fonction, nl: r.nl ?? f.fonction.nl, en: r.en ?? f.fonction.en } });
  });

  // ----- Pôles -----
  const coche = (slug: string) => f.poles.some((p) => p.pole === slug);
  const basculerPole = (slug: string) => {
    const poles = coche(slug) ? f.poles.filter((p) => p.pole !== slug) : [...f.poles, { pole: slug, principal: f.poles.length === 0 }];
    if (poles.length && !poles.some((p) => p.principal)) poles[0] = { ...poles[0], principal: true };
    maj({ poles });
  };
  const choisirPrincipal = (slug: string) => maj({ poles: f.poles.map((p) => ({ ...p, principal: p.pole === slug })) });

  // ----- Photo -----
  const recevoirPhoto = (blob: Blob) => demarrer(async () => {
    const form = new FormData();
    form.append("photo", blob, "portrait.jpg");
    const r = await televerserPhoto(form);
    if (!r.chemin) { setMessage({ erreur: r.erreur }); return; }
    if (photoEnvoyee) void abandonnerPhoto(photoEnvoyee);
    setPhotoEnvoyee(r.chemin);
    setApercuLocal({ chemin: r.chemin, url: URL.createObjectURL(blob) });
    setRecadrer(false);
    // Nouvelle photo : l'accord donné pour l'ancienne ne vaut plus (il faut le confirmer à nouveau).
    maj({ photo_chemin: r.chemin, accord_photo_le: null });
    setMessage({ ok: "Photo prête (voir l'aperçu). Cochez l'accord si la personne l'a donné pour CETTE photo, puis enregistrez." });
  });
  const retirerPhoto = () => {
    if (photoEnvoyee) { void abandonnerPhoto(photoEnvoyee); setPhotoEnvoyee(null); }
    setApercuLocal(null);
    maj({ photo_chemin: null, accord_photo_le: null });
  };

  // ----- Enregistrer, supprimer -----
  const enregistrer = () => demarrer(async () => {
    const r = await enregistrerFiche(id, f);
    setMessage(r);
    if (r.ok) {
      setPhotoEnvoyee(null);
      if (!id && r.id) router.replace(`/admin/equipe/${r.id}`);
      else router.refresh();
    }
  });
  const supprimer = () => {
    if (!id || !window.confirm(`Supprimer définitivement la fiche de ${f.nom_affiche || "cette personne"} et sa photo ? D'habitude, on note plutôt un départ.`)) return;
    demarrer(async () => { const r = await supprimerFiche(id); if (r?.erreur) setMessage(r); });
  };

  const presente = estPresente(f, aujourdhui);
  const montrerPhoto = Boolean(f.photo_chemin && f.accord_photo_le);
  const statutSite = !presente
    ? (f.depart_le && f.depart_le <= aujourdhui ? `Retirée du site depuis le ${dateFr(f.depart_le)}.` : `Apparaîtra sur le site le ${dateFr(f.arrivee_le!)}.`)
    : montrerPhoto ? "Visible sur le site, avec sa photo." : "Visible sur le site, avec ses initiales.";

  return (
    <>
      <h1>{id ? f.nom_affiche || "Fiche" : "Ajouter une personne"}</h1>
      {modifieeLe && <p className="admin-petit">Dernière modification le {new Date(modifieeLe).toLocaleString("fr-BE", { timeZone: "Europe/Brussels", dateStyle: "short", timeStyle: "short" })} (détail dans le journal).</p>}

      <div className="admin-fiche">
        <div className="admin-fiche-formulaire">
          <section className="admin-section">
            <h2 className="admin-surtitre">SUR LE SITE</h2>
            <label>
              Nom affiché
              <input value={f.nom_affiche} maxLength={60} onChange={(e) => maj({ nom_affiche: e.target.value })} placeholder="Bernadette, Dr Legros…" />
              <span className="admin-petit">Au choix de la personne : prénom, « Dr Nom »…</span>
            </label>
            <fieldset className="admin-groupe">
              <legend>Fonction</legend>
              <div className="admin-trois">
                {(["fr", "nl", "en"] as const).map((l) => (
                  <label key={l}>
                    <span className="admin-petit">{l.toUpperCase()}</span>
                    <input value={f.fonction[l]} maxLength={80} list={l === "fr" ? "intitules-fr" : undefined}
                      onChange={(e) => majFonction(l, e.target.value)} placeholder={{ fr: "Logopède", nl: "Logopediste", en: "Speech therapist" }[l]} />
                  </label>
                ))}
              </div>
              <datalist id="intitules-fr">{intitules.map((t) => <option key={t.fr} value={t.fr} />)}</datalist>
              <span className="admin-petit">
                Choisir un intitulé déjà utilisé reprend ses traductions.{" "}
                <button type="button" className="admin-lien" onClick={traduire} disabled={enCours}>Proposer NL et EN</button>
              </span>
            </fieldset>
            <fieldset className="admin-groupe">
              <legend>Pôle(s)</legend>
              <div className="admin-cases">
                {poles.map((p) => (
                  <label key={p.slug} className="admin-case">
                    <input type="checkbox" checked={coche(p.slug)} onChange={() => basculerPole(p.slug)} /> {p.nom.fr}
                  </label>
                ))}
              </div>
              {f.poles.length > 1 && (
                <label>
                  <span className="admin-petit">Pôle principal (place sur la sphère du trombinoscope)</span>
                  <select value={f.poles.find((p) => p.principal)?.pole ?? ""} onChange={(e) => choisirPrincipal(e.target.value)}>
                    {f.poles.map((p) => <option key={p.pole} value={p.pole}>{poles.find((x) => x.slug === p.pole)?.nom.fr}</option>)}
                  </select>
                </label>
              )}
            </fieldset>
            <label>
              Page propre (facultatif)
              <select value={f.page ?? ""} onChange={(e) => maj({ page: e.target.value || null })}>
                <option value="">Aucune (la page de son pôle)</option>
                {pagesPossibles.map((p) => <option key={p} value={p}>{nomsPages[p] ?? p}</option>)}
              </select>
              <span className="admin-petit">Pour les personnes qui ont leur page : logopède, psychologue, ergothérapeute, assistante sociale.</span>
            </label>
          </section>

          <section className="admin-section">
            <h2 className="admin-surtitre">INTERNE · JAMAIS AFFICHÉ</h2>
            <div className="admin-deux">
              <label>Nom complet<input value={f.nom_complet ?? ""} maxLength={120} onChange={(e) => maj({ nom_complet: e.target.value })} /></label>
              <label>E-mail<input type="email" value={f.email ?? ""} maxLength={200} onChange={(e) => maj({ email: e.target.value })} placeholder="prenom.nom@mmesseghem.be" /></label>
            </div>
            <span className="admin-petit">Visible seulement par les comptes qui gèrent l&apos;équipe. L&apos;e-mail servira à demander l&apos;accord (plus tard).</span>
          </section>

          <section className="admin-section">
            <h2 className="admin-surtitre">PHOTO ET ACCORD</h2>
            {!recadrer && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                <Vignette nom={f.nom_affiche} src={src(f.photo_chemin)} taille={72} forme="carre" />
                <button type="button" className="admin-bouton-contour" onClick={() => setRecadrer(true)}>{f.photo_chemin ? "Changer la photo" : "Ajouter une photo"}</button>
                {f.photo_chemin && <button type="button" className="admin-bouton-contour" onClick={retirerPhoto}>Retirer la photo</button>}
              </div>
            )}
            {recadrer && <Recadrage onValider={recevoirPhoto} onAnnuler={() => setRecadrer(false)} envoiEnCours={enCours} />}
            {f.photo_chemin && !recadrer && (
              <>
                <label className="admin-case">
                  <input type="checkbox" checked={Boolean(f.accord_photo_le)} onChange={(e) => maj({ accord_photo_le: e.target.checked ? aujourdhui : null })} />
                  La personne a donné son accord pour cette photo
                </label>
                {f.accord_photo_le && (
                  <label style={{ maxWidth: 220 }}>
                    <span className="admin-petit">Date de l&apos;accord</span>
                    <input type="date" value={f.accord_photo_le} max={aujourdhui} onChange={(e) => maj({ accord_photo_le: e.target.value || null })} />
                  </label>
                )}
                <span className="admin-petit">
                  Sans accord, le site montre les initiales. Changer la photo efface l&apos;accord : il faut le confirmer pour la nouvelle photo.
                </span>
              </>
            )}
          </section>

          <section className="admin-section">
            <h2 className="admin-surtitre">ARRIVÉE ET DÉPART</h2>
            <div className="admin-deux">
              <label>
                Arrivée (facultatif)
                <input type="date" value={f.arrivee_le ?? ""} onChange={(e) => maj({ arrivee_le: e.target.value || null })} />
                <span className="admin-petit">Vide = déjà dans l&apos;équipe. Une date future : la fiche apparaît ce jour-là.</span>
              </label>
              <label>
                Départ
                <input type="date" value={f.depart_le ?? ""} min={f.arrivee_le ?? undefined} onChange={(e) => maj({ depart_le: e.target.value || null })} />
                <span className="admin-petit">Retirée du site ce jour-là ; photo effacée 30 jours après.</span>
              </label>
            </div>
            {!f.depart_le && id && (
              <button type="button" className="admin-bouton-contour" style={{ alignSelf: "flex-start" }} onClick={() => maj({ depart_le: aujourdhui })}>
                Noter un départ aujourd&apos;hui
              </button>
            )}
          </section>

          {message.erreur && <p className="admin-erreur" role="alert">{message.erreur}</p>}
          {message.ok && <p className="admin-message" role="status">{message.ok}</p>}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <button type="button" className="admin-bouton" onClick={enregistrer} disabled={enCours || recadrer}>{enCours ? "Un instant…" : "Enregistrer"}</button>
            {id && estAdmin && <button type="button" className="admin-bouton-contour" onClick={supprimer} disabled={enCours}>Supprimer la fiche</button>}
          </div>
        </div>

        <aside className="admin-fiche-apercu" aria-label="Aperçu sur le site">
          <p className="admin-surtitre">APERÇU SUR LE SITE</p>
          <div className="admin-apercu-carte">
            <Vignette nom={f.nom_affiche} src={src(f.photo_chemin)} taille={96} />
            <strong>{f.nom_affiche || "Nom affiché"}</strong>
            <span>{f.fonction.fr || "Fonction"}</span>
          </div>
          {f.photo_chemin && !montrerPhoto && (
            <p className="admin-avertissement">
              Accord non coché : le site montrera les initiales
              <Vignette nom={f.nom_affiche} src={null} taille={28} />
              et pas la photo.
            </p>
          )}
          <p className="admin-petit">{statutSite}</p>
          {f.photo_chemin && (
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Vignette nom={f.nom_affiche} src={src(f.photo_chemin)} taille={64} forme="carre" />
              <span className="admin-petit">Sur une page propre (logopédie, psychologue…)</span>
            </div>
          )}
          <p className="admin-petit">L&apos;aperçu suit vos changements tout de suite ; le site, seulement après « Enregistrer ».</p>
        </aside>
      </div>
    </>
  );
}

function Vignette({ nom, src, taille, forme = "rond" }: { nom: string; src: string | null; taille: number; forme?: "rond" | "carre" }) {
  const style = { width: taille, height: taille, borderRadius: forme === "rond" ? "50%" : Math.round(taille / 13) };
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- aperçu dans l'administration (adresse Supabase ou copie locale)
    return <img src={src} alt="" width={taille} height={taille} className="admin-avatar" style={style} />;
  }
  return <span className="admin-avatar admin-avatar-initiales" style={{ ...style, fontSize: Math.round(taille * 0.36) }} aria-hidden="true">{initiales(nom || "?")}</span>;
}
