/* One dithered WebGL scene. Scrolling flies the camera from the Pantheon floor,
   up through the oculus and out to a spiral galaxy. One fragment per pixel cell. */
(() => {
  const COMMON = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform float uPaper; uniform float uPortrait;
uniform vec3 uInk[4]; uniform vec3 uSun[4]; uniform vec3 uPatina[4];
const float PI = 3.14159265;
float b2(vec2 a){ a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
float b4(vec2 a){ return b2(.5 * a) * .25 + b2(a); }
float b8(vec2 a){ return b4(.5 * a) * .25 + b2(a); }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
vec3 pick(vec3 r[4], float i){ return i < .5 ? r[0] : i < 1.5 ? r[1] : i < 2.5 ? r[2] : r[3]; }
/* tone: 0..1 brightness, warm / patina: 0..1 share of dots taken from that ramp */
vec3 dither(float tone, float warm, float patina, vec2 fc){
  float d = b8(fc);
  float lv = clamp(floor(clamp(tone, 0., 1.) * 3. + d * .98), 0., 3.);
  float d2 = b8(fc.yx + vec2(3., 5.));
  if (warm > d2 + .02) return pick(uSun, lv);
  if (patina > d2 + .02) return pick(uPatina, lv);
  return pick(uInk, lv);
}`;

  /* ---------------------------------------------------------------- Pantheon
     Units: dome radius = 1 (21.65 m). The drum is 1 high and the dome above it is
     1 high, so a full sphere fits inside, as in the real building.
     Oculus radius .2055 (8.9 m across), 28 coffers around, 5 rings.            */
  const FLIGHT = COMMON + `
uniform vec3 uSunDir; uniform vec3 uSpot; uniform vec3 uSpotN; uniform float uIntro; uniform float uText;
uniform vec4 uCam;                                  /* height, distance, pitch, roll */
uniform float uMask; uniform float uNight; uniform float uZoom; uniform float uOpen; uniform float uAA;
const float OCR = .2055; const float OCY = 1.9787;

float inBeam(vec3 p){
  vec3 q = p + uSunDir * ((OCY - p.y) / uSunDir.y);
  return 1. - smoothstep(OCR * .93, OCR * 1.03, length(q.xz));
}
float box(vec2 p, vec2 c, vec2 h){ vec2 d = abs(p - c) - h; return max(d.x, d.y); }

/* wall relief: returns albedo-like tone; tilt = sideways normal tilt */
float wall(float a, float y, out float tilt, out float open){
  tilt = 0.; open = 0.;
  float t = .72;
  if (y > .945) {                                   /* springing cornice */
    float k = (y - .945) / .055; return k > .62 ? 1.12 : k > .34 ? .5 : .82;
  }
  if (y > .635) {                                   /* attic: blind windows and panels */
    float w = 2. * PI / 28.; float id = floor(a / w + .5); float x = a - id * w;
    if (abs(a) < .19 && y < .70) return .5;
    if (y < .655) return 1.05;
    if (mod(abs(id), 2.) < .5) {
      float d = box(vec2(x, y), vec2(0., .775), vec2(.05, .075));
      if (d < 0.) { open = .6; return .2 + .14 * step(.5, fract(x * 40.)) ; }
      if (d < .014) return 1.05;
      if (y > .864 && y < .905 && abs(x) < .078 * (1. - (y - .864) / .041)) return 1.;
      return .66;
    }
    float d = box(vec2(x, y), vec2(0., .785), vec2(.072, .1));
    return d < -.03 ? .82 : d < -.02 ? .42 : d < 0. ? .74 : .6;
  }
  float apse = length(vec2(a, max(y - .47, 0.)));
  if (apse < .205 && y > .03) {                     /* main apse, arch cuts the entablature */
    if (apse > .172) return 1.08;
    open = 1.;
    float g = .12 + .22 * smoothstep(.62, .05, y);
    if (y > .47) g += .13 * step(.5, fract(atan(a, y - .47) * 4.2));
    float al = box(vec2(a, y), vec2(0., .1), vec2(.055, .07)); if (al < 0.) g = .62;
    return g;
  }
  if (y > .555) {                                   /* main entablature */
    float k = (y - .555) / .08; return k > .8 ? 1.15 : k > .62 ? .38 : k > .34 ? .86 : k > .28 ? .5 : .95;
  }
  if (y < .03) return .5;
  float bw = PI / 8.; float id = floor(a / bw + .5); float x = a - id * bw;
  if (mod(abs(id), 2.) < .5) {                      /* deep niche with two columns, pilasters at the sides */
    float c = min(abs(x - .05), abs(x + .05)); float cap = step(.5, y);
    float r = .0165 + .008 * cap + .006 * step(y, .055);
    if (c < r) { float sx = (abs(x - .05) < abs(x + .05) ? x - .05 : x + .05) / r; tilt = sx * .9; return cap > .5 ? 1.1 : 1.; }
    if (abs(x) < .118) { open = 1.; return .07 + .2 * smoothstep(.5, .03, y); }
    if (abs(x) < .145) { return y > .5 ? 1.08 : .92; }
    return .56;
  }
  /* aedicula: pediment on two small columns, statue niche between */
  float ped = y - .375;
  bool seg = mod(abs(id), 4.) < 1.5;
  float top = seg ? .052 * (1. - pow(abs(x) / .095, 2.)) : .058 * (1. - abs(x) / .095);
  if (ped > 0. && ped < top + .012 && abs(x) < .1) return ped > top - .004 ? 1.15 : ped < .012 ? 1.1 : .45;
  if (y > .13 && y < .375) {
    float c = abs(abs(x) - .066);
    if (c < .0125) { tilt = (abs(x) - .066) * sign(x) / .0125 * .9; return 1.; }
    float n = max(abs(x) - .038, y - .33); float arch = length(vec2(x, max(y - .292, 0.)));
    if (y > .15 && arch < .038) { open = .8; float st = length(vec2(x * 1.8, (y - .2) * .8)); return st < .03 ? .8 : .16; }
    if (abs(x) < .078) return .6;
  }
  if (y <= .13 && abs(x) < .092) return y > .118 ? 1.1 : .78;
  float p = box(vec2(abs(x), y), vec2(.137, .27), vec2(.03, .17));
  if (p < 0.) return p > -.006 ? .95 : .42;
  return y > .5 ? .8 : .66;
}

/* returns x: tone, y: warmth, z: open sky */
vec3 shade(vec2 uv, vec3 ro, vec3 f, vec3 r, vec3 u, vec2 fc){
  vec3 rd = normalize(f + uv.x * r + uv.y * u);
  float A = max(dot(rd.xz, rd.xz), 1e-5), B = dot(ro.xz, rd.xz), C = dot(ro.xz, ro.xz) - 1.;
  float D = B * B - A * C;
  float tIn = 0., tHit = 1e3; vec3 P, n; float tone = 0., sky = 0., open = 0., lit = 0.;
  if (D <= 0.) return vec3(0.);
  float sq = sqrt(D); tIn = max((-B - sq) / A, 0.); float tc = (-B + sq) / A;
  float alb = .7; float ao = 1.;
  float yc = ro.y + rd.y * tc;
  if (yc < 0.) {                                    /* floor: opus sectile, squares and roundels */
    tHit = -ro.y / rd.y; P = ro + rd * tHit; n = vec3(0., 1., 0.);
    vec2 g = P.xz / .17 + .5; vec2 c = abs(fract(g) - .5) * 2.; float par = mod(floor(g.x) + floor(g.y), 2.);
    float m = max(c.x, c.y);
    alb = m > .86 ? .95 : par < .5 ? (length(c) < .7 ? .3 : .78) : (m < .58 ? .42 : .7);
    float fade = smoothstep(4., .6, tHit * 1.1); alb = mix(.6, alb, fade);
  } else if (yc < 1.) {
    tHit = tc; P = ro + rd * tHit; n = vec3(-P.x, 0., -P.z);
    float a = atan(P.x, -P.z); float tilt; alb = wall(a, P.y, tilt, open);
    vec3 tg = vec3(cos(a), 0., sin(a)); n = normalize(n + tg * tilt);
    ao = 1. - .8 * open * .5;
  } else {
    vec3 oc = ro - vec3(0., 1., 0.); float b = dot(oc, rd); float cc = dot(oc, oc) - 1.;
    tHit = -b + sqrt(max(b * b - cc, 0.)); P = ro + rd * tHit; n = vec3(0., 1., 0.) - P; n = normalize(n);
    float rr = length(P.xz);
    if (rr < OCR && P.y > 1.) {
      float t2 = (OCY + .06 - ro.y) / rd.y; vec3 q = ro + rd * t2;
      if (length(q.xz) > OCR) { tone = .55 + .5 * step(0., dot(q.xz, -uSunDir.xz)) * (1. - uNight); return vec3(tone * mix(1., .4, uNight), .55 * (1. - uNight), 0.); }
      return vec3(0., 0., 1.);
    }
    float el = asin(clamp(P.y - 1., -1., 1.)), a = atan(P.x, -P.z);
    vec3 tu = vec3(cos(a), 0., sin(a)); vec3 tv = normalize(cross(tu, n)); tv *= sign(tv.y);
    alb = .74;
    float merc = (log(tan(PI / 4. + el / 2.)) - .115) / (2. * PI / 28.);
    if (rr < OCR * 1.22) { alb = rr < OCR * 1.09 ? 1.15 : .5; }
    else if (merc > 0. && merc < 5.) {
      vec2 c = (fract(vec2(a / (2. * PI) * 28. + .5, merc)) - .5) * 2.;
      alb = .98; float dep = 0.;
      for (int k = 0; k < 3; k++) {
        float h = .80 - float(k) * .19; vec2 q = c - vec2(0., float(k) * .045);
        float m = max(abs(q.x), abs(q.y));
        if (m < h) {
          dep += 1.; alb = .74 - float(k) * .16;
          if (m > h - .085) {                       /* the riser of each step catches or loses light */
            if (abs(q.x) > abs(q.y)) n = normalize(n * .6 - tu * sign(q.x)); else n = normalize(n * .6 - tv * sign(q.y));
            alb = .9;
          }
        }
      }
      ao = 1. - dep * .1;
    } else if (merc >= 5. && merc < 5.14) alb = 1.05;
  }
  /* light: sky through the oculus, warm bounce off the sun patch, direct sun */
  vec3 lo = vec3(0., OCY, 0.) - P; float dl = length(lo);
  float amb = mix(1., .72, uNight) * (.13 + .5 * max(dot(n, lo / dl), 0.) / (.55 + dl * dl * .5) + .1 * max(-n.y, 0.));
  vec3 ls = uSpot + uSpotN * .12 - P; float ds = length(ls);
  float bounce = max(dot(n, ls / ds), 0.) / (.32 + ds * ds * 1.7) * .62 * uIntro;
  lit = inBeam(P) * step(0., uSunDir.y) * uIntro;
  float direct = lit * (.35 + .9 * max(dot(n, uSunDir), 0.));
  tone = alb * ao * (amb + bounce) + direct * alb * alb * .58;
  float warm = clamp(bounce * .75 / (amb + bounce + .05), 0., .55) + lit * .75;
  /* light shaft */
  float acc = 0.; float t1 = min(tHit, 6.); float st = (t1 - tIn) / 18.; float j = b8(fc);
  if (uIntro > .01) for (int i = 0; i < 18; i++) {
    vec3 p = ro + rd * (tIn + (float(i) + j) * st);
    if (p.y < OCY) acc += inBeam(p) * (.75 + .5 * noise(p.xy * 7. + p.z * 5. + uTime * .12));
  }
  float shaft = (1. - exp(-acc * st * 1.75)) * uIntro;
  tone = tone * (1. - shaft * .3) + shaft * .55;
  return vec3(tone, clamp(warm + shaft * 1.5, 0., 1.), 0.);
}

float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
/* x: tone, y: warmth, z: patina */
vec3 galaxy(vec2 fc, vec2 ctr){
  vec2 p = (fc - ctr * uRes) / ((uPortrait > .5 ? uRes.x * .80 : min(uRes.y * .98, uRes.x * .52)) * uZoom);
  float ca = cos(.42), sa = sin(.42); vec2 q = vec2(ca * p.x + sa * p.y, -sa * p.x + ca * p.y);
  float inc = mix(1.36, .62, uOpen);  /* tips from edge-on to open as you scroll */
  vec2 g = vec2(q.x, q.y / cos(inc));
  float r = length(g), th = atan(g.y, g.x), spin = uTime * .05;
  float lg = log(r + .06);
  float arm = .5 + .5 * cos(2. * (th - spin) + lg * 5.6);
  float arm2 = .5 + .5 * cos(4. * (th - spin) + lg * 11.2 + 1.3);
  float cs = cos(spin), sn = sin(spin); vec2 gr = vec2(cs * g.x + sn * g.y, -sn * g.x + cs * g.y);
  float cl = fbm(gr * 7.); float fine = noise(gr * 26.);
  float disc = exp(-r * 2.5) * smoothstep(1.25, .55, r);
  float dens = disc * (.22 + 1.75 * pow(arm, 2.2) * (.45 + cl) + .35 * arm2 * cl);
  float dust = smoothstep(.55, .95, .5 + .5 * cos(2. * (th - spin) + lg * 5.6 + .95)) * smoothstep(.06, .2, r);
  dens *= 1. - .55 * dust;
  dens += disc * .5 * smoothstep(.66, .95, fine) * arm;
  float core = exp(-dot(q, q * vec2(1., 1.7)) * 120.) * 1.9 + exp(-dot(q, q * vec2(1., 2.4)) * 16.) * .42;
  dens *= smoothstep(-.1, .3, r);
  float tone = 1. - exp(-(dens * 1.5 + core) * 1.25);
  tone = max(tone * 1.1 - .12, 0.);
  /* field stars */
  vec2 sid = floor(fc); float h = hash(sid * .731 + 3.7);
  float tw = .65 + .35 * sin(uTime * (.6 + h * 40.) + h * 900.);
  float star = step(.9966, h) * tw;
  vec2 bid = floor(fc / 23.); vec2 bp = floor((bid + .2 + .6 * vec2(hash(bid + 1.3), hash(bid + 8.1))) * 23.);
  vec2 bd = abs(sid - bp); float big = step(.80, hash(bid + 4.4)) * step(bd.x + bd.y, 1.);
  tone = max(tone, max(star, big * .9));
  float warm = clamp(core * 1.5 - .1, 0., 1.);
  float patina = clamp(smoothstep(.10, .5, r) * (.3 + .9 * cl) * step(.04, dens), 0., .85) * (1. - warm);
  return vec3(tone, warm, patina);
}
void main(){
  vec2 fc = gl_FragCoord.xy, q = fc / uRes;
  vec2 ctr = uPortrait > .5 ? vec2(.5, mix(.5, mix(uText, 1., .47), uMask)) : vec2(mix(.5, .72, uMask), .5);
  float fade = uPortrait > .5 ? smoothstep(uText - .01, uText + .09, q.y) : smoothstep(.38, .60, q.x) * smoothstep(0., .1, q.y);
  fade = mix(1., fade, uMask);
  if (fade < .004) { gl_FragColor = vec4(uPaper > .5 ? uInk[3] : uInk[0], 1.); return; }
  float sc = uPortrait > .5 ? min(uRes.x * .80, (1. - uText) * uRes.y * .64) : min(uRes.y * .60, uRes.x * .36);
  vec3 ro = vec3(0., uCam.x, uCam.y);
  vec3 f = vec3(0., sin(uCam.z), -cos(uCam.z)), r = vec3(1., 0., 0.), u = cross(r, f);
  float cr = cos(uCam.w), sr = sin(uCam.w);
  vec3 a = vec3(0., 0., 1.);
  if (uCam.x < 1.925) {
    a = vec3(0.); float n = 0.;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uAA) break;
      float k = float(i); vec2 o = uAA > 1. ? (vec2(mod(k, 2.), floor(k / 2.)) - .5) * .5 : vec2(0.);
      vec2 v = (fc + o - ctr * uRes) / sc; v = vec2(cr * v.x - sr * v.y, sr * v.x + cr * v.y);
      a += shade(v, ro, f, r, u, fc); n += 1.;
    }
    a /= n;
  }
  float tone = clamp(a.x / max(1. - a.z, .05), 0., 1.), warm = a.y, pat = uNight * .5 * (1. - a.z);
  if (uPaper > .5) tone = 1. - pow(1. - clamp(pow(tone, .62) * 1.04, 0., 1.), 1.7) * .92, tone = mix(tone, 1., uNight * .5);
  else tone = mix(max(tone * 1.15 - .16, 0.), tone, smoothstep(.45, .8, tone)) * (1. - uNight * .3);
  if (a.z > 0.) {
    vec3 g = uNight > .001 ? galaxy(fc, ctr) : vec3(0.);
    if (uPaper > .5) g.x = max(1.02 - g.x * .95, g.y * .36);
    float dusk = uNight * (1. - uNight) * 3.;
    tone = mix(tone, mix(1.2, g.x, uNight), a.z);
    warm += a.z * max(g.y * uNight, dusk); pat += a.z * g.z * uNight;
  }
  tone = uPaper > .5 ? mix(1.2, tone, fade) : tone * fade;
  gl_FragColor = vec4(dither(tone, warm * smoothstep(0., .5, fade), pat, fc), 1.);
}`;

  const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const PALETTES = {
    dark: {
      paper: 0,
      ink: ['#08090B', '#3A3B3F', '#8F8E8C', '#F3EFE6'],
      sun: ['#08090B', '#7A2C0E', '#F2641F', '#FFE3B8'],
      patina: ['#08090B', '#12544C', '#2FBFA9', '#D8FFF6'],
    },
    light: {
      paper: 1,
      ink: ['#1B1D21', '#6A6D73', '#BFC1C2', '#F7F8F8'],
      sun: ['#7A2607', '#E4500F', '#FF9A57', '#FFE2C6'],
      patina: ['#07433C', '#0E8274', '#7CC9BD', '#F7F8F8'],
    },
  };

  class Scene {
    constructor(canvas, frag, opts) {
      Object.assign(this, { canvas, frag, opts, visible: false, u: {}, last: 0, text: 300 });
      this.box = canvas.parentElement;
      this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!this.init()) { document.documentElement.classList.add('flat', 'no-gl'); return; }
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.gl = null; });
      canvas.addEventListener('webglcontextrestored', () => { if (this.init()) { this.resize(); } });
      new ResizeObserver(() => this.resize()).observe(this.box);
      new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.kick(); }).observe(this.box);
      document.addEventListener('visibilitychange', () => this.kick());
      this.resize();
    }
    init() {
      const gl = this.canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
      if (!gl) return false;
      const sh = (type, src) => {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; }
        return s;
      };
      const v = sh(gl.VERTEX_SHADER, VERT), f = sh(gl.FRAGMENT_SHADER, this.frag);
      if (!v || !f) return false;
      const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return false; }
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p');
      gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
      this.gl = gl; this.pr = pr; this.u = {};
      this.palette();
      return true;
    }
    loc(n) { return n in this.u ? this.u[n] : (this.u[n] = this.gl.getUniformLocation(this.pr, n)); }
    palette() {
      if (!this.gl) return;
      const c = PALETTES[document.documentElement.dataset.theme] || PALETTES.dark, gl = this.gl;
      const flat = (a) => new Float32Array(a.flatMap(hex));
      gl.uniform1f(this.loc('uPaper'), c.paper);
      gl.uniform3fv(this.loc('uInk'), flat(c.ink));
      gl.uniform3fv(this.loc('uSun'), flat(c.sun));
      gl.uniform3fv(this.loc('uPatina'), flat(c.patina));
      if (this.w) this.draw(performance.now());
    }
    resize() {
      if (!this.gl) return;
      const b = this.box.getBoundingClientRect(); if (!b.width || !b.height) return;
      const cell = b.width < 700 ? 2 : b.width < 1700 ? 3 : 4;
      this.w = Math.ceil(b.width / cell); this.h = Math.ceil(b.height / cell);
      this.canvas.width = this.w; this.canvas.height = this.h;
      this.canvas.style.width = this.w * cell + 'px'; this.canvas.style.height = this.h * cell + 'px';
      this.gl.viewport(0, 0, this.w, this.h);
      this.gl.uniform2f(this.loc('uRes'), this.w, this.h);
      this.gl.uniform1f(this.loc('uPortrait'), innerWidth < 900 || this.still ? 1 : 0);
      this.draw(performance.now()); this.kick();
    }
    kick() {
      if (this.raf || this.still) return;
      const step = (now) => {
        this.raf = 0;
        if (!this.visible || document.hidden || !this.gl) return;
        /* full frame rate while the camera moves, about 26 fps while it rests */
        if (this.moving || now - this.last > 38) {
          const dt = now - this.last; this.last = now; this.draw(now);
          if (this.moving && dt < 200) {
            this.slow = (this.slow || 16) * .9 + dt * .1;
            if (this.slow > 27 && this.aa !== 1) this.aa = 1;   /* weak GPU: one sample per cell */
          }
        }
        this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    }
    draw(now) {
      if (!this.gl) return;
      const b = this.box.getBoundingClientRect();
      this.start ??= now;
      const t = this.still ? 8 : (now - this.start) / 1000 + 8;
      this.gl.uniform1f(this.loc('uTime'), t);
      this.opts(this, t, b);
      this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
    }
  }

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const mix = (a, b, k) => a + (b - a) * k;
  const scrolled = () => {
    const j = document.querySelector('.journey').getBoundingClientRect(), st = document.querySelector('.stage');
    return clamp((parseFloat(getComputedStyle(st).top) - j.top) / Math.max(1, j.height - st.offsetHeight));
  };

  const flight = (s, t, b) => {
    const gl = s.gl, U = (n, ...v) => gl[`uniform${v.length}f`](s.loc(n), ...v);
    const goal = s.still ? 0 : scrolled();
    s.p = s.p === undefined ? goal : s.p + (goal - s.p) * 0.16;
    s.moving = Math.abs(goal - s.p) > 0.0004; if (!s.moving) s.p = goal;
    const p = s.p, look = ss(0.12, 0.46, p), rise = clamp((p - 0.46) / 0.28);

    /* The sun crosses the dome on its own: right, centre, left and back. */
    const az = (s.still ? 0.3 : 0.62 * Math.cos((t - 8) * 0.24)) * (1 - look);
    const el = 0.96 + 0.04 * Math.sin(t * 0.05 + 1);
    const d = [-Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
    let hit = 1 / Math.cos(el), y = 1.9787 - d[1] * hit, n = [Math.sign(d[0]) * Math.abs(Math.sin(az)), 0, Math.cos(az)];
    if (y < 0) { hit = 1.9787 / d[1]; y = 0; n = [0, 1, 0]; }
    U('uSunDir', ...d); U('uSpot', -d[0] * hit, y, -d[2] * hit); U('uSpotN', ...n);
    const k = s.still ? 1 : clamp((t - 8.15) / 1.9);
    U('uIntro', (1 - Math.pow(1 - k, 3)) * (1 - ss(0.28, 0.48, p)));

    const h = p < 0.46 ? mix(0.2, 0.9, look) : 1.9787 - 1.0787 * Math.pow(0.045, rise);
    U('uCam', h, mix(0.97, 0, look), mix(0.53, Math.PI / 2, look), look * 0.12 + rise * 0.5);
    U('uNight', ss(0.32, 0.54, p));
    U('uZoom', mix(0.2, 1, ss(0.5, 0.86, p)));
    U('uOpen', ss(0.5, 1, p));
    U('uMask', s.still ? 1 : 1 - ss(0.5, 0.6, p) + ss(0.84, 0.92, p));
    U('uText', s.still ? 0 : clamp(s.text / b.height));
    U('uAA', s.aa || 4);
    window.Scenes.onprogress?.(p);
  };

  /* ---------------------------------------------- small pixel diagrams (2D) */
  const loop = (d, W, H, t) => {                     /* agent loop: run, check, improve, again */
    const cx = W / 2 | 0, cy = H / 2 | 0, rx = Math.min(W / 2 - 3, 30), ry = H / 2 - 4, N = 72;
    const at = (a) => [Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry)];
    for (let i = 0; i < N; i += 2) d(...at(i / N * 2 * Math.PI), 1, 1, 'line');
    const a = t * 1.5;
    for (let i = 0; i < 14; i++) d(...at(a - i * 0.07), 1, 1, i < 5 ? 'sun' : 'soft');
    [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6].forEach((n) => {
      const [x, y] = at(n), near = Math.cos(a - n) > 0.93;
      d(x - 1, y - 1, 3, 3, near ? 'sun' : 'ink');
    });
    const lap = Math.floor((a + Math.PI / 2) / (2 * Math.PI)) % 6;
    for (let i = 0; i < 6; i++) d(cx - 9 + i * 3, cy + 3 - i, 2, i + 1, i <= lap ? 'teal' : 'line');
  };
  const rag = (d, W, H, t) => {                      /* query finds three sources, they flow into the answer */
    const cyc = Math.floor(t / 4), k = (t % 4) / 4, gx = W - 27, qx = 3, qy = H / 2 | 0;
    const seed = (n) => { const v = Math.sin((cyc * 7 + n) * 78.233) * 43758.5; return v - Math.floor(v); };
    const hits = [0, 1, 2].map((r) => [Math.floor(seed(r) * 5), r * 2 + (seed(r + 9) > 0.5 ? 1 : 0)]);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) {
      const on = k > 0.3 && hits.some(([a, b]) => a === c && b === r);
      d(gx + c * 5, qy - 14 + r * 5, 3, 3, on ? 'teal' : 'line');
    }
    if (k < 0.3) for (let i = 0; i < 6; i++) d(Math.round(mix(qx + 5, gx - 3, k / 0.3)) - i * 2, qy, 1, 1, i ? 'soft' : 'sun');
    else hits.forEach(([c, r]) => {
      const x0 = gx + c * 5 - 1, y0 = qy - 13 + r * 5;
      for (let i = 0; i < 22; i++) { const u = i / 22; if (u < (k - 0.3) / 0.35) d(Math.round(mix(x0, qx + 14, u)), Math.round(mix(y0, qy, u * u * (3 - 2 * u))), 1, 1, 'teal'); }
    });
    d(qx, qy - 2, 4, 5, 'sun');
    const lines = k > 0.6 ? Math.min(3, Math.ceil((k - 0.6) / 0.08)) : 0;
    for (let i = 0; i < 3; i++) d(qx + 6, qy - 3 + i * 3, i === 2 ? 4 : 7, 1, i < lines ? 'ink' : 'line');
  };
  const array = (d, W, H, t) => {                    /* systolic array: work moves through in a diagonal wave */
    const n = Math.min(12, Math.floor((W - 4) / 5)), m = 6, x0 = (W - n * 5) >> 1, y0 = (H - m * 5) >> 1;
    for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) {
      const w = (((t * 7 - r - c) % 13) + 13) % 13;
      d(x0 + c * 5, y0 + r * 5, 4, 4, w < 1 ? 'sun' : w < 2.2 ? 'teal' : 'line');
      if (w >= 1 && w < 3.4) d(x0 + c * 5 + 1, y0 + r * 5 + 1, 2, 2, 'ink');
    }
  };
  const H1 = (n) => { const v = Math.sin(n * 127.1 + 3.3) * 43758.5453; return v - Math.floor(v); };
  const scan = (d, W, H, t) => {                     /* a sweep passes over patients and marks the ones at risk */
    const x = ((t * 14) % (W + 26)) - 4;
    for (let j = 0; j * 4 + 2 < H; j++) for (let i = 0; i * 4 + 2 < W; i++) {
      const px = i * 4 + 1, py = j * 4 + 1, risk = H1(i * 31 + j * 7) < 0.14, seen = px < x;
      if (risk && seen) { d(px - 1, py - 1, 4, 4, 'ink'); d(px, py, 2, 2, 'sun'); } else d(px, py, 2, 2, seen ? 'soft' : 'line');
    }
    if (x >= 0 && x < W) d(Math.round(x), 0, 1, H, 'ink');
  };
  const ouro = (d, W, H, t) => {                     /* OuroPlan: a snake that keeps checking its own tail */
    const cx = W / 2, cy = H / 2, rx = Math.min(W / 2 - 4, 24), ry = H / 2 - 3, a = t * 0.9, N = 46;
    const at = (q) => [Math.round(cx + Math.cos(q) * rx), Math.round(cy + Math.sin(q) * ry)];
    for (let i = N; i >= 0; i--) { const [x, y] = at(a - i * 0.122), w = i > 40 ? 1 : i > 30 ? 2 : 3; d(x - (w >> 1), y - (w >> 1), w, w, i % 5 === 2 ? 'soft' : 'ink'); }
    const [x, y] = at(a); d(x - 2, y - 2, 5, 5, 'ink'); d(x, y - 1, 1, 1, 'sun');
    const n = Math.floor(t * 1.2) % 5;               /* checked days in the middle */
    for (let i = 0; i < 4; i++) d((cx | 0) - 9 + i * 5, (cy | 0) - 2, 4, 4, i < n ? 'sun' : 'line');
  };
  const voice = (d, W, H, t) => {                    /* speech comes in as a wave, leaves as words */
    const mid = H >> 1, cut = (W * 0.6) | 0;
    for (let i = 0; i < cut; i += 3) {
      const e = Math.sin(i / cut * Math.PI), v = Math.abs(Math.sin(i * 0.41 - t * 4) * Math.sin(i * 0.17 + t * 1.7));
      const a = Math.max(1, Math.round(e * v * (H / 2 - 1))); d(i, mid - a, 2, a * 2, i > cut - 9 ? 'sun' : 'ink');
    }
    const T = (t * 9) % 46; let used = 0;
    [[9, 5], [4, 7, 3], [8, 4], [6]].forEach((row, r) => { let x = cut + 4; row.forEach((w) => { w = Math.min(w, W - x); for (let k = 0; k < w; k++) d(x + k, 3 + r * 5, 1, 2, used + k < T ? 'ink' : 'line'); used += w; x += w + 2; }); });
  };
  const sprout = (d, W, H, t) => {                   /* seedlings: teams that grow at their own pace */
    d(0, H - 2, W, 1, 'soft');
    for (let i = 0; i * 7 + 4 < W; i++) {
      const x = i * 7 + 3, top = 6 + H1(i + 2) * (H - 11), k = Math.min(1, ((t * 0.16 + H1(i + 40)) % 1.35) * 1.5), g = Math.round(top * k);
      if (!g) { d(x, H - 3, 1, 1, 'sun'); continue; }
      d(x, H - 2 - g, 1, g, 'teal');
      for (let y = 4; y < g; y += 5) { const s = (y / 5 | 0) % 2 ? 1 : -1; d(s > 0 ? x + 1 : x - 2, H - 2 - y, 2, 1, 'teal'); d(s > 0 ? x + 2 : x - 2, H - 3 - y, 1, 1, 'teal'); }
      if (k === 1) d(x - 1, H - 4 - g, 3, 2, H1(i + 9) < 0.35 ? 'sun' : 'ink');
    }
  };
  const patina = (d, W, H, t, tall) => {                   /* verdigris slowly creeping over metal */
    const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = 0.5 + 0.24 * Math.sin(x * 0.13 + t * 0.35 + Math.sin(y * 0.21 + t * 0.2) * 1.6) + 0.22 * Math.sin(y * 0.27 - x * 0.07 - t * 0.28) + 0.12 * Math.sin((x + y) * 0.31 + t * 0.5);
      const f = v * (1.12 - (y / H) * 0.95) * (tall ? clamp((0.6 - y / H) * 5) : 1), b = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
      if (f > 0.42 + b * 0.5) d(x, y, 1, 1, f > 0.72 + b * 0.34 ? 'ink' : 'teal'); else if (f > 0.12 + b * 0.5) d(x, y, 1, 1, 'deep');
    }
  };
  class Mini {
    constructor(cv, fn) {
      this.cv = cv; this.fn = fn; this.c = cv.getContext('2d');
      this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const ro = new ResizeObserver(() => this.fit()); ro.observe(cv);
      if ('fill' in cv.dataset) ro.observe(this.zone = cv.closest('.panel'));
      new IntersectionObserver(([e]) => { clearInterval(this.id); if (e.isIntersecting && !this.still) this.id = setInterval(() => document.hidden || this.draw(), 70); }).observe(cv);
    }
    fit() {
      const { cv } = this, cell = Math.max(3, Math.floor(cv.clientWidth / 62)), w = Math.floor(cv.clientWidth / cell);
      this.tall = !!this.zone && innerWidth >= 900;
      const rows = this.tall ? Math.ceil(this.zone.clientHeight / cell) : +cv.dataset.rows || 38;
      if (!w || (cell === this.cell && cv.width === w && cv.height === rows)) return;
      this.cell = cell; cv.width = w; cv.height = rows; cv.style.height = cv.height * cell + 'px'; this.draw();
    }
    palette() { this.col = null; this.draw(); }
    draw() {
      const { c, cv } = this; if (!cv.width) return;
      const cs = this.col ? null : getComputedStyle(cv);
      this.col ||= Object.fromEntries(['ink', 'soft', 'line', 'sun', 'teal', 'deep'].map((n) => [n, cs.getPropertyValue('--' + n).trim()]));
      c.clearRect(0, 0, cv.width, cv.height);
      this.fn((x, y, w, h, k) => { c.fillStyle = this.col[k]; c.fillRect(x, y, w, h); }, cv.width, cv.height, this.still ? 3.2 : performance.now() / 1000, this.tall);
    }
  }

  window.Scenes = {
    all: [],
    mount() {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('flat');
      const m = { loop, rag, array, scan, ouro, voice, sprout, patina };
      this.main = new Scene(document.getElementById('flight'), FLIGHT, flight);
      this.all.push(this.main);
      document.querySelectorAll('[data-mini]').forEach((c) => this.all.push(new Mini(c, m[c.dataset.mini])));
    },
    /* height of the text zone the scene has to leave clear, in px */
    text(px) { if (this.main) { this.main.text = px; if (this.main.w) this.main.draw(performance.now()); } },
    fit() { this.all.forEach((s) => s.fit?.()); },
    repaint() { this.all.forEach((s) => s.palette()); },
  };
})();
