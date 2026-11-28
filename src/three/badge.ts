import {
  ACESFilmicToneMapping, AddEquation, AmbientLight, CustomBlending, OneFactor, ZeroFactor, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color,
  DirectionalLight, DoubleSide, Group, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera,
  Plane, PMREMGenerator, Raycaster, RepeatWrapping, Scene, SRGBColorSpace, TorusGeometry, Vector2, Vector3, WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Crachá 3D pendurado num cordão, com física de corda (Verlet) feita à mão: sem motor de física (wasm).
 * Arrastar com o mouse puxa o crachá; ao soltar ele balança e gira. A rolagem puxa o cordão para cima.
 */
export type BadgeOptions = {
  front: HTMLCanvasElement;
  back: HTMLCanvasElement;
  strapText: string;
  getScroll: () => number; // 0..1
  /** Elementos de texto: quando o crachá passa por trás deles, ele escurece para não atrapalhar a leitura. */
  getObstacles?: () => Element[];
  /** Distância (px) do centro do ponto de pendurar até a borda direita do container. */
  anchorFromRight?: (width: number) => number;
  onReady?: () => void;
};

const SEGMENTS = 11;
const SEG_LEN = 0.2;
const CARD_W = 1.02;
const CARD_H = CARD_W * (1000 / 640);
const CARD_D = 0.025;
const GRAVITY = -9.8;
/** Deslocamento máximo por passo (1/120 s): pode sair da tela num puxão forte, mas volta rápido. */
const MAX_STEP = 0.1;
/** Até onde dá para puxar o crachá a partir da presilha. */
const REACH = (SEGMENTS * SEG_LEN + CARD_H) * 1.7;

type P = { p: Vector3; o: Vector3; pinned?: boolean };

function strapTexture(text: string) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 64;
  const x = c.getContext("2d")!;
  x.fillStyle = "#0a0f1e";
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = "#ffb46a";
  x.fillRect(0, 0, c.width, 4);
  x.fillRect(0, 60, c.width, 4);
  x.font = '600 26px "JetBrains Mono Variable", monospace';
  x.textBaseline = "middle";
  x.fillStyle = "#eef1f8";
  const w = x.measureText(text + "  ·  ").width;
  for (let i = 0; i * w < c.width + w; i++) x.fillText(text + "  ·  ", i * w, 33);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

export function mountBadge(container: HTMLElement, opts: BadgeOptions) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.45;

  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 6.8);

  scene.add(new AmbientLight(new Color("#5b74b8"), 0.5));
  const key = new DirectionalLight(new Color("#ffffff"), 1.6);
  key.position.set(-4, 3, 6);
  scene.add(key);
  const rim = new DirectionalLight(new Color("#ffb46a"), 3.2);
  rim.position.set(5, 2, -3);
  scene.add(rim);

  // ---------- Crachá ----------
  const tex = (c: HTMLCanvasElement) => {
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };
  const faceMat = (c: HTMLCanvasElement) =>
    new MeshPhysicalMaterial({ map: tex(c), roughness: 0.42, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12 });
  const edge = new MeshStandardMaterial({ color: new Color("#1a2240"), roughness: 0.5, metalness: 0.2 });
  const cardGeo = new RoundedBoxGeometry(CARD_W, CARD_H, CARD_D, 3, 0.05);
  const frontMat = faceMat(opts.front);
  const backMat = faceMat(opts.back);
  const card = new Mesh(cardGeo, [edge, edge, edge, edge, frontMat, backMat]);
  const badge = new Group();
  card.position.y = -CARD_H / 2; // origem do grupo = presilha no topo
  badge.add(card);
  // capa de acrílico transparente por cima do cartão (como porta-crachá de evento).
  // Mistura aditiva com cor preta: só os reflexos e o brilho das bordas somam à imagem, e o cartão continua nítido
  // (a "transmission" do three.js deixava o cartão borrado por baixo).
  const sleeveMat = new MeshPhysicalMaterial({
    color: new Color("#0b0f18"), metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02,
    envMapIntensity: 2.6, specularIntensity: 1, transparent: true, depthWrite: false,
    // rgb soma (aditivo); alfa do canvas fica intacto, senão a borda da capa vira um contorno preto sobre a página
    blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor,
    blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
  });
  const SLEEVE_PAD = 0.045;
  const sleeve = new Mesh(new RoundedBoxGeometry(CARD_W + SLEEVE_PAD * 2, CARD_H + SLEEVE_PAD * 2.4, CARD_D + 0.04, 4, 0.07), sleeveMat);
  sleeve.position.y = -CARD_H / 2 + SLEEVE_PAD * 0.2;
  sleeve.renderOrder = 1;
  badge.add(sleeve);
  const metal = new MeshStandardMaterial({ color: new Color("#c9ced8"), roughness: 0.25, metalness: 1 });
  const clip = new Mesh(new RoundedBoxGeometry(0.22, 0.16, 0.06, 2, 0.025), metal);
  clip.position.y = 0.02;
  badge.add(clip);
  const ring = new Mesh(new TorusGeometry(0.07, 0.016, 10, 24), metal);
  ring.position.y = 0.14;
  badge.add(ring);
  scene.add(badge);

  // ---------- Corda (Verlet) ----------
  const anchor = new Vector3(0.2, 2.45, 0);
  const pts: P[] = [];
  for (let i = 0; i <= SEGMENTS; i++) {
    const v = new Vector3(anchor.x, anchor.y - i * SEG_LEN, 0);
    pts.push({ p: v.clone(), o: v.clone(), pinned: i === 0 });
  }
  // ponto de baixo do crachá (define a inclinação)
  const bottom: P = { p: new Vector3(anchor.x, anchor.y - SEGMENTS * SEG_LEN - CARD_H, 0), o: new Vector3() };
  bottom.o.copy(bottom.p);
  // empurrão inicial para entrar balançando
  bottom.o.x += 0.06;
  bottom.o.z -= 0.04;

  // fita do cordão (ribbon)
  const SAMPLES = 48;
  const strapGeo = new BufferGeometry();
  const pos = new Float32Array((SAMPLES + 1) * 2 * 3);
  const uv = new Float32Array((SAMPLES + 1) * 2 * 2);
  const idx: number[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    idx.push(a, b, c, b, d, c);
  }
  for (let i = 0; i <= SAMPLES; i++) {
    uv[i * 4] = (i / SAMPLES) * 3;
    uv[i * 4 + 1] = 0;
    uv[i * 4 + 2] = (i / SAMPLES) * 3;
    uv[i * 4 + 3] = 1;
  }
  strapGeo.setAttribute("position", new BufferAttribute(pos, 3));
  strapGeo.setAttribute("uv", new BufferAttribute(uv, 2));
  strapGeo.setIndex(idx);
  const strapMat = new MeshStandardMaterial({ map: strapTexture(opts.strapText), roughness: 0.7, side: DoubleSide });
  const strap = new Mesh(strapGeo, strapMat);
  strap.frustumCulled = false;
  scene.add(strap);
  const curve = new CatmullRomCurve3(pts.map((q) => q.p), false, "centripetal");
  const tmp = new Vector3(), tan = new Vector3(), side = new Vector3(), Z = new Vector3(0, 0, 1);

  const updateStrap = () => {
    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES;
      curve.getPointAt(u, tmp);
      curve.getTangentAt(u, tan);
      side.crossVectors(tan, Z).normalize().multiplyScalar(0.055);
      pos.set([tmp.x - side.x, tmp.y - side.y, tmp.z - side.z, tmp.x + side.x, tmp.y + side.y, tmp.z + side.z], i * 6);
    }
    strapGeo.attributes.position!.needsUpdate = true;
    strapGeo.computeVertexNormals();
  };

  // ---------- Interação ----------
  const ray = new Raycaster();
  const ndc = new Vector2();
  const dragPlane = new Plane(new Vector3(0, 0, 1), 0);
  const hit = new Vector3();
  let dragging = false;
  const grabOffset = new Vector3();
  const target = new Vector3();
  let yaw = 0, yawV = 0;
  let hovering = false;

  const setNdc = (e: PointerEvent) => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  };
  const onDown = (e: PointerEvent) => {
    setNdc(e);
    if (ray.intersectObject(card, false).length === 0) return;
    dragging = true;
    renderer.domElement.setPointerCapture(e.pointerId);
    ray.ray.intersectPlane(dragPlane, hit);
    grabOffset.copy(bottom.p).sub(hit);
    container.classList.add("grabbing");
  };
  const onMove = (e: PointerEvent) => {
    setNdc(e);
    if (dragging) {
      ray.ray.intersectPlane(dragPlane, hit);
      target.copy(hit).add(grabOffset);
    } else {
      const hits = ray.intersectObject(card, false);
      const h = hits.length > 0;
      if (h !== hovering) {
        hovering = h;
        container.classList.toggle("hover", h);
      }
    }
  };
  const onUp = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    renderer.domElement.releasePointerCapture?.(e.pointerId);
    container.classList.remove("grabbing");
  };
  const onLeave = () => {
    hovering = false;
    container.classList.remove("hover");
  };
  renderer.domElement.addEventListener("pointerleave", onLeave);
  renderer.domElement.addEventListener("pointerdown", onDown);
  renderer.domElement.addEventListener("pointermove", onMove);
  renderer.domElement.addEventListener("pointerup", onUp);
  renderer.domElement.addEventListener("pointercancel", onUp);

  // ---------- Simulação ----------
  const step = (dt: number, t: number) => {
    const s = opts.getScroll();
    anchor.y = 2.45 + s * 6;
    pts[0]!.p.copy(anchor);
    pts[0]!.o.copy(anchor);
    const g = GRAVITY * dt * dt;
    const wind = Math.sin(t * 0.7) * 0.00012 + Math.sin(t * 1.9) * 0.00005;
    const all = [...pts, bottom];
    for (const q of all) {
      if (q.pinned) continue;
      let vx = (q.p.x - q.o.x) * 0.974, vy = (q.p.y - q.o.y) * 0.974, vz = (q.p.z - q.o.z) * 0.97;
      // limita a velocidade: um puxão forte ainda balança, mas o crachá não é arremessado para fora da tela
      const sp = Math.hypot(vx, vy, vz);
      if (sp > MAX_STEP) { const k = MAX_STEP / sp; vx *= k; vy *= k; vz *= k; }
      q.o.copy(q.p);
      q.p.x += vx + wind;
      q.p.y += vy + g;
      q.p.z += vz - q.p.z * 0.002; // volta suave ao plano
    }
    if (dragging) {
      // não deixa arrastar além do comprimento da corda + crachá (com folga), nem acima da presilha
      tmp.subVectors(target, anchor);
      if (tmp.length() > REACH) target.copy(anchor).addScaledVector(tmp.normalize(), REACH);
      target.y = Math.min(target.y, anchor.y + 0.6);
      bottom.p.lerp(target, 0.35);
    }
    for (let it = 0; it < 14; it++) {
      for (let i = 0; i < SEGMENTS; i++) {
        const a = pts[i]!, b = pts[i + 1]!;
        tmp.subVectors(b.p, a.p);
        const d = tmp.length() || 1e-6;
        const diff = (d - SEG_LEN) / d;
        if (a.pinned) b.p.addScaledVector(tmp, -diff);
        else { a.p.addScaledVector(tmp, diff * 0.5); b.p.addScaledVector(tmp, -diff * 0.5); }
      }
      // presilha (último ponto da corda) ↔ base do crachá
      const top = pts[SEGMENTS]!;
      tmp.subVectors(bottom.p, top.p);
      const d = tmp.length() || 1e-6;
      const diff = (d - CARD_H) / d;
      const wTop = dragging ? 0.85 : 0.25; // crachá "pesa" mais que a corda
      top.p.addScaledVector(tmp, diff * wTop);
      bottom.p.addScaledVector(tmp, -diff * (1 - wTop));
      if (dragging) bottom.p.lerp(target, 0.2);
    }
    // giro em torno do próprio eixo: reage ao movimento lateral
    const lateral = (bottom.p.x - bottom.o.x) / Math.max(dt, 1e-3);
    yawV += (-yaw * 9 - yawV * 1.6 + lateral * 2.2) * dt;
    yaw += yawV * dt;
  };

  const basis = new Matrix4();
  const up = new Vector3(), right = new Vector3(), fwd = new Vector3();
  const place = () => {
    const top = pts[SEGMENTS]!;
    up.subVectors(top.p, bottom.p).normalize();
    right.crossVectors(up, Z).normalize();
    fwd.crossVectors(right, up).normalize();
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const r2 = right.clone().multiplyScalar(c).addScaledVector(fwd, -s);
    const f2 = fwd.clone().multiplyScalar(c).addScaledVector(right, s);
    basis.makeBasis(r2, up, f2);
    badge.quaternion.setFromRotationMatrix(basis);
    badge.position.copy(top.p);
  };

  // ---------- Escurecer atrás do texto ----------
  const corner = new Vector3();
  const range = document.createRange();
  let dim = 1;
  let dimTick = 0;
  let overlapping = false;
  const textRects = () =>
    (opts.getObstacles?.() ?? []).map((el) => {
      range.selectNodeContents(el);
      return range.getBoundingClientRect(); // caixa do texto em si, não do bloco inteiro
    });
  const cardOverText = () => {
    const r = renderer.domElement.getBoundingClientRect();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [cx, cy] of [[-1, 0], [1, 0], [-1, -1], [1, -1]] as const) {
      corner.set((cx * CARD_W) / 2, cy * CARD_H, 0);
      badge.localToWorld(corner).project(camera);
      const px = r.left + ((corner.x + 1) / 2) * r.width;
      const py = r.top + ((1 - corner.y) / 2) * r.height;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    }
    // encolhe um pouco a caixa do crachá: encostar de leve na palavra não escurece
    const m = (x1 - x0) * 0.12;
    return textRects().some((t) => t.width > 0 && x0 + m < t.right && x1 - m > t.left && y0 + m < t.bottom && y1 - m > t.top);
  };
  const updateDim = (dt: number) => {
    if (!opts.getObstacles) return;
    if ((dimTick = (dimTick + 1) % 4) === 0) overlapping = cardOverText(); // mede a cada 4 quadros
    const target = overlapping ? 0.32 : 1;
    if (Math.abs(target - dim) < 0.002) return;
    dim += (target - dim) * Math.min(1, dt * 6);
    for (const mat of [frontMat, backMat]) {
      mat.color.setScalar(dim);
      mat.envMapIntensity = dim;
      mat.clearcoat = dim;
    }
    strapMat.color.setScalar(0.4 + dim * 0.6);
    sleeveMat.envMapIntensity = 2.6 * dim;
    sleeveMat.clearcoat = dim;
  };

  // ---------- Tamanho / loop ----------
  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / Math.max(h, 1);
    // mantém o crachá do mesmo tamanho aparente em telas largas ou altas
    camera.fov = h > w * 1.6 ? 38 : 30;
    camera.updateProjectionMatrix();
    if (opts.anchorFromRight) {
      // posiciona o ponto de pendurar em pixels a partir da direita, convertido para o mundo (plano z=0)
      const halfW = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect;
      const ndcX = 1 - (2 * opts.anchorFromRight(w)) / Math.max(w, 1);
      const dx = halfW * ndcX + 0.2 - anchor.x;
      if (Math.abs(dx) > 1e-4) {
        anchor.x += dx;
        for (const q of [...pts, bottom]) { q.p.x += dx; q.o.x += dx; }
      }
    }
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; }, { threshold: 0 });
  io.observe(container);

  let raf = 0;
  let last = performance.now();
  let acc = 0;
  let first = true;
  const t0 = last;
  const FIXED = 1 / 120;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible || document.hidden) return;
    acc += dt;
    while (acc >= FIXED) {
      step(FIXED, (now - t0) / 1000);
      acc -= FIXED;
    }
    place();
    updateStrap();
    updateDim(dt);
    renderer.render(scene, camera);
    if (first) {
      first = false;
      opts.onReady?.();
    }
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    renderer.domElement.removeEventListener("pointerleave", onLeave);
    renderer.domElement.removeEventListener("pointerdown", onDown);
    renderer.domElement.removeEventListener("pointermove", onMove);
    renderer.domElement.removeEventListener("pointerup", onUp);
    renderer.domElement.removeEventListener("pointercancel", onUp);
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
  };
}
