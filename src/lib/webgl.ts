let cached: boolean | undefined;

/**
 * Há WebGL com aceleração de verdade?
 * Sem placa de vídeo, o navegador desenha o 3D na CPU (SwiftShader, llvmpipe, "Basic Render").
 * Aí as cenas 3D travam a página, então caímos para as versões 2D/CSS.
 */
export function hasFastWebGL(): boolean {
  if (cached !== undefined) return cached;
  cached = false;
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return cached;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    cached = !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}
