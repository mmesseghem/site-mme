"use client";
// Recadrage d'un portrait : la personne choisit une photo, la glisse et la zoome dans le cadre.
// Le rond (trait plein) et le carré arrondi (pointillés) sont montrés ensemble : un seul recadrage sert aux deux.
// La photo est redessinée en 600 × 600 (JPEG) : ce nouveau fichier ne garde aucune métadonnée (lieu, appareil, date).
// Rien ne quitte l'ordinateur avant « Utiliser cette photo ».
import { useCallback, useEffect, useRef, useState } from "react";
import { TAILLE_PHOTO } from "@/lib/equipe";

const SCENE = 280; // taille du cadre à l'écran
const MARGE = 20; // espace autour du carré recadré
const CARRE = SCENE - 2 * MARGE;

type Etat = { zoom: number; dx: number; dy: number }; // décalage du centre de la photo par rapport au centre du carré, en pixels d'écran

export default function Recadrage({ onValider, onAnnuler, envoiEnCours }: { onValider: (b: Blob) => void; onAnnuler: () => void; envoiEnCours: boolean }) {
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const [etat, setEtat] = useState<Etat>({ zoom: 1, dx: 0, dy: 0 });
  const [erreur, setErreur] = useState("");
  const scene = useRef<HTMLCanvasElement>(null);
  const apercus = useRef<(HTMLCanvasElement | null)[]>([]);
  const glisse = useRef<{ x: number; y: number; dx: number; dy: number } | null>(null);

  // Échelle : à zoom 1, le petit côté de la photo remplit le carré.
  const echelle = image ? (CARRE / Math.min(image.width, image.height)) * etat.zoom : 1;

  const borner = useCallback((e: Etat): Etat => {
    if (!image) return e;
    const k = (CARRE / Math.min(image.width, image.height)) * e.zoom;
    const mx = Math.max(0, (image.width * k - CARRE) / 2);
    const my = Math.max(0, (image.height * k - CARRE) / 2);
    return { zoom: e.zoom, dx: Math.max(-mx, Math.min(mx, e.dx)), dy: Math.max(-my, Math.min(my, e.dy)) };
  }, [image]);

  /** Partie de la photo d'origine qui correspond au carré recadré. */
  const source = useCallback(() => {
    if (!image) return null;
    const cote = CARRE / echelle;
    const cx = image.width / 2 - etat.dx / echelle;
    const cy = image.height / 2 - etat.dy / echelle;
    return { sx: cx - cote / 2, sy: cy - cote / 2, cote };
  }, [image, echelle, etat]);

  // Dessin de la scène et des aperçus.
  useEffect(() => {
    const c = scene.current;
    if (!c || !image) return;
    const r = window.devicePixelRatio || 1;
    c.width = SCENE * r; c.height = SCENE * r;
    const g = c.getContext("2d")!;
    g.setTransform(r, 0, 0, r, 0, 0);
    g.fillStyle = "#EDE6E5"; g.fillRect(0, 0, SCENE, SCENE);
    const w = image.width * echelle, h = image.height * echelle;
    g.drawImage(image, SCENE / 2 + etat.dx - w / 2, SCENE / 2 + etat.dy - h / 2, w, h);
    // Voile en dehors du carré arrondi.
    g.save();
    g.fillStyle = "rgba(42, 26, 27, 0.55)";
    g.beginPath(); g.rect(0, 0, SCENE, SCENE); g.roundRect(MARGE, MARGE, CARRE, CARRE, CARRE / 13); g.fill("evenodd");
    g.restore();
    g.lineWidth = 2; g.strokeStyle = "#ffffff";
    g.setLineDash([6, 5]); g.beginPath(); g.roundRect(MARGE, MARGE, CARRE, CARRE, CARRE / 13); g.stroke();
    g.setLineDash([]); g.beginPath(); g.arc(SCENE / 2, SCENE / 2, CARRE / 2, 0, Math.PI * 2); g.stroke();

    const s = source();
    if (!s) return;
    for (const a of apercus.current) {
      if (!a) continue;
      const t = Number(a.dataset.taille);
      a.width = t * r; a.height = t * r;
      const ga = a.getContext("2d")!;
      ga.imageSmoothingQuality = "high";
      ga.drawImage(image, s.sx, s.sy, s.cote, s.cote, 0, 0, t * r, t * r);
    }
  }, [image, etat, echelle, source]);

  const choisir = async (fichier: File | undefined) => {
    setErreur("");
    if (!fichier) return;
    if (!fichier.type.startsWith("image/")) { setErreur("Choisissez une photo (JPEG, PNG, HEIC selon l'ordinateur…)."); return; }
    if (fichier.size > 30 * 1024 * 1024) { setErreur("Photo trop lourde (30 Mo au plus avant allègement)."); return; }
    try {
      // L'orientation enregistrée par l'appareil photo est appliquée ici.
      const bmp = await createImageBitmap(fichier, { imageOrientation: "from-image" });
      if (Math.min(bmp.width, bmp.height) < 300) setErreur("Photo petite : elle risque d'être floue. Mieux vaut l'original.");
      setImage(bmp);
      setEtat({ zoom: 1, dx: 0, dy: 0 });
    } catch {
      setErreur("Cette photo ne peut pas être ouverte ici. Essayez un fichier JPEG ou PNG.");
    }
  };

  const valider = () => {
    const s = source();
    if (!image || !s) return;
    const c = document.createElement("canvas");
    c.width = TAILLE_PHOTO; c.height = TAILLE_PHOTO;
    const g = c.getContext("2d")!;
    g.imageSmoothingQuality = "high";
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, TAILLE_PHOTO, TAILLE_PHOTO);
    g.drawImage(image, s.sx, s.sy, s.cote, s.cote, 0, 0, TAILLE_PHOTO, TAILLE_PHOTO);
    const essayer = (qualite: number) => c.toBlob((b) => {
      if (!b) { setErreur("La photo n'a pas pu être préparée."); return; }
      if (b.size > 900 * 1024 && qualite > 0.5) { essayer(qualite - 0.15); return; }
      onValider(b);
    }, "image/jpeg", qualite);
    essayer(0.86);
  };

  const deplacer = (ddx: number, ddy: number) => setEtat((e) => borner({ ...e, dx: e.dx + ddx, dy: e.dy + ddy }));

  return (
    <div className="admin-recadrage">
      <label className="admin-bouton-contour" style={{ alignSelf: "flex-start", cursor: "pointer", flexDirection: "row" }}>
        {image ? "Choisir une autre photo" : "Choisir une photo sur l'ordinateur"}
        <input type="file" accept="image/*" className="admin-cache" onChange={(e) => choisir(e.target.files?.[0])} />
      </label>
      {erreur && <p className="admin-erreur" role="alert">{erreur}</p>}
      {image && (
        <div className="admin-recadrage-zone">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <canvas
              ref={scene}
              style={{ width: SCENE, height: SCENE, borderRadius: 8, touchAction: "none", cursor: "grab" }}
              tabIndex={0}
              role="img"
              aria-label="Cadre de recadrage. Glissez la photo, ou utilisez les flèches du clavier."
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); glisse.current = { x: e.clientX, y: e.clientY, dx: etat.dx, dy: etat.dy }; }}
              onPointerMove={(e) => { const d = glisse.current; if (d) setEtat((v) => borner({ ...v, dx: d.dx + e.clientX - d.x, dy: d.dy + e.clientY - d.y })); }}
              onPointerUp={() => { glisse.current = null; }}
              onPointerCancel={() => { glisse.current = null; }}
              onKeyDown={(e) => {
                const pas = e.shiftKey ? 20 : 5;
                const d = { ArrowLeft: [-pas, 0], ArrowRight: [pas, 0], ArrowUp: [0, -pas], ArrowDown: [0, pas] }[e.key];
                if (d) { e.preventDefault(); deplacer(d[0], d[1]); }
              }}
            />
            <label className="admin-zoom">
              <span className="admin-petit">Zoom</span>
              <input type="range" min={1} max={4} step={0.01} value={etat.zoom}
                onChange={(e) => setEtat((v) => borner({ ...v, zoom: Number(e.target.value) }))} />
            </label>
            <span className="admin-petit">Trait plein : le rond. Pointillés : le carré arrondi.</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <p className="admin-surtitre">APERÇU</p>
            <div style={{ display: "flex", gap: 16, alignItems: "flex-end", flexWrap: "wrap" }}>
              {[{ t: 32, rond: true, l: "Sphère" }, { t: 64, rond: true, l: "Liste, pôles" }, { t: 120, rond: false, l: "Page propre" }].map((a, i) => (
                <span key={a.l} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <canvas ref={(el) => { apercus.current[i] = el; }} data-taille={a.t}
                    style={{ width: a.t, height: a.t, borderRadius: a.rond ? "50%" : Math.round(a.t / 13) }} aria-hidden="true" />
                  <span className="admin-petit">{a.l}</span>
                </span>
              ))}
            </div>
            <p className="admin-petit">Enregistrée en carré de 600 × 600, allégée, sans métadonnées (lieu, appareil, date).</p>
          </div>
        </div>
      )}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button type="button" className="admin-bouton-contour" onClick={onAnnuler} disabled={envoiEnCours}>Annuler</button>
        {image && <button type="button" className="admin-bouton" onClick={valider} disabled={envoiEnCours}>{envoiEnCours ? "Envoi…" : "Utiliser cette photo"}</button>}
      </div>
    </div>
  );
}
