import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { useLocale } from "../lib/i18n";
import { useMotion } from "../lib/motion";
import { alternatePath, homePath } from "../lib/routes";
import { BrandMark } from "./BrandMark";
import { SectionLink } from "./SectionLink";

export function Hud({ onPalette }: { onPalette: () => void }) {
  const { locale, t } = useLocale();
  const { pathname } = useLocation();
  const { userOff, reduced, toggle } = useMotion();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);

  const links = [
    { id: "projetos", label: t.nav.projects },
    { id: "sobre", label: t.about.eyebrow },
    { id: "trajetoria", label: t.nav.journey },
    { id: "contato", label: t.nav.contact },
  ];
  const motionLabel = userOff || reduced ? t.nav.motionOff : t.nav.motionOn;

  return (
    <header className={`hud ${scrolled ? "is-scrolled" : ""}`}>
      <div className="wrap hud-inner">
        <span style={{ display: "inline-flex", alignItems: "center", gap: 14, minWidth: 0 }}>
          <Link to={homePath[locale]} className="brand" aria-label={t.nav.home}>
            <BrandMark />
            <span className="brand-domain">devvictor.com</span>
          </Link>
          <span className="badge-available">
            <span className="pulse-dot" aria-hidden="true" />
            <span className="long">{t.available}</span>
            <span className="sr-only">{t.available}</span>
          </span>
        </span>

        <nav className="hud-nav" aria-label="Principal">
          {links.map((l) => (
            <SectionLink key={l.id} id={l.id} className="hud-link">
              {l.label}
            </SectionLink>
          ))}
          <span className="hud-sep" aria-hidden="true" />
          <button type="button" className="hud-btn" onClick={onPalette} aria-label={t.nav.palette}>
            <span className="kbd">Ctrl K</span>
          </button>
          <Link to={alternatePath(pathname)} className="hud-link mono" hrefLang={locale === "pt" ? "en" : "pt-BR"} aria-label={t.nav.langSwitch}>
            <span aria-hidden="true">{locale === "pt" ? <><b style={{ color: "var(--color-fg)" }}>PT</b> · EN</> : <>PT · <b style={{ color: "var(--color-fg)" }}>EN</b></>}</span>
          </Link>
          <button type="button" className="hud-btn motion-btn" aria-pressed={!(userOff || reduced)} onClick={toggle} title={motionLabel}>
            <i aria-hidden="true" />
            <span className="sr-only">{motionLabel}</span>
          </button>
        </nav>

        <button type="button" className="btn btn-sm menu-btn" aria-expanded={open} aria-controls="drawer" aria-label={t.nav.menu} onClick={() => setOpen(true)}>
          Menu
          <span aria-hidden="true">☰</span>
        </button>
      </div>

      {open && (
        <div className="drawer" id="drawer" role="dialog" aria-modal="true" aria-label={t.nav.menu}>
          <div className="drawer-top">
            <span className="brand">
              <BrandMark />devvictor.com
            </span>
            <button type="button" className="btn btn-sm" onClick={() => setOpen(false)} autoFocus>
              {t.nav.close} ✕
            </button>
          </div>
          <nav className="drawer-links" aria-label="Menu">
            {links.map((l) => (
              <SectionLink key={l.id} id={l.id} onNavigate={() => setOpen(false)}>
                {l.label}
              </SectionLink>
            ))}
          </nav>
          <div className="drawer-row">
            <Link to={alternatePath(pathname)} className="btn btn-sm">
              {t.nav.langSwitch}
            </Link>
            <button type="button" className="btn btn-sm" aria-pressed={!(userOff || reduced)} onClick={toggle}>
              {motionLabel}
            </button>
            <span className="badge-available">
              <span className="pulse-dot" aria-hidden="true" />
              {t.available}
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
