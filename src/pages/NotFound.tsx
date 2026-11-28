import { Link } from "react-router";
import { useLocale } from "../lib/i18n";
import { homePath } from "../lib/routes";

export default function NotFound() {
  const { locale, t } = useLocale();
  return (
    <section className="nf" aria-labelledby="nf-title">
      <div className="halo" aria-hidden="true" style={{ width: "60vw", height: "60vw", left: "20vw", top: "10%" }} />
      <div style={{ position: "relative" }}>
        <p className="tc" aria-hidden="true">● 00:04:04:00</p>
        <h1 id="nf-title">{t.notFound.title}</h1>
        <p>{t.notFound.text}</p>
        <Link to={homePath[locale]} className="btn btn-primary">
          {t.notFound.cta} <span className="arrow" aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
