import {
  siClaude, siCloudflare, siCloudflareworkers, siCss3, siEslint, siFramer, siGit, siGithubactions, siGreensock, siHtml5,
  siJavascript, siMysql, siN8n, siPostgresql, siPython, siReact, siSupabase, siTailwindcss, siTelegram, siTypescript, siVitest, siZod,
} from "simple-icons";

/** Logos (Simple Icons, CC0) por tecnologia; as marcas pertencem aos respectivos donos. */
export type Icon = { path: string; hex: string };
export const ICONS: Record<string, Icon> = {
  typescript: siTypescript,
  javascript: siJavascript,
  python: siPython,
  sql: siPostgresql,
  html5: siHtml5,
  css3: siCss3,
  react: siReact,
  "tailwind css": siTailwindcss,
  gsap: siGreensock,
  "framer motion": siFramer,
  supabase: siSupabase,
  zod: siZod,
  mysql: siMysql,
  "github actions": siGithubactions,
  "cloudflare workers": siCloudflareworkers,
  "cloudflare turnstile": siCloudflare,
  n8n: siN8n,
  "telegram bot api": siTelegram,
  vitest: siVitest,
  "git e github": siGit,
  "git & github": siGit,
  eslint: siEslint,
  "claude code": siClaude,
};

