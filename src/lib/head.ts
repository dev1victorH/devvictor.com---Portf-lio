import { SITE, ui } from "../content";
import { alternatePath, caseBase, findProjectBySlug, localeFromPath } from "./routes";

export type HeadData = {
  lang: string;
  title: string;
  description: string;
  canonical: string;
  alternate: { pt: string; en: string } | null;
  ogImage: string;
  ogAlt: string;
  jsonLd: string | null;
  notFound: boolean;
};

export function getHead(pathname: string): HeadData {
  const locale = localeFromPath(pathname);
  const t = ui[locale];
  const path = pathname.replace(/\/$/, "") || "/";
  const isHome = path === "/" || path === "/en";
  let title = t.meta.title;
  let description = t.meta.description;
  let notFound = !isHome;

  if (path.startsWith(caseBase[locale])) {
    const p = findProjectBySlug(locale, path.slice(caseBase[locale].length));
    if (p) {
      notFound = false;
      title = `${p.title[locale]} · ${p.client} | Victor Almeida`;
      description = p.summary[locale];
    }
  }
  if (notFound) title = `${t.notFound.title} | Victor Almeida`;

  const other = alternatePath(path);
  const alternate = notFound ? null : locale === "pt" ? { pt: path, en: other } : { pt: other, en: path };

  const jsonLd = isHome
    ? JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Person",
        name: "Victor Hugo Silva de Almeida",
        alternateName: "Victor Almeida",
        url: SITE.url,
        jobTitle: locale === "pt" ? "Estudante de Engenharia de Software" : "Software Engineering Student",
        alumniOf: { "@type": "CollegeOrUniversity", name: "Universidade de Vassouras" },
        address: { "@type": "PostalAddress", addressLocality: "Três Rios", addressRegion: "RJ", addressCountry: "BR" },
        knowsAbout: ["TypeScript", "React", "Supabase", "PostgreSQL", "Cloudflare Workers", "GitHub Actions"],
        sameAs: [SITE.linkedin, SITE.github],
      })
    : null;

  return {
    lang: locale === "pt" ? "pt-BR" : "en",
    title,
    description,
    canonical: SITE.url + (path === "/" ? "/" : path),
    alternate,
    ogImage: SITE.url + SITE.ogImage[locale],
    ogAlt: t.meta.ogAlt,
    jsonLd,
    notFound,
  };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Tags de <head> para a pré-renderização. */
export function headToHtml(h: HeadData): string {
  const tags = [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}" />`,
    h.notFound ? `<meta name="robots" content="noindex" />` : `<link rel="canonical" href="${h.canonical}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Victor Almeida" />`,
    `<meta property="og:title" content="${esc(h.title)}" />`,
    `<meta property="og:description" content="${esc(h.description)}" />`,
    `<meta property="og:url" content="${h.canonical}" />`,
    `<meta property="og:image" content="${h.ogImage}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(h.ogAlt)}" />`,
    `<meta property="og:locale" content="${h.lang === "en" ? "en_US" : "pt_BR"}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  if (h.alternate) {
    tags.push(
      `<link rel="alternate" hreflang="pt-BR" href="${SITE.url}${h.alternate.pt}" />`,
      `<link rel="alternate" hreflang="en" href="${SITE.url}${h.alternate.en}" />`,
      `<link rel="alternate" hreflang="x-default" href="${SITE.url}${h.alternate.pt}" />`,
    );
  }
  if (h.jsonLd) tags.push(`<script type="application/ld+json">${h.jsonLd.replace(/</g, "\\u003c")}</script>`);
  return tags.join("\n    ");
}
