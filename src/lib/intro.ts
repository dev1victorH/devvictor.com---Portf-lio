/**
 * Abertura de cena (~1,3 s): tela preta com timecode contando, uma linha de luz se abre
 * e as metades da tela se afastam como faixas de cinema, entregando para a sequência do topo.
 * Quem decide se roda é public/intro.js (antes da primeira pintura). Clique, tecla ou rolagem pulam.
 */
export function introActive(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.intro === "on";
}

const COUNT_MS = 850;
const OPEN_MS = 700;

/** onOpen: chamado quando a tela começa a abrir (a sequência do topo entra junto com as faixas). */
export function runIntro(onOpen: () => void): () => void {
  const html = document.documentElement;
  const tc = document.querySelector<HTMLElement>(".intro-tc");
  let raf = 0;
  let openTimer = 0;
  let endTimer = 0;
  let finished = false;
  const pad = (n: number) => String(n).padStart(2, "0");
  const t0 = performance.now();

  const finish = () => {
    if (finished) return;
    finished = true;
    window.clearTimeout(endTimer);
    delete html.dataset.intro;
    html.classList.remove("intro-go");
    remove();
  };
  const open = () => {
    if (html.classList.contains("intro-go")) return;
    cancelAnimationFrame(raf);
    window.clearTimeout(openTimer);
    if (tc) tc.textContent = "00:00:01:00";
    html.classList.add("intro-go");
    endTimer = window.setTimeout(finish, OPEN_MS);
    onOpen();
  };
  const tick = (now: number) => {
    const p = Math.min(1, (now - t0) / COUNT_MS);
    const frames = Math.round(p * 24);
    if (tc) tc.textContent = `00:00:${pad(Math.floor(frames / 24))}:${pad(frames % 24)}`;
    if (p < 1) raf = requestAnimationFrame(tick);
  };
  const skip = () => open();
  const opts = { passive: true } as const;
  const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
  const remove = () => events.forEach((e) => window.removeEventListener(e, skip));
  events.forEach((e) => window.addEventListener(e, skip, opts));

  raf = requestAnimationFrame(tick);
  openTimer = window.setTimeout(open, COUNT_MS + 120);

  // Ao desmontar (ex.: trocou de página no meio), encerra sem deixar a tela preta.
  return () => {
    cancelAnimationFrame(raf);
    window.clearTimeout(openTimer);
    finish();
  };
}
