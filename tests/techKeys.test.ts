import { describe, expect, it } from "vitest";
import { ui } from "../src/content";
import { MONO_IDS, keyColor, techKeys } from "../src/lib/techKeys";
import { ICONS } from "../src/three/icons";

describe("teclado de habilidades", () => {
  it("toda tecnologia (PT e EN) tem logo ou monograma", () => {
    for (const loc of ["pt", "en"] as const) {
      for (const k of techKeys(ui[loc].skills.groups)) {
        expect(Boolean(ICONS[k.id]) || MONO_IDS.includes(k.id), `${loc}: ${k.name}`).toBe(true);
      }
    }
  });
  it("PT e EN têm o mesmo número de teclas", () => {
    expect(techKeys(ui.pt.skills.groups).length).toBe(techKeys(ui.en.skills.groups).length);
  });
  it("marcas escuras ficam legíveis na tecla escura", () => {
    expect(keyColor("181717")).toBe("#eef1f8");
    expect(keyColor("61DAFB")).toBe("#61DAFB");
  });
});
