/**
 * Particle journey engine — vanilla WebGL, no dependencies.
 *
 * One fixed canvas, one shared particle pool. As the visitor scrolls, the
 * pool morphs between shapes:
 *   dust → cross → bust (hero) → quiet dust (About) → aperture (Work)
 *   → Handshake H (Experience) → constellation (Toolkit)
 *   → cross + embers (Faith) → settling dust (Contact)
 *
 * Risk-register requirements baked in:
 * - Progressive enhancement: HTML paints first; this runs after idle.
 * - Particle caps (~30k desktop / ~11k mobile), DPR cap, adaptive quality.
 * - Pause when the tab is hidden.
 * - prefers-reduced-motion: static shapes, no intro/parting/head-follow.
 * - No WebGL / context loss: poster fallback via `body.no-webgl`.
 */

// ---------------------------------------------------------------- utilities

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type RGB = [number, number, number];
const hex = (h: string): RGB => [
  parseInt(h.slice(1, 3), 16) / 255,
  parseInt(h.slice(3, 5), 16) / 255,
  parseInt(h.slice(5, 7), 16) / 255,
];
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
// On the cream ground, "dim" tints toward the background instead of black:
// low brightness = pale tint, full brightness = saturated color.
const CREAM: RGB = [0.973, 0.965, 0.945];
const dim = (c: RGB, f: number): RGB => {
  const t = Math.min(1, Math.max(0, f));
  return [
    c[0] * t + CREAM[0] * (1 - t),
    c[1] * t + CREAM[1] * (1 - t),
    c[2] * t + CREAM[2] * (1 - t),
  ];
};

// Light-theme palette: deep gold, meadow green, terracotta on cream.
const GOLD = hex("#a67c2e");
const GOLD_BRIGHT = hex("#c08a2d");
const WARM_WHITE = hex("#5f7a52"); // meadow sage (was warm white on black)
const CYAN = hex("#0e8f7d"); // Handshake brand teal, deepened for cream
const LIME = hex("#6da544"); // Handshake brand lime, deepened for cream
const EMBER = hex("#c95f33");

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const easeInOut = (t: number) => t * t * (3 - 2 * t);

// ------------------------------------------------------------------- shapes

interface Shape {
  pos: Float32Array; // x,y per particle, local space ~[-1,1]
  col: Float32Array; // r,g,b per particle
  flag: Float32Array; // 0 normal, 0.4 neck, 1 head, 2 ember
  /** [centerX, centerY, scale, alpha] in world units */
  placeDesktop: [number, number, number, number];
  placeMobile: [number, number, number, number];
}

type Gen = (n: number, rand: () => number) => {
  pos: Float32Array;
  col: Float32Array;
  flag: Float32Array;
};

const gauss = (rand: () => number, sigma: number) => {
  // Box–Muller, one value
  const u = Math.max(rand(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand()) * sigma;
};

function makeGen(
  fill: (
    i: number,
    rand: () => number,
    set: (x: number, y: number, c: RGB, flag?: number) => void,
  ) => void,
): Gen {
  return (n, rand) => {
    const pos = new Float32Array(n * 2);
    const col = new Float32Array(n * 3);
    const flag = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      fill(i, rand, (x, y, c, f = 0) => {
        pos[i * 2] = x;
        pos[i * 2 + 1] = y;
        col[i * 3] = c[0];
        col[i * 3 + 1] = c[1];
        col[i * 3 + 2] = c[2];
        flag[i] = f;
      });
    }
    return { pos, col, flag };
  };
}

const dustGen = (brightness: number): Gen =>
  makeGen((_i, rand, set) => {
    const x = clamp(gauss(rand, 0.85), -1.7, 1.7);
    const y = clamp(gauss(rand, 0.62), -1.1, 1.1);
    const c = rand() < 0.45 ? GOLD : WARM_WHITE;
    set(x, y, dim(c, brightness * (0.25 + rand() * 0.75)));
  });

const crossGen = (emberShare: number): Gen =>
  makeGen((_i, rand, set) => {
    const r = rand();
    if (r < emberShare) {
      // rising embers below/around the cross
      set(gauss(rand, 0.55), -1.05 + rand() * 0.95, dim(EMBER, 0.5 + rand() * 0.8), 2);
      return;
    }
    let x: number, y: number;
    if (rand() < 0.62) {
      x = gauss(rand, 0.055);
      y = -1 + rand() * 2;
    } else {
      x = -0.62 + rand() * 1.24;
      y = 0.32 + gauss(rand, 0.055);
    }
    const c = rand() < 0.55 ? GOLD_BRIGHT : WARM_WHITE;
    set(x, y, dim(c, 0.55 + rand() * 0.65));
  });

const bustGen: Gen = makeGen((_i, rand, set) => {
  const r = rand();
  if (r < 0.45) {
    // Sculpted head: radius modulated for brow, cheeks, and a tapered jaw.
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const sx = Math.sin(phi) * Math.cos(theta);
    const sy = Math.cos(phi);
    const sz = Math.sin(phi) * Math.sin(theta);
    const jaw = sy < -0.15 ? 1 - 0.34 * Math.min(1, (-sy - 0.15) / 0.85) : 1;
    const cheek = 1 + 0.07 * Math.exp(-((sy + 0.05) ** 2) / 0.02);
    const brow = 1 - 0.05 * Math.exp(-((sy - 0.32) ** 2) / 0.01);
    const x = sx * 0.24 * jaw * cheek * brow;
    const y = 0.52 + sy * 0.36;
    const rim = Math.abs(sx) > 0.94;
    const face = dim(WARM_WHITE, 0.68 + 0.32 * Math.max(0, sz));
    const c = rim ? dim(GOLD, 0.95) : face;
    set(x, y, dim(c, 0.82 + rand() * 0.18), 1);
  } else if (r < 0.53) {
    // Short, sturdy neck overlapping head and shoulders so there is no gap.
    const y = -0.04 + rand() * 0.28;
    const halfW = 0.095 + 0.03 * Math.max(0, -y);
    const x = clamp(gauss(rand, 0.06), -halfW, halfW);
    const rim = Math.abs(x) > halfW - 0.018;
    set(x, y, dim(rim ? GOLD : WARM_WHITE, rim ? 0.8 : 0.45 + rand() * 0.25), 0.4);
  } else {
    // Shoulders widest at the shoulder line, tapering to the truncated base.
    const t = Math.pow(rand(), 0.85); // 0 bottom, 1 shoulder line
    const halfW = 0.48 + 0.16 * t;
    const x = (rand() * 2 - 1) * halfW;
    const edge = Math.abs(x) / halfW;
    const y = -0.95 + t * (0.98 - 0.2 * edge * edge);
    const rim = edge > 0.94;
    const c = rim ? dim(GOLD, 0.85) : dim(WARM_WHITE, 0.46 + rand() * 0.3);
    set(x, y, dim(c, 0.8 + rand() * 0.2), 0.15);
  }
});

const apertureGen: Gen = makeGen((_i, rand, set) => {
  let x: number, y: number;
  if (rand() < 0.5) {
    const a = rand() * Math.PI * 2;
    const rad = 0.68 + gauss(rand, 0.025);
    x = Math.cos(a) * rad;
    y = Math.sin(a) * rad;
  } else {
    const blade = Math.floor(rand() * 6);
    const a0 = (blade * Math.PI) / 3;
    const a1 = a0 + (110 * Math.PI) / 180;
    const t = rand();
    const r0 = 0.68, r1 = 0.3;
    x = Math.cos(a0) * r0 + (Math.cos(a1) * r1 - Math.cos(a0) * r0) * t + gauss(rand, 0.012);
    y = Math.sin(a0) * r0 + (Math.sin(a1) * r1 - Math.sin(a0) * r0) * t + gauss(rand, 0.012);
  }
  const c = rand() < 0.6 ? GOLD_BRIGHT : WARM_WHITE;
  set(x, y, dim(c, 0.55 + rand() * 0.6));
});

const handshakeGen: Gen = makeGen((_i, rand, set) => {
  const r = rand();
  if (r < 0.15) {
    // faint gold halo
    const a = rand() * Math.PI * 2;
    const rad = 0.98 + gauss(rand, 0.07);
    set(Math.cos(a) * rad * 0.92, Math.sin(a) * rad, dim(GOLD, 0.35 + rand() * 0.3));
    return;
  }
  let x: number, y: number;
  const part = rand();
  if (part < 0.36) {
    x = -0.42 + gauss(rand, 0.085);
    y = -0.75 + rand() * 1.5;
  } else if (part < 0.72) {
    x = 0.42 + gauss(rand, 0.085);
    y = -0.75 + rand() * 1.5;
  } else {
    // diagonal crossbar, lower-left → upper-right
    const t = rand();
    x = -0.42 + t * 0.84 + gauss(rand, 0.05);
    y = -0.35 + t * 0.7 + gauss(rand, 0.05);
  }
  x += y * 0.22; // italic shear
  const grad = clamp((x + 0.75) / 1.5, 0, 1);
  set(x, y, dim(mix(CYAN, LIME, grad), 0.65 + rand() * 0.55));
});

const constellationGen: Gen = (() => {
  const rand0 = mulberry32(42);
  const nodes: Array<[number, number]> = Array.from({ length: 14 }, () => [
    clamp(gauss(rand0, 0.55), -1, 1),
    clamp(gauss(rand0, 0.5), -0.9, 0.9),
  ]);
  const links: Array<[number, number]> = [];
  nodes.forEach(([x, y], i) => {
    const sorted = nodes
      .map(([nx, ny], j) => ({ j, d: (nx - x) ** 2 + (ny - y) ** 2 }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d);
    links.push([i, sorted[0].j]);
    if (i % 2 === 0) links.push([i, sorted[1].j]);
  });
  return makeGen((_i, rand, set) => {
    if (rand() < 0.55) {
      const [nx, ny] = nodes[Math.floor(rand() * nodes.length)];
      const core = rand() < 0.25;
      set(
        nx + gauss(rand, core ? 0.012 : 0.05),
        ny + gauss(rand, core ? 0.012 : 0.05),
        dim(core ? WARM_WHITE : GOLD_BRIGHT, core ? 1.1 : 0.45 + rand() * 0.5),
      );
    } else {
      const [a, b] = links[Math.floor(rand() * links.length)];
      const t = rand();
      set(
        nodes[a][0] + (nodes[b][0] - nodes[a][0]) * t + gauss(rand, 0.008),
        nodes[a][1] + (nodes[b][1] - nodes[a][1]) * t + gauss(rand, 0.008),
        dim(GOLD, 0.3 + rand() * 0.35),
      );
    }
  });
})();

const settlingGen: Gen = makeGen((_i, rand, set) => {
  const x = clamp(gauss(rand, 0.8), -1.7, 1.7);
  const y = -1.05 + Math.pow(rand(), 1.7) * 1.55;
  const c = rand() < 0.6 ? GOLD : WARM_WHITE;
  set(x, y, dim(c, 0.18 + rand() * 0.5));
});

interface ShapeDef {
  gen: Gen;
  placeDesktop: Shape["placeDesktop"];
  placeMobile: Shape["placeMobile"];
}

// Journey order — index matters; sections carry matching data-j values.
const SHAPE_DEFS: ShapeDef[] = [
  { gen: dustGen(0.65), placeDesktop: [0.55, 0, 0.85, 0.55], placeMobile: [0, 0.35, 0.65, 0.4] }, // 0 dust
  { gen: crossGen(0), placeDesktop: [0.92, 0.02, 0.58, 0.8], placeMobile: [0, 0.52, 0.36, 0.65] }, // 1 cross
  { gen: bustGen, placeDesktop: [0.9, -0.06, 0.68, 1], placeMobile: [0, 0.5, 0.36, 0.75] }, // 2 bust
  { gen: dustGen(0.35), placeDesktop: [-0.8, 0.1, 0.8, 0.35], placeMobile: [0, 0.35, 0.65, 0.3] }, // 3 quiet dust
  { gen: apertureGen, placeDesktop: [0.98, 0.22, 0.5, 0.5], placeMobile: [0, 0.55, 0.34, 0.45] }, // 4 aperture
  { gen: handshakeGen, placeDesktop: [1.0, 0.18, 0.48, 0.65], placeMobile: [0, 0.55, 0.32, 0.6] }, // 5 Handshake H
  { gen: constellationGen, placeDesktop: [0.92, 0.18, 0.58, 0.45], placeMobile: [0, 0.5, 0.45, 0.4] }, // 6 constellation
  { gen: crossGen(0.22), placeDesktop: [1.02, 0.12, 0.6, 0.6], placeMobile: [0, 0.52, 0.38, 0.55] }, // 7 faith cross
  { gen: settlingGen, placeDesktop: [0, -0.25, 0.8, 0.45], placeMobile: [0, 0.05, 0.7, 0.4] }, // 8 settling
];

// ------------------------------------------------------------------ shaders

const VERT = `
attribute vec2 aFrom;
attribute vec2 aTo;
attribute vec3 aColFrom;
attribute vec3 aColTo;
attribute float aFlagFrom;
attribute float aFlagTo;
attribute float aSeed;

uniform float uMorph;
uniform float uTime;
uniform float uAspect;
uniform float uPixelRatio;
uniform float uHeadLean;
uniform float uEmber;
uniform vec4 uPlaceFrom;
uniform vec4 uPlaceTo;
uniform vec2 uPointer;
uniform float uPointerStrength;

varying vec3 vColor;
varying float vAlpha;

vec2 place(vec2 p, float flag, vec4 pl, out float fade) {
  fade = 1.0;
  if (flag > 0.05 && flag < 1.5) {
    // bust head/neck lean toward the cursor
    p.x += (p.y - 0.15) * uHeadLean * flag;
  } else if (flag > 1.5) {
    // embers rise and fade, looping
    float rise = fract(uTime * 0.045 * (0.5 + aSeed) + aSeed * 7.0);
    p.y += rise * 1.5 * uEmber;
    p.x += sin(uTime * 0.8 + aSeed * 40.0) * 0.03 * uEmber;
    fade = mix(1.0, 1.0 - rise, uEmber);
  }
  p += vec2(sin(uTime * 0.4 + aSeed * 43.0), cos(uTime * 0.33 + aSeed * 31.0)) * 0.006;
  return p * pl.z + pl.xy;
}

void main() {
  float t = smoothstep(aSeed * 0.35, aSeed * 0.35 + 0.65, uMorph);
  float fadeFrom, fadeTo;
  vec2 wFrom = place(aFrom, aFlagFrom, uPlaceFrom, fadeFrom);
  vec2 wTo = place(aTo, aFlagTo, uPlaceTo, fadeTo);
  vec2 world = mix(wFrom, wTo, t);

  // pointer parting with a faint gold ring
  vec2 d = world - uPointer;
  float dist = length(d);
  float repel = smoothstep(0.42, 0.0, dist) * uPointerStrength;
  world += normalize(d + vec2(0.0001)) * repel * 0.17;
  float ring = exp(-abs(dist - 0.34) * 16.0) * uPointerStrength;

  vColor = mix(mix(aColFrom, aColTo, t), vec3(0.65, 0.49, 0.18), ring * 0.7);
  vAlpha = mix(uPlaceFrom.w * fadeFrom, uPlaceTo.w * fadeTo, t);

  gl_Position = vec4(world.x / uAspect, world.y, 0.0, 1.0);
  gl_PointSize = (1.1 + aSeed * 1.6) * uPixelRatio * (1.0 + ring * 0.8);
}
`;

const FRAG = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float falloff = smoothstep(0.5, 0.05, length(uv));
  gl_FragColor = vec4(vColor, vAlpha * falloff);
}
`;

// ------------------------------------------------------------------- engine

export function initParticles(): void {
  const canvas = document.getElementById("particles") as HTMLCanvasElement | null;
  if (!canvas) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile =
    window.innerWidth < 760 || window.matchMedia("(pointer: coarse)").matches;
  const MAX = isMobile ? 11000 : 30000;

  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  }) as WebGLRenderingContext | null;

  if (!gl) {
    document.body.classList.add("no-webgl");
    return;
  }

  // Build shapes once.
  const shapes: Shape[] = SHAPE_DEFS.map((def, i) => ({
    ...def.gen(MAX, mulberry32(1000 + i * 77)),
    placeDesktop: def.placeDesktop,
    placeMobile: def.placeMobile,
  }));
  const seeds = new Float32Array(MAX);
  const seedRand = mulberry32(9);
  for (let i = 0; i < MAX; i++) seeds[i] = seedRand();

  let program: WebGLProgram | null = null;
  let buffers: Record<string, WebGLBuffer | null> = {};
  let uniforms: Record<string, WebGLUniformLocation | null> = {};
  let segment = -1;
  let drawCount = MAX;
  let raf = 0;
  let running = false;
  let startTime = performance.now();
  let lastFrame = startTime;
  let frameEma = 16;
  let framesSinceAdjust = 0;

  const pointer = { x: 99, y: 99, strength: 0, targetStrength: 0, active: false };
  let headLean = 0;
  let headLeanTarget = 0;

  function compile(type: number, src: string): WebGLShader | null {
    const sh = gl!.createShader(type);
    if (!sh) return null;
    gl!.shaderSource(sh, src);
    gl!.compileShader(sh);
    if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) {
      gl!.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function setup(): boolean {
    const vs = compile(gl!.VERTEX_SHADER, VERT);
    const fs = compile(gl!.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return false;
    program = gl!.createProgram();
    if (!program) return false;
    gl!.attachShader(program, vs);
    gl!.attachShader(program, fs);
    gl!.linkProgram(program);
    if (!gl!.getProgramParameter(program, gl!.LINK_STATUS)) return false;
    gl!.useProgram(program);

    const names = ["aFrom", "aTo", "aColFrom", "aColTo", "aFlagFrom", "aFlagTo", "aSeed"];
    buffers = {};
    for (const name of names) {
      buffers[name] = gl!.createBuffer();
      const loc = gl!.getAttribLocation(program, name);
      const size = name.startsWith("aCol") ? 3 : name.startsWith("aFlag") || name === "aSeed" ? 1 : 2;
      gl!.bindBuffer(gl!.ARRAY_BUFFER, buffers[name]);
      gl!.enableVertexAttribArray(loc);
      gl!.vertexAttribPointer(loc, size, gl!.FLOAT, false, 0, 0);
    }
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buffers.aSeed);
    gl!.bufferData(gl!.ARRAY_BUFFER, seeds, gl!.STATIC_DRAW);

    uniforms = {};
    for (const name of [
      "uMorph", "uTime", "uAspect", "uPixelRatio", "uHeadLean", "uEmber",
      "uPlaceFrom", "uPlaceTo", "uPointer", "uPointerStrength",
    ]) {
      uniforms[name] = gl!.getUniformLocation(program, name);
    }

    gl!.enable(gl!.BLEND);
    gl!.blendFunc(gl!.SRC_ALPHA, gl!.ONE_MINUS_SRC_ALPHA); // normal alpha on cream
    gl!.disable(gl!.DEPTH_TEST);
    gl!.clearColor(0, 0, 0, 0);
    segment = -1; // force buffer upload
    return true;
  }

  function uploadSegment(i: number) {
    const from = shapes[i];
    const to = shapes[Math.min(i + 1, shapes.length - 1)];
    const put = (name: string, data: Float32Array) => {
      gl!.bindBuffer(gl!.ARRAY_BUFFER, buffers[name]);
      gl!.bufferData(gl!.ARRAY_BUFFER, data, gl!.DYNAMIC_DRAW);
    };
    put("aFrom", from.pos);
    put("aTo", to.pos);
    put("aColFrom", from.col);
    put("aColTo", to.col);
    put("aFlagFrom", from.flag);
    put("aFlagTo", to.flag);
    segment = i;
  }

  // Journey anchors: sections carry data-j (shape index at their center);
  // tall sections may repeat a value to hold that shape across their span.
  const anchors = Array.from(document.querySelectorAll<HTMLElement>("[data-j]"))
    .map((el) => ({ el, j: parseFloat(el.dataset.j ?? "0") }))
    .sort((a, b) => a.j - b.j);

  // Cached layout: measured on init/resize/load/fonts only, never per frame.
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let dpr = 1;
  let points: Array<{ j: number; y: number }> = [];
  function measure() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75);
    const w = Math.floor(viewW * dpr);
    const h = Math.floor(viewH * dpr);
    if (canvas!.width !== w || canvas!.height !== h) {
      canvas!.width = w;
      canvas!.height = h;
      gl!.viewport(0, 0, w, h);
    }
    points = anchors.map(({ el, j }) => {
      const r = el.getBoundingClientRect();
      return { j, y: r.top + window.scrollY + r.height / 2 };
    });
  }
  measure();

  function scrollJourney(): number {
    if (!points.length) return 3;
    const centerY = window.scrollY + viewH / 2;
    if (centerY <= points[0].y) return points[0].j;
    for (let i = 1; i < points.length; i++) {
      if (centerY <= points[i].y) {
        const prev = points[i - 1];
        const span = Math.max(1, points[i].y - prev.y);
        // Plateau: hold each shape for the outer fifths of the segment.
        const t = easeInOut(clamp(((centerY - prev.y) / span - 0.2) / 0.6, 0, 1));
        return prev.j + t * (points[i].j - prev.j);
      }
    }
    return points[points.length - 1].j;
  }

  function introJourney(_now: number): number {
    // The illustrated hero replaced the particle bust, so the journey now
    // starts at About's quiet dust (3); no intro morph over the hero.
    return 3;
  }

  function render(now: number) {
    const aspect = viewW / Math.max(1, viewH);
    const mobile = viewW < 760;

    let journey = Math.max(introJourney(now), scrollJourney());
    journey = clamp(journey, 0, shapes.length - 1);
    if (reducedMotion) journey = Math.round(journey);

    // Reduced motion: journey is an exact integer; render it as the "to"
    // shape (morph 1) so the last shape (8) isn't clamped back to 7.
    const seg = reducedMotion
      ? clamp(journey - 1, 0, shapes.length - 2)
      : clamp(Math.floor(journey), 0, shapes.length - 2);
    const morph = reducedMotion ? (journey === 0 ? 0 : 1) : clamp(journey - seg, 0, 1);
    if (seg !== segment) uploadSegment(seg);

    const place = (s: Shape) => (mobile ? s.placeMobile : s.placeDesktop);
    const pFrom = place(shapes[seg]);
    const pTo = place(shapes[Math.min(seg + 1, shapes.length - 1)]);

    // Pointer parting only near hero / experience / faith shapes.
    const partingZones = [5, 7];
    const zoneProximity = Math.max(
      ...partingZones.map((z) => clamp(1 - Math.abs(journey - z), 0, 1)),
    );
    pointer.targetStrength = reducedMotion ? 0 : zoneProximity;
    pointer.strength += (pointer.targetStrength - pointer.strength) * 0.06;
    headLeanTarget = reducedMotion || !pointer.active
      ? 0
      : clamp((pointer.x - pFrom[0]) * 0.07, -0.09, 0.09) *
        0;
    headLean += (headLeanTarget - headLean) * 0.05;

    const ember = clamp(1 - Math.abs(journey - 7), 0, 1);

    canvas!.style.opacity = String(
      clamp(window.scrollY / Math.max(1, viewH * 0.65), 0, 1),
    );
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.uniform1f(uniforms.uMorph, morph);
    gl!.uniform1f(uniforms.uTime, reducedMotion ? 0 : (now - startTime) / 1000);
    gl!.uniform1f(uniforms.uAspect, aspect);
    gl!.uniform1f(uniforms.uPixelRatio, dpr);
    gl!.uniform1f(uniforms.uHeadLean, headLean);
    gl!.uniform1f(uniforms.uEmber, ember);
    gl!.uniform4fv(uniforms.uPlaceFrom, pFrom);
    gl!.uniform4fv(uniforms.uPlaceTo, pTo);
    gl!.uniform2f(uniforms.uPointer, pointer.x, pointer.y);
    gl!.uniform1f(uniforms.uPointerStrength, pointer.strength);
    gl!.drawArrays(gl!.POINTS, 0, drawCount);
  }

  function adaptQuality(frameMs: number) {
    frameEma = frameEma * 0.92 + frameMs * 0.08;
    if (++framesSinceAdjust < 50) return;
    framesSinceAdjust = 0;
    if (frameEma > 26 && drawCount > MAX * 0.35) {
      drawCount = Math.floor(drawCount * 0.7);
    } else if (frameEma < 17.5 && drawCount < MAX) {
      drawCount = Math.min(MAX, Math.floor(drawCount * 1.25));
    }
  }

  function frame(now: number) {
    if (!running) return;
    adaptQuality(now - lastFrame);
    lastFrame = now;
    render(now);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true;
    lastFrame = performance.now();
    if (reducedMotion) {
      render(performance.now()); // single static frame; scroll re-renders
      running = false;
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  if (!setup()) {
    document.body.classList.add("no-webgl");
    return;
  }

  // Pointer tracking (fine pointers only; touch gets ambient sway via idle drift)
  if (window.matchMedia("(pointer: fine)").matches && !reducedMotion) {
    window.addEventListener(
      "pointermove",
      (e) => {
        const aspect = viewW / Math.max(1, viewH);
        pointer.x = ((e.clientX / viewW) * 2 - 1) * aspect;
        pointer.y = -((e.clientY / viewH) * 2 - 1);
        pointer.active = true;
      },
      { passive: true },
    );
    document.addEventListener("pointerleave", () => {
      pointer.x = 99;
      pointer.y = 99;
      pointer.active = false;
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      measure();
      if (reducedMotion) render(performance.now());
    }, 120);
  });
  const remeasure = () => {
    measure();
    if (reducedMotion) render(performance.now());
  };
  window.addEventListener("load", remeasure, { once: true });
  document.fonts?.ready.then(remeasure);

  if (reducedMotion) {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(() => {
            render(performance.now());
            ticking = false;
          });
        }
      },
      { passive: true },
    );
  }

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    stop();
    document.body.classList.add("no-webgl");
  });
  canvas.addEventListener("webglcontextrestored", () => {
    if (setup()) {
      document.body.classList.remove("no-webgl");
      startTime = performance.now();
      start();
    }
  });

  start();
}
