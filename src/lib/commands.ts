import type { UI } from "../content/schema";

export type CommandCtx = {
  goSection: (id: string) => void;
  openProject: (id: string) => void;
  copyEmail: () => void;
  downloadResume: () => void;
  switchLang: () => void;
  toggleMotion: () => void;
  xray: () => void;
  egg: () => void;
};

export type Cmd = { id: string; group: "go" | "actions"; label: string; hint?: string; keywords?: string[]; run: () => void };

/** Lista de comandos da paleta (pura, testável). */
export function buildCommands(t: UI, projectList: { id: string; title: string }[], ctx: CommandCtx): Cmd[] {
  const sections: [string, string][] = [
    ["projetos", t.nav.projects],
    ["sobre", t.about.eyebrow],
    ["habilidades", t.skills.eyebrow],
    ["trajetoria", t.nav.journey],
    ["contato", t.nav.contact],
  ];
  return [
    ...sections.map(([id, label]): Cmd => ({ id: `go:${id}`, group: "go", label, hint: `#${id}`, run: () => ctx.goSection(id) })),
    ...projectList.map((p): Cmd => ({ id: `project:${p.id}`, group: "go", label: p.title, hint: "↗", keywords: ["case", "estudo"], run: () => ctx.openProject(p.id) })),
    { id: "copy-email", group: "actions", label: t.palette.copyEmail, hint: t.contact.email, keywords: ["email", "contato", "contact"], run: ctx.copyEmail },
    { id: "resume", group: "actions", label: t.palette.resume, hint: "PDF", keywords: ["cv", "curriculo", "resume"], run: ctx.downloadResume },
    { id: "lang", group: "actions", label: t.palette.lang, hint: t.nav.langLabel, keywords: ["idioma", "language", "english", "português"], run: ctx.switchLang },
    { id: "motion", group: "actions", label: t.palette.motion, keywords: ["animação", "motion", "reduzir"], run: ctx.toggleMotion },
    { id: "xray", group: "actions", label: t.palette.xray, keywords: ["raio-x", "x-ray", "demo"], run: ctx.xray },
  ];
}

export function isEasterEgg(search: string): boolean {
  const s = search
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  return s === "contratar victor" || s === "hire victor" || s === "sudo contratar victor";
}
