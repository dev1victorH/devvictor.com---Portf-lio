import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Project } from "../content/schema";
import { gsap } from "../lib/gsap";
import { useLocale } from "../lib/i18n";
import { useMotion } from "../lib/motion";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const W = 170;
const H = 54;

/** Diagrama de arquitetura em SVG: desenha no scroll, filtra fluxos, mostra detalhes do nó. */
export function ArchitectureDiagram({ project }: { project: Project }) {
  const { locale, t } = useLocale();
  const { reduced, ready } = useMotion();
  const { nodes, edges, flows } = project.diagram;
  const [flow, setFlow] = useState<string | null>(null);
  const [sel, setSel] = useState<string>(nodes[0]!.id);
  const ref = useRef<SVGSVGElement>(null);

  const active = useMemo(() => new Set(flow ? flows.find((f) => f.id === flow)?.nodes : nodes.map((n) => n.id)), [flow, flows, nodes]);
  const byId = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);
  const selected = byId[sel] ?? nodes[0]!;

  useIso(() => {
    if (!ready || reduced || !ref.current) return;
    const el = ref.current;
    let io: IntersectionObserver | undefined;
    const ctx = gsap.context(() => {
      const paths = el.querySelectorAll<SVGPathElement>(".edge");
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
      const tl = gsap.timeline({ paused: true });
      tl.from(".node", { opacity: 0, y: 12, duration: 0.5, stagger: 0.06, ease: "power3.out" }).to(
        paths,
        { strokeDashoffset: 0, duration: 0.9, stagger: 0.05, ease: "power2.inOut", onComplete: () => paths.forEach((p) => gsap.set(p, { strokeDasharray: "none" })) },
        0.3,
      );
      // IntersectionObserver em vez de ScrollTrigger: independe do cálculo de posição do pin
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            tl.play();
            io?.disconnect();
          }
        },
        { threshold: 0.25 },
      );
      io.observe(el);
    }, el);
    return () => {
      io?.disconnect();
      ctx.revert();
    };
  }, [ready, reduced]);

  const path = (a: string, b: string) => {
    const A = byId[a]!;
    const B = byId[b]!;
    const x1 = A.x + W / 2;
    const y1 = A.y + H / 2;
    const x2 = B.x + W / 2;
    const y2 = B.y + H / 2;
    const mx = (x1 + x2) / 2;
    return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
  };

  return (
    <div className="arch">
      <div className="arch-flows" role="group" aria-label={t.caseStudy.flowsLabel}>
        <span className="label">{t.caseStudy.flowsLabel}</span>
        <button type="button" className="chip-btn" aria-pressed={flow === null} onClick={() => setFlow(null)}>
          {locale === "pt" ? "Tudo" : "All"}
        </button>
        {flows.map((f) => (
          <button key={f.id} type="button" className="chip-btn" aria-pressed={flow === f.id} onClick={() => setFlow(f.id)}>
            {f.label[locale]}
          </button>
        ))}
      </div>
      <div className="arch-body">
        <div className="arch-svg-wrap">
          <svg ref={ref} viewBox="0 0 900 470" role="group" aria-label={t.caseStudy.architecture}>
            {edges.map(([a, b]) => {
              const on = active.has(a) && active.has(b);
              return <path key={a + b} className={`edge ${flow && on ? "on" : ""} ${flow && !on ? "off" : ""}`} d={path(a, b)} />;
            })}
            {flow &&
              !reduced &&
              edges
                .filter(([a, b]) => active.has(a) && active.has(b))
                .map(([a, b]) => (
                  <circle key={"p" + a + b} r="3.5" className="pulse">
                    <animateMotion dur="2.4s" repeatCount="indefinite" path={path(a, b)} />
                  </circle>
                ))}
            {nodes.map((n) => {
              const on = active.has(n.id);
              return (
                <g key={n.id} transform={`translate(${n.x},${n.y})`}>
                <g
                  className={`node ${flow && on ? "on" : ""} ${flow && !on ? "off" : ""} ${sel === n.id ? "sel" : ""}`}
                  tabIndex={0}
                  role="button"
                  aria-pressed={sel === n.id}
                  aria-label={`${n.label}: ${n.sub[locale]}`}
                  onClick={() => setSel(n.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSel(n.id);
                    }
                  }}
                >
                  <rect width={W} height={H} rx="10" />
                  <text className="t" x="14" y="23">{n.label}</text>
                  <text className="s" x="14" y="40">{n.sub[locale]}</text>
                </g>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="arch-detail" aria-live="polite">
          <span className="sub">{selected.sub[locale]}</span>
          <h4>{selected.label}</h4>
          <p>{selected.detail[locale]}</p>
          <p style={{ fontSize: 12.5, marginTop: "auto" }} className="mono">{t.caseStudy.nodeHint}</p>
        </div>
      </div>
    </div>
  );
}
