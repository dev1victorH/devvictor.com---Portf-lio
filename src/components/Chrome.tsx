import { useEffect, useRef } from "react";
import { useMotion } from "../lib/motion";

/** Barra de progresso âmbar + timecode sincronizado ao scroll da página. */
export function ScrollChrome() {
  const bar = useRef<HTMLElement>(null);
  const tc = useRef<HTMLSpanElement>(null);
  const { reduced } = useMotion();

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      if (tc.current) {
        const secs = p * 90;
        const m = Math.floor(secs / 60);
        const s = Math.floor(secs % 60);
        const f = Math.floor((secs % 1) * 24);
        const pad = (n: number) => String(n).padStart(2, "0");
        tc.current.textContent = `00:${pad(m)}:${pad(s)}:${pad(f)}`;
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <>
      <div className="progress" aria-hidden="true">
        <i ref={bar} />
      </div>
      <span className="timecode" aria-hidden="true" ref={tc}>
        00:00:00:00
      </span>
    </>
  );
}
