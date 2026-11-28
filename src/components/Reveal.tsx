import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "../lib/gsap";
import { useMotion } from "../lib/motion";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Revela os filhos marcados com [data-reveal] ao entrar na tela.
 * - .reveal-line > span sobem por máscara
 * - [data-reveal="device"] entra em 3D
 * - demais: fade + leve subida
 * Sem JS ou com movimento reduzido, tudo já está visível.
 */
export function Reveal({ children, className, as: Tag = "div", id, labelledBy }: { children: ReactNode; className?: string; as?: "div" | "section" | "article"; id?: string; labelledBy?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  // Todas as variantes são elementos de bloco; o tipo de div serve para a ref.
  const Comp = Tag as "div";
  const { reduced, ready } = useMotion();

  useIso(() => {
    if (!ready || reduced || !ref.current) return;
    const el = ref.current;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      const lines = el.querySelectorAll(".reveal-line > span");
      const device = el.querySelectorAll('[data-reveal="device"]');
      const items = el.querySelectorAll('[data-reveal="fade"]');
      if (device.length) tl.from(device, { y: 48, rotateX: 14, opacity: 0, duration: 0.8, ease: "power3.out" }, 0);
      if (lines.length) tl.from(lines, { yPercent: 110, duration: 0.6, ease: "expo.out", stagger: 0.05 }, 0);
      if (items.length) tl.from(items, { y: 16, opacity: 0, duration: 0.5, ease: "power3.out", stagger: 0.04 }, 0.05);
    }, el);
    return () => ctx.revert();
  }, [ready, reduced]);

  return (
    <Comp ref={ref} className={className} id={id} aria-labelledby={labelledBy}>
      {children}
    </Comp>
  );
}
