import { useEffect, useRef, useState } from "react";
import { drawBadge, type BadgeText } from "../lib/badgeCard";
import victorPhoto from "../assets/victor.webp";
import { useLocale } from "../lib/i18n";
import { useMotion } from "../lib/motion";
import { hasFastWebGL } from "../lib/webgl";

const idle = (fn: () => void) => {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(fn, { timeout: 1200 });
  else setTimeout(fn, 400);
};

/**
 * Crachá do topo da página.
 * Desktop com animações: cena 3D (three.js) baixada só depois que a página aparece.
 * Celular, "reduzir movimento" ou sem WebGL: o mesmo crachá desenhado em 2D, pendurado em CSS.
 */
export function Badge() {
  const { locale, t } = useLocale();
  const { reduced, ready } = useMotion();
  const box = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"none" | "3d" | "flat">("none");
  const [flatSrc, setFlatSrc] = useState<string | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    setMode(desktop && !reduced && hasFastWebGL() ? "3d" : "flat");
  }, [ready, reduced]);

  useEffect(() => {
    if (mode === "none") return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    const text: BadgeText = {
      available: t.available,
      name: t.hero.name,
      role: t.badge.role,
      detail: t.badge.detail,
      site: "devvictor.com",
      id: t.badge.id,
      backTitle: t.badge.backTitle,
      backLine: t.badge.backLine,
    };

    if (mode === "flat") {
      drawBadge(text, victorPhoto, 0.75).then(({ front }) => {
        if (!cancelled) setFlatSrc(front.toDataURL("image/webp", 0.9));
      });
      return () => { cancelled = true; };
    }

    idle(async () => {
      try {
        const [{ mountBadge }, art] = await Promise.all([import("../three/badge"), drawBadge(text, victorPhoto, 1.6)]);
        if (cancelled || !box.current) return;
        cleanup = mountBadge(box.current, {
          front: art.front,
          back: art.back,
          strapText: "DEVVICTOR.COM",
          getScroll: () => Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.75))),
          // o canvas ocupa o topo inteiro; o crachá fica pendurado à direita e pode passar atrás do texto
          anchorFromRight: (w) => Math.min(w * 0.46, 640) / 2,
          getObstacles: () => Array.from(document.querySelectorAll(".hero-prompt, .hero-kicker, .hero-name, .hero-tagline, .hero-ctas > *")),
          onReady: () => setLive(true),
        });
      } catch {
        if (!cancelled) setMode("flat");
      }
    });
    return () => {
      cancelled = true;
      cleanup?.();
      setLive(false);
    };
    // o texto muda só com o idioma
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, locale]);

  if (mode === "3d") {
    return (
      <div className={`badge-3d${live ? " live" : ""}`} ref={box} role="img" aria-label={t.badge.label}>
        <span className="badge-hint" aria-hidden="true">{t.badge.hint}</span>
      </div>
    );
  }
  return (
    <div className="badge-flat" aria-hidden={flatSrc ? undefined : true}>
      <span className="badge-strap" aria-hidden="true" />
      {/* o espaço do crachá fica reservado desde o início: a imagem chega depois sem empurrar o texto */}
      <span className={`badge-sleeve${flatSrc ? "" : " empty"}`}>
        {flatSrc ? <img src={flatSrc} alt={t.badge.label.split(".")[0] ?? ""} width={640} height={1000} /> : <span className="badge-ph" />}
      </span>
    </div>
  );
}
