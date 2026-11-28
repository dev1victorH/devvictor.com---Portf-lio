import { useEffect, useRef, useState } from "react";

const GLYPHS = "#$%&*+<>/\\=?{}[]01";

type Props = {
  text: string;
  /** Começa quando vira true. */
  start: boolean;
  disabled: boolean;
  durationMs?: number;
  className?: string;
  onDone?: () => void;
};

/**
 * Texto que "se forma em código": cada letra embaralha alguns quadros e trava
 * da esquerda para a direita. O texto real fica sempre no DOM para leitores de tela.
 */
export function DecodeText({ text, start, disabled, durationMs = 900, className, onDone }: Props) {
  const [frame, setFrame] = useState<string[] | null>(null);
  const ran = useRef(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (!start || ran.current) return;
    ran.current = true;
    if (disabled) {
      doneRef.current?.();
      return;
    }
    const chars = [...text];
    const t0 = performance.now();
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs);
      if (now - last > 40 || p === 1) {
        last = now;
        setFrame(
          chars.map((ch, i) => {
            if (ch === " ") return " ";
            const lockAt = (i / chars.length) * 0.8 + 0.12;
            return p >= lockAt ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!;
          }),
        );
      }
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setFrame(null);
        doneRef.current?.();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, disabled, text, durationMs]);

  return (
    <span className={className} aria-label={text} role="text">
      <span aria-hidden="true">
        {frame
          ? frame.map((ch, i) =>
              ch === text[i] ? (
                <span key={i}>{ch}</span>
              ) : (
                <span key={i} className="glyph">
                  {ch}
                </span>
              ),
            )
          : text}
      </span>
    </span>
  );
}
