import { useEffect, useState } from "react";

/** Linha de terminal digitada caractere a caractere. */
export function TypeLine({ text, start, disabled, durationMs = 450, onDone }: { text: string; start: boolean; disabled: boolean; durationMs?: number; onDone?: () => void }) {
  const [n, setN] = useState(text.length);

  useEffect(() => {
    if (!start) return;
    if (disabled) {
      setN(text.length);
      onDone?.();
      return;
    }
    setN(0);
    const step = durationMs / text.length;
    let i = 0;
    const id = window.setInterval(() => {
      i++;
      setN(i);
      if (i >= text.length) {
        window.clearInterval(id);
        onDone?.();
      }
    }, step);
    return () => window.clearInterval(id);
    // onDone muda a cada render; só queremos rodar quando start muda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, disabled, text, durationMs]);

  return (
    <span aria-label={text} role="text">
      <span aria-hidden="true">{text.slice(0, n)}</span>
      <span className="caret" aria-hidden="true" />
    </span>
  );
}
