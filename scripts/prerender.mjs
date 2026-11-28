// Pré-renderiza cada rota em HTML estático (SSG) e gera sitemap.xml e robots.txt.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const SITE = "https://devvictor.com";

const template = await readFile(join(dist, "index.html"), "utf8");
const { render, allRoutes } = await import(pathToFileURL(join(root, "dist-server", "entry-server.js")).href);

const page = (url) => {
  const { html, head, lang } = render(url);
  return template
    .replace('<html lang="pt-BR">', `<html lang="${lang}">`)
    .replace("<!--app-head-->", head)
    .replace("<!--app-html-->", html);
};

const routes = allRoutes();
for (const url of routes) {
  const file = url === "/" ? join(dist, "index.html") : join(dist, url.slice(1), "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, page(url));
  console.log("prerender", url);
}
await writeFile(join(dist, "404.html"), page("/404"));
console.log("prerender /404");

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;
await writeFile(join(dist, "sitemap.xml"), sitemap);
await writeFile(join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
await rm(join(root, "dist-server"), { recursive: true, force: true });
console.log("sitemap.xml + robots.txt ok");
