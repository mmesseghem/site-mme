"use client";
// Bandeau d'alerte : liste (affiché maintenant / programmé / brouillon / terminé) et éditeur.
// Éditeur épuré : message, couleur, période ; le lien est replié derrière « + Ajouter un lien ».
import Aide from "@/components/admin/Aide";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  MAX_MESSAGE, couleursBandeau, etatBandeau, type Bandeau, type CouleurBandeau, type EtatBandeau,
  MAX_FERMETURES, periodesFermeture, type PeriodeFermeture,
} from "@/lib/bandeau";
import { enregistrerBandeau, retirerBandeau, supprimerBandeau, traduireBandeau } from "../../bandeau-actions";

const libellesEtat: Record<EtatBandeau, { texte: string; fond: string; couleur: string }> = {
  affiche: { texte: "Affiché maintenant", fond: "var(--fond-vert)", couleur: "var(--vert-texte)" },
  programme: { texte: "Programmé", fond: "#e6eef8", couleur: "#1f4e79" },
  brouillon: { texte: "Brouillon", fond: "#f1efe8", couleur: "#444441" },
  termine: { texte: "Terminé", fond: "#f1efe8", couleur: "#5e5f62" },
};
const ordreEtat: EtatBandeau[] = ["affiche", "programme", "brouillon", "termine"];

// Les champs « date et heure » du navigateur travaillent à l'heure locale (Bruxelles pour l'équipe).
const pad = (n: number) => String(n).padStart(2, "0");
function versChamp(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
const depuisChamp = (v: string) => (v ? new Date(v).toISOString() : "");
const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("fr-BE", { timeZone: "Europe/Brussels", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

function nouveau(): Bandeau {
  const debut = new Date();
  debut.setSeconds(0, 0);
  const fin = new Date(debut.getTime() + 7 * 86_400_000);
  fin.setHours(19, 0, 0, 0);
  return { id: "", message: { fr: "", nl: "", en: "" }, lien: null, couleur: "bordeaux", debut: debut.toISOString(), fin: fin.toISOString(), attirer_oeil: true, publie: false };
}

export default function GestionBandeaux({ bandeaux, lectureSeule }: { bandeaux: Bandeau[]; lectureSeule: boolean }) {
  const [edition, setEdition] = useState<Bandeau | null>(null);
  // Visite guidée de l'administration : ouvrir le formulaire d'un nouveau bandeau (rien n'est enregistré).
  useEffect(() => {
    const ouvrir = (ev: Event) => { const d = (ev as CustomEvent<string>).detail; if (d === "bandeau" || d === "bandeau-fermeture") setEdition((x) => x ?? nouveau()); };
    window.addEventListener("visite-admin:ouvrir", ouvrir);
    return () => window.removeEventListener("visite-admin:ouvrir", ouvrir);
  }, []);
  const [message, setMessage] = useState<{ ok?: string; erreur?: string }>({});
  const [enCours, demarrer] = useTransition();
  const [maintenant] = useState(() => Date.now());
  const router = useRouter();

  const tries = [...bandeaux].sort((a, b) => ordreEtat.indexOf(etatBandeau(a, maintenant)) - ordreEtat.indexOf(etatBandeau(b, maintenant)));
  const retirer = (id: string) => demarrer(async () => { const r = await retirerBandeau(id); setMessage(r); if (r.ok) router.refresh(); });
  const supprimer = (id: string) => demarrer(async () => {
    if (!window.confirm("Supprimer définitivement ce bandeau ?")) return;
    const r = await supprimerBandeau(id); setMessage(r); if (r.ok) router.refresh();
  });

  return (
    <>
      {message.ok && <p className="admin-message" role="status">{message.ok}</p>}
      {message.erreur && <p className="admin-erreur" role="alert">{message.erreur}</p>}

      {!edition && (
        <>
          <div className="admin-liste">
            {tries.length === 0 && <div className="admin-ligne"><span className="admin-aide">Aucun bandeau pour l&apos;instant.</span></div>}
            {tries.map((b) => {
              const etat = etatBandeau(b, maintenant);
              const e = libellesEtat[etat];
              return (
                <div key={b.id} className="admin-ligne">
                  <span style={{ display: "flex", alignItems: "flex-start", gap: 10, minWidth: 0, flex: "1 1 320px" }}>
                    <span aria-hidden="true" style={{ flex: "none", width: 14, height: 14, marginTop: 4, borderRadius: "50%", background: couleursBandeau[b.couleur]?.fond }} />
                    <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                      <span>{b.message.fr || "…"}</span>
                      <span className="admin-petit">
                        <span style={{ padding: "2px 8px", borderRadius: 999, background: e.fond, color: e.couleur, fontWeight: 600, marginRight: 8 }}>{e.texte}</span>
                        du {formatDate(b.debut)} au {formatDate(b.fin)}
                      </span>
                    </span>
                  </span>
                  {!lectureSeule && (
                    <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <button type="button" className="admin-bouton-contour" onClick={() => { setEdition(b); setMessage({}); }}>Modifier</button>
                      {b.publie && etat !== "termine" && (
                        <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={() => retirer(b.id)}>Retirer du site</button>
                      )}
                      <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={() => supprimer(b.id)}>Supprimer</button>
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          {!lectureSeule && (
            <button type="button" className="admin-bouton-contour" style={{ alignSelf: "flex-start", borderStyle: "dashed" }} onClick={() => { setEdition(nouveau()); setMessage({}); }}>
              + Nouveau bandeau
            </button>
          )}
        </>
      )}

      {edition && (
        <Editeur
          initial={edition}
          onFini={(r) => { setMessage(r); if (r.ok) { setEdition(null); router.refresh(); } }}
          onAnnuler={() => setEdition(null)}
        />
      )}
    </>
  );
}

function Editeur({ initial, onFini, onAnnuler }: { initial: Bandeau; onFini: (r: { ok?: string; erreur?: string }) => void; onAnnuler: () => void }) {
  // Les fermetures sont toujours éditées en liste (l'ancienne fermeture unique de 0012 y est reprise).
  const [b, setB] = useState<Bandeau>({ ...initial, fermetures: periodesFermeture(initial), fermeture_du: null, fermeture_au: null, fermeture_heure: null });
  const fermetures = b.fermetures ?? [];
  const changerFermeture = (n: number, x: Partial<PeriodeFermeture>) =>
    setB((v) => ({ ...v, fermetures: (v.fermetures ?? []).map((p, k) => (k === n ? { ...p, ...x } : p)) }));
  const [lienOuvert, setLienOuvert] = useState(Boolean(initial.lien));
  const [fermetureOuverte, setFermetureOuverte] = useState(periodesFermeture(initial).length > 0);
  const [rejouer, setRejouer] = useState(0);
  // Visite guidée de l'administration : montrer la partie « fermetures » (une ligne vide, rien n'est enregistré).
  useEffect(() => {
    const ouvrir = (ev: Event) => {
      if ((ev as CustomEvent<string>).detail !== "bandeau-fermeture") return;
      setFermetureOuverte(true);
      setB((v) => ((v.fermetures ?? []).length ? v : { ...v, fermetures: [{ du: "", au: "", heure: null }] }));
    };
    window.addEventListener("visite-admin:ouvrir", ouvrir);
    return () => window.removeEventListener("visite-admin:ouvrir", ouvrir);
  }, []);
  const [info, setInfo] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const k = couleursBandeau[b.couleur];

  const sauver = (publier: boolean) => demarrer(async () => {
    const r = await enregistrerBandeau({ ...b, id: b.id || undefined }, publier);
    if (r.erreur) setInfo(r.erreur);
    else onFini(r);
  });
  const traduire = () => demarrer(async () => {
    setInfo(null);
    const r = await traduireBandeau(b.message.fr);
    if (r.erreur) setInfo(r.erreur);
    else setB((x) => ({ ...x, message: { ...x.message, nl: r.nl ?? "", en: r.en ?? "" } }));
  });

  return (
    <div data-visite="bandeau-editeur" style={{ border: "1px solid var(--bordure)", borderRadius: 16, padding: 18, background: "var(--blanc)", display: "flex", flexDirection: "column", gap: 14, maxWidth: 720 }}>
      <strong style={{ fontFamily: "var(--titres)", fontSize: 18 }}>{b.id ? "Modifier le bandeau" : "Nouveau bandeau"}</strong>

      <label>Message (FR)
        <textarea rows={2} maxLength={MAX_MESSAGE} value={b.message.fr} placeholder="Ex. : La maison médicale sera fermée le vendredi 26 décembre."
          onChange={(e) => setB({ ...b, message: { ...b.message, fr: e.target.value } })} />
        <span className="admin-petit">{b.message.fr.length} / {MAX_MESSAGE} caractères. Court et précis : une ou deux phrases.</span>
      </label>
      <button type="button" className="admin-lien-plus" disabled={enCours || !b.message.fr.trim()} onClick={traduire}>
        ↻ Traduire en néerlandais et en anglais (à relire)
      </button>
      {(["nl", "en"] as const).map((l) => (
        <label key={l}>Message ({l.toUpperCase()})
          <textarea rows={2} maxLength={MAX_MESSAGE} value={b.message[l]} onChange={(e) => setB({ ...b, message: { ...b.message, [l]: e.target.value } })} />
        </label>
      ))}

      <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
        <legend style={{ fontWeight: 600, marginBottom: 6 }}>Couleur</legend>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {(Object.keys(couleursBandeau) as CouleurBandeau[]).map((c) => {
            const x = couleursBandeau[c];
            const choisi = b.couleur === c;
            return (
              <button key={c} type="button" aria-pressed={choisi} title={x.usage} onClick={() => setB({ ...b, couleur: c })}
                style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2, padding: "8px 12px", borderRadius: 12, cursor: "pointer", font: "inherit",
                  background: x.fond, color: x.texte, border: choisi ? "3px solid var(--encre)" : "3px solid transparent", outline: choisi ? "2px solid #fff" : "none", outlineOffset: -5 }}>
                <strong style={{ fontSize: 14 }}>{choisi ? "✓ " : ""}{x.nom}</strong>
                <span style={{ fontSize: 12, opacity: 0.9 }}>{x.usage}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
        <label>Afficher à partir du
          <input type="datetime-local" value={versChamp(b.debut)} onChange={(e) => e.target.value && setB({ ...b, debut: depuisChamp(e.target.value) })} />
        </label>
        <label>Jusqu&apos;au
          <input type="datetime-local" value={versChamp(b.fin)} onChange={(e) => e.target.value && setB({ ...b, fin: depuisChamp(e.target.value) })} />
        </label>
      </div>
      <p className="admin-petit" style={{ margin: 0 }}>Le bandeau apparaît et disparaît tout seul à ces moments-là (heure de Bruxelles).</p>

      <label style={{ flexDirection: "row", alignItems: "flex-start", gap: 8, fontWeight: 400 }}>
        <input type="checkbox" checked={b.attirer_oeil} onChange={(e) => setB({ ...b, attirer_oeil: e.target.checked })} />
        <span><strong>Attirer l&apos;œil</strong> : à l&apos;arrivée sur le site, le bandeau glisse depuis le haut et pulse trois fois (environ 3 secondes), puis reste fixe pendant toute la visite.</span>
      </label>

      {fermetureOuverte ? (
        <fieldset data-visite="bandeau-fermeture" style={{ border: "1px solid var(--bordure)", borderRadius: 12, padding: 14, display: "flex", flexDirection: "column", gap: 10, margin: 0 }}>
          <legend style={{ fontWeight: 600, padding: "0 6px" }}>Fermetures de la maison médicale <Aide cle="bandeau-fermetures" /></legend>
          <span className="admin-petit">Le site se met à jour tout seul : ces jours-là, le cadre « Ouvert / Fermé » de la page d&apos;accueil affiche la fermeture et la prochaine ouverture. Le bandeau doit être publié et rester affiché jusqu&apos;au soir du dernier jour fermé.</span>
          {fermetures.map((p, n) => (
            <div key={n} style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
              <label>Du
                <input type="date" value={p.du} onChange={(e) => changerFermeture(n, { du: e.target.value, au: p.au && e.target.value && p.au >= e.target.value ? p.au : e.target.value })} />
              </label>
              <label>Au (inclus)
                <input type="date" value={p.au} min={p.du || undefined} onChange={(e) => changerFermeture(n, { au: e.target.value })} />
              </label>
              <label>Quand ?
                <select value={p.heure ?? ""} onChange={(e) => changerFermeture(n, { heure: e.target.value ? Number(e.target.value) : null })}>
                  <option value="">Toute la journée</option>
                  {[9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((h) => <option key={h} value={h}>À partir de {h} h</option>)}
                </select>
              </label>
              <button type="button" className="admin-lien-plus" onClick={() => {
                const reste = fermetures.filter((_, k) => k !== n);
                setB({ ...b, fermetures: reste });
                if (!reste.length) setFermetureOuverte(false);
              }}>Retirer</button>
            </div>
          ))}
          {fermetures.length < MAX_FERMETURES && (
            <button type="button" className="admin-lien-plus" onClick={() => setB({ ...b, fermetures: [...fermetures, { du: "", au: "", heure: fermetures.at(-1)?.heure ?? null }] })}>
              + Ajouter une autre date de fermeture
            </button>
          )}
        </fieldset>
      ) : (
        <button type="button" className="admin-lien-plus" onClick={() => { setFermetureOuverte(true); if (!fermetures.length) setB({ ...b, fermetures: [{ du: "", au: "", heure: null }] }); }}>
          + Ce bandeau annonce une fermeture (le site se met à jour tout seul)
        </button>
      )}

      {lienOuvert ? (
        <label>Lien « En savoir plus » (facultatif)
          <input value={b.lien ?? ""} maxLength={500} placeholder="/fr/en-pratique/faq ou https://…" onChange={(e) => setB({ ...b, lien: e.target.value })} />
          <span className="admin-petit">Une page du site (copier l&apos;adresse à partir de « /fr/… ») ou une adresse commençant par https://. Le même lien sert pour les trois langues ; pour une page du site, « /fr/ » est remplacé automatiquement par la langue du visiteur.</span>
        </label>
      ) : (
        <button type="button" className="admin-lien-plus" onClick={() => setLienOuvert(true)}>+ Ajouter un lien « En savoir plus »</button>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontWeight: 600 }}>Aperçu {b.attirer_oeil && <button type="button" className="admin-lien-plus" style={{ display: "inline", marginLeft: 8 }} onClick={() => setRejouer((n) => n + 1)}>▶ revoir l&apos;animation</button>}</span>
        <div style={{ borderRadius: 10, overflow: "hidden", border: "1px solid var(--bordure)" }}>
          <div key={rejouer} className={`alerte${b.attirer_oeil ? " alerte--attention" : ""}`} style={{ background: k.fond, color: k.texte }}>
            <div className="alerte-contenu" style={{ padding: "10px 16px" }}>
              <span className="alerte-signe" aria-hidden="true">!</span>
              <p><strong>Information importante :</strong> {b.message.fr || "…"}{b.lien ? <> <a href="#" onClick={(e) => e.preventDefault()}>En savoir plus →</a></> : null}</p>
            </div>
          </div>
        </div>
      </div>

      {info && <p className="admin-erreur" role="alert" style={{ margin: 0 }}>{info}</p>}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="admin-bouton" disabled={enCours} onClick={() => sauver(true)}>{initial.publie ? "Enregistrer (reste publié)" : "Publier"}</button>
        <button type="button" className="admin-bouton-contour" disabled={enCours} onClick={() => sauver(false)}>{initial.publie ? "Repasser en brouillon" : "Enregistrer comme brouillon"}</button>
        <button type="button" className="admin-bouton-contour" onClick={onAnnuler}>Annuler</button>
      </div>
    </div>
  );
}
