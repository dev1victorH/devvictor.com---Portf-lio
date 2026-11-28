import Lenis from "lenis";
import { lazy, Suspense, useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router";
import { Backdrop } from "./components/Backdrop";
import { ScrollChrome } from "./components/Chrome";
import { SceneCut } from "./components/SceneCut";
import { Spotlight } from "./components/Spotlight";
import { Hud } from "./components/Hud";
import { Footer } from "./components/Sections";
import { ScrollTrigger, gsap } from "./lib/gsap";
import { getHead } from "./lib/head";
import { useLocale } from "./lib/i18n";
import { MotionProvider, useMotion } from "./lib/motion";
import { scrollToId, setLenis } from "./lib/scroll";
import CaseStudy from "./pages/CaseStudy";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

// A paleta (cmdk + diálogo) só é baixada quando alguém a abre.
const CommandPalette = lazy(() => import("./components/CommandPalette").then((m) => ({ default: m.CommandPalette })));

function Shell() {
  const { t } = useLocale();
  const location = useLocation();
  const { reduced, ready } = useMotion();
  const [palette, setPalette] = useState(false);
  const [paletteLoaded, setPaletteLoaded] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setPaletteLoaded(true);
        setPalette((v) => !v);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Rolagem suave (desktop com mouse), integrada ao ScrollTrigger
  useEffect(() => {
    if (!ready || reduced || !window.matchMedia("(pointer: fine)").matches) return;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, [ready, reduced]);

  // A página cresce depois do carregamento (imagens, fontes, teclado 3D). Sem recalcular,
  // os gatilhos de scroll ficam em posições antigas e o conteúdo aparece atrasado.
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    let timer = 0;
    let last = document.body.scrollHeight;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - last) < 2) return;
      last = h;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    });
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  // Cabeçalho do documento + rolagem ao trocar de rota
  useEffect(() => {
    const h = getHead(location.pathname);
    document.title = h.title;
    document.documentElement.lang = h.lang;
    document.querySelector('meta[name="description"]')?.setAttribute("content", h.description);
    const target = (location.state as { scrollTo?: string } | null)?.scrollTo ?? (location.hash ? location.hash.slice(1) : null);
    if (target) {
      setTimeout(() => {
        ScrollTrigger.refresh();
        scrollToId(target, reduced);
      }, 120);
    } else {
      window.scrollTo(0, 0);
    }
    // reduced fora das dependências: só reage à navegação
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.key]);

  return (
    <>
      <Backdrop />
      <a className="skip-link" href="#conteudo">{t.skip}</a>
      <Hud onPalette={() => { setPaletteLoaded(true); setPalette(true); }} />
      <main id="conteudo" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/en" element={<Home />} />
          <Route path="/projetos/:slug" element={<CaseStudy />} />
          <Route path="/en/projects/:slug" element={<CaseStudy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <ScrollChrome />
      <div className="grain" aria-hidden="true" />
      <Spotlight />
      <SceneCut />
      {paletteLoaded && (
        <Suspense fallback={null}>
          <CommandPalette open={palette} setOpen={setPalette} />
        </Suspense>
      )}
    </>
  );
}

export default function App() {
  return (
    <MotionProvider>
      <Shell />
    </MotionProvider>
  );
}
