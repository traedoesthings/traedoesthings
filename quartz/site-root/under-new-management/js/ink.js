// The cookbook look. The kitchen is drawn once into two images (flat color + "which part is this"),
// then a second pass inks the edges with a steady pen (nothing in it moves over time) and lays watercolor and paper grain over the fill.
import * as T from '../vendor/three.js';

const VERT = `
precision highp float;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform float uId;
in vec3 position, normal, color; in float aid; in vec2 uv;
out vec3 vN, vC, vW; out vec2 vUv; flat out float vId; flat out float vGlow;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz; vN = mat3(modelMatrix) * normal; vC = color; vUv = uv;
  vGlow = aid < 0.0 ? 1.0 : 0.0;
  vId = 0.02 + 0.96 * fract(abs(aid) * 0.1373 + uId * 0.3719);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAG = `
precision highp float;
uniform mat4 viewMatrix; uniform vec4 uTint; uniform float uFloor, uHasMap; uniform sampler2D uMap; uniform vec3 uBlobs[12];
in vec3 vN, vC, vW; in vec2 vUv; flat in float vId; flat in float vGlow;
layout(location = 0) out vec4 gColor; layout(location = 1) out vec4 gInfo;
void main(){
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  float l = dot(n, normalize(vec3(-0.45, 0.9, 0.5)));
  float s = l > 0.6 ? 1.0 : l > 0.18 ? 0.76 : 0.5;
  vec3 c = vC;
  if (uHasMap > 0.5) c = texture(uMap, vUv).rgb;
  if (uFloor > 0.5) {
    for (int i = 0; i < 12; i++) if (uBlobs[i].z > 0.0 && length((vW.xz - uBlobs[i].xy - vec2(0.1, 0.0)) * vec2(1.0, 1.35)) < uBlobs[i].z) s = 0.55;
    if (vW.x < -1.72 && vW.z > -2.5 || vW.z < -2.28) s = min(s, 0.62); // counters throw shade on the floor
  }
  if (vGlow > 0.5) s = 1.0;
  c *= mix(vec3(0.60, 0.62, 0.80), vec3(1.0), (s - 0.3) / 0.7);
  c = mix(c, uTint.rgb, uTint.a);
  vec3 vn = mat3(viewMatrix) * n;
  gColor = vec4(c, s); gInfo = vec4(vn.xy * 0.5 + 0.5, vId, vGlow);
}`;
const POST_V = `precision highp float; in vec3 position; void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const POST_F = `
precision highp float;
uniform sampler2D tColor, tInfo; uniform vec2 uRes; uniform float uPx, uDark, uThumb, uRed; uniform vec3 uLight; uniform vec3 uPaper, uWash; uniform vec4 uPool;
out vec4 outColor;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float diff(vec4 a, vec4 b){ return max(step(0.003, abs(a.z - b.z)), smoothstep(0.16, 0.30, length(a.xy - b.xy)) * 0.75); }
float edge(vec2 p, float r){
  vec4 a = texture(tInfo, (p + vec2(-r,-r)) / uRes), b = texture(tInfo, (p + vec2(r,r)) / uRes), c = texture(tInfo, (p + vec2(-r,r)) / uRes), d = texture(tInfo, (p + vec2(r,-r)) / uRes);
  return max(diff(a, b), diff(c, d));
}
void main(){
  vec2 p = gl_FragCoord.xy, g = p / uPx;
  float n1 = noise(g / 21.0), n2 = noise(g / 21.0 + 40.0);
  vec2 q = p + (vec2(n1, n2) - 0.5) * uPx * mix(0.35, 1.2, uThumb);
  float r = uPx * (0.56 + 0.14 * noise(g / 46.0 + 9.0));
  float o = 0.36 * max(uPx, 1.0);
  float e = (edge(q, r) * 2.0 + edge(q + vec2(o, o*0.4), r) + edge(q + vec2(-o*0.4, o), r) + edge(q - vec2(o, o*0.4), r) + edge(q + vec2(o*0.4, -o), r)) / 6.0;
  e = smoothstep(0.1, 0.75, e);
  vec2 bleed = (vec2(noise(g / 13.0 + 70.0), noise(g / 13.0 + 90.0)) - 0.5) * 0.9 * uPx;
  vec4 f = texture(tColor, (q + bleed) / uRes); if (f.a < 0.05) f = texture(tColor, q / uRes);
  float cover = step(0.05, f.a), glow = texture(tInfo, q / uRes).w;
  float big = noise(g / 38.0 + 5.0) * 0.6 + noise(g / 11.0) * 0.4, fine = noise(g * 1.3) ;
  vec3 col = f.rgb;
  col = mix(col, vec3(1.0), 0.06 * smoothstep(0.55, 0.9, big) * (1.0 - glow));    // thin paint
  col *= 1.0 - (0.07 * smoothstep(0.5, 0.1, big) + 0.05 * fine) * (1.0 - glow);     // pooled paint
  if (f.a < 0.6 && glow < 0.5) { float h = abs(fract((g.x + g.y) / 5.2 + n1 * 0.5) - 0.5); col *= 1.0 - 0.30 * smoothstep(0.17, 0.07, h); }
  // the page behind the kitchen
  float w = noise(g / 90.0) * 0.6 + noise(g / 33.0) * 0.4;
  float pool = 1.0 - smoothstep(0.75, 1.0, length((p - uPool.xy) / uPool.zw) + (w - 0.5) * 0.35);
  vec3 page = mix(uPaper, uWash, pool * (0.75 + 0.25 * w)); page = mix(page, page * vec3(0.93, 0.90, 0.86), smoothstep(0.12, 0.0, abs(pool - 0.35)) * 0.6 * step(0.01, pool));
  col = mix(page, col, cover);
  vec3 ink = vec3(0.13, 0.12, 0.20);
  col = mix(col, ink, e * 0.93);
  col *= 0.97 + 0.05 * noise(g * 0.9 + 3.0);
  if (uDark > 0.0) {
    float d = length(p - uLight.xy) / uLight.z, m = max(1.0 - smoothstep(0.55, 1.0, d + (w - 0.5) * 0.2), glow);
    col = mix(col, mix(col * vec3(0.20, 0.24, 0.42) + vec3(0.02, 0.02, 0.07), col * vec3(1.05, 1.0, 0.86), m), uDark);
  }
  col = mix(col, col * vec3(1.0, 0.72, 0.62), uRed * smoothstep(0.25, 0.75, length(p / uRes - 0.5)));
  float a = mix(1.0, max(cover, e), uThumb);
  outColor = vec4(col * a, a);
}`;

const DUMMY = new T.BufferGeometry();
export function material(opts = {}) {
  return new T.RawShaderMaterial({
    glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: opts.double ? T.DoubleSide : T.FrontSide,
    uniforms: { uId: { value: opts.id ?? Math.random() * 90 }, uTint: { value: new T.Vector4(0, 0, 0, 0) }, uFloor: { value: opts.floor ? 1 : 0 }, uHasMap: { value: opts.map ? 1 : 0 }, uMap: { value: opts.map || null }, uBlobs: { value: opts.blobs || Array.from({ length: 12 }, () => new T.Vector3()) } },
  });
}

export class Ink {
  constructor(canvas) {
    this.r = new T.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.r.outputColorSpace = T.LinearSRGBColorSpace; this.r.autoClear = false;
    this.rt = this.makeRT(4, 4);
    this.post = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: POST_V, fragmentShader: POST_F, depthTest: false, depthWrite: false, transparent: false,
      uniforms: { tColor: { value: null }, tInfo: { value: null }, uRes: { value: new T.Vector2() }, uPx: { value: 1 }, uDark: { value: 0 }, uThumb: { value: 0 }, uRed: { value: 0 }, uLight: { value: new T.Vector3() }, uPaper: { value: new T.Vector3(0.98, 0.955, 0.89) }, uWash: { value: new T.Vector3(0.965, 0.80, 0.42) }, uPool: { value: new T.Vector4(0, 0, 1, 1) } } });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.quad = new T.Mesh(geo, this.post); this.quad.frustumCulled = false; this.qs = new T.Scene(); this.qs.add(this.quad); this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  makeRT(w, h) { return new T.WebGLRenderTarget(w, h, { count: 2, minFilter: T.NearestFilter, magFilter: T.NearestFilter, type: T.UnsignedByteType, format: T.RGBAFormat, depthBuffer: true, generateMipmaps: false }); }
  size(w, h, px) { this.px = px; this.r.setPixelRatio(1); this.r.setSize(Math.round(w * px), Math.round(h * px), false); this.rt.setSize(Math.round(w * px), Math.round(h * px)); }
  draw(scene, cam, rt = this.rt, out = null, px = this.px, thumb = 0) {
    const r = this.r, u = this.post.uniforms;
    r.setRenderTarget(rt); r.setClearColor(0x000000, 0); r.clear(true, true, true); r.render(scene, cam);
    u.tColor.value = rt.textures[0]; u.tInfo.value = rt.textures[1]; u.uRes.value.set(rt.width, rt.height); u.uPx.value = px; u.uThumb.value = thumb;
    r.setRenderTarget(out); r.setClearColor(0x000000, 0); r.clear(true, true, true); r.render(this.qs, this.qc); r.setRenderTarget(null);
  }
  // one object, drawn in the same style, as a transparent picture for tickets and cards
  thumb(obj, { size = 96, zoom = 1, pitch = .62, yaw = .5, y = 0, px = 2, tall = 1 } = {}) {
    const W = Math.round(size * px), H = Math.round(size * tall * px), rt = this.makeRT(W, H), out = new T.WebGLRenderTarget(W, H), sc = new T.Scene(); sc.add(obj);
    const h = .62 / zoom, cam = new T.OrthographicCamera(-h, h, h * tall, -h * tall, .1, 20), d = 6;
    cam.position.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d + y, Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(0, y, 0);
    const u = this.post.uniforms, keep = [u.uDark.value, u.uRed.value]; u.uDark.value = u.uRed.value = 0;
    this.draw(sc, cam, rt, out, px, 1); u.uDark.value = keep[0]; u.uRed.value = keep[1];
    const buf = new Uint8Array(W * H * 4); this.r.readRenderTargetPixels(out, 0, 0, W, H, buf);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const s = ((H - 1 - j) * W + i) * 4, t = (j * W + i) * 4, a = buf[s + 3] || 1; for (let k = 0; k < 3; k++) im.data[t + k] = Math.min(255, buf[s + k] * 255 / a); im.data[t + 3] = buf[s + 3]; }
    x.putImageData(im, 0, 0); rt.dispose(); out.dispose(); sc.remove(obj); return c.toDataURL('image/png');
  }
}
export { T };
