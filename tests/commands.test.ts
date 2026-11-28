import { describe, expect, it, vi } from "vitest";
import { pt } from "../src/content/pt";
import { buildCommands, isEasterEgg, type CommandCtx } from "../src/lib/commands";

function ctx(): CommandCtx {
  return { goSection: vi.fn(), openProject: vi.fn(), copyEmail: vi.fn(), downloadResume: vi.fn(), switchLang: vi.fn(), toggleMotion: vi.fn(), xray: vi.fn(), egg: vi.fn() };
}

describe("paleta de comandos", () => {
  it("tem atalhos para seções, projetos e ações", () => {
    const c = ctx();
    const cmds = buildCommands(pt, [{ id: "booking", title: "App" }], c);
    const ids = cmds.map((x) => x.id);
    expect(ids).toEqual(expect.arrayContaining(["go:projetos", "go:contato", "project:booking", "copy-email", "resume", "lang", "motion", "xray"]));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("cada comando chama a ação certa", () => {
    const c = ctx();
    const cmds = Object.fromEntries(buildCommands(pt, [{ id: "booking", title: "App" }], c).map((x) => [x.id, x]));
    cmds["go:contato"]!.run();
    expect(c.goSection).toHaveBeenCalledWith("contato");
    cmds["project:booking"]!.run();
    expect(c.openProject).toHaveBeenCalledWith("booking");
    cmds["copy-email"]!.run();
    cmds["resume"]!.run();
    cmds["lang"]!.run();
    cmds["motion"]!.run();
    cmds["xray"]!.run();
    for (const f of [c.copyEmail, c.downloadResume, c.switchLang, c.toggleMotion, c.xray]) expect(f).toHaveBeenCalledTimes(1);
  });

  it("easter egg reconhece variações", () => {
    expect(isEasterEgg("contratar victor")).toBe(true);
    expect(isEasterEgg("  Contratar Victor ")).toBe(true);
    expect(isEasterEgg("hire victor")).toBe(true);
    expect(isEasterEgg("contratar")).toBe(false);
  });
});
