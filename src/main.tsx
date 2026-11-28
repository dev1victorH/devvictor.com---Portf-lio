import "@fontsource-variable/sora/wght.css";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "./styles/index.css";
import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router";
import App from "./App";

const root = document.getElementById("root")!;
const preview = import.meta.env.MODE === "preview";

const app = (
  <StrictMode>
    {preview ? (
      <HashRouter>
        <App />
      </HashRouter>
    ) : (
      <BrowserRouter>
        <App />
      </BrowserRouter>
    )}
  </StrictMode>
);

if (root.hasChildNodes() && !preview) hydrateRoot(root, app);
else createRoot(root).render(app);

// Cloudflare Web Analytics: sem cookies, só em produção e só com token configurado.
const cfToken = import.meta.env.VITE_CF_ANALYTICS_TOKEN as string | undefined;
if (import.meta.env.PROD && !preview && cfToken) {
  const s = document.createElement("script");
  s.defer = true;
  s.src = "https://static.cloudflareinsights.com/beacon.min.js";
  s.dataset.cfBeacon = JSON.stringify({ token: cfToken });
  document.body.appendChild(s);
}
