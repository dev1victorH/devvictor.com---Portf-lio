import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import { playCut, setCutRunner } from "../lib/cut";
import { gsap } from "../lib/gsap";
import { useMotion } from "../lib/motion";

/** Converte o href de um <a> numa rota interna (BrowserRouter ou HashRouter da prévia). */
function internalRoute(a: HTMLAnchorElement): string | null {
  const raw = a.getAttribute("href");
  if (!raw || a.target || a.hasAttribute("download") || a.dataset.cut === "off") return null;
  if (raw.startsWith("#/")) return raw.slice(1);
  if (raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return null;
  const url = new URL(a.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return null; // arquivos (PDF etc.)
  return url.pathname + url.search + url.hash;
}

function currentRoute() {
  return import.meta.env.MODE === "preview" ? window.location.hash.slice(1).split("#")[0] || "/" : window.location.pathname;
}

/**
 * Transição de cena: duas faixas pretas fecham como um corte de cinema, uma linha âmbar
 * "acende" no meio, a rota troca e as faixas abrem já na página nova.
 */
export function SceneCut() {
  const root = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { reduced, ready } = useMotion();
  const pending = useRef(false);

  useEffect(() => {
    const el = root.current;
    if (!ready || reduced || !el) return;
    const bars = el.querySelectorAll(".cut-bar");
    const line = el.querySelector(".cut-line");

    setCutRunner((go) => {
      if (pending.current) return;
      pending.current = true;
      el.classList.add("on");
      gsap
        .timeline({ onComplete: () => { go(); } })
        .fromTo(bars, { scaleY: 0 }, { scaleY: 1, duration: 0.42, ease: "power3.in" })
        .fromTo(line, { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.22, ease: "power2.out" }, 0.3);
    });

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      const to = internalRoute(a);
      if (!to) return;
      const path = to.split("#")[0] || "/";
      if (path.replace(/\/$/, "") === currentRoute().replace(/\/$/, "")) return;
      e.preventDefault();
      playCut(() => navigate(to));
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      setCutRunner(null);
    };
  }, [ready, reduced, navigate]);

  // Abre as faixas depois que a rota nova renderizou
  useEffect(() => {
    const el = root.current;
    if (!el || !pending.current) return;
    pending.current = false;
    const bars = el.querySelectorAll(".cut-bar");
    const line = el.querySelector(".cut-line");
    gsap
      .timeline({ delay: 0.08, onComplete: () => el.classList.remove("on") })
      .to(line, { opacity: 0, duration: 0.15 })
      .to(bars, { scaleY: 0, duration: 0.6, ease: "power3.out" }, 0.05);
  }, [location.key]);

  return (
    <div ref={root} className="scene-cut" aria-hidden="true">
      <div className="cut-bar top" />
      <div className="cut-bar bottom" />
      <div className="cut-line" />
    </div>
  );
}
