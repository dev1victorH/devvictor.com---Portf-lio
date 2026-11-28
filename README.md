# devvictor.com

Portfolio de **Victor Almeida**, estudante de Engenharia de Software disponível para estágio.
Cena de abertura cinematográfica guiada pelo scroll, projetos reais com demo interativa e estudos de caso, em português e inglês.

## Stack

- **React 19 + TypeScript estrito** (sem `any`), **Vite** e **Tailwind CSS 4**
- **GSAP + ScrollTrigger** para as cenas e **Lenis** para rolagem suave (desligados com "reduzir movimento")
- **Pré-renderização estática (SSG)** de todas as rotas: HTML pronto para buscadores e para a prévia no LinkedIn/WhatsApp
- **Zod** valida todo o conteúdo; **Vitest** testa conteúdo, rotas, demo e paleta de comandos
- **cmdk** na paleta de comandos (`Ctrl/Cmd + K`), carregada só quando aberta
- Sem backend, sem cookies, sem formulários

## Estrutura

```
src/
  content/        textos PT/EN, projetos e schemas Zod (edite aqui, não nos componentes)
  components/     Hero (cena de abertura), BookingDemo (demo + Modo Raio-X), ArchitectureDiagram, ...
  pages/          Home, CaseStudy, NotFound
  lib/            rotas, cabeçalho/SEO, movimento, lógica pura da demo e da paleta
scripts/
  prerender.mjs   gera o HTML de cada rota, sitemap.xml e robots.txt
  generate-assets.cjs  gera a prévia social (og.png), ícones e a textura de granulação
tests/            testes Vitest
```

## Rodar localmente

```bash
npm install
npm run dev          # desenvolvimento
npm run build        # build de produção com pré-renderização em dist/
npm run preview      # serve o dist/
npm test             # testes
npm run lint && npm run typecheck
```

## Decisões

- **Desempenho:** só `transform` e `opacity` são animados; a cena com pin roda apenas em telas ≥ 768px. No celular, a rolagem é natural. A paleta de comandos é um chunk separado.
- **Acessibilidade:** respeita `prefers-reduced-motion` e tem um botão para desligar animações (salvo no navegador). Texto real sempre no HTML, foco visível, link "pular para o conteúdo", demo operável por teclado.
- **Conteúdo honesto:** métricas, depoimento, link ao vivo e galeria só aparecem quando preenchidos em `src/content/projects.ts`. Nada é inventado.
- **Privacidade:** sem cookies. Analytics opcional via Cloudflare Web Analytics (`VITE_CF_ANALYTICS_TOKEN`, veja `.env.example`).

## Deploy

Qualquer hospedagem estática serve a pasta `dist/` (Cloudflare Pages, Netlify, Vercel). Configuração sugerida:

- Comando de build: `npm run build`, pasta de saída: `dist`
- `public/_headers` já traz cabeçalhos de segurança (CSP, nosniff, referrer) no formato do Cloudflare Pages/Netlify
- `404.html` é gerado para rotas inexistentes

## Pendências de conteúdo

- Foto em `public/victor.webp` (e preencher `PHOTO` em `src/components/Sections.tsx`)
- Depoimento, métricas, desafios e prints em `src/content/projects.ts`
- `liveUrl` do app quando o domínio novo existir
- Currículo em inglês em `public/Victor_Almeida_Resume.pdf`
