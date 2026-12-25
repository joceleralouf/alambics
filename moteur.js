// Moteur 3D des alambics : coupes, liquides, vapeurs, étapes. Une seule scène vivante à la fois.
import * as T from './three.min.js';
const PI = Math.PI, V = (x, y, z = 0) => new T.Vector3(x, y, z), mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
export const S = (pts, n = 7) => { // courbe lisse passant par les points [rayon, hauteur]
  const c = new T.SplineCurve(pts.map(p => new T.Vector2(...p))), o = [];
  for (let i = 0; i <= (pts.length - 1) * n; i++) { const p = c.getPoint(i / ((pts.length - 1) * n)); o.push([Math.max(0, p.x), p.y]); }
  return o;
};
const COL = { vapF: '#ffdcae', vapM: '#ff9f3d', vapH: '#ff5a0a', steam: '#f4fbff', wash: '#b5702a', dist: '#14c08c', water: '#4aa3e0', air: '#9fb4c4', oil: '#d8b13c' };

/* ---------- atelier : renderer, lumière, matières ---------- */
let R, env, time = { value: 0 }, wipe = new T.Plane(V(1, 0, 0), 0);
const M = {}, CUT = {};
function tex(draw, w = 256, h = 256, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
function workshop() {
  R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.22; R.localClippingEnabled = true;
  const s = new T.Scene(), p = (x, y, z, w, h, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(30, 24, 12), new T.MeshBasicMaterial({ color: '#6d625c', side: T.BackSide })));
  p(-12, 10, 12, 9, 14, '#fff3e6', 7); p(14, 6, 9, 5, 16, '#e8f1ff', 4); p(0, 18, 0, 18, 10, '#ffffff', 3.4); p(0, -14, 4, 30, 14, '#8b6a55', .8); p(-4, 2, 18, 3, 10, '#ffffff', 2.4);
  const g = new T.PMREMGenerator(R); env = g.fromScene(s, .035).texture; g.dispose();
  const rnd = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(7);
  const wood = tex((c, w, h) => { c.fillStyle = '#9a6538'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(${60 + rnd() * 50},${30 + rnd() * 25},10,.28)`; c.fillRect(i * 32, 0, 32, h); c.fillStyle = 'rgba(30,14,4,.75)'; c.fillRect(i * 32, 0, 2, h); for (let k = 0; k < 9; k++) { c.fillStyle = `rgba(40,20,6,${.06 + rnd() * .14})`; c.fillRect(i * 32 + rnd() * 30, 0, 1 + rnd() * 1.6, h); } } });
  const brick = tex((c, w, h) => { c.fillStyle = '#cdb9a6'; c.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { const v = rnd() * 34; c.fillStyle = `rgb(${158 + v},${76 + v * .6},${52 + v * .4})`; c.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } });
  const std = (color, metalness, roughness, x = {}) => new T.MeshStandardMaterial({ color, metalness, roughness, envMap: env, envMapIntensity: 1, side: T.DoubleSide, ...x });
  const def = (n, m, cut) => { M[n] = m; CUT[n] = new T.MeshStandardMaterial({ color: cut, roughness: .75, metalness: 0, envMap: env, envMapIntensity: .55, emissive: cut, emissiveIntensity: .22 }); };
  def('copper', std('#e8996c', 1, .25), '#f6b08a'); def('patina', std('#b9694a', .8, .44), '#f0a47e'); def('steel', std('#c3c9ce', 1, .3), '#dfe5ea'); def('brass', std('#d3a448', 1, .28), '#f1d08a');
  def('iron', std('#2b2a2c', .7, .48), '#77747a'); def('wood', std('#fff', 0, .78, { map: wood }), '#dcb27c'); def('red', std('#a3352a', .1, .5), '#e79a86');
  def('brick', std('#fff', 0, .92, { map: brick }), '#d99a78'); def('adobe', std('#c39a6d', 0, .96), '#e3c39b'); def('clay', std('#b9643c', 0, .8), '#e2a079'); def('white', std('#eceae6', .05, .4), '#fff');
  def('stone', std('#b9b1a8', 0, .95), '#d8d2ca'); def('reed', std('#c6a35a', 0, .7), '#ead29a'); def('dark', std('#3a3634', .2, .7), '#777');
  def('glass', std('#dff3f7', .1, .04, { transparent: true, opacity: .2, depthWrite: false, envMapIntensity: 1.6 }), '#bfe3ea');
}
const NOISE = `float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
const LIQ = { wash: ['#a8641f', .93], agave: ['#b07a35', .95], water: ['#4fa8e8', .49], low: ['#8fd3c4', .62], dist: ['#2fc79a', .72], grain: ['#b98d55', 1], marc: ['#6d3b46', 1], hot: ['#8cc4ea', .6] };

/* ---------- géométrie ---------- */
function geo(pos, nor, idx, uv) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; }
function normals2(p) { return p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; }); }
const dense = p => { // arêtes vives nettes, courbes lisses : on ne serre la maille qu'autour des vrais angles
  const o = [], n = p.length, dir = i => Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]), sharp = p.map((_, i) => i > 0 && i < n - 1 && Math.abs(((dir(i) - dir(i - 1) + 3 * PI) % (2 * PI)) - PI) > .42);
  p.forEach((q, i) => { if (i) { const a = p[i - 1], d = Math.hypot(q[0] - a[0], q[1] - a[1]), f = Math.min(.35, .03 / (d || 1)); if (d > .001) { if (sharp[i - 1]) o.push([mix(a[0], q[0], f), mix(a[1], q[1], f)]); if (sharp[i]) o.push([mix(q[0], a[0], f), mix(q[1], a[1], f)]); } } o.push(q); }); return o;
};
function revolve(p, a0, a1, seg, flip) {
  const N = normals2(p), pos = [], nor = [], uv = [], idx = [], n = p.length, f = flip ? -1 : 1; let L = [0]; for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  for (let i = 0; i <= seg; i++) { const a = mix(a0, a1, i / seg), c = Math.cos(a), s = Math.sin(a); p.forEach((q, j) => { pos.push(q[0] * c, q[1], q[0] * s); nor.push(N[j][0] * c * f, N[j][1] * f, N[j][0] * s * f); uv.push(i / seg, L[j] / 6); }); }
  for (let i = 0; i < seg; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + 1, c = a + n, d = c + 1; flip ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); }
  return geo(pos, nor, idx, uv);
}
function strip(A, B) { // bande plane dans z=0 entre deux lignes
  const pos = [], nor = [], idx = []; A.forEach((a, i) => { pos.push(a[0], a[1], 0, B[i][0], B[i][1], 0); nor.push(0, 0, 1, 0, 0, 1); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }); return geo(pos, nor, idx);
}
function inner(p, t) { const N = normals2(p); return p.map((q, i) => [Math.max(0, q[0] - N[i][0] * t), q[1] - N[i][1] * t]); }
function line(pts, bend) { // ligne à coudes arrondis
  const P = pts.map(p => V(...p)), o = [P[0]];
  for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], la = a.distanceTo(b), lc = b.distanceTo(c), r = Math.min(bend, la * .5, lc * .5), p = b.clone().lerp(a, r / la), q = b.clone().lerp(c, r / lc); for (let k = 0; k <= 9; k++) { const t = k / 9, u = 1 - t; o.push(new T.Vector3().addScaledVector(p, u * u).addScaledVector(b, 2 * u * t).addScaledVector(q, t * t)); } }
  o.push(P[P.length - 1]); return o;
}
class Poly extends T.Curve { constructor(p) { super(); this.p = p; this.l = [0]; for (let i = 1; i < p.length; i++) this.l.push(this.l[i - 1] + p[i].distanceTo(p[i - 1])); this.len = this.l[p.length - 1]; } getPoint(t, o = V(0, 0)) { const d = t * this.len; let i = 1; while (i < this.p.length - 1 && this.l[i] < d) i++; return o.copy(this.p[i - 1]).lerp(this.p[i], clamp((d - this.l[i - 1]) / (this.l[i] - this.l[i - 1] || 1))); } getPointAt(t, o) { return this.getPoint(t, o); } getTangentAt(t, o) { return this.getTangent(t, o); } }

/* ---------- trousse de construction d'une scène ---------- */
class Kit {
  constructor() { this.g = new T.Group(); this.front = new T.Group(); this.g.add(this.front); this.front.visible = false; this.flows = {}; this.coils = {}; this.liqs = {}; this.tick = []; this.trash = []; this.fm = {}; }
  mesh(g, m, to = this.g) { const o = new T.Mesh(g, m); to.add(o); this.trash.push(g); return o; }
  fmat(m) { return this.fm[m] ||= (() => { const c = M[m].clone(); c.clippingPlanes = [wipe]; this.trash.push(c); return c; })(); }
  at(o, x, y) { o.position.x = x; o.position.y = y; return o; }
  shell(x, y, prof, { t = .14, m = 'copper', inm, seg = 40, to } = {}) {
    const p = dense(prof), q = inner(p, t), G = to || this.g;
    this.at(this.mesh(revolve(p, PI, 2 * PI, seg), M[m], G), x, y); this.at(this.mesh(revolve(q, PI, 2 * PI, seg, true), M[inm || (m === 'copper' ? 'patina' : m)], G), x, y);
    this.at(this.mesh(strip(q, p), CUT[m], G), x, y); this.at(this.mesh(strip(p.map(a => [-a[0], a[1]]), q.map(a => [-a[0], a[1]])), CUT[m], G), x, y);
    if (!to && m !== 'glass') this.at(this.mesh(revolve(p, 0, PI, seg), this.fmat(m), this.front), x, y);
    return prof;
  }
  full(x, y, prof, m = 'brass', z = 0, to) { const o = this.at(this.mesh(revolve(dense(prof), 0, 2 * PI, 32), M[m], to), x, y); o.position.z = z; return o; }
  ring(x, y, r, h = .2, m = 'brass', w = .16) { this.shell(x, y, [[r - .02, 0], [r + w, 0], [r + w, h], [r - .02, h]], { t: .001, m }); }
  // liquide à niveau variable ; bulles dessinées dans la matière
  liq(id, x, y, prof, { t = .14, k = 'wash', lv = 1, boil = 0, plume, to, fz = .012, inside } = {}) {
    let p = inner(dense(prof), t + .01); let top = p.length, lo = p.reduce((m, q, i) => q[1] < p[m][1] ? i : m, 0); for (let i = lo + 1; i < p.length; i++) if (p[i][1] < p[i - 1][1] - .02) { top = i; break; } p = p.slice(0, top); if (p[0][0] > .01) p.unshift([0, p[0][1]]);
    lo = p.reduce((m, q, i) => q[1] < p[m][1] ? i : m, 0); const y0 = p[lo][1], y1 = p[p.length - 1][1], rad = Y => { for (let i = lo + 1; i < p.length; i++) if (p[i][1] >= Y) { const a = p[i - 1], b = p[i]; return mix(a[0], b[0], clamp((Y - a[1]) / (b[1] - a[1] || 1))); } return p[p.length - 1][0]; };
    const [c, op] = LIQ[k], U = { uLv: { value: lv }, uBoil: { value: boil }, uPl: { value: new T.Vector3(...(plume || [0, -99, 99])) }, uT: time };
    const mat = new T.MeshStandardMaterial({ color: c, transparent: op < 1, opacity: op, roughness: k === 'grain' || k === 'marc' ? .95 : .18, metalness: 0, envMap: env, envMapIntensity: .7, side: T.DoubleSide, depthWrite: op > .8 });
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;uniform float uLv,uBoil,uT;uniform vec3 uPl;' + NOISE + `
float bub(vec2 p,float s,float v){p.y-=uT*v;p*=s;vec2 i=floor(p),f=fract(p)-.5;float r=h1(i);if(r<.45)return 0.;vec2 o=(vec2(h1(i+3.),h1(i+7.))-.5)*.5;float d=length(f-o),R=.08+.16*h1(i+9.);return smoothstep(R,R-.05,d)*(.35+.65*smoothstep(R-.12,R,d));}`)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat wv=uLv+uBoil*.05*sin(vP.x*5.+uT*6.)+.012*sin(vP.x*3.+uT*2.);if(vP.y>wv)discard;')
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + (k === 'grain' || k === 'marc' ? 'vec2 gp=vec2(vP.x+vP.z,vP.y);float gr=ns(gp*7.)*.6+ns(gp*15.+4.)*.4;gl_FragColor.rgb*=.55+.8*gr;' : 'float pl=step(uPl.y,vP.y)*smoothstep(uPl.z,uPl.z*.4,abs(vP.x-uPl.x));float b=(bub(vP.xy,3.2,1.5)+bub(vP.xy+9.,5.,2.1))*pl*uBoil;gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.95,.86),b*.75);gl_FragColor.rgb*=mix(.78,1.08,smoothstep(uLv-3.,uLv,vP.y));'));
    };
    const ck = k === 'grain' || k === 'marc' ? 'liqS' : 'liqL'; mat.customProgramCacheKey = () => ck;
    const G = to || this.g, back = this.at(this.mesh(revolve(p, PI, 2 * PI, 32, true), mat, G), x, y), rin = Y => { if (!inside) return -1; const q = inside.p; let l = q.reduce((m, a, i) => a[1] < q[m][1] ? i : m, 0); if (Y - inside.y <= q[l][1]) return 0; for (let i = l + 1; i < q.length; i++) if (q[i][1] >= Y - inside.y) return mix(q[i - 1][0], q[i][0], (Y - inside.y - q[i - 1][1]) / (q[i][1] - q[i - 1][1] || 1)); return q[q.length - 1][0]; }, Pf = inside ? Array.from({ length: 60 }, (_, i) => { const Y = mix(y0 + .001, y1, i / 59); return [rad(Y), Y]; }) : p, face = this.at(this.mesh(strip(Pf.map(a => [inside ? Math.min(rin(a[1]), a[0]) : -a[0], a[1]]), Pf), mat, G), x, y);
    if (inside) { const o = this.at(this.mesh(strip(Pf.map(a => [-a[0], a[1]]), Pf.map(a => [-Math.min(rin(a[1]), a[0]), a[1]])), mat, G), x, y); o.position.z = -fz; } face.position.z = -fz; if (op < .5) { face.material = mat.clone(); face.material.onBeforeCompile = mat.onBeforeCompile; face.material.customProgramCacheKey = mat.customProgramCacheKey; face.material.opacity = .26; face.material.depthWrite = false; this.trash.push(face.material); } back.renderOrder = 1; face.renderOrder = 3;
    const sm = new T.MeshStandardMaterial({ color: c, transparent: true, opacity: Math.min(1, op + .15), roughness: k === 'grain' || k === 'marc' ? .95 : .12, envMap: env, envMapIntensity: 1.1, side: T.DoubleSide, depthWrite: false }); const sg = new T.CircleGeometry(1, 36, PI, PI); sg.rotateX(PI / 2); sg.scale(1, 1, 1);
    { const a = sg.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, -Math.abs(a.getZ(i))); sg.computeVertexNormals(); } const surf = this.at(this.mesh(sg, sm, G), x, y); surf.renderOrder = 2; this.trash.push(mat, sm);
    if (inside) surf.visible = false; const h = { y0, y1, rad, U, set: v => { v = clamp(v, y0 + .02, y1 - .02); h.lv = v; U.uLv.value = v; const r = rad(v); surf.scale.set(r, 1, r); surf.position.y = y + v; }, boil: v => U.uBoil.value = v }; h.set(lv); h.base = lv; h.b0 = boil; return this.liqs[id] = h;
  }
  pipe(pts, r, { m = 'copper', bend = 1.2, r1, cut = true, inm } = {}) {
    if (!cut || pts.some(p => p[2])) { const c = new Poly(line(pts, bend)); return this.mesh(new T.TubeGeometry(c, Math.min(160, c.p.length * 3), r, 14), M[m]); }
    const L = line(pts, bend), n = L.length, tot = [0]; for (let i = 1; i < n; i++) tot.push(tot[i - 1] + L[i].distanceTo(L[i - 1]));
    const N = L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], d = b.clone().sub(a).normalize(); return [-d.y, d.x]; }), rr = i => mix(r, r1 ?? r, tot[i] / tot[n - 1]);
    const sweep = (a0, a1, k, flip) => { const pos = [], nor = [], idx = [], w = 13; L.forEach((p, i) => { for (let j = 0; j < w; j++) { const a = mix(a0, a1, j / (w - 1)), c = Math.cos(a), s = Math.sin(a), q = rr(i) * k; pos.push(p.x + N[i][0] * c * q, p.y + N[i][1] * c * q, s * q); nor.push(N[i][0] * c * (flip ? -1 : 1), N[i][1] * c * (flip ? -1 : 1), s * (flip ? -1 : 1)); if (i && j) { const e = i * w + j; flip ? idx.push(e - w - 1, e - w, e - 1, e - w, e, e - 1) : idx.push(e - w - 1, e - 1, e - w, e - w, e - 1, e); } } }); return geo(pos, nor, idx); };
    this.mesh(sweep(PI, 2 * PI, 1), M[m]); this.mesh(sweep(PI, 2 * PI, .8, true), M[inm || (m === 'copper' ? 'patina' : m)]); this.mesh(sweep(0, PI, 1), this.fmat(m), this.front);
    for (const s of [1, -1]) { const A = L.map((p, i) => [p.x + N[i][0] * s * rr(i) * .8, p.y + N[i][1] * s * rr(i) * .8]), B = L.map((p, i) => [p.x + N[i][0] * s * rr(i), p.y + N[i][1] * s * rr(i)]); const o = this.mesh(strip(A, B), CUT[m]); o.material = CUT[m]; if (s > 0) { const ix = o.geometry.index.array; for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; } } o.geometry.index.needsUpdate = true; }
  }
  // serpentin d'un seul tenant : la vapeur y devient liquide, visible dans la matière
  coil(id, x, y0, y1, Rr, n, r, { into = [], out = [], m = 'copper', to, vap = 0 } = {}) {
    const p = []; line([...into, [x + Rr, y1, 0]], .7).forEach(q => p.push(q)); const K = n * 26; for (let i = 1; i <= K; i++) { const a = i / K * n * 2 * PI; p.push(V(x + Rr * Math.cos(a), mix(y1, y0, i / K), -Rr * Math.sin(a))); } line([[x + Rr, y0, 0], ...out], .6).slice(1).forEach(q => p.push(q));
    const c = new Poly(p), U = { uT: time, uOn: { value: 1 }, uL: { value: c.len } }, mat = M[m].clone(); mat.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU=uv.x;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vU;uniform float uT,uOn,uL;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
float q=fract(vU*uL/2.6-uT*.9),pu=smoothstep(0.,.35,q)*smoothstep(1.,.55,q),liqd=smoothstep(.18,.55,vU)*${vap ? '.12' : '1.'};vec3 fc=mix(vec3(1.,.42,.06),vec3(.03,.72,.5),liqd);diffuseColor.rgb=mix(diffuseColor.rgb,fc,uOn*pu*.5);totalEmissiveRadiance+=fc*pu*uOn*.85;`); };
    mat.customProgramCacheKey = () => 'serp' + vap; this.trash.push(mat); this.mesh(new T.TubeGeometry(c, Math.min(900, Math.round(K * 1.3) + 40), r, 10), mat, to); return this.coils[id] = { U, base: 1, set: v => U.uOn.value = v };
  }
  tank(id, x, y, Rt, h, { m = 'steel', n = 6, r = .2, into, side = 1, Rc = Rt * .62, out, glass = true, hoops, o = 2.4, cm = 'copper' } = {}) {
    const p = [[0, 0], [Rt, 0], [Rt, h]]; this.shell(x, y, p, { m, t: .12 }); this.liq(id + '-eau', x, y, p, { k: 'water', t: .12, lv: h - .5 }); if (m === 'wood' || hoops) [.5, h * .5, h - .7].forEach(q => this.ring(x, y + q, Rt, .18, 'iron', .06)); else this.ring(x, y + h - .12, Rt, .14, m, .08);
    const xe = x + side * (Rt + 1.35), ye = y + o; out ||= side > 0 ? [[x + Rc, ye - .15, 0], [xe, ye - .25, 0], [xe, ye - .8, 0]] : [[x + Rc, ye - .1, 0], [x + Rc - .4, ye - .35, 0], [xe, ye - .45, 0], [xe, ye - .85, 0]];
    this.coil(id, x, y + o + .15, y + h - 1.25, Rc, n, r, { m: cm, into: into || [[x, y + h + .6, 0], [x, y + h - 1.25, 0]], out }); const e = out[out.length - 1]; if (glass) this.glass(id + '-verre', e[0], y, .8, 1.35); this.flow(id + '-goutte', { p: [[e[0], e[1] - .02, .03], [e[0], e[1] - 1.35, .05]], n: 7, c: [COL.dist], s: .3, v: 2.2, st: 'drop' }); return e;
  }
  glass(id, x, y, r, h, k = 'dist') { const p = [[0, 0], [r * .9, 0], [r, .15], [r, h]]; this.full(x, y, p, 'glass'); this.liq(id, x, y, p, { k, t: .06, lv: .3 }); }
  // colonne à plateaux ; renvoie les chemins de la vapeur et du liquide
  col(id, x, y, Rc, h, { n, first, gap, m = 'copper', caps = 3, liq = 'wash', top = true, bottom = true, rings = 1, pl = 'brass', rich = [.1, .7], active, th = .12, dir = 1 } = {}) {
    const pr = [...(bottom ? [[0, 0]] : []), [Rc, 0], [Rc, h], ...(top ? [[0, h]] : [])]; this.shell(x, y, pr, { m, t: th }); const r = Rc - th - .01, half = new T.CylinderGeometry(r, r, 1, 30, 1, false, PI / 2, PI); // moitié arrière
    const inst = (g, mt, L) => { const o = new T.InstancedMesh(g, mt, L.length), q = new T.Matrix4(); L.forEach((e, i) => o.setMatrixAt(i, q.compose(V(e[0], e[1], e[2]), new T.Quaternion(), V(e[3] ?? 1, e[4] ?? 1, e[5] ?? 1)))); this.g.add(o); this.trash.push(g, o); return o; };
    const Y = Array.from({ length: n }, (_, i) => first + i * gap); inst(half, M[pl], Y.map(v => [x, y + v, 0, 1, .09, 1])); inst(new T.PlaneGeometry(2 * r, .09), CUT[pl], Y.map(v => [x, y + v, .004]));
    if (liq) { const [c, op] = LIQ[liq], lm = new T.MeshStandardMaterial({ color: c, transparent: true, opacity: Math.max(.75, op), roughness: .15, envMap: env, side: T.DoubleSide }); this.trash.push(lm); const hh = Math.min(.2, gap * .24); const o = inst(half.clone(), lm, Y.map(v => [x, y + v + .045 + hh / 2, 0, .995, hh, .995])); const o2 = inst(new T.PlaneGeometry(2 * r, hh), lm, Y.map(v => [x, y + v + .045 + hh / 2, .002])); this.plq = this.plq || {}; this.plq[id] = [o, o2]; }
    if (caps) { const L = []; Y.forEach(v => { for (let i = 0; i < caps; i++) L.push([x + (caps > 1 ? (i / (caps - 1) - .5) * 2 * r * .56 : 0), y + v + .04, -r * .2]); for (let i = 0; i < caps - 1; i++) L.push([x + ((i + .5) / (caps - 1) - .5) * 2 * r * .56, y + v + .04, -r * .58]); }); const u = Math.min(gap * .42, .5); inst(revolve([[u * .5, 0], [u * .52, u * .55], [u * .3, u * .85], [0, u * .95]], 0, 2 * PI, 14), M[pl], L); }
    else { const L = []; Y.forEach(v => { for (let i = 0; i < 11; i++) L.push([x + (i / 10 - .5) * 2 * r * .78, y + v, .008]); }); inst(new T.PlaneGeometry(.09, .092), M.dark, L); }
    if (n > 1) inst(new T.CylinderGeometry(.09, .09, 1, 8), M[pl], Y.slice(1).map((v, i) => [x + (i % 2 ? 1 : -1) * dir * (r - .17), y + v - gap / 2 + .12, -.14, 1, gap * .86, 1]));
    if (rings) for (let i = 0; i < n; i += rings) this.ring(x, y + first + (i - .5) * gap, Rc, .1, m === 'copper' ? 'brass' : m, .1);
    const C = [COL.vapF, COL.vapM, COL.vapH], cc = q => new T.Color(C[0]).lerp(new T.Color(q < .5 ? C[1] : C[2]), q < .5 ? q * 2 : 1); this.flow(id + '-vap', { p: [[x, y + first - gap * .6, r * .7], [x, y + first + (n - .2) * gap, r * .7]], n: 26 * Math.min(n, 9), c: [cc(rich[0]), cc(rich[1])], s: .62, v: 1.5 });
    this.flow(id + '-bul', { p: [[x, y + first + .1, r * .72], [x, y + first + gap * .5, r * .75]], n: 16 * n, c: ['#fff4e0', '#ffd9a8'], s: .26, v: .7, st: 'drop', rep: [n, gap] });
    if (liq) { const z = [], q = []; for (let i = n - 1; i >= 0; i--) { const s = ((i % 2) ? 1 : -1) * dir; q.push([x + s * (r - .2), y + Y[i] + .2, .07], [x - s * (r - .2), y + Y[i] + .2, .07]); } this.flow(id + '-liq', { p: q, n: 14 * n, c: [liq === 'wash' ? COL.wash : COL.dist, liq === 'wash' ? '#7d5a34' : COL.dist], s: .34, v: 1.7, st: 'drop', z: .1 }); }
    return { r, top: y + h, Y };
  }
  // gros plan : plateau troué et sa nappe de liquide, coupés dans z = 0
  plaque(y, r, h, cut, m = 'copper') { const d = new T.CylinderGeometry(r, r, h, 48, 1, false, PI / 2, PI), o = this.mesh(d, M[m]); o.position.y = y + h / 2; let x = -r; [...cut, [r, r]].forEach(c => { if (c[0] > x) { const q = this.mesh(new T.PlaneGeometry(c[0] - x, h), CUT[m]); q.position.set((x + c[0]) / 2, y + h / 2, .01); } x = c[1]; }); }
  nappe(y, h, r, cut, col) { const mt = new T.MeshStandardMaterial({ color: col, transparent: true, opacity: .5, roughness: .12, envMap: env, side: T.DoubleSide, depthWrite: false }), sf = mt.clone(); sf.opacity = .72; this.trash.push(mt, sf); let x = -r; [...cut].sort((a, b) => a[0] - b[0]).concat([[r, r]]).forEach(c => { if (c[0] > x) { const q = this.mesh(new T.PlaneGeometry(c[0] - x, h), mt); q.position.set((x + c[0]) / 2, y + h / 2, -.02); q.renderOrder = 3; } x = c[1]; }); const g = new T.CircleGeometry(r, 48, 0, PI); g.rotateX(-PI / 2); const s = this.mesh(g, sf); s.position.y = y + h; s.renderOrder = 2; }
  flow(id, { p, n = 60, c, s = .55, v = 1.6, st = 'soft', rep = [1, 0], z = 0, on = 1 }) {
    if (st === 'soft') n = Math.round(n * 1.5);
    const L = line(p.map(q => [q[0], q[1], 0]), 1), C = new Poly(L), src = new Poly(p.map(q => V(q[0], q[1]))), K = 96, d = new Float32Array(K * 4); for (let i = 0; i < K; i++) { const t = i / (K - 1), a = C.getPoint(t); let j = 1, u = t * src.len; while (j < p.length - 1 && src.l[j] < u) j++; d.set([a.x, a.y, 0, mix(p[j - 1][2] ?? .2, p[j][2] ?? .2, clamp((u - src.l[j - 1]) / (src.l[j] - src.l[j - 1] || 1)))], i * 4); }
    const tx = new T.DataTexture(d, K, 1, T.RGBAFormat, T.FloatType); tx.needsUpdate = true; const g = new T.BufferGeometry(), a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([(i + Math.random() * .8) / n, Math.random(), Math.random(), Math.random()], i * 4); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('a', new T.BufferAttribute(a, 4)); g.boundingSphere = new T.Sphere(V(0, 0), 1e3);
    const cs = c.map(q => new T.Color(q)), U = { uT: time, uP: { value: tx }, uC: { value: cs[0] }, uD: { value: cs[1] || cs[0] }, uS: { value: s }, uV: { value: v / C.len }, uA: { value: on }, uH: this.H, uR: { value: new T.Vector2(...rep) }, uZ: { value: z } };
    const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `attribute vec4 a;uniform sampler2D uP;uniform float uT,uS,uV,uA,uH,uZ;uniform vec2 uR;varying float vA,vK,vS;
void main(){float t=fract(a.x+uT*uV*(.8+.4*a.y));vec4 q=mix(texture2D(uP,vec2((floor(t*95.)+.5)/96.,.5)),texture2D(uP,vec2((min(floor(t*95.)+1.,95.)+.5)/96.,.5)),fract(t*95.));float an=a.z*6.283+uT*(.5-a.y)*.9,rr=sqrt(a.w)*q.w;vec3 p=vec3(q.x+cos(an)*rr,q.y+(q.w>.4?sin(uT*1.1+a.z*20.)*.12:sin(an)*rr*.7),-abs(sin(an))*rr*.85+uZ+.03);p.y+=floor(a.z*uR.x)*uR.y;
vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;vK=t;vS=a.w;vA=uA*smoothstep(0.,.05,t)*smoothstep(1.,.94,t);${st === 'soft' ? 'gl_PointSize=uS*(.7+1.1*a.y)*mix(.62,1.,smoothstep(.3,1.1,q.w))*uH/-mv.z;' : 'gl_PointSize=uS*(.55+.5*a.y)*uH/-mv.z;'}}`,
      fragmentShader: `uniform vec3 uC,uD;varying float vA,vK,vS;void main(){vec2 p=gl_PointCoord-.5;float d=length(p);${st === 'soft' ? 'float k=exp(-d*d*13.)*smoothstep(.5,.34,d);gl_FragColor=vec4(mix(uC,uD,vK)*(1.+.12*k),vA*k*.5);' : 'float k=smoothstep(.5,.4,d);if(k<.01)discard;float hl=smoothstep(.2,.05,length(p-vec2(-.13,-.15)));gl_FragColor=vec4(mix(uC,uD,vK)*(1.-.5*smoothstep(.25,.5,d))+hl*.7,vA*k);'}
#include <colorspace_fragment>
}` });
    const o = new T.Points(g, m); o.renderOrder = 6; o.frustumCulled = false; this.g.add(o); this.trash.push(g, m, tx); return this.flows[id] = { U, o, base: on, set: q => { U.uA.value = q; o.visible = q > .01; } };
  }
  fire(x, y, w, h, n = 3, wood) { // flammes calculées, foyer à gaz ou à bois
    for (let i = 0; i < n; i++) { const m = new T.ShaderMaterial({ uniforms: { uT: time, uK: { value: i * 7.3 } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.NormalBlending, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float uT,uK;${NOISE}void main(){vec2 p=vec2(u.x*${(w * .9).toFixed(1)}+uK,u.y);float n=ns(vec2(p.x*1.6,p.y*2.2-uT*2.6))*.6+ns(vec2(p.x*3.4,p.y*4.6-uT*4.4))*.4;float tg=.35+.65*pow(abs(sin(p.x*${wood ? '1.7' : '3.1'})),.7);float e=smoothstep(0.,.08,u.x)*smoothstep(1.,.92,u.x);float f=smoothstep(.0,.35,n*1.25*tg*e+.12-u.y);vec3 c=mix(vec3(.95,.25,.02),mix(vec3(1.,.55,.08),vec3(1.,.88,.42),smoothstep(.7,1.,f)*smoothstep(.55,.1,u.y)),smoothstep(.15,.75,f));${wood ? '' : 'c=mix(c,vec3(.25,.5,1.),smoothstep(.16,.0,u.y)*.8);'}gl_FragColor=vec4(c,f*.95);
}` }); this.trash.push(m); const o = this.mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y + h / 2, -.5 - i * .9); o.renderOrder = 4; }
    const l = new T.PointLight('#ff8a3c', 26, 11, 1.6); l.position.set(x, y + .8, -.4); this.g.add(l); this.tick.push(t => l.intensity = 24 + 5 * Math.sin(t * 9) + 4 * Math.sin(t * 23));
  }
  box(x, y, w, h, d, m, z = 0, round) { const o = this.mesh(new T.BoxGeometry(w, h, d), M[m]); o.position.set(x, y + h / 2, z); if (m === 'brick' || m === 'wood') { const u = o.geometry.attributes.uv, n = o.geometry.attributes.normal; for (let i = 0; i < u.count; i++) { const a = Math.abs(n.getX(i)) > .5 ? d : w, b = Math.abs(n.getY(i)) > .5 ? d : h; u.setXY(i, u.getX(i) * a / 5, u.getY(i) * b / 5); } } return o; }
  hearth(x, y, w, h, d, t = .7, m = 'brick', open = 0) { // foyer coupé : fond, deux côtés, sole
    this.box(x, y, w, t, d / 2, m, -d / 4); this.box(x - w / 2 + t / 2, y + t, t, h - t, d / 2, m, -d / 4); this.box(x + w / 2 - t / 2, y + t, t, h - t, d / 2, m, -d / 4); this.box(x, y + t, w - 2 * t, h - t, t, m, -d / 2 + t / 2);
    [[x, y + t / 2, w, t], [x - w / 2 + t / 2, y + t + (h - t) / 2, t, h - t], [x + w / 2 - t / 2, y + t + (h - t) / 2, t, h - t]].forEach(q => { const o = this.mesh(new T.PlaneGeometry(q[2], q[3]), CUT[m]); o.position.set(q[0], q[1], .006); });
    const f = this.mesh(new T.BoxGeometry(w, h, d / 2), this.fmat(m), this.front); f.position.set(x, y + h / 2, d / 4 + .01);
  }
  rod(a, b, r, m = 'steel', to) { const A = V(...a), B = V(...b), o = this.mesh(new T.CylinderGeometry(r, r, A.distanceTo(B), 14), M[m], to); o.position.copy(A).lerp(B, .5); o.quaternion.setFromUnitVectors(V(0, 1), B.sub(A).normalize()); return o; }
  ball(x, y, z, r, m, to) { const o = this.mesh(new T.SphereGeometry(r, 20, 14), M[m], to); o.position.set(x, y, z); return o; }
  bits(n, x, y, w, h, z, cols, r) { const g = new T.IcosahedronGeometry(r, 1), m = new T.MeshStandardMaterial({ roughness: .7, envMap: env, envMapIntensity: .6 }), o = new T.InstancedMesh(g, m, n), q = new T.Matrix4(); let s = 5; const rd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const k = .7 + rd() * .7, xx = (rd() * 2 - 1); q.compose(V(x + xx * w / 2, y + rd() * h, -rd() * z * Math.sqrt(1 - xx * xx)), new T.Quaternion().setFromEuler(new T.Euler(rd() * 6, rd() * 6, 0)), V(k * (.8 + rd() * .5), k, k)); o.setMatrixAt(i, q); o.setColorAt(i, new T.Color(cols[i % cols.length]).multiplyScalar(.8 + rd() * .4)); } this.g.add(o); this.trash.push(g, m, o); return o; }
  floor(x0, x1, y) { const t = tex((c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(30,14,8,.5)'); g.addColorStop(.6, 'rgba(30,14,8,.22)'); g.addColorStop(1, 'rgba(30,14,8,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }, 128, 128), m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), o = this.mesh(new T.PlaneGeometry((x1 - x0) * 1.2, 13), m); o.rotation.x = -PI / 2; o.position.set((x0 + x1) / 2, y, -1); o.renderOrder = -1; this.trash.push(t, m); }
  dispose() { this.trash.forEach(o => o.dispose && o.dispose()); }
}
Kit.prototype.H = { value: 800 }; export { COL, V, mix, clamp, ease, T, M };

/* ---------- lecteur ---------- */
export class Player {
  constructor(host, def, cb = {}) {
    this.cb = cb; if (!R) workshop(); this.h = host; this.d = def; this.q = s => host.querySelector(s); const st = this.q('.stage'); R.domElement.className = 'gl'; st.prepend(R.domElement); this.st = st;
    this.k = new Kit(); this.k.sfx = n => this.play && this.vis && cb.hit && cb.hit(n); def.build(this.k); def.flux = [...Object.keys(this.k.flows), ...Object.entries(this.k.liqs).filter(e => e[1].b0).map(e => '~' + e[0])]; this.k.floor(def.box[0], def.box[2], def.box[1]); this.scene = new T.Scene(); this.scene.add(this.k.g); const sun = new T.DirectionalLight('#fff', 1.5); sun.position.set(-8, 14, 12); this.scene.add(sun, new T.AmbientLight('#fff', .25));
    this.cam = new T.PerspectiveCamera(20, 1, 1, 400); this.az = this.az0 = def.az ?? -.3; this.el = this.el0 = .14; this.zoom = 1; this.f = [...def.box]; this.step = -1; this.p = 0; this.play = !matchMedia('(prefers-reduced-motion:reduce)').matches; this.open = 1; this.wo = 1; this.dpr = Math.min(devicePixelRatio || 1, 2); this.slow = [];
    this.lab = [...host.querySelectorAll('.lb')]; this.ac = new AbortController(); this.events(); this.size(); this.ro = new ResizeObserver(() => this.size()); this.ro.observe(st); this.io = new IntersectionObserver(e => { this.vis = e[0].isIntersecting; this.cb.state && this.cb.state(this); }); this.io.observe(st); this.vis = true; this.go(-1, true); this.last = performance.now(); this.loop = this.loop.bind(this); if (!globalThis.__still) this.raf = requestAnimationFrame(this.loop);
  }
  events() {
    const o = { signal: this.ac.signal }, c = R.domElement, P = new Map(); let d0 = 0, z0 = 1;
    c.onpointerdown = e => { P.set(e.pointerId, [e.clientX, e.clientY]); if (e.pointerType === 'mouse') c.setPointerCapture(e.pointerId); if (P.size === 2) { const [a, b] = [...P.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = this.zoom; } this.touched = true; };
    c.onpointermove = e => { const a = P.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const [p, q] = [...P.values()]; this.zoom = clamp(z0 * Math.hypot(p[0] - q[0], p[1] - q[1]) / d0, .7, 4); } else { this.az = clamp(this.az - dx * .007, -1.25, 1.25); this.el = clamp(this.el + dy * .005, -.12, .8); } };
    c.onpointerup = c.onpointercancel = c.onlostpointercapture = e => P.delete(e.pointerId); c.addEventListener('wheel', e => { if (!e.ctrlKey && !this.touched) return; e.preventDefault(); this.zoom = clamp(this.zoom * Math.exp(-e.deltaY * .0015), .7, 4); }, { ...o, passive: false });
    c.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { ...o, passive: false });
    this.q('.play').addEventListener('click', () => { this.play = !this.play; this.ui(); }, o); this.q('.prev').addEventListener('click', () => this.go(this.step < 0 ? this.d.steps.length - 1 : this.step - 1), o); this.q('.next').addEventListener('click', () => this.next(), o);
    const cp = this.q('.cap'); let sx = null, sy = 0; cp.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { ...o, passive: true }); cp.addEventListener('touchend', e => { if (sx == null) return; const x = e.changedTouches[0].clientX - sx, y = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(x) < 45 || Math.abs(x) < Math.abs(y) * 1.5) return; x < 0 ? this.next() : this.step > -1 && this.go(this.step - 1); }, o);
    host_steps(this).forEach((b, i) => b.addEventListener('click', () => this.go(i), o));
    this.lab.forEach((e, i) => e.addEventListener('click', () => this.pick === i ? this.go(-1) : this.near(i), o));
    this.q('.all').addEventListener('click', () => { this.az = this.az0; this.el = this.el0; this.zoom = 1; this.go(-1); }, o);
  }
  next() { if (this.step === this.d.steps.length - 1) { if (this.cb.end) this.cb.end(); else this.go(0); } else this.go(this.step + 1); }
  // une pièce choisie : on zoome dessus et on joue l'étape où elle travaille
  near(i) {
    const S = this.d.steps, q = this.d.parts[i], has = j => S[j] && S[j].k && S[j].k.includes(i + 1); let j = q[4] ?? -1; if (has(this.step)) j = this.step; else if (q[4] == null) S.forEach((s, n) => { if (has(n)) j = n; });
    this.go(j); this.pick = i; const b = this.d.box, r = q[5] || (b[3] - b[1]) * .2, y = Math.max(q[3], b[1] + r * .8); this.to = [q[2] - r, y - r, q[2] + r, y + r]; if (!matchMedia('(prefers-reduced-motion:reduce)').matches) this.play = true; this.ui();
  }
  go(i, first) { this.pick = null; const n = this.d.steps.length; if (i >= n || i < -1) i = -1; this.step = i; this.p = 0; const s = this.d.steps[i]; if (!first) { this.zoom = 1; this.az = this.az0; this.el = this.el0; } this.to = s && s.box ? [...s.box] : [...this.d.box]; this.to[1] = Math.max(this.to[1], this.d.box[1] - .4); const on = s ? new Set(s.on) : null, k = this.k, D = this.d.idle || {};
    for (const id in k.flows) k.flows[id].to = on ? +on.has(id) : k.flows[id].base; for (const id in k.coils) k.coils[id].to = on ? +on.has(id) : 1; for (const id in k.liqs) { const q = k.liqs[id]; q.bt = on ? (on.has('~' + id) ? 1 : 0) : q.b0; } this.apply(0); this.ui(); }
  apply(p) { const s = this.d.steps[this.step]; for (const id in this.k.liqs) { const q = this.k.liqs[id], r = s && s.lv && s.lv[id]; q.tg = r ? mix(q.y0 + (q.y1 - q.y0) * r[0], q.y0 + (q.y1 - q.y0) * r[1], p) : q.base; } if (this.d.live) this.d.live(this.k, this.step, p); }
  ui() { this.cb.state && this.cb.state(this); const s = this.d.steps[this.step], n = this.d.steps.length; const fr = q => q.replace(/ ([:;?!%])/g, '\u00a0$1').replace(/ °C/g, '\u00a0°C'); this.q('.cap b').textContent = s ? `${this.step + 1}/${n} ${s.n}` : 'Vue complète'; this.q('.cap span').textContent = fr(s ? s.t : this.d.tout + ' Touche un numéro pour zoomer dessus.'); const nx = this.q('.next'); nx.textContent = !s ? 'Commencer' : this.step < n - 1 ? 'Étape suivante' : this.cb.end ? 'Faire le quiz' : 'Recommencer'; this.q('.prev').disabled = !s; const pl = this.q('.play'); pl.classList.toggle('stop', !this.play); pl.setAttribute('aria-label', this.play ? 'Mettre en pause' : 'Relancer l’animation'); this.q('.all').hidden = !s; host_steps(this).forEach((b, i) => { b.setAttribute('aria-current', i === this.step); b.firstElementChild.style.transform = `scaleX(${i <= this.step ? 1 : 0})`; }); this.lab.forEach((e, i) => { const on = this.pick == null ? !!(s && s.k && s.k.includes(i + 1)) : this.pick === i; e.classList.toggle('off', !!s && !on && this.pick == null); e.classList.toggle('on', on); });
    if (this.pick != null) { const q = this.d.parts[this.pick]; this.q('.cap b').textContent = q[0]; this.q('.cap span').textContent = fr(q[1] + (s ? `\nÉtape ${this.step + 1}, ${s.n}. ${s.t}` : '')); } this.cb.text && this.cb.text(this.q('.cap span')); this.nw = this.lab.map(e => e.lastElementChild.offsetWidth); }
  size() { const w = this.st.clientWidth, h = this.st.clientHeight; if (!w || !h) return; this.w = w; this.hh = h; R.setPixelRatio(this.dpr); R.setSize(w, h, false); Kit.prototype.H.value = h * this.dpr / (2 * Math.tan(10 * PI / 180)); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  view() { const f = this.f, w = f[2] - f[0], h = f[3] - f[1], t = Math.tan(10 * PI / 180), a = this.cam.aspect, d = Math.max(h / 2 / t, w * Math.cos(Math.min(.5, Math.abs(this.az))) / 2 / t / a) * 1.13 / this.zoom + 2, c = V((f[0] + f[2]) / 2, (f[1] + f[3]) / 2, -.6); this.cam.position.set(c.x + d * Math.sin(this.az) * Math.cos(this.el), c.y + d * Math.sin(this.el), c.z + d * Math.cos(this.az) * Math.cos(this.el)); this.cam.lookAt(c); this.cam.updateMatrixWorld(); }
  tickAll(dt) {
    const k = this.k, e = 1 - Math.exp(-dt * 3.2), s = this.d.steps[this.step];
    if (this.play) { time.value += dt; this.p += dt / (s ? s.s || 7 : 6); if (this.p >= 1) this.p = 0; this.apply(ease(clamp(this.p * 1.15))); k.tick.forEach(q => q(time.value)); }
    for (let i = 0; i < 4; i++) this.f[i] = mix(this.f[i], this.to[i], 1 - Math.exp(-dt * 2.6)); for (const id in k.flows) { const q = k.flows[id]; q.set(mix(q.U.uA.value, q.to, e)); } for (const id in k.coils) { const q = k.coils[id]; q.set(mix(q.U.uOn.value, q.to, e)); } for (const id in k.liqs) { const q = k.liqs[id]; q.boil(mix(q.U.uBoil.value, q.bt, e)); q.set(mix(q.lv, q.tg, this.play ? 1 - Math.exp(-dt * 6) : e)); }
    this.wo = mix(this.wo, this.open, 1 - Math.exp(-dt * 4)); k.front.visible = this.wo < .985; wipe.set(V(-1, 0, 0), mix(this.d.box[2] + 3, this.d.box[0] - 3, this.wo));
    this.view(); R.render(this.scene, this.cam); const L = this.d.pts, B = []; this.lab.forEach((el, i) => { const v = V(...L[i]).project(this.cam), x = (v.x + 1) / 2 * this.w, y = (1 - v.y) / 2 * this.hh, out = x < 8 || y < 8 || x > this.w - 8 || y > this.hh - 8; el.hidden = out; if (out) return; el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      if (el.classList.contains('on')) { const w = this.nw[i] || el.lastElementChild.offsetWidth, l = clamp(x - w / 2, 8, this.w - w - 8); let q = y - 50; if (q < 6) q = y + 18; if (this.pick === i) B.push({ el, x, y, l: 10, q: 12, w }); else B.push({ el, x, y, l, q, w }); } });
    B.sort((a, b) => a.q - b.q); for (let k = 0; k < 3; k++) for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j]; if (a.l < b.l + b.w + 4 && b.l < a.l + a.w + 4 && Math.abs(a.q - b.q) < 36) b.q = a.q + 36 > b.y - 34 && a.q + 36 < b.y + 14 ? b.y + 18 : a.q + 36; }
    B.forEach(b => b.el.lastElementChild.style.transform = `translate(${(b.l - b.x).toFixed(1)}px,${(Math.min(b.q, this.hh - 38) - b.y).toFixed(1)}px)`);
  }
  loop(n) { this.raf = requestAnimationFrame(this.loop); const dt = Math.min(.05, (n - this.last) / 1000); this.last = n; if (!this.vis || document.hidden) return; this.tickAll(dt); this.slow.push(dt); if (this.slow.length > 45) { const a = this.slow.reduce((x, y) => x + y) / this.slow.length; this.slow = []; if (a > .03 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr * .8); this.size(); } } }
  kill() { cancelAnimationFrame(this.raf); this.ac.abort(); this.ro.disconnect(); this.io.disconnect(); this.k.dispose(); R.renderLists.dispose(); R.domElement.remove(); }
}
const host_steps = p => [...p.h.querySelectorAll('.segs button')];
