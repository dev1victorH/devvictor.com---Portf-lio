import { pt } from "./pt";
import { en } from "./en";
import { projects } from "./projects";
import type { Locale, UI } from "./schema";

export const ui: Record<Locale, UI> = { pt, en };
export { projects };

export const SITE = {
  url: "https://devvictor.com",
  /** Repositório público do portfolio. Vazio = link escondido. */
  repoUrl: "",
  linkedin: "https://www.linkedin.com/in/dev1victorh",
  github: "https://github.com/dev1victorH",
  ogImage: { pt: "/og.png", en: "/og-en.png" },
} as const;
