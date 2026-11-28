import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import App from "./App";
import { getHead, headToHtml } from "./lib/head";

export function render(url: string) {
  const html = renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
  const h = getHead(url);
  return { html, head: headToHtml(h), lang: h.lang };
}
export { allRoutes } from "./lib/routes";
