import { describe, expect, it } from "vitest";
import { en } from "../src/content/en";
import { projects } from "../src/content/projects";
import { pt } from "../src/content/pt";
import { projectSchema, uiSchema } from "../src/content/schema";

/** Lista todas as chaves (caminhos) de um objeto, incluindo o tamanho dos arrays. */
function shape(v: unknown, prefix = ""): string[] {
  if (Array.isArray(v)) return [`${prefix}[${v.length}]`, ...v.flatMap((x, i) => shape(x, `${prefix}[${i}]`))];
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => shape(x, prefix ? `${prefix}.${k}` : k));
  return [prefix];
}

describe("conteúdo", () => {
  it("PT e EN passam no schema", () => {
    expect(() => uiSchema.parse(pt)).not.toThrow();
    expect(() => uiSchema.parse(en)).not.toThrow();
  });

  it("PT e EN têm exatamente a mesma estrutura de chaves", () => {
    expect(shape(en)).toEqual(shape(pt));
  });

  it("projetos passam no schema e têm slugs únicos", () => {
    for (const p of projects) expect(() => projectSchema.parse(p)).not.toThrow();
    const slugs = projects.flatMap((p) => [p.slug.pt, p.slug.en]);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("diagramas só ligam nós que existem", () => {
    for (const p of projects) {
      const ids = new Set(p.diagram.nodes.map((n) => n.id));
      for (const [a, b] of p.diagram.edges) {
        expect(ids.has(a), `${p.id}: ${a}`).toBe(true);
        expect(ids.has(b), `${p.id}: ${b}`).toBe(true);
      }
      for (const f of p.diagram.flows) for (const n of f.nodes) expect(ids.has(n), `${p.id}/${f.id}: ${n}`).toBe(true);
    }
  });

  it("o nome da cliente é sempre 'Barbearia Paulo e Sonely'", () => {
    const all = JSON.stringify({ pt, en, projects });
    expect(all).not.toMatch(/Paulo e Soneli/i);
    expect(all).not.toMatch(/Compasso/i);
    for (const p of projects.filter((p) => p.id !== "orderbot")) expect(p.client).toBe("Barbearia Paulo e Sonely");
  });

  it("não exibe telefone", () => {
    expect(JSON.stringify({ pt, en })).not.toMatch(/\(\d{2}\)\s?\d{4,5}-?\d{4}/);
  });

  it("o Raio-X tem uma explicação para cada passo da demo", () => {
    expect(pt.demo.xray).toHaveLength(pt.demo.steps.length);
    expect(en.demo.xray).toHaveLength(en.demo.steps.length);
  });
});
