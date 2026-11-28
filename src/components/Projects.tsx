import { Link } from "react-router";
import { projects } from "../content";
import type { Project } from "../content/schema";
import { asset, useLocale } from "../lib/i18n";
import { casePath } from "../lib/routes";
import { BookingDemo } from "./BookingDemo";
import { Browser, MiniSite } from "./Mockups";
import { Reveal } from "./Reveal";

export function ProjectActions({ p, onCase = false }: { p: Project; onCase?: boolean }) {
  const { locale, t } = useLocale();
  return (
    <div className="project-actions">
      {!onCase && (
        <Link to={casePath(locale, p.id)} className="btn btn-primary btn-sm">
          {t.projects.caseStudy} <span className="arrow" aria-hidden="true">→</span>
        </Link>
      )}
      {p.liveUrl && (
        <a className="btn btn-sm" href={p.liveUrl} target="_blank" rel="noopener noreferrer">
          {t.projects.live} ↗
        </a>
      )}
      {p.repoUrl ? (
        <a className="btn btn-sm" href={p.repoUrl} target="_blank" rel="noopener noreferrer">
          {t.projects.code} ↗
        </a>
      ) : (
        <span className="muted-note">{t.projects.privateRepo}</span>
      )}
    </div>
  );
}

export function ProjectDevice({ p, interactive }: { p: Project; interactive: boolean }) {
  if (p.device === "phone") return interactive ? <BookingDemo /> : null;
  const shot = p.gallery[0];
  return (
    <Browser url="barbeariapauloesoneli · site" className="w-full">
      {shot ? <img src={asset(shot.src)} alt={shot.alt.pt} width={shot.w} height={shot.h} loading="lazy" decoding="async" /> : <MiniSite />}
    </Browser>
  );
}

export function Projects() {
  const { locale, t } = useLocale();
  return (
    <section className="section" id="projetos" aria-labelledby="projetos-title">
      <div className="wrap">
        <Reveal>
          <p className="eyebrow" data-reveal="fade">{t.projects.eyebrow}</p>
          <h2 className="section-title" id="projetos-title">
            <span className="reveal-line"><span>{t.projects.title}</span></span>
          </h2>
          <p className="lead" style={{ marginTop: 18 }} data-reveal="fade">{t.projects.intro}</p>
        </Reveal>

        {projects.map((p, i) => (
          <Reveal as="article" key={p.id} className={`project ${i % 2 ? "reverse" : ""}`} labelledBy={`proj-${p.id}`}>
            <div className="project-media" data-reveal="device">
              <ProjectDevice p={p} interactive />
            </div>
            <div className="project-copy">
              <div className="project-meta" data-reveal="fade">
                <span className={`status-chip ${p.statusKind === "final" ? "final" : ""}`}>
                  <span className="pulse-dot" aria-hidden="true" />
                  {p.status[locale]}
                </span>
                <span className="period">{p.period[locale]}</span>
              </div>
              <h3 id={`proj-${p.id}`}>
                <span className="reveal-line"><span>{p.title[locale]}</span></span>
                <span className="reveal-line"><span className="client">{p.client}</span></span>
              </h3>
              <p className="lead" data-reveal="fade">{p.summary[locale]}</p>
              <ul className="check-list" data-reveal="fade">
                {p.highlights.map((h) => (
                  <li key={h.pt}>{h[locale]}</li>
                ))}
              </ul>
              <div data-reveal="fade">
                <span className="sr-only">{t.projects.stackLabel}: </span>
                <div className="tags">
                  {p.stack.map((s) => (
                    <span className="tag" key={s}>{s}</span>
                  ))}
                </div>
              </div>
              <div data-reveal="fade">
                <ProjectActions p={p} />
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
