"use client";
// Trombinoscope : sphère de l'équipe autour du patient (ordinateur) et liste par pôle (toujours ;
// seule sur téléphone). La liste reste lisible par les lecteurs d'écran, même quand la sphère est affichée.
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  textesTrombi,
  type GroupeTrombi,
  type MembreTrombi,
} from "@/content/trombinoscope";
import { href, type Locale } from "@/lib/i18n";

type Vec = [number, number, number];

// Les visages de la sphère sont dessinés à leur plus grande taille (80 px) puis réduits,
// jamais agrandis : un agrandissement rend la photo floue.
const TAILLE = 80;
const E = 56 / TAILLE;

const norm = (v: Vec): Vec => {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
};
const croix = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

// Place de chaque personne sur la sphère : chaque pôle forme une « île » autour d'un point.
function positions(groupesTrombi: GroupeTrombi[], membresTrombi: MembreTrombi[]): Vec[] {
  const nb = groupesTrombi.length;
  const or = Math.PI * (3 - Math.sqrt(5));
  const centres: Vec[] = groupesTrombi.map((_, i) => {
    const y = 1 - (2 * (i + 0.5)) / nb;
    const r = Math.sqrt(1 - y * y);
    const a = i * or * 1.7 + 0.6;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
  const seul = (g: number) =>
    membresTrombi.filter((x) => x.groupes[0] === g).length === 1;
  // Une personne seule dans son pôle (Marta, actrice en santé) ne reste pas isolée : elle se place
  // juste au-dessus d'une collègue qui partage ce pôle (Séverine), un peu en dehors de son île
  // (demande de Michaël du 9/12/2026). Cette collègue passe en haut de son île.
  const lien = (m: MembreTrombi) =>
    seul(m.groupes[0])
      ? membresTrombi.find(
          (x) =>
            x !== m &&
            x.groupes[0] !== m.groupes[0] &&
            x.groupes.includes(m.groupes[0]),
        )
      : undefined;
  const repere = (g: number) => {
    const c = centres[g];
    const haut: Vec = Math.abs(c[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const u = norm(croix(c, haut));
    const w = croix(c, u);
    // Direction « vers le haut de l'écran » dans le plan de l'île (à l'écran, y grandit vers le bas).
    const d = c[1] * c[1] < 0.999 ? [c[0] * c[1], c[1] * c[1] - 1, c[2] * c[1]] : [1, 0, 0];
    const a0 = Math.atan2(
      d[0] * w[0] + d[1] * w[1] + d[2] * w[2],
      d[0] * u[0] + d[1] * u[1] + d[2] * u[2],
    );
    return { c, u, w, a0 };
  };
  const rayon = (n: number) => (n === 1 ? 0 : 0.2 + 0.03 * n);
  const point = (g: number, rr: number, a: number): Vec => {
    const { c, u, w } = repere(g);
    return norm(
      [0, 1, 2].map(
        (j) => c[j] + rr * (Math.cos(a) * u[j] + Math.sin(a) * w[j]),
      ) as Vec,
    );
  };
  const relais = new Set(
    membresTrombi.map(lien).filter((x): x is MembreTrombi => !!x),
  );
  return membresTrombi.map((m) => {
    const proche = lien(m);
    if (proche) {
      const g = proche.groupes[0];
      const n = membresTrombi.filter((x) => x.groupes[0] === g).length;
      return point(g, rayon(n) + 0.34, repere(g).a0);
    }
    const g = m.groupes[0];
    // Ordre dans l'île : la collègue « relais » d'abord, placée en haut.
    const membres = membresTrombi
      .filter((x) => x.groupes[0] === g)
      .sort((x, y) => Number(relais.has(y)) - Number(relais.has(x)));
    const k = membres.indexOf(m);
    const n = membres.length;
    return point(g, rayon(n), repere(g).a0 + (k / n) * 2 * Math.PI);
  });
}

function Visage({ m, taille, couleur }: { m: MembreTrombi; taille: number; couleur: string }) {
  const anneau = taille === TAILLE ? 4 : 3;
  return m.photo ? (
    <Image
      src={m.photo}
      alt=""
      width={taille * 2}
      height={taille * 2}
      sizes={`${taille}px`}
      quality={90}
      className="trombi-photo"
      style={{ boxShadow: `0 0 0 ${anneau}px ${couleur}` }}
    />
  ) : (
    <span
      className="trombi-photo trombi-initiales"
      style={{ boxShadow: `0 0 0 ${anneau}px ${couleur}`, color: couleur }}
      aria-hidden="true"
    >
      {m.initiales}
    </span>
  );
}

export default function Trombinoscope({
  lang,
  groupes: groupesTrombi,
  membres: membresTrombi,
}: {
  lang: Locale;
  groupes: GroupeTrombi[];
  membres: MembreTrombi[];
}) {
  const t = textesTrombi[lang];
  const router = useRouter();
  const [vue, setVue] = useState<"sphere" | "liste">("sphere");
  const [filtre, setFiltre] = useState<number | null>(null);
  const [survol, setSurvol] = useState<string | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  const visages = useRef<(HTMLDivElement | null)[]>([]);
  const etat = useRef({
    rx: 0.35,
    ry: 0,
    vx: 0,
    vy: 0.004,
    ronde: 0,
    vr: 0,
    glisse: false,
    lx: 0,
    dx0: 0,
    dy0: 0,
    ly: 0,
    filtre: null as number | null,
    calme: false,
  });

  useEffect(() => {
    etat.current.filtre = filtre;
    etat.current.ronde = 0;
    etat.current.vr = 0;
  }, [filtre]);

  useEffect(() => {
    if (vue !== "sphere") return;
    const el = scene.current;
    // Sur téléphone, la sphère est masquée : pas d'animation.
    if (!el || !window.matchMedia("(min-width: 900px)").matches) return;
    const e = etat.current;
    e.calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const base = positions(groupesTrombi, membresTrombi);
    const cur = membresTrombi.map(() => ({ x: 0, y: 0, s: 0.1 * E, o: 0 }));
    let anim = 0;

    const bas = (ev: PointerEvent) => {
      // Un clic sur un lien (« Voir la page ») doit rester un clic : on ne lance pas la rotation.
      if ((ev.target as Element | null)?.closest("a")) return;
      e.glisse = true;
      e.lx = e.dx0 = ev.clientX;
      e.ly = e.dy0 = ev.clientY;
      e.vx = e.vy = e.vr = 0;
      el.setPointerCapture(ev.pointerId);
    };
    const lache = () => {
      e.glisse = false;
    };
    // Un clic (sans glisser) sur un visage ouvre la page de la personne, ou celle de son pôle.
    const haut = (ev: PointerEvent) => {
      e.glisse = false;
      if (Math.hypot(ev.clientX - e.dx0, ev.clientY - e.dy0) > 6) return;
      if (el.hasPointerCapture(ev.pointerId)) el.releasePointerCapture(ev.pointerId);
      const cible = document
        .elementFromPoint(ev.clientX, ev.clientY)
        ?.closest<HTMLElement>(".trombi-visage");
      if (cible?.dataset.lien && cible.style.pointerEvents !== "none")
        router.push(cible.dataset.lien);
    };
    const bouge = (ev: PointerEvent) => {
      if (!e.glisse) return;
      const dx = ev.clientX - e.lx;
      const dy = ev.clientY - e.ly;
      if (e.filtre === null) {
        e.vy = dx * 0.006;
        e.vx = dy * 0.006;
        e.ry += e.vy;
        e.rx = Math.max(-1.3, Math.min(1.3, e.rx + e.vx));
      } else {
        const r = el.getBoundingClientRect();
        const px = ev.clientX - r.left - r.width / 2;
        const py = ev.clientY - r.top - r.height / 2;
        let d = Math.atan2(py, px) - Math.atan2(py - dy, px - dx);
        if (d > Math.PI) d -= 2 * Math.PI;
        if (d < -Math.PI) d += 2 * Math.PI;
        e.vr = d;
        e.ronde += d;
      }
      e.lx = ev.clientX;
      e.ly = ev.clientY;
    };
    el.addEventListener("pointerdown", bas);
    el.addEventListener("pointerup", haut);
    el.addEventListener("pointercancel", lache);
    el.addEventListener("pointermove", bouge);

    const image = () => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.min(W, H) * 0.4;
      const vitesse = e.calme ? 0 : 0.003;
      if (e.filtre === null) {
        if (!e.glisse) {
          e.ry += e.vy;
          e.rx = Math.max(-1.3, Math.min(1.3, e.rx + e.vx));
          e.vy += (vitesse - e.vy) * 0.03;
          e.vx *= 0.93;
        }
      } else {
        e.ry += e.calme ? 0 : 0.0015;
        if (!e.glisse) {
          e.ronde += e.vr;
          e.vr += ((e.calme ? 0 : 0.002) - e.vr) * 0.03;
        }
      }
      const choisis =
        e.filtre === null
          ? []
          : membresTrombi
              .map((m, i) => (m.groupes.includes(e.filtre as number) ? i : -1))
              .filter((i) => i >= 0);
      membresTrombi.forEach((_, i) => {
        let [x, y, z] = base[i];
        const cY = Math.cos(e.ry);
        const sY = Math.sin(e.ry);
        [x, z] = [x * cY + z * sY, -x * sY + z * cY];
        const cX = Math.cos(e.rx);
        const sX = Math.sin(e.rx);
        [y, z] = [y * cX - z * sX, y * sX + z * cX];
        const k = choisis.indexOf(i);
        const p = (z + 1) / 2;
        // Légère perspective : ce qui est devant s'écarte un peu du centre, ce qui est derrière s'en rapproche.
        const f = 5 / (5 - z);
        let cible: { x: number; y: number; s: number; o: number; z: number };
        if (e.filtre === null)
          cible = {
            x: cx + x * R * f,
            y: cy + y * R * f,
            s: (0.62 + 0.5 * p) * E,
            o: 0.4 + 0.6 * p,
            // Le « Vous » est au plan 50 : la moitié avant de la sphère passe devant lui, la moitié arrière derrière.
            z: z > 0 ? 51 + Math.round(p * 40) : Math.round(p * 40),
          };
        else if (k >= 0) {
          const n = choisis.length;
          const rr = Math.max(165, n * 22);
          const a = (k / n) * 2 * Math.PI - Math.PI / 2 + e.ronde;
          cible = {
            x: cx + Math.cos(a) * rr * 1.2,
            y: cy + Math.sin(a) * rr,
            s: 1.35 * E,
            o: 1,
            z: 55,
          };
        } else
          cible = {
            x: cx + x * R * 1.15,
            y: cy + y * R * 1.15,
            s: 0.3 * E,
            o: 0.15 + 0.15 * p,
            z: 1,
          };
        const c = cur[i];
        c.x += (cible.x - c.x) * 0.14;
        c.y += (cible.y - c.y) * 0.14;
        c.s += (cible.s - c.s) * 0.12;
        c.o += (cible.o - c.o) * 0.12;
        const v = visages.current[i];
        if (v) {
          v.style.transform = `translate(${c.x}px, ${c.y}px) scale(${c.s})`;
          v.style.opacity = String(c.o);
          v.style.zIndex = String(cible.z);
          v.style.pointerEvents = e.filtre !== null && k < 0 ? "none" : "auto";
        }
      });
      anim = requestAnimationFrame(image);
    };
    anim = requestAnimationFrame(image);
    return () => {
      cancelAnimationFrame(anim);
      el.removeEventListener("pointerdown", bas);
      el.removeEventListener("pointerup", haut);
      el.removeEventListener("pointercancel", lache);
      el.removeEventListener("pointermove", bouge);
    };
  }, [vue, groupesTrombi, membresTrombi, router]);

  const groupe = filtre === null ? null : groupesTrombi[filtre];
  // Page vers laquelle mène un visage : la sienne (pôle « Psychosocial et paramédical ») ou celle de son pôle.
  const lienDe = (m: MembreTrombi) => {
    const page = m.page ?? groupesTrombi[m.groupes[0]].page;
    return page ? href(lang, `/equipe/${page}`) : undefined;
  };

  return (
    <div className={"trombi trombi-vue-" + vue}>
      <div className="trombi-outils">
        <div className="trombi-vues" role="group">
          <button
            type="button"
            aria-pressed={vue === "sphere"}
            onClick={() => setVue("sphere")}
          >
            {t.vueSphere}
          </button>
          <button
            type="button"
            aria-pressed={vue === "liste"}
            onClick={() => setVue("liste")}
          >
            {t.vueListe}
          </button>
        </div>
        {vue === "sphere" && (
          <p className="trombi-aide">
            {filtre === null ? t.aideSphere : t.aidePole}
          </p>
        )}
      </div>

      {vue === "sphere" && (
        <div className="trombi-sphere-bloc" aria-hidden="true">
          <div className="trombi-scene" ref={scene}>
            <div
              className={
                "trombi-centre" + (groupe ? " trombi-centre-pole" : " trombi-centre-logo")
              }
            >
              {/* Au centre : le logo de la maison médicale (demande de Michaël du 9/12/2026) ; le nom du pôle quand on en choisit un. */}
              {groupe ? <span>{groupe.nom[lang]}</span> : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/images/logo-mme-symbole.png" alt="" width={570} height={350} />
              )}
              {groupe?.page && (
                <Link href={href(lang, `/equipe/${groupe.page}`)} tabIndex={-1}>
                  {t.voirPage}
                </Link>
              )}
            </div>
            {membresTrombi.map((m, i) => (
              <div
                key={m.id ?? m.nom}
                className={"trombi-visage" + (lienDe(m) ? " trombi-visage-lien" : "")}
                data-lien={lienDe(m)}
                ref={(d) => {
                  visages.current[i] = d;
                }}
                onPointerEnter={() => setSurvol(`${m.nom} · ${m.role[lang]}`)}
                onClick={() => setSurvol(`${m.nom} · ${m.role[lang]}`)}
              >
                <Visage m={m} taille={TAILLE} couleur={groupesTrombi[m.groupes[0]].couleur} />
              </div>
            ))}
            <p className="trombi-bulle">{survol ?? t.survol}</p>
          </div>
          <div className="trombi-filtres">
            <button
              type="button"
              tabIndex={-1}
              aria-pressed={filtre === null}
              onClick={() => setFiltre(null)}
            >
              {t.toute}
            </button>
            {groupesTrombi.map((g, i) => (
              <button
                type="button"
                tabIndex={-1}
                key={g.nom.fr}
                aria-pressed={filtre === i}
                onClick={() => setFiltre(i)}
              >
                <span
                  className="trombi-pastille"
                  style={{ background: g.couleur }}
                />
                {g.nom[lang]}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="trombi-liste-bloc">
        {groupesTrombi.map((g, gi) => (
          <section
            key={g.nom.fr}
            className="trombi-groupe"
            aria-labelledby={`groupe-${gi}`}
          >
            <h2 id={`groupe-${gi}`}>
              <span
                className="trombi-pastille"
                style={{ background: g.couleur }}
              />
              {g.page ? (
                <Link href={href(lang, `/equipe/${g.page}`)}>
                  {g.nom[lang]}
                </Link>
              ) : (
                g.nom[lang]
              )}
            </h2>
            <ul>
              {membresTrombi
                .filter((m) => m.groupes.includes(gi))
                .sort((a, b) => (a.ordres?.[a.groupes.indexOf(gi)] ?? 0) - (b.ordres?.[b.groupes.indexOf(gi)] ?? 0))
                .map((m) => (
                  <li key={m.id ?? m.nom}>
                    <Visage m={m} taille={96} couleur={groupesTrombi[m.groupes[0]].couleur} />
                    <span className="portrait-nom">
                      {m.page && !g.page ? (
                        <Link href={href(lang, `/equipe/${m.page}`)}>
                          {m.nom}
                        </Link>
                      ) : (
                        m.nom
                      )}
                    </span>
                    <span className="portrait-role">{m.role[lang]}</span>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
