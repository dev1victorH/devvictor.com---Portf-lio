import { useEffect, useRef } from "react";
import { useMotion } from "../lib/motion";
import { hasFastWebGL } from "../lib/webgl";

/**
 * Fundo vivo: névoa azul-noite + aurora (feixes âmbar e azul) + luz âmbar + estrelas e estrela cadente,
 * em um único fragment shader (WebGL1). A aurora ondula com o tempo e desliza com a rolagem.
 * - Sem bibliotecas (~3 KB). Renderiza em resolução reduzida e a ~40 fps; pausa com a aba oculta.
 * - A luz segue o mouse (desktop) e muda de posição/cor conforme a seção visível ("cena").
 * - Desligado com "reduzir movimento" ou sem WebGL: fica o gradiente estático do CSS.
 */

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform vec2 L;uniform float warm;uniform float cool;uniform float sc;uniform float aur;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r;float ar=r.x/r.y;vec2 p=vec2(uv.x*ar,uv.y);
 vec3 col=vec3(.020,.031,.067);
 float f1=fbm(p*1.5+vec2(t*.018,-t*.012)+vec2(0.,sc*.12));
 float f2=fbm(p*3.1-vec2(t*.028,0.)+f1*1.4);
 col+=vec3(.035,.06,.15)*smoothstep(.35,.95,f1)*1.3;
 col+=vec3(.04,.11,.17)*cool*smoothstep(.65,0.,uv.y)*f2;
 vec2 lp=L+(m-.5)*vec2(.14,.1);vec2 d=uv-lp;d.x*=ar;
 float g=exp(-dot(d,d)*3.)*(.35+.55*f2);
 col+=vec3(1.,.62,.3)*g*warm*.55;
 vec2 gp=(p+vec2(0.,sc*.04))*58.;vec2 id=floor(gp);vec2 fr=fract(gp)-.5;float s=h(id);
 if(s>.962){vec2 o=(vec2(h(id+1.3),h(id+7.1))-.5)*.6;
  float b=smoothstep(.13,0.,length(fr-o))*(.45+.55*sin(t*(1.+s*2.)+s*80.));col+=vec3(.82,.88,1.)*b*.75;}
 float cyc=floor(t/9.);float lt=t-cyc*9.;
 if(lt<1.1){vec2 st=vec2(.35+.6*h(vec2(cyc,2.)),.65+.3*h(vec2(cyc,5.)));st.x*=ar;
  vec2 dir=normalize(vec2(-.85,-.42));vec2 hd=st+dir*lt*.55;vec2 tl=hd-dir*.16;
  vec2 pa=p-tl;float k=clamp(dot(pa,dir)/.16,0.,1.);float dl=length(pa-dir*.16*k);
  col+=vec3(1.,.9,.78)*smoothstep(.004,0.,dl)*k*(1.-lt/1.1);}
 // aurora: cortinas verticais com raios finos, deslocadas pela rolagem
 float ph=sc*.35;
 float w1=fbm(vec2(p.x*.9+t*.025+ph,t*.015));
 float c1=pow(.5+.5*sin((p.x+w1*1.6)*3.2+ph*2.),5.);
 float w2=fbm(vec2(p.x*1.3-t*.02-ph*.7,4.+t*.012));
 float c2=pow(.5+.5*sin((p.x+w2*1.4)*4.6-ph*1.5+2.1),6.);
 float ray=.55+.45*n(vec2(p.x*46.+w1*8.,uv.y*1.5-t*.08));
 float vy=smoothstep(.08,.7,uv.y)*smoothstep(1.15,.55,uv.y);
 vec3 a1=mix(vec3(.95,.48,.2),vec3(1.,.74,.45),uv.y);
 vec3 a2=mix(vec3(.08,.32,.62),vec3(.25,.7,.9),uv.y);
 col+=(a1*c1*warm*.45+a2*c2*cool*1.1)*ray*vy*aur*.5;
 col*=1.-.38*length(uv-.5);
 col+=(h(gl_FragCoord.xy+t)-.5)/255.;
 gl_FragColor=vec4(col,1.);
}`;

type Scene = { L: [number, number]; warm: number; cool: number; aur: number };
const SCENES: Record<string, Scene> = {
  hero: { L: [0.24, 0.72], warm: 1.0, cool: 0.6, aur: 1.0 },
  projetos: { L: [0.82, 0.62], warm: 0.85, cool: 0.4, aur: 0.55 },
  sobre: { L: [0.2, 0.5], warm: 0.95, cool: 0.3, aur: 0.7 },
  habilidades: { L: [0.78, 0.32], warm: 0.6, cool: 0.85, aur: 0.85 },
  trajetoria: { L: [0.3, 0.25], warm: 0.6, cool: 0.55, aur: 0.6 },
  contato: { L: [0.5, 0.42], warm: 1.35, cool: 0.3, aur: 1.1 },
};
const DEFAULT: Scene = { L: [0.72, 0.8], warm: 0.75, cool: 0.55, aur: 0.6 };
const IDS = Object.keys(SCENES);

function currentScene(): Scene {
  const mid = window.innerHeight / 2;
  for (const id of IDS) {
    const el = id === "hero" ? document.querySelector(".hero") : document.getElementById(id);
    if (!el) continue;
    const b = el.getBoundingClientRect();
    if (b.top <= mid && b.bottom >= mid) return SCENES[id]!;
  }
  return DEFAULT;
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { reduced, ready } = useMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!ready || reduced || !canvas || !hasFastWebGL()) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, powerPreference: "low-power" });
    if (!gl) return;
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uR = u("r"), uT = u("t"), uM = u("m"), uL = u("L"), uW = u("warm"), uC = u("cool"), uS = u("sc"), uA = u("aur");

    const fine = window.matchMedia("(pointer: fine)").matches;
    // Névoa é suave: não precisa de muitos pixels. Em telas grandes, limita a ~0,55 MP (o shader roda por pixel).
    const base = Math.min(window.devicePixelRatio || 1, 1.5) * (fine ? 0.6 : 0.5);
    const scale = Math.min(base, Math.sqrt(550_000 / Math.max(1, window.innerWidth * window.innerHeight)));
    const resize = () => {
      canvas.width = Math.max(1, Math.round(window.innerWidth * scale));
      canvas.height = Math.max(1, Math.round(window.innerHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uR, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    const target = { mx: 0.5, my: 0.5 };
    const cur = { mx: 0.5, my: 0.5, Lx: DEFAULT.L[0], Ly: DEFAULT.L[1], warm: DEFAULT.warm, cool: DEFAULT.cool, aur: DEFAULT.aur };
    const onMove = (e: PointerEvent) => {
      target.mx = e.clientX / window.innerWidth;
      target.my = 1 - e.clientY / window.innerHeight;
    };
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let last = 0;
    let frame = 0;
    let scene = currentScene();
    const start = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 24) return; // ~40 fps é suficiente para uma névoa lenta
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (frame++ % 8 === 0) scene = currentScene();
      const t = (now - start) / 1000;
      if (!fine) {
        target.mx = 0.5 + Math.sin(t * 0.13) * 0.25;
        target.my = 0.5 + Math.cos(t * 0.11) * 0.2;
      }
      const k = 1 - Math.exp(-dt * 3);
      const ks = 1 - Math.exp(-dt * 1.2);
      cur.mx += (target.mx - cur.mx) * k;
      cur.my += (target.my - cur.my) * k;
      cur.Lx += (scene.L[0] - cur.Lx) * ks;
      cur.Ly += (scene.L[1] - cur.Ly) * ks;
      cur.warm += (scene.warm - cur.warm) * ks;
      cur.cool += (scene.cool - cur.cool) * ks;
      cur.aur += (scene.aur - cur.aur) * ks;
      gl.uniform1f(uT, t);
      gl.uniform2f(uM, cur.mx, cur.my);
      gl.uniform2f(uL, cur.Lx, cur.Ly);
      gl.uniform1f(uW, cur.warm);
      gl.uniform1f(uC, cur.cool);
      gl.uniform1f(uA, cur.aur);
      gl.uniform1f(uS, window.scrollY / window.innerHeight);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    document.addEventListener("visibilitychange", onVis);
    document.documentElement.dataset.backdrop = "on";
    canvas.classList.add("on");

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      delete document.documentElement.dataset.backdrop;
      canvas.classList.remove("on");
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [ready, reduced]);

  return <canvas ref={ref} className="backdrop" aria-hidden="true" />;
}
