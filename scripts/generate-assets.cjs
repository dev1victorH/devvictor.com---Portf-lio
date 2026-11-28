// Gera imagens estáticas (prévia social, ícones, granulação). Rodar só quando mudar o visual:
//   node scripts/generate-assets.cjs
const { chromium } = require("playwright");
const path = require("node:path");
const fs = require("node:fs");
const pub = path.join(__dirname, "..", "public");
const font = (pkg, file) => "data:font/woff2;base64," + fs.readFileSync(path.join(__dirname, "..", "node_modules", "@fontsource-variable", pkg, "files", file)).toString("base64");

(async () => {
  const b = await chromium.launch();
  const sora = font("sora", "sora-latin-wght-normal.woff2");
  const mono = font("jetbrains-mono", "jetbrains-mono-latin-wght-normal.woff2");
  const css = `@font-face{font-family:S;src:url(${sora})}@font-face{font-family:M;src:url(${mono})}*{margin:0;box-sizing:border-box}`;

  for (const [lang, kicker, badge, tag] of [
    ["pt", "ENGENHARIA DE SOFTWARE · 6º PERÍODO", "DISPONÍVEL PARA ESTÁGIO", "Construo produtos reais, do banco de dados ao deploy."],
    ["en", "SOFTWARE ENGINEERING · 6TH SEMESTER", "OPEN TO INTERNSHIPS", "I build real products, from the database to the deploy."],
  ]) {
    const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
    await p.setContent(`<style>${css}
      body{width:1200px;height:630px;background:radial-gradient(120% 90% at 50% 120%,#0d1530 0%,#050811 62%);color:#eef1f8;font-family:S;position:relative;overflow:hidden}
      .l{position:absolute;top:-30%;left:-12%;width:70%;height:160%;background:radial-gradient(closest-side,rgba(255,180,106,.32),transparent)}
      .lb{position:absolute;left:0;right:0;height:42px;background:#000}.t{top:0}.b{bottom:0}
      .c{position:absolute;left:84px;top:150px}
      .k{font:500 18px M;letter-spacing:.16em;color:#ffb46a}
      .n{font-weight:800;font-size:118px;letter-spacing:-.04em;line-height:1;margin:22px 0 22px}
      .g{font-size:26px;color:#8d97b3}
      .bd{position:absolute;right:64px;top:70px;font:500 16px M;letter-spacing:.08em;color:#eef1f8;border:1.5px solid rgba(110,231,176,.55);background:rgba(110,231,176,.08);padding:12px 18px;border-radius:99px;display:flex;gap:10px;align-items:center}
      .bd i{width:10px;height:10px;border-radius:50%;background:#6ee7b0}
      .u{position:absolute;left:84px;bottom:70px;font:400 18px M;color:#8d97b3;letter-spacing:.06em}
      .tc{position:absolute;right:64px;bottom:70px;font:400 18px M;color:#8d97b3;letter-spacing:.1em}
    </style><div class="l"></div><div class="lb t"></div><div class="lb b"></div>
    <div class="bd"><i></i>${badge}</div>
    <div class="c"><div class="k">${kicker}</div><div class="n">Victor Almeida</div><div class="g">${tag}</div></div>
    <div class="u">devvictor.com</div><div class="tc">00:00:00:01</div>`);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(pub, lang === "pt" ? "og.png" : "og-en.png") });
    await p.close();
  }

  // ícones do app: o mesmo "V" com cursor do favicon, ocupando o quadrado inteiro (iOS/Android arredondam sozinhos)
  const mark = fs.readFileSync(path.join(pub, "favicon.svg"), "utf8").replace(/<rect width="64" height="64" rx="16"/, '<rect width="64" height="64" rx="0"').replace(/<rect x="\.5"[^>]*\/>/, "");
  for (const size of [180, 192, 512]) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<style>*{margin:0}body{width:${size}px;height:${size}px;background:#0b1122}svg{display:block;width:${size}px;height:${size}px}</style>${mark}`);
    await p.waitForTimeout(100);
    await p.screenshot({ path: path.join(pub, size === 180 ? "apple-touch-icon.png" : `icon-${size}.png`) });
    await p.close();
  }

  const p = await b.newPage({ viewport: { width: 128, height: 128 } });
  await p.setContent("<canvas id=c width=128 height=128></canvas>");
  const data = await p.evaluate(() => {
    const c = document.getElementById("c");
    const x = c.getContext("2d");
    const img = x.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return c.toDataURL("image/webp", 0.6);
  });
  fs.writeFileSync(path.join(__dirname, "..", "src", "assets", "grain.webp"), Buffer.from(data.split(",")[1], "base64"));
  await b.close();
  console.log("assets ok");
})();
