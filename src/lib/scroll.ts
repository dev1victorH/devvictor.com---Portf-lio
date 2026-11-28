import type Lenis from "lenis";

let lenis: Lenis | null = null;
export function setLenis(l: Lenis | null) {
  lenis = l;
}

/** Rola até uma seção; usa Lenis quando ativo. */
export function scrollToId(id: string, reduced: boolean) {
  const el = document.getElementById(id);
  if (!el) return false;
  if (lenis && !reduced) lenis.scrollTo(el, { offset: -72, duration: 1.4 });
  else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  const focusTarget = el.querySelector<HTMLElement>("h2, h1") ?? el;
  focusTarget.setAttribute("tabindex", "-1");
  focusTarget.focus({ preventScroll: true });
  return true;
}
