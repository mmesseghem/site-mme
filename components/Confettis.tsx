"use client";
// Animation festive : confettis et serpentins aux couleurs de la MME, lancés depuis les deux coins du bas,
// pendant environ 3 secondes. Dessinée sur une feuille transparente au-dessus de la page, qui ne bloque aucun clic.
// Rien ne bouge si l'appareil est réglé sur « réduire les animations ». Aucune bibliothèque extérieure.
// Sert à la visite guidée (fenêtre de bienvenue) et pourra servir aux fenêtres d'annonce (option « festif »).
import { useEffect, useRef } from "react";

const COULEURS = ["#6C0E0F", "#189144", "#F2C230", "#E8A0A2", "#FFFFFF", "#137A39", "#A33F00"];
const DUREE = 3200; // ms d'émission + chute

type Piece = {
  x: number; y: number; vx: number; vy: number; angle: number; vAngle: number;
  couleur: string; taille: number; serpentin: boolean; phase: number; vie: number;
};

export default function Confettis({ declencheur = 0 }: { declencheur?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const ajuster = () => {
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    ajuster();
    window.addEventListener("resize", ajuster);

    const L = () => window.innerWidth;
    const H = () => window.innerHeight;
    const pieces: Piece[] = [];
    const nombre = L() < 700 ? 90 : 160;
    const lancer = (depuisGauche: boolean, n: number) => {
      for (let i = 0; i < n; i++) {
        const angle = (depuisGauche ? -60 : -120) + (Math.random() - 0.5) * 40; // vers le haut et le centre
        const vitesse = (H() * 0.018) * (0.75 + Math.random() * 0.6);
        const rad = (angle * Math.PI) / 180;
        pieces.push({
          x: depuisGauche ? -10 : L() + 10, y: H() + 10,
          vx: Math.cos(rad) * vitesse, vy: Math.sin(rad) * vitesse,
          angle: Math.random() * Math.PI, vAngle: (Math.random() - 0.5) * 0.3,
          couleur: COULEURS[Math.floor(Math.random() * COULEURS.length)],
          taille: 6 + Math.random() * 6, serpentin: Math.random() < 0.18, phase: Math.random() * 10, vie: 0,
        });
      }
    };
    lancer(true, nombre / 2);
    lancer(false, nombre / 2);
    const second = window.setTimeout(() => { lancer(true, nombre / 4); lancer(false, nombre / 4); }, 450);

    const debut = performance.now();
    let image = 0;
    const dessiner = (t: number) => {
      const ecoule = t - debut;
      ctx.clearRect(0, 0, L(), H());
      for (const p of pieces) {
        p.vie += 1;
        p.vy += 0.32;            // gravité
        p.vx *= 0.985;           // résistance de l'air
        p.vy = Math.min(p.vy, p.serpentin ? 3.2 : 5.5);
        p.x += p.vx + Math.sin((p.vie + p.phase * 10) / 12) * 0.8;
        p.y += p.vy;
        p.angle += p.vAngle;
        const fondu = ecoule > DUREE - 700 ? Math.max(0, (DUREE - ecoule) / 700) : 1;
        ctx.globalAlpha = fondu;
        ctx.fillStyle = p.couleur;
        ctx.strokeStyle = p.couleur;
        if (p.serpentin) {
          // Serpentin : ruban ondulé
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let k = 0; k < 7; k++) {
            const px = p.x + Math.sin(p.phase + k * 0.9 + p.vie / 8) * 6;
            const py = p.y - k * 5;
            if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        } else {
          // Confetti : petit rectangle qui tourne (l'écrasement donne l'effet de retournement)
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.scale(1, Math.cos(p.vie / 6 + p.phase));
          ctx.fillRect(-p.taille / 2, -p.taille / 4, p.taille, p.taille / 2);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      if (ecoule < DUREE) image = requestAnimationFrame(dessiner);
      else ctx.clearRect(0, 0, L(), H());
    };
    image = requestAnimationFrame(dessiner);
    return () => {
      cancelAnimationFrame(image);
      window.clearTimeout(second);
      window.removeEventListener("resize", ajuster);
    };
  }, [declencheur]);

  return <canvas ref={ref} className="confettis" aria-hidden="true" />;
}
