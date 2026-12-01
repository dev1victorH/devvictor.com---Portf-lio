import { describe, expect, it } from "vitest";
import { getHead } from "../src/lib/head";
import { allRoutes, alternatePath, casePath, localeFromPath } from "../src/lib/routes";

describe("rotas e idioma", () => {
  it("detecta o idioma pela URL", () => {
    expect(localeFromPath("/")).toBe("pt");
    expect(localeFromPath("/en")).toBe("en");
    expect(localeFromPath("/en/projects/barbershop-booking")).toBe("en");
    expect(localeFromPath("/projetos/x")).toBe("pt");
  });

  it("troca de idioma preserva a página", () => {
    expect(alternatePath("/")).toBe("/en");
    expect(alternatePath("/en")).toBe("/");
    expect(alternatePath("/projetos/agendamento-barbearia")).toBe("/en/projects/barbershop-booking");
    expect(alternatePath("/en/projects/barbershop-website")).toBe("/projetos/site-barbearia");
  });

  it("gera todas as rotas pré-renderizadas", () => {
    expect(allRoutes()).toEqual(["/", "/en", "/projetos/agendamento-barbearia", "/en/projects/barbershop-booking", "/projetos/site-barbearia", "/en/projects/barbershop-website", "/projetos/bot-pedidos-telegram", "/en/projects/telegram-order-bot"]);
    expect(casePath("en", "website")).toBe("/en/projects/barbershop-website");
  });

  it("head: título, canonical, hreflang e 404", () => {
    const h = getHead("/en/projects/barbershop-booking");
    expect(h.lang).toBe("en");
    expect(h.canonical).toBe("https://devvictor.com/en/projects/barbershop-booking");
    expect(h.alternate).toEqual({ pt: "/projetos/agendamento-barbearia", en: "/en/projects/barbershop-booking" });
    expect(getHead("/").jsonLd).toContain('"@type":"Person"');
    expect(getHead("/nao-existe").notFound).toBe(true);
  });
});
