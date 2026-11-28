import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "../lib/i18n";
import { useMotion } from "../lib/motion";
import { techKeys } from "../lib/techKeys";

type Handle = { select: (i: number) => void; destroy: () => void };

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Teclado 3D da seção Habilidades (qualquer tela com WebGL e animações ligadas; no celular é tocável).
 * Fica sincronizado com a lista de chips abaixo, que continua sendo o controle acessível.
 */
export function SkillKeyboard({
  selected,
  onSelect,
  onLive,
}: {
  selected: string | null;
  onSelect: (name: string) => void;
  onLive?: (live: boolean) => void;
}) {
  const { locale, t } = useLocale();
  const { reduced, ready } = useMotion();
  const box = useRef<HTMLDivElement>(null);
  const handle = useRef<Handle | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [live, setLive] = useState(false);
  const [touch, setTouch] = useState(false);
  const keys = useMemo(() => techKeys(t.skills.groups), [t]);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const onLiveRef = useRef(onLive);
  onLiveRef.current = onLive;
  useEffect(() => onLiveRef.current?.(live), [live]);

  useEffect(() => {
    if (!ready) return;
    setEnabled(!reduced && hasWebGL());
    setTouch(window.matchMedia("(pointer: coarse)").matches);
  }, [ready, reduced]);

  useEffect(() => {
    const el = box.current;
    if (!enabled || !el) return;
    let cancelled = false;
    // Monta o teclado com folga: quando a seção se aproxima ou num momento ocioso depois do
    // carregamento. Assim a compilação do WebGL não trava a rolagem bem na hora em que a pessoa chega.
    let started = false;
    let idleTimer = 0;
    const start = async () => {
      if (started || cancelled) return;
      started = true;
      io.disconnect();
      window.clearTimeout(idleTimer);
      try {
        await document.fonts
          .load('500 21px "JetBrains Mono Variable"')
          .catch(() => undefined);
        const { mountKeyboard } = await import("../three/keyboard");
        if (cancelled) return;
        const section = el.closest("section") ?? el;
        handle.current = mountKeyboard(el, {
          keys,
          onSelect: (i) => {
            const k = keys[i];
            if (k) onSelectRef.current(k.name);
          },
          getProgress: () => {
            const r = section.getBoundingClientRect();
            return Math.min(
              1,
              Math.max(
                0,
                (window.innerHeight - r.top) /
                  (window.innerHeight + r.height * 0.5),
              ),
            );
          },
        });
        setLive(true);
      } catch {
        if (!cancelled) setEnabled(false);
      }
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) void start();
      },
      { rootMargin: "1200px 0px" },
    );
    io.observe(el);
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
    };
    idleTimer = window.setTimeout(() => {
      if (w.requestIdleCallback)
        w.requestIdleCallback(() => void start(), { timeout: 2000 });
      else void start();
    }, 3500);
    return () => {
      cancelled = true;
      window.clearTimeout(idleTimer);
      io.disconnect();
      handle.current?.destroy();
      handle.current = null;
      setLive(false);
    };
  }, [enabled, keys, locale]);

  useEffect(() => {
    if (!handle.current || selected === null) return;
    const i = keys.findIndex((k) => k.name === selected);
    if (i >= 0) handle.current.select(i);
  }, [selected, keys, live]);

  if (!enabled) return null;
  const current = keys.find((k) => k.name === selected) ?? null;
  return (
    <div className="keyboard-wrap">
      <div
        className={`keyboard-3d${live ? " live" : ""}`}
        ref={box}
        role="img"
        aria-label={t.keyboard.label}
      />
      <div className="key-panel" aria-hidden="true">
        <span className="key-hint">
          {touch ? t.keyboard.hintTouch : t.keyboard.hint}
        </span>
        {current ? (
          <>
            <span className="key-group">{current.group}</span>
            <strong className="key-name">{current.name}</strong>
            <p className="key-usage">{current.usage || t.keyboard.noUsage}</p>
          </>
        ) : (
          <strong className="key-name dim">
            {keys.length} {locale === "pt" ? "ferramentas" : "tools"}
          </strong>
        )}
      </div>
    </div>
  );
}
