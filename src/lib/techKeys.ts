/** Monogramas para quem não tem logo no Simple Icons. */
const MONO: Record<string, string> = {
  "tanstack start": "TS↯",
  lovable: "♥",
  "vs code": "</>",
  scrum: "⟳",
};

/** id = nome em minúsculas; o logo é resolvido no chunk 3D (three/icons.ts) para não pesar no carregamento inicial. */
export type TechKey = { id: string; name: string; usage: string; group: string; mono: string };

export function techKeys(groups: { name: string; items: { name: string; usage: string }[] }[]): TechKey[] {
  return groups.flatMap((g) =>
    g.items.map((it) => {
      const k = it.name.toLowerCase();
      return { id: k, name: it.name, usage: it.usage, group: g.name, mono: MONO[k] ?? it.name.slice(0, 2) };
    }),
  );
}

export const MONO_IDS = Object.keys(MONO);

/** Cor legível sobre a tecla escura (marcas muito escuras viram claro). */
export function keyColor(hex: string | undefined) {
  if (!hex) return "#ffb46a";
  const n = parseInt(hex, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum < 0.28 ? "#eef1f8" : `#${hex}`;
}
