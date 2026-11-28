import type { MouseEvent, ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { playCut } from "../lib/cut";
import { useLocale } from "../lib/i18n";
import { useMotion } from "../lib/motion";
import { homePath } from "../lib/routes";
import { scrollToId } from "../lib/scroll";

/** Link para uma seção da home. Funciona de qualquer página e com Lenis. */
export function SectionLink({ id, children, className, onNavigate }: { id: string; children: ReactNode; className?: string; onNavigate?: () => void }) {
  const { locale } = useLocale();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { reduced } = useMotion();
  const home = homePath[locale];
  const onHome = pathname === home || pathname === home + "/";

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    onNavigate?.();
    if (onHome) scrollToId(id, reduced);
    else {
      playCut(() => navigate(home, { state: { scrollTo: id } }));
    }
  };

  const href = import.meta.env.MODE === "preview" ? `#${id}` : `${home}#${id}`;
  return (
    <a href={href} className={className} onClick={onClick} data-cut="off">
      {children}
    </a>
  );
}
