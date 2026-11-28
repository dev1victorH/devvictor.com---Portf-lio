import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SITE } from "../content";
import { gsap } from "../lib/gsap";
import { asset, useLocale } from "../lib/i18n";
import { useMotion } from "../lib/motion";
import { CopyButton } from "./CopyButton";
import { Reveal } from "./Reveal";
import { SkillKeyboard } from "./SkillKeyboard";
import victorAbout from "../assets/victor-about.webp";
import victorAboutSmall from "../assets/victor-about-440.webp";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Foto do Sobre (importada: Vite gera URL com hash e embute na prévia). */
const PHOTO: { src: string; w: number; h: number } | null = { src: victorAbout, w: 800, h: 1000 };

export function About() {
  const { t } = useLocale();

  return (
    <section className="section" id="sobre" aria-labelledby="sobre-title">
      <Reveal className="wrap about">
        {/* Foto num "quadro" com profundidade: cartão de trás deslocado, cantos de câmera e legenda.
            Nada passa por cima do rosto (sem brilho animado nem filtro). */}
        <figure className="portrait-wrap" data-reveal="device">
          <span className="portrait-back" aria-hidden="true" />
          <div className="portrait">
            {PHOTO ? <img src={PHOTO.src} srcSet={`${victorAboutSmall} 440w, ${PHOTO.src} 800w`} sizes="(max-width: 900px) 80vw, 400px" alt={t.about.photoAlt} width={PHOTO.w} height={PHOTO.h} loading="lazy" decoding="async" /> : <span className="mono-mark" aria-hidden="true">VA</span>}
            <span className="pf-corner tl" aria-hidden="true" />
            <span className="pf-corner tr" aria-hidden="true" />
            <span className="pf-corner bl" aria-hidden="true" />
            <span className="pf-corner br" aria-hidden="true" />
            <span className="pf-tag" aria-hidden="true"><i />Take 01</span>
          </div>
          <figcaption className="portrait-cap" aria-hidden="true">
            <span>Victor Almeida</span>
            <span>Três Rios · RJ</span>
          </figcaption>
        </figure>
        <div className="about-copy">
          <p className="eyebrow" data-reveal="fade">{t.about.eyebrow}</p>
          <h2 className="section-title" id="sobre-title" style={{ marginTop: 0 }}>
            <span className="reveal-line"><span>{t.about.title}</span></span>
          </h2>
          {t.about.paragraphs.map((p) => (
            <p key={p.slice(0, 20)} data-reveal="fade">{p}</p>
          ))}
          <dl className="facts" data-reveal="fade">
            {t.about.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Reveal>
    </section>
  );
}

export function Skills() {
  const { locale, t } = useLocale();
  const [open, setOpen] = useState<string | null>(null);
  // Com o teclado 3D ativo, a lista vira opcional (continua acessível a leitores de tela)
  const [kbd, setKbd] = useState(false);
  const [list, setList] = useState(false);
  const pt = locale === "pt";
  return (
    <section className="section" id="habilidades" aria-labelledby="hab-title">
      <div className="wrap">
        <Reveal>
          <p className="eyebrow" data-reveal="fade">{t.skills.eyebrow}</p>
          <h2 className="section-title" id="hab-title">
            <span className="reveal-line"><span>{t.skills.title}</span></span>
          </h2>
          <p className="lead" style={{ marginTop: 18 }} data-reveal="fade">{t.skills.hint}</p>
        </Reveal>
        <SkillKeyboard selected={open} onSelect={setOpen} onLive={setKbd} />
        {kbd && (
          <button type="button" className="btn btn-sm skills-toggle" aria-expanded={list} aria-controls="skills-list" onClick={() => setList((v) => !v)}>
            {list ? (pt ? "Esconder lista" : "Hide list") : pt ? "Ver todas em lista" : "See all as a list"}
          </button>
        )}
        <div id="skills-list" className={`skills-grid${kbd && !list ? " collapsed" : ""}`}>
          {t.skills.groups.map((g) => {
            const current = g.items.find((i) => i.name === open && i.usage);
            const panelId = `usage-${g.name.replace(/\W+/g, "-")}`;
            return (
              <div className="skill-group" key={g.name}>
                <h3>{g.name}</h3>
                <div className="skill-chips">
                  {g.items.map((it) =>
                    it.usage ? (
                      <button key={it.name} type="button" className="skill-chip" aria-expanded={open === it.name} aria-controls={panelId} onClick={() => setOpen(open === it.name ? null : it.name)}>
                        {it.name}
                      </button>
                    ) : (
                      <span key={it.name} className="skill-chip">{it.name}</span>
                    ),
                  )}
                </div>
                <div id={panelId} aria-live="polite">
                  {current && (
                    <p className="skill-usage">
                      <b>{current.name}:</b> {current.usage}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Journey() {
  const { t } = useLocale();
  const { reduced, ready } = useMotion();
  const ref = useRef<HTMLDivElement>(null);

  useIso(() => {
    if (!ready || reduced || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".timeline-fill", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 70%", end: "bottom 60%", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".tl-item").forEach((item) => {
        gsap.from(item, { opacity: 0, x: -12, duration: 0.45, ease: "power3.out", scrollTrigger: { trigger: item, start: "top 94%", once: true } });
      });
    }, ref);
    return () => ctx.revert();
  }, [ready, reduced]);

  return (
    <section className="section" id="trajetoria" aria-labelledby="traj-title">
      <div className="wrap">
        <Reveal>
          <p className="eyebrow" data-reveal="fade">{t.journey.eyebrow}</p>
          <h2 className="section-title" id="traj-title">
            <span className="reveal-line"><span>{t.journey.title}</span></span>
          </h2>
        </Reveal>
        <div className="timeline" ref={ref}>
          <span className="timeline-track" aria-hidden="true">
            <span className="timeline-fill" />
          </span>
          <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {t.journey.items.map((it) => (
            <li className={`tl-item ${it.kind}`} key={it.title + it.when}>
              <span className="tl-dot" aria-hidden="true" />
              <span className="tl-when">{it.when}</span>
              <h3>{it.title}</h3>
              <span className="tl-place">{it.place}</span>
              {it.detail && <p>{it.detail}</p>}
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const { t } = useLocale();
  const { reduced, ready } = useMotion();
  const ref = useRef<HTMLElement>(null);

  useIso(() => {
    if (!ready || reduced || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".contact .letterbox", { height: 0 }, { height: "7%", ease: "none", scrollTrigger: { trigger: ref.current, start: "top 40%", end: "bottom bottom", scrub: true } });
    }, ref);
    return () => ctx.revert();
  }, [ready, reduced]);

  const title = t.contact.title;
  const cut = title.lastIndexOf(" ", title.length - 2);
  return (
    <section className="contact" id="contato" aria-labelledby="contato-title" ref={ref}>
      <div className="letterbox top" aria-hidden="true" />
      <div className="letterbox bottom" aria-hidden="true" />
      <div className="halo" aria-hidden="true" style={{ width: "70vw", height: "70vw", left: "15vw", top: "10%" }} />
      <Reveal className="wrap" >
        <p className="eyebrow" data-reveal="fade">{t.contact.eyebrow}</p>
        <h2 className="contact-title" id="contato-title">
          <span className="reveal-line"><span>{title.slice(0, cut)}</span></span>
          <span className="reveal-line"><span className="accent">{title.slice(cut + 1)}</span></span>
        </h2>
        <p className="lead" data-reveal="fade">{t.contact.text}</p>
        <div data-reveal="fade">
          <div className="email-row">
            <span className="email" id="contact-email">{t.contact.email}</span>
            <CopyButton value={t.contact.email} label={t.contact.copy} copied={t.contact.copied} failed={t.contact.copyFail} targetId="contact-email" />
          </div>
        </div>
        <div className="contact-links" data-reveal="fade">
          <a className="btn" href={SITE.linkedin} target="_blank" rel="noopener noreferrer">{t.contact.linkedin} ↗</a>
          <a className="btn" href={SITE.github} target="_blank" rel="noopener noreferrer">{t.contact.github} ↗</a>
          <a className="btn" href={asset(t.contact.resumeHref)} download>{t.contact.resume}</a>
        </div>
      </Reveal>
    </section>
  );
}

export function Footer() {
  const { t } = useLocale();
  const [ms, setMs] = useState<number | null>(null);

  useEffect(() => {
    const read = () => {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (nav && nav.domContentLoadedEventEnd > 0) setMs(Math.round(nav.domContentLoadedEventEnd));
    };
    if (document.readyState === "complete") read();
    else window.addEventListener("load", read, { once: true });
  }, []);

  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <h2>{t.colophon.title}</h2>
            <p>{t.colophon.text}</p>
            <ul>
              {t.colophon.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
          <div className="footer-side">
            {ms !== null && (
              <p className="perf">
                {t.colophon.perf} <b>{ms} ms</b>
              </p>
            )}
            {SITE.repoUrl && (
              <a className="btn btn-sm" href={SITE.repoUrl} target="_blank" rel="noopener noreferrer">
                {t.colophon.repo} ↗
              </a>
            )}
            <button type="button" className="btn btn-sm" onClick={() => window.scrollTo({ top: 0, behavior: document.documentElement.dataset.motion === "off" ? "auto" : "smooth" })}>
              {t.colophon.top} ↑
            </button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>{t.colophon.rights}</span>
          <span>devvictor.com</span>
        </div>
      </div>
    </footer>
  );
}
