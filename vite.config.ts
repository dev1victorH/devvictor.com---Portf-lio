/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig(({ mode }) => ({
  // Prévia privada usa caminhos relativos e HashRouter; produção usa caminhos absolutos + SSG.
  base: mode === "preview" ? "./" : "/",
  // "preview" gera um único HTML autocontido (prévia privada); produção gera arquivos normais.
  plugins: mode === "preview" ? [react(), tailwindcss(), viteSingleFile()] : [react(), tailwindcss()],
  build: {
    target: "es2020",
    cssCodeSplit: true,
    // Em produção, fontes nunca viram data: URI (a CSP permite fontes só do próprio domínio: font-src 'self').
    // Na prévia (arquivo único) tudo é embutido de propósito.
    ...(mode === "preview" ? {} : { assetsInlineLimit: (file: string) => (/\.woff2?$/.test(file) ? false : undefined) }),
  },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.{ts,tsx}"],
  },
}));
