import { useEffect, useRef } from "react";
import { useMotion } from "../lib/motion";

/** Superfícies que ganham borda iluminada quando o holofote passa por cima. */
const SURFACES = ".skill-group, .arch-detail, .xray-panel, .tl-item, .project-media, .case-problem, .key-panel";

/**
 * Holofote do cursor (só desktop com mouse e com animações ligadas):
 * uma luz quente e suave acompanha o ponteiro, e a superfície sob ele recebe --mx/--my
 * para desenhar o brilho da borda em CSS. Só transform/opacity e variáveis CSS; nada de layout.
 */
export function Spotlight() {
  const ref = useRef<HTMLDivElement>(null);
  const { reduced, ready } = useMotion();

  useEffect(() => {
    const el = ref.current;
    if (!ready || reduced || !el || !window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    let x = window.innerWidth / 2, y = window.innerHeight / 2, tx = x, ty = y;
    let lastSurface: HTMLElement | null = null;

    const tick = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      el.style.transform = `translate3d(${x - 300}px, ${y - 300}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      el.classList.add("on");
      if (!raf) raf = requestAnimationFrame(tick);
      const s = (e.target as Element | null)?.closest?.(SURFACES) as HTMLElement | null;
      if (s !== lastSurface) {
        lastSurface?.classList.remove("lit");
        s?.classList.add("lit");
        lastSurface = s;
      }
      if (s) {
        const b = s.getBoundingClientRect();
        s.style.setProperty("--mx", `${e.clientX - b.left}px`);
        s.style.setProperty("--my", `${e.clientY - b.top}px`);
      }
    };
    const onLeave = () => el.classList.remove("on");
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      lastSurface?.classList.remove("lit");
      el.classList.remove("on");
    };
  }, [ready, reduced]);

  return <div ref={ref} className="spotlight" aria-hidden="true" />;
}
