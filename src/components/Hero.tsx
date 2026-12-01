import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { asset, useLocale } from "../lib/i18n";
import { gsap } from "../lib/gsap";
import { introActive, runIntro } from "../lib/intro";
import { useMotion } from "../lib/motion";
import { Badge } from "./Badge";
import { DecodeText } from "./DecodeText";
import { SectionLink } from "./SectionLink";
import { TypeLine } from "./TypeLine";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Cena de abertura: uma tela só (nome, crachá e botões).
 * Desktop (>= 768px): ao rolar, a luz atravessa e o texto sai de cena (sem pin). Mobile: fluxo natural.
 * Ao carregar (independente do scroll): letterbox abre, terminal digita, nome se decodifica.
 */
export function Hero() {
  const { t } = useLocale();
  const { reduced, ready } = useMotion();
  const root = useRef<HTMLElement>(null);
  const [typed, setTyped] = useState(false);
  // Com a abertura de cena rodando, a sequência do topo espera ela terminar.
  const [introDone, setIntroDone] = useState(() => !introActive());

  useEffect(() => {
    if (!introActive()) return;
    return runIntro(() => setIntroDone(true));
  }, []);

  // Sequência de carregamento
  useIso(() => {
    if (!ready || !introDone || !root.current) return;
    const ctx = gsap.context(() => {
      if (reduced) return;
      gsap.fromTo(".letterbox", { scaleY: 4.5 }, { scaleY: 1, duration: 0.8, ease: "power3.out" });
      // a faixa de cima fica atrás do menu e parecia uma barra preta ao voltar ao topo: sai depois da entrada
      gsap.to(".letterbox.top", { scaleY: 0, duration: 0.9, ease: "power2.inOut", delay: 1.6 });
      gsap.from(".hero-kicker, .hero-tagline, .hero-ctas, .hero-hint", { opacity: 0, y: 14, duration: 0.8, ease: "power3.out", stagger: 0.08, delay: 0.9 });
    }, root);
    return () => ctx.revert();
  }, [ready, reduced, introDone]);

  // Scroll (desktop): saída suave da cena, sem prender a rolagem
  useIso(() => {
    if (!ready || reduced || !root.current) return;
    const el = root.current;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 },
      });
      tl.to(".hero-light", { xPercent: 110, duration: 1 }, 0)
        .to(".hero-name", { "--sheen": "0%", duration: 0.6 }, 0)
        .to(".hero-copy", { y: -60, opacity: 0, duration: 0.8 }, 0.1) // sem blur: filtro animado em texto grande pesa na rolagem
        .to(".hero-hint", { opacity: 0, duration: 0.2 }, 0)
        .to(".letterbox.bottom", { opacity: 0, duration: 0.25 }, 0); // as faixas de cinema somem ao rolar, sem deixar uma barra preta na emenda
      return () => tl.scrollTrigger?.kill();
    });
    return () => mm.revert();
  }, [ready, reduced]);

  return (
    <section className="hero" ref={root} aria-labelledby="hero-name">
      <div className="hero-pin">
        <div className="hero-light" aria-hidden="true" />
        <div className="hero-rim" aria-hidden="true" />
        <div className="hero-vignette" aria-hidden="true" />
        <div className="letterbox top" aria-hidden="true" />
        <div className="letterbox bottom" aria-hidden="true" />

        <Badge />

        <div className="hero-copy">
          <p className="hero-prompt">
            <TypeLine text={t.hero.prompt} start={ready && introDone} disabled={reduced} onDone={() => setTyped(true)} />
          </p>
          <p className="hero-kicker">{t.hero.kicker}</p>
          <h1 id="hero-name" className="hero-name">
            <DecodeText text={t.hero.name} start={typed} disabled={reduced} />
          </h1>
          <p className="hero-tagline">{t.hero.tagline}</p>
          <div className="hero-ctas">
            <SectionLink id="projetos" className="btn btn-primary">
              {t.hero.ctaProjects} <span className="arrow" aria-hidden="true">↓</span>
            </SectionLink>
            <a className="btn" href={asset(t.contact.resumeHref)} download>
              {t.hero.ctaResume}
            </a>
          </div>
          <span className="hero-hint" aria-hidden="true">
            <span className="line" />
            {t.hero.scrollHint}
          </span>
        </div>

      </div>
    </section>
  );
}
