/**
 * Corte de cena entre páginas: as faixas de cinema fecham, a rota troca, as faixas abrem.
 * O componente <SceneCut> registra o executor; quem navega chama playCut(() => navigate(...)).
 * Sem executor (SSR, animações desligadas) a navegação acontece na hora.
 */
type Runner = (go: () => void) => void;
let runner: Runner | null = null;

export function setCutRunner(r: Runner | null) {
  runner = r;
}

export function playCut(go: () => void) {
  if (runner) runner(go);
  else go();
}
