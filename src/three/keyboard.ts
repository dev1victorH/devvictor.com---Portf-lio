import {
  ACESFilmicToneMapping, AmbientLight, CanvasTexture, Color, DirectionalLight, Group, Mesh, MeshPhysicalMaterial,
  MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, PointLight, Raycaster, Scene, SRGBColorSpace, Vector2, WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { TechKey } from "../lib/techKeys";
import { ICONS } from "./icons";

/**
 * Teclado 3D de habilidades: cada tecla é uma tecnologia.
 * Passar o mouse levanta a tecla; clicar (ou digitar a inicial no teclado físico) aperta e seleciona.
 * A inclinação acompanha a rolagem da seção e, de leve, o mouse.
 */
export type KeyboardOptions = {
  keys: TechKey[];
  onSelect: (index: number) => void;
  getProgress: () => number; // 0..1 enquanto a seção atravessa a tela
};

const COLS = 5;
const PITCH = 1.0;
const ROW_OFFSET = [0, 0.26, 0.52, 0.14, 0.4];
const KEY = 0.94;
const KEY_H = 0.62;

/** Cor da tecla: cor da marca; marcas quase pretas viram grafite para ainda ler como tecla colorida. */
const MONO_COLORS: Record<string, string> = { "tanstack start": "#e8833a", lovable: "#f2617a", "vs code": "#0a7acc", scrum: "#009fda" };
function capColor(k: TechKey) {
  const hex = ICONS[k.id]?.hex;
  if (!hex) return MONO_COLORS[k.id] ?? "#ffb46a";
  const n = parseInt(hex, 16);
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  return lum < 0.12 ? "#2b3140" : `#${hex}`;
}
function glyphColor(cap: string) {
  const n = parseInt(cap.slice(1), 16);
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  return lum > 0.62 ? "#15161a" : "#ffffff";
}

function keyTexture(k: TechKey, cap: string, aniso: number) {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const x = c.getContext("2d")!;
  x.fillStyle = cap;
  x.fillRect(0, 0, S, S);
  // tampo levemente côncavo: centro mais claro, bordas mais escuras
  const rg = x.createRadialGradient(S * 0.45, S * 0.4, 8, S / 2, S / 2, S * 0.72);
  rg.addColorStop(0, "rgba(255,255,255,0.16)");
  rg.addColorStop(0.6, "rgba(255,255,255,0)");
  rg.addColorStop(1, "rgba(0,0,0,0.22)");
  x.fillStyle = rg;
  x.fillRect(0, 0, S, S);
  const ink = glyphColor(cap);
  const icon = ICONS[k.id];
  if (icon) {
    const p = new Path2D(icon.path);
    x.save();
    x.translate(S / 2 - 62, S / 2 - 62);
    x.scale(124 / 24, 124 / 24);
    x.fillStyle = ink;
    x.globalAlpha = 0.96;
    x.fill(p);
    x.restore();
  } else {
    x.fillStyle = ink;
    x.font = `800 ${k.mono.length > 2 ? 78 : 96}px "Sora Variable", sans-serif`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(k.mono, S / 2, S / 2 + 4);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

/** Tecla esculpida: topo menor que a base, como um keycap de verdade. */
function capGeometry() {
  const g = new RoundedBoxGeometry(KEY, KEY_H, KEY, 4, 0.14);
  const pos = g.attributes.position!;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = (y + KEY_H / 2) / KEY_H; // 0 base → 1 topo
    const f = 1 - 0.2 * t;
    pos.setX(i, pos.getX(i) * f);
    pos.setZ(i, pos.getZ(i) * f);
  }
  g.computeVertexNormals();
  return g;
}

export function mountKeyboard(container: HTMLElement, opts: KeyboardOptions) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.matchMedia("(pointer: coarse)").matches ? 1.5 : 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.35;

  const camera = new PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.set(0, 8.8, 7.4);
  camera.lookAt(0, 0, 0.1);

  scene.add(new AmbientLight(new Color("#6b82c4"), 0.55));
  const key = new DirectionalLight(new Color("#ffffff"), 1.5);
  key.position.set(-5, 8, 5);
  scene.add(key);
  const warm = new PointLight(new Color("#ffb46a"), 30, 14, 2);
  warm.position.set(4, 2.5, -2);
  scene.add(warm);

  const board = new Group();
  scene.add(board);
  const rows = Math.ceil(opts.keys.length / COLS);
  const width = COLS * PITCH + 0.6 + Math.max(...ROW_OFFSET);
  const depth = rows * PITCH + 0.5;
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const keyGeo = capGeometry();
  type K = { mesh: Mesh; top: MeshPhysicalMaterial; restY: number; y: number; vy: number; press: number; glow: number };
  const keys: K[] = opts.keys.map((k, i) => {
    const r = Math.floor(i / COLS), c = i % COLS;
    const cap = capColor(k);
    const top = new MeshPhysicalMaterial({ map: keyTexture(k, cap, aniso), roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25, emissive: new Color("#ffffff"), emissiveIntensity: 0 });
    const side = new MeshPhysicalMaterial({ color: new Color(cap).multiplyScalar(0.78), roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.3 });
    const mesh = new Mesh(keyGeo, [side, side, top, side, side, side]);
    const x = -width / 2 + 0.3 + KEY / 2 + c * PITCH + (ROW_OFFSET[r % ROW_OFFSET.length] ?? 0);
    const z = -depth / 2 + 0.25 + KEY / 2 + r * PITCH;
    mesh.position.set(x, KEY_H / 2, z);
    mesh.userData.index = i;
    board.add(mesh);
    return { mesh, top, restY: KEY_H / 2, y: KEY_H / 2, vy: 0, press: 0, glow: 0 };
  });

  let selected = -1;
  let hovered = -1;
  const press = (i: number) => {
    const k = keys[i];
    if (!k) return;
    k.press = 1;
    selected = i;
    opts.onSelect(i);
  };

  // ---------- Interação ----------
  const ray = new Raycaster();
  const ndc = new Vector2(-9, -9);
  const mouse = { x: 0, y: 0 };
  const pick = (e: PointerEvent) => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    mouse.x = ndc.x;
    mouse.y = ndc.y;
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(keys.map((k) => k.mesh), false)[0];
    return hit ? (hit.object.userData.index as number) : -1;
  };
  const onMove = (e: PointerEvent) => {
    hovered = pick(e);
    container.classList.toggle("hover", hovered >= 0);
  };
  const onLeave = () => {
    hovered = -1;
    mouse.x = 0;
    mouse.y = 0;
    container.classList.remove("hover");
  };
  const onDown = (e: PointerEvent) => {
    const i = pick(e);
    if (i >= 0) press(i);
  };
  renderer.domElement.addEventListener("pointermove", onMove);
  renderer.domElement.addEventListener("pointerleave", onLeave);
  renderer.domElement.addEventListener("pointerdown", onDown);

  // Teclado físico: a inicial aperta a tecnologia correspondente (repetir alterna entre as que começam igual)
  let visible = false;
  const onKey = (e: KeyboardEvent) => {
    if (!visible || e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
    const el = document.activeElement;
    if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || (el as HTMLElement).isContentEditable)) return;
    const ch = e.key.toLowerCase();
    const matches = opts.keys.map((k, i) => (k.name.toLowerCase().startsWith(ch) ? i : -1)).filter((i) => i >= 0);
    if (matches.length === 0) return;
    const next = matches[(matches.indexOf(selected) + 1) % matches.length]!;
    press(next);
  };
  window.addEventListener("keydown", onKey);

  // ---------- Tamanho / loop ----------
  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / Math.max(h, 1);
    // telas estreitas (celular): afasta a câmera para o teclado inteiro caber
    const k = camera.aspect < 1.25 ? Math.pow(1.25 / camera.aspect, 0.85) : 1;
    camera.position.set(0, 8.8 * k, 7.4 * k);
    camera.lookAt(0, 0, 0.1);
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; }, { threshold: 0.05 });
  io.observe(container);

  // Aquecimento: compila os shaders e envia as texturas agora (montagem acontece em tempo ocioso),
  // e não no primeiro quadro visível, que travava a rolagem ao chegar em Habilidades (~140 ms medidos).
  renderer.compile(scene, camera);
  renderer.render(scene, camera);

  let raf = 0;
  let last = performance.now();
  const rot = { x: 0, y: 0, z: 0 };
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible || document.hidden) return;
    const p = opts.getProgress();
    // entra inclinado e girado; assenta no meio da seção
    const ease = 1 - Math.pow(1 - Math.min(1, p * 1.6), 3);
    const tx = (1 - ease) * 0.55 + mouse.y * -0.06;
    const ty = (1 - ease) * -0.9 + 0.62 + mouse.x * 0.1;
    const tz = (1 - ease) * 0.18;
    const k = 1 - Math.exp(-dt * 5);
    rot.x += (tx - rot.x) * k;
    rot.y += (ty - rot.y) * k;
    rot.z += (tz - rot.z) * k;
    board.rotation.set(rot.x, rot.y, rot.z);
    board.position.y = (1 - ease) * -1.2;

    keys.forEach((kk, i) => {
      const lift = i === hovered ? 0.1 : 0;
      const held = i === selected ? -0.07 : 0;
      kk.press = Math.max(0, kk.press - dt * 5);
      const target = kk.restY + lift + held - kk.press * 0.22;
      // mola: tecla volta com um pequeno "quique"
      kk.vy += (target - kk.y) * 260 * dt - kk.vy * 18 * dt;
      kk.y += kk.vy * dt;
      kk.mesh.position.y = kk.y;
      const g = i === selected ? 0.55 : i === hovered ? 0.22 : 0;
      kk.glow += (g - kk.glow) * (1 - Math.exp(-dt * 10));
      kk.top.emissiveIntensity = kk.glow * 0.22;
    });
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);

  return {
    select(i: number) {
      if (i === selected) return;
      selected = i;
      const k = keys[i];
      if (k) k.press = 0.7;
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("keydown", onKey);
      renderer.domElement.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerleave", onLeave);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      scene.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        for (const mat of mats) {
          (mat as MeshStandardMaterial).map?.dispose();
          mat.dispose();
        }
      });
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
