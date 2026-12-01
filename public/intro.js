// Abertura de cena: decide ANTES da primeira pintura se a abertura roda (só na home, 1x por sessão,
// nunca com "reduzir movimento"). Arquivo externo porque a CSP não permite script inline.
try {
  var p = location.pathname;
  var home = p === "/" || p === "/en" || p === "/en/";
  var off = matchMedia("(prefers-reduced-motion: reduce)").matches || localStorage.getItem("devvictor:motion") === "off";
  if (home && !off && !sessionStorage.getItem("devvictor:intro")) {
    document.documentElement.setAttribute("data-intro", "on");
    sessionStorage.setItem("devvictor:intro", "1");
  }
} catch (e) {
  /* sem armazenamento: sem abertura */
}
