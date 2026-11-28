import type { ReactNode } from "react";

export function Phone({ children, className = "", xray = false }: { children: ReactNode; className?: string; xray?: boolean }) {
  return (
    <div className={`phone ${xray ? "xray" : ""} ${className}`}>
      <div className="phone-screen">{children}</div>
    </div>
  );
}

export function Browser({ url, children, className = "" }: { url: string; children: ReactNode; className?: string }) {
  return (
    <div className={`browser ${className}`}>
      <div className="browser-bar" aria-hidden="true">
        <span className="dots">
          <i />
          <i />
          <i />
        </span>
        <span className="url">{url}</span>
      </div>
      <div className="browser-view">{children}</div>
    </div>
  );
}

/** Representação do site institucional até o print real entrar. */
export function MiniSite() {
  return (
    <div className="mini" aria-hidden="true">
      <div className="mini-nav">
        <span>Paulo e Sonely</span>
        <span>Serviços · Galeria · Agendar</span>
      </div>
      <div className="mini-hero">
        <b>
          Barbearia
          <br />
          <em>Paulo e Sonely</em>
        </b>
        <span>Agendar pelo WhatsApp</span>
      </div>
      <div className="mini-cards">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}
