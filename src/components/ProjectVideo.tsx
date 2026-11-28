import { useEffect, useRef } from "react";
import { useMotion } from "../lib/motion";
import appPoster from "../assets/app-agendamento-poster.webp";
import appMp4 from "../assets/app-agendamento.mp4";
import appWebm from "../assets/app-agendamento.webm";
import sitePoster from "../assets/site-barbearia-poster.webp";
import siteMp4 from "../assets/site-barbearia.mp4";
import siteWebm from "../assets/site-barbearia.webm";

const SOURCES = {
  site: { poster: sitePoster, mp4: siteMp4, webm: siteWebm, w: 1280, h: 720 },
  app: { poster: appPoster, mp4: appMp4, webm: appWebm, w: 384, h: 756 },
} as const;

/**
 * Gravação real de um projeto (sem som, em loop).
 * Só baixa e toca quando aparece na tela; com "reduzir movimento", fica parado no primeiro quadro.
 */
export function ProjectVideo({ kind, label }: { kind: keyof typeof SOURCES; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const { reduced } = useMotion();
  const src = SOURCES[kind];

  useEffect(() => {
    const v = ref.current;
    if (!v || reduced) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          if (v.preload !== "auto") v.preload = "auto";
          void v.play().catch(() => undefined); // navegador pode recusar; o pôster continua visível
        } else v.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => {
      io.disconnect();
      v.pause();
    };
  }, [reduced]);

  return (
    <video ref={ref} className="project-video" poster={src.poster} muted loop playsInline preload="none" aria-label={label} width={src.w} height={src.h}>
      <source src={src.webm} type="video/webm" />
      <source src={src.mp4} type="video/mp4" />
    </video>
  );
}
