import { Link } from "react-router";
import { projects } from "../content";
import type { Project } from "../content/schema";
import { asset, useLocale } from "../lib/i18n";
import { casePath } from "../lib/routes";
import { BookingDemo } from "./BookingDemo";
import { BotChat } from "./BotChat";
import { Browser, MiniSite, Phone } from "./Mockups";
import { Reveal } from "./Reveal";
import { ProjectVideo } from "./ProjectVideo";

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

/** Na home, o app aparece em vídeo real; no estudo de caso, a demo clicável. */
export function ProjectDevice({ p, interactive, video = false }: { p: Project; interactive: boolean; video?: boolean }) {
  const { locale } = useLocale();
  if (p.device === "phone") {
    if (video)
      return (
        <Phone className="video-phone">
          <ProjectVideo kind="app" label={locale === "pt" ? "Gravação do app de agendamento: escolha do profissional, dos dados e confirmação do horário" : "Screen recording of the booking app: picking a barber, entering details and confirming the time"} />
        </Phone>
      );
    return interactive ? <BookingDemo /> : null;
  }
  if (p.device === "chat") return <BotChat />;
  const shot = p.gallery[0];
  return (
    <Browser url="barbeariapauloesonely · site" className="w-full">
      {p.id === "website" ? (
        <ProjectVideo kind="site" label={locale === "pt" ? "Gravação do site da Barbearia Paulo e Sonely rodando, com as animações de rolagem" : "Screen recording of the Barbearia Paulo e Sonely website and its scroll animations"} />
      ) : shot ? (
        <img src={asset(shot.src)} alt={shot.alt.pt} width={shot.w} height={shot.h} loading="lazy" decoding="async" />
      ) : (
        <MiniSite />
      )}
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
              <ProjectDevice p={p} interactive video />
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
