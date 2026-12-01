import { z } from "zod";

export const locales = ["pt", "en"] as const;
export type Locale = (typeof locales)[number];

const nonEmpty = z.string().min(1);

export const skillSchema = z.object({
  name: nonEmpty,
  /** Onde e como foi usada. Vazio = sem cartão de contexto. */
  usage: z.string(),
});

export const uiSchema = z.object({
  meta: z.object({ title: nonEmpty, description: nonEmpty, ogAlt: nonEmpty }),
  skip: nonEmpty,
  nav: z.object({
    projects: nonEmpty,
    architecture: nonEmpty,
    journey: nonEmpty,
    contact: nonEmpty,
    menu: nonEmpty,
    close: nonEmpty,
    home: nonEmpty,
    langSwitch: nonEmpty,
    langLabel: nonEmpty,
    motionOn: nonEmpty,
    motionOff: nonEmpty,
    palette: nonEmpty,
  }),
  available: nonEmpty,
  badge: z.object({
    label: nonEmpty,
    hint: nonEmpty,
    role: nonEmpty,
    detail: nonEmpty,
    id: nonEmpty,
    backTitle: nonEmpty,
    backLine: nonEmpty,
  }),
  keyboard: z.object({
    label: nonEmpty,
    hint: nonEmpty,
    hintTouch: nonEmpty,
    noUsage: nonEmpty,
  }),
  hero: z.object({
    kicker: nonEmpty,
    prompt: nonEmpty,
    name: nonEmpty,
    tagline: nonEmpty,
    ctaProjects: nonEmpty,
    ctaResume: nonEmpty,
    scrollHint: nonEmpty,
  }),
  projects: z.object({
    eyebrow: nonEmpty,
    title: nonEmpty,
    intro: nonEmpty,
    caseStudy: nonEmpty,
    live: nonEmpty,
    code: nonEmpty,
    stackLabel: nonEmpty,
    privateRepo: nonEmpty,
  }),
  demo: z.object({
    label: nonEmpty,
    notice: nonEmpty,
    xrayOn: nonEmpty,
    xrayOff: nonEmpty,
    xrayTitle: nonEmpty,
    steps: z.tuple([nonEmpty, nonEmpty, nonEmpty, nonEmpty]),
    services: z.array(z.object({ id: nonEmpty, name: nonEmpty, minutes: z.number().int().positive() })).min(1),
    barbers: z.array(z.object({ id: nonEmpty, name: nonEmpty })).min(1),
    days: z.array(z.object({ id: nonEmpty, label: nonEmpty })).min(1),
    times: z.array(nonEmpty).min(1),
    next: nonEmpty,
    back: nonEmpty,
    confirm: nonEmpty,
    restart: nonEmpty,
    doneTitle: nonEmpty,
    doneText: nonEmpty,
    protocol: nonEmpty,
    xray: z.tuple([z.array(nonEmpty), z.array(nonEmpty), z.array(nonEmpty), z.array(nonEmpty)]),
  }),
  about: z.object({ eyebrow: nonEmpty, title: nonEmpty, paragraphs: z.array(nonEmpty).min(1), photoAlt: nonEmpty, facts: z.array(z.object({ k: nonEmpty, v: nonEmpty })) }),
  skills: z.object({
    eyebrow: nonEmpty,
    title: nonEmpty,
    hint: nonEmpty,
    groups: z.array(z.object({ name: nonEmpty, items: z.array(skillSchema).min(1) })).min(1),
  }),
  journey: z.object({
    eyebrow: nonEmpty,
    title: nonEmpty,
    items: z.array(z.object({ when: nonEmpty, title: nonEmpty, place: nonEmpty, kind: z.enum(["edu", "work", "cert"]), detail: z.string() })).min(1),
  }),
  contact: z.object({
    eyebrow: nonEmpty,
    title: nonEmpty,
    text: nonEmpty,
    email: z.string().email(),
    copy: nonEmpty,
    copied: nonEmpty,
    copyFail: nonEmpty,
    resume: nonEmpty,
    resumeHref: nonEmpty,
    linkedin: nonEmpty,
    github: nonEmpty,
  }),
  colophon: z.object({ title: nonEmpty, text: nonEmpty, items: z.array(nonEmpty), perf: nonEmpty, repo: nonEmpty, top: nonEmpty, rights: nonEmpty }),
  caseStudy: z.object({
    back: nonEmpty,
    role: nonEmpty,
    period: nonEmpty,
    stack: nonEmpty,
    problem: nonEmpty,
    decisions: nonEmpty,
    architecture: nonEmpty,
    flowsLabel: nonEmpty,
    challenges: nonEmpty,
    results: nonEmpty,
    testimonial: nonEmpty,
    gallery: nonEmpty,
    next: nonEmpty,
    closeImage: nonEmpty,
    nodeHint: nonEmpty,
  }),
  notFound: z.object({ title: nonEmpty, text: nonEmpty, cta: nonEmpty }),
  palette: z.object({
    placeholder: nonEmpty,
    empty: nonEmpty,
    groups: z.object({ go: nonEmpty, actions: nonEmpty }),
    copyEmail: nonEmpty,
    resume: nonEmpty,
    lang: nonEmpty,
    motion: nonEmpty,
    xray: nonEmpty,
    egg: nonEmpty,
  }),
});
export type UI = z.infer<typeof uiSchema>;

const localized = z.object({ pt: nonEmpty, en: nonEmpty });
const localizedOptional = z.object({ pt: z.string(), en: z.string() });

export const flowSchema = z.object({
  id: nonEmpty,
  label: localized,
  nodes: z.array(nonEmpty).min(1),
});

export const nodeSchema = z.object({
  id: nonEmpty,
  label: nonEmpty,
  sub: localized,
  detail: localized,
  x: z.number(),
  y: z.number(),
});

export const projectSchema = z.object({
  id: nonEmpty,
  slug: localized,
  title: localized,
  client: nonEmpty,
  status: localized,
  statusKind: z.enum(["live", "final"]),
  period: localized,
  summary: localized,
  role: localized,
  highlights: z.array(localized).min(1),
  stack: z.array(nonEmpty).min(1),
  liveUrl: z.string(),
  repoUrl: z.string(),
  device: z.enum(["phone", "browser", "chat"]),
  problem: localizedOptional,
  decisions: z.array(z.object({ title: localized, why: localized })),
  challenges: z.array(localized),
  metrics: z.array(z.object({ value: nonEmpty, label: localized })),
  testimonial: z.object({ quote: localizedOptional, author: z.string(), role: localizedOptional }),
  gallery: z.array(z.object({ src: nonEmpty, alt: localized, w: z.number(), h: z.number() })),
  diagram: z.object({ nodes: z.array(nodeSchema).min(1), edges: z.array(z.tuple([nonEmpty, nonEmpty])), flows: z.array(flowSchema).min(1) }),
});
export type Project = z.infer<typeof projectSchema>;
