import type { Locale } from "../content/schema";
import { projects } from "../content";

export const caseBase: Record<Locale, string> = { pt: "/projetos/", en: "/en/projects/" };
export const homePath: Record<Locale, string> = { pt: "/", en: "/en" };

export function localeFromPath(pathname: string): Locale {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "pt";
}

export function casePath(locale: Locale, projectId: string): string {
  const p = projects.find((x) => x.id === projectId);
  if (!p) return homePath[locale];
  return caseBase[locale] + p.slug[locale];
}

export function findProjectBySlug(locale: Locale, slug: string) {
  return projects.find((p) => p.slug[locale] === slug);
}

/** Mesmo conteúdo no outro idioma (preserva a rota). */
export function alternatePath(pathname: string): string {
  const from = localeFromPath(pathname);
  const to: Locale = from === "pt" ? "en" : "pt";
  const base = caseBase[from];
  if (pathname.startsWith(base)) {
    const slug = pathname.slice(base.length).replace(/\/$/, "");
    const p = findProjectBySlug(from, slug);
    return p ? caseBase[to] + p.slug[to] : homePath[to];
  }
  return homePath[to];
}

/** Todas as rotas pré-renderizadas. */
export function allRoutes(): string[] {
  const out: string[] = ["/", "/en"];
  for (const p of projects) out.push(caseBase.pt + p.slug.pt, caseBase.en + p.slug.en);
  return out;
}
