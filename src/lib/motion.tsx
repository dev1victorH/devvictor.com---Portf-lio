import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const KEY = "devvictor:motion";

type MotionCtx = {
  /** true = sem animação (sistema pede ou usuário desligou). */
  reduced: boolean;
  userOff: boolean;
  toggle: () => void;
  ready: boolean;
};

const Ctx = createContext<MotionCtx>({ reduced: false, userOff: false, toggle: () => {}, ready: false });

function readPref(): boolean {
  try {
    return window.localStorage.getItem(KEY) === "off";
  } catch {
    return false;
  }
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const [system, setSystem] = useState(false);
  const [userOff, setUserOff] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystem(mq.matches);
    setUserOff(readPref());
    setReady(true);
    const on = (e: MediaQueryListEvent) => setSystem(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const reduced = system || userOff;

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? "off" : "on";
  }, [reduced]);

  const toggle = useCallback(() => {
    setUserOff((v) => {
      const next = !v;
      try {
        window.localStorage.setItem(KEY, next ? "off" : "on");
      } catch {
        /* armazenamento indisponível: vale só nesta visita */
      }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ reduced, userOff, toggle, ready }), [reduced, userOff, toggle, ready]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useMotion = () => useContext(Ctx);
