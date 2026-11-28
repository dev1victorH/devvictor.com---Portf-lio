import { useState } from "react";
import { Link, useParams } from "react-router";
import { ArchitectureDiagram } from "../components/ArchitectureDiagram";
import { ProjectActions, ProjectDevice } from "../components/Projects";
import { Reveal } from "../components/Reveal";
import { projects } from "../content";
import { asset, useLocale } from "../lib/i18n";
import { casePath, findProjectBySlug, homePath } from "../lib/routes";
import NotFound from "./NotFound";
import { SectionLink } from "../components/SectionLink";

export default function CaseStudy() {
  const { slug = "" } = useParams();
  const { locale, t } = useLocale();
  const p = findProjectBySlug(locale, slug);
  const [zoom, setZoom] = useState<number | null>(null);
  if (!p) return <NotFound />;

  const idx = projects.indexOf(p);
  const next = projects[(idx + 1) % projects.length]!;
  const c = t.caseStudy;
  const hasTestimonial = p.testimonial.quote[locale] && p.testimonial.author;
  const shot = zoom !== null ? p.gallery[zoom] : undefined;

  return (
    <article aria-labelledby="case-title">
      <header className="case-hero">
        <div className="halo" aria-hidden="true" style={{ width: "60vw", height: "60vw", right: "-20vw", top: "-20vw" }} />
        <Reveal className="wrap">
          <SectionLink id="projetos" className="case-back">← {c.back}</SectionLink>
          <h1 className="case-title" id="case-title">
            <span className="reveal-line"><span>{p.title[locale]}</span></span>
            <span className="reveal-line"><span className="client">{p.client}</span></span>
          </h1>
          <div style={{ marginTop: 24 }} data-reveal="fade">
            <span className={`status-chip ${p.statusKind === "final" ? "final" : ""}`}>
              <span className="pulse-dot" aria-hidden="true" />
              {p.status[locale]}
            </span>
          </div>
          <dl className="case-meta" data-reveal="fade">
            <div><dt>{c.role}</dt><dd>{p.role[locale]}</dd></div>
            <div><dt>{c.period}</dt><dd>{p.period[locale]}</dd></div>
            <div><dt>{c.stack}</dt><dd>{p.stack.join(", ")}</dd></div>
          </dl>
          <div style={{ marginTop: 28 }} data-reveal="fade">
            <ProjectActions p={p} onCase />
          </div>
        </Reveal>
      </header>

      <div className="wrap">
        <Reveal as="section" className="case-block" labelledBy="cs-demo">
          <h2 id="cs-demo" className="sr-only">{p.device === "phone" ? t.demo.label : c.gallery}</h2>
          <div data-reveal="device" style={{ display: "grid", justifyItems: "center", perspective: 1200 }}>
            <ProjectDevice p={p} interactive />
          </div>
        </Reveal>

        {p.problem[locale] && (
          <Reveal as="section" className="case-block" labelledBy="cs-problem">
            <p className="eyebrow" data-reveal="fade">01</p>
            <h2 id="cs-problem"><span className="reveal-line"><span>{c.problem}</span></span></h2>
            <p className="case-problem" data-reveal="fade">{p.problem[locale]}</p>
          </Reveal>
        )}

        {p.decisions.length > 0 && (
          <Reveal as="section" className="case-block" labelledBy="cs-dec">
            <p className="eyebrow" data-reveal="fade">02</p>
            <h2 id="cs-dec"><span className="reveal-line"><span>{c.decisions}</span></span></h2>
            <div className="decisions">
              {p.decisions.map((d) => (
                <div className="decision" key={d.title.pt} data-reveal="fade">
                  <h3>{d.title[locale]}</h3>
                  <p>{d.why[locale]}</p>
                </div>
              ))}
            </div>
          </Reveal>
        )}

        <section className="case-block" aria-labelledby="cs-arch">
          <Reveal>
            <p className="eyebrow" data-reveal="fade">03</p>
            <h2 id="cs-arch" style={{ marginBottom: 28 }}><span className="reveal-line"><span>{c.architecture}</span></span></h2>
          </Reveal>
          <ArchitectureDiagram project={p} />
        </section>

        {p.challenges.length > 0 && (
          <Reveal as="section" className="case-block" labelledBy="cs-ch">
            <h2 id="cs-ch"><span className="reveal-line"><span>{c.challenges}</span></span></h2>
            <ul className="check-list" style={{ marginTop: 24 }}>
              {p.challenges.map((ch) => (
                <li key={ch.pt} data-reveal="fade">{ch[locale]}</li>
              ))}
            </ul>
          </Reveal>
        )}

        {p.metrics.length > 0 && (
          <Reveal as="section" className="case-block" labelledBy="cs-res">
            <h2 id="cs-res"><span className="reveal-line"><span>{c.results}</span></span></h2>
            <div className="metrics">
              {p.metrics.map((m) => (
                <div className="metric" key={m.label.pt} data-reveal="fade">
                  <b>{m.value}</b>
                  <span>{m.label[locale]}</span>
                </div>
              ))}
            </div>
          </Reveal>
        )}

        {hasTestimonial && (
          <Reveal as="section" className="case-block" labelledBy="cs-quote">
            <h2 id="cs-quote" className="eyebrow">{c.testimonial}</h2>
            <blockquote className="quote" data-reveal="fade">
              “{p.testimonial.quote[locale]}”
              <footer>
                {p.testimonial.author}
                {p.testimonial.role[locale] && ` · ${p.testimonial.role[locale]}`}
              </footer>
            </blockquote>
          </Reveal>
        )}

        {p.gallery.length > 0 && (
          <Reveal as="section" className="case-block" labelledBy="cs-gal">
            <h2 id="cs-gal"><span className="reveal-line"><span>{c.gallery}</span></span></h2>
            <div className="gallery">
              {p.gallery.map((g, i) => (
                <button type="button" key={g.src} onClick={() => setZoom(i)} data-reveal="fade" aria-label={g.alt[locale]}>
                  <img src={asset(g.src)} alt="" width={g.w} height={g.h} loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          </Reveal>
        )}

        <Link to={casePath(locale, next.id)} className="next-project">
          <span className="eyebrow">{c.next}</span>
          <b>
            {next.title[locale]} <span aria-hidden="true">→</span>
          </b>
          <span className="lead">{next.client}</span>
        </Link>
        <p style={{ paddingBottom: 40 }}>
          <Link to={homePath[locale]} className="case-back">← {t.nav.home}</Link>
        </p>
      </div>

      {shot && <Lightbox src={asset(shot.src)} alt={shot.alt[locale]} close={c.closeImage} onClose={() => setZoom(null)} />}
    </article>
  );
}

function Lightbox({ src, alt, close, onClose }: { src: string; alt: string; close: string; onClose: () => void }) {
  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
        if (e.key === "Tab") e.preventDefault();
      }}
    >
      <img src={src} alt={alt} onClick={(e) => e.stopPropagation()} />
      <button type="button" className="btn btn-sm close" onClick={onClose} autoFocus>
        {close} ✕
      </button>
    </div>
  );
}
