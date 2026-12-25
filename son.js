// Sons d'atelier : de vrais enregistrements (feu, ébullition, bulles, eau, gouttes, moteur) mélangés en direct, plus la vapeur et les chocs fabriqués ici.
const R = (a, b) => a + Math.random() * (b - a), DIR = new URL('./sons/', import.meta.url);
// couche : [fichier, volume, vitesse gauche, vitesse droite, coupe-bas, coupe-haut, envoi vers l'écho]
const LIT = { bois: ['feu', 1.25, 1, .94, 60, 14000, .12], bulle: ['ebullition', .75, 1, .93, 100, 9000, .15], fremit: ['fond', .55, 1.25, 1.05, 70, 2600, .1], barbote: ['bulles', .5, .72, .9, 150, 5000, .22], coule: ['eau', .75, 1, .92, 220, 9000, .15], moteur: ['moteur', .3, .9, .91, 80, 1500, .1], pompe: ['moteur', .5, 1.45, 1.47, 90, 2600, .12] };
export class Son {
  constructor(ctx) {
    this.c = ctx || new (globalThis.AudioContext || globalThis.webkitAudioContext)(); const c = this.c; this.v = {}; this.g = {}; this.K = {}; this.files = {}; this.on = {}; this.t = c.currentTime + .05;
    this.out = c.createGain(); this.out.gain.value = 0; const lim = c.createDynamicsCompressor(); lim.threshold.value = -16; lim.knee.value = 12; lim.ratio.value = 5; lim.attack.value = .004; lim.release.value = .18; this.out.connect(lim); lim.connect(c.destination);
    // l'écho d'une salle d'alambic : premières réflexions, puis une queue qui s'assombrit
    const n = c.sampleRate * 1.7 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let q = 0; for (let i = 0; i < n; i++) { const u = i / n, a = .75 - .68 * Math.min(1, u * 2.2); q += a * ((Math.random() * 2 - 1) - q); d[i] = q * Math.pow(1 - u, 3.4) * (i < c.sampleRate * .012 ? 0 : 1); } [.013, .021, .034, .047].forEach((s, j) => d[(s + k * .003) * c.sampleRate | 0] += .75 / (j + 1)); }
    const cv = c.createConvolver(); cv.buffer = b; this.rev = c.createGain(); this.rev.gain.value = .5; this.rev.connect(cv); cv.connect(this.out);
    const L = c.sampleRate * 4 | 0, mk = f => { const u = c.createBuffer(1, L, c.sampleRate), d = u.getChannelData(0); f(d); for (let i = 0; i < 4000; i++) d[i] = d[i] * Math.sqrt(i / 4000) + d[L - 4000 + i] * Math.sqrt(1 - i / 4000); return u; }; this.white = mk(d => { for (let i = 0; i < L; i++) d[i] = Math.random() * 2 - 1; }); this.brown = mk(d => { let q = 0; for (let i = 0; i < L; i++) { q = (q + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = q * 3.5; } }); this.end = (L - 4000) / c.sampleRate;
    // brûleur à gaz : un grondement et un léger souffle
    this.bed('gaz', .3, .1, [[this.brown, 'lowpass', 480, .4, 1], [this.white, 'bandpass', 1150, .5, .05]]);
    // vapeur : l'air vibre dans le tuyau (trois résonances), puis le sifflement d'une vanne ouverte
    this.bed('souffle', 1.5, .35, [[this.white, 'bandpass', 210, 9, .5], [this.white, 'bandpass', 425, 11, .34], [this.white, 'bandpass', 655, 12, .2], [this.white, 'bandpass', 1500, .7, .035]]);
    this.bed('siffle', .3, .2, [[this.white, 'bandpass', 5200, .8, .22], [this.white, 'bandpass', 2300, 1.6, .16], [this.brown, 'bandpass', 420, .8, .35]]);
  }
  gate(id, k, wet) { const c = this.c, g = c.createGain(), w = c.createGain(); g.gain.value = 0; w.gain.value = wet; g.connect(this.out); g.connect(w); w.connect(this.rev); this.g[id] = g; this.K[id] = k; return g; }
  bed(id, k, wet, S) { const c = this.c, g = this.gate(id, k, wet); S.forEach(([buf, type, f, Q, a], i) => { const s = c.createBufferSource(), fl = c.createBiquadFilter(), m = c.createGain(), l = c.createOscillator(), d = c.createGain(); s.buffer = buf; s.loop = true; s.loopEnd = this.end; fl.type = type; fl.frequency.value = f; fl.Q.value = Q; m.gain.value = a; l.frequency.value = .11 + i * .13; d.gain.value = a * .35; l.connect(d); d.connect(m.gain); l.start(); s.connect(fl); fl.connect(m); m.connect(g); s.start(0, R(0, 3)); }); }
  file(n) { return this.files[n] ||= fetch(new URL(n + '.mp3', DIR)).then(r => { if (!r.ok) throw Error(n + ' ' + r.status); return r.arrayBuffer(); }).then(a => new Promise((y, z) => this.c.decodeAudioData(a, y, z))); }
  // boucle sans raccord : la fin est fondue dans le début
  async lit(id) {
    if (this.on[id]) return this.on[id]; return this.on[id] = (async () => {
      const [n, k, ra, rb, lo, hi, wet] = LIT[id], c = this.c, src = await this.file(n), sr = src.sampleRate, sk = sr * .08 | 0, x = src.getChannelData(0).subarray(sk, src.length - sk), f = sr * .9 | 0, N = x.length - f, u = c.createBuffer(1, N, sr), d = u.getChannelData(0); d.set(x.subarray(0, N)); for (let i = 0; i < f; i++) { const t = i / f; d[i] = x[i] * Math.sin(t * Math.PI / 2) + x[N + i] * Math.cos(t * Math.PI / 2); }
      const g = this.gate(id, k, wet), h = c.createBiquadFilter(), l = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = lo; l.type = 'lowpass'; l.frequency.value = hi; h.connect(l); l.connect(g);
      [[ra, -.55, 0], [rb, .55, .47]].forEach(([r, p, o]) => { const s = c.createBufferSource(); s.buffer = u; s.loop = true; s.playbackRate.value = r; if (c.createStereoPanner) { const q = c.createStereoPanner(); q.pan.value = p; s.connect(q); q.connect(h); } else s.connect(h); s.start(0, u.duration * o); });
      g.gain.setTargetAtTime((this.v[id] || 0) * k, c.currentTime, .4);
    })().catch(e => console.warn('son', id, e));
  }
  load(v) { const L = Object.keys(LIT).filter(k => v[k]).map(k => this.lit(k)); if (v.goutte || v.toc) L.push(this.file('gouttes').then(b => this.gt = b).catch(e => console.warn('son', e))); if (v.toc) L.push(this.lit('barbote')); return Promise.all(L); }
  mix(v, T = .45) { this.v = v; this.load(v); for (const k in this.g) this.g[k].gain.setTargetAtTime((v[k] || 0) * this.K[k], this.c.currentTime, T); }
  vol(x, T = .25) { this.out.gain.setTargetAtTime(x, this.c.currentTime, T); }
  note(t, f0, f1, d, a, type = 'sine', wet = 0) { const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + Math.min(.006, d * .2)); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(this.out); if (wet) g.connect(this.rev); o.start(t); o.stop(t + d + .02); }
  burst(t, f, Q, d, a, wet = 0) { const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.white; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = Q; g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.0004, t + d); s.connect(b); b.connect(g); g.connect(this.out); if (wet) g.connect(this.rev); s.start(t, R(0, 2)); s.stop(t + d + .02); }
  drop(t, r, a, lp) { if (!this.gt) return; const c = this.c, s = c.createBufferSource(), g = c.createGain(), l = c.createBiquadFilter(); s.buffer = this.gt; s.playbackRate.value = r; l.type = 'lowpass'; l.frequency.value = lp; g.gain.value = a; s.connect(l); l.connect(g); g.connect(this.out); g.connect(this.rev); s.start(t, .026 + .8 * (Math.random() * 6 | 0), .77); }
  copper(t, f, a, d) { [1, 1.52, 2.31, 3.47, 4.9].forEach((m, i) => this.note(t, f * m, f * m * .998, d / (1 + i * .5), a / (1 + i * .8), 'sine', 1)); this.burst(t, f * 5, 1, .03, a, 1); }
  // petits événements tirés au hasard, programmés un peu en avance
  plan(a, b) {
    const v = this.v, beat = (k, gap, f) => { if (!v[k]) { this['n' + k] = 0; return; } let t = Math.max(this['n' + k] || a, a); while (t < b) { f(t); t += gap(); } this['n' + k] = t; };
    beat('goutte', () => R(.3, .85), t => this.drop(t, R(.85, 1.3), R(.3, .55), 7000));
    beat('toc', () => R(.55, 1.15), t => { const p = R(.85, 1.15); this.note(t, 150 * p, 62 * p, .26, .7, 'sine', 1); this.copper(t, 190 * p, .1, .5); this.drop(t + .02, .34 * p, .7, 1400); });
    beat('verse', () => R(.008, .03), t => this.burst(t, R(1300, 4600), 2.5, R(.01, .025), R(.18, .6), .1));
  }
  tick() { const n = this.c.currentTime; if (this.t < n) this.t = n + .02; const e = n + .3; if (this.t < e) { this.plan(this.t, e); this.t = e; } }
  hit(k) { const t = this.c.currentTime + .02; if (k === 'vanne') { this.copper(t, 520, .3, .45); this.copper(t + .11, 390, .2, .6); } if (k === 'juste') [660, 990].forEach((f, i) => this.note(t + i * .11, f, f, .4, .17, 'sine', 1)); if (k === 'faux') this.note(t, 260, 200, .34, .3, 'triangle', 1); if (k === 'bravo') [523, 659, 784, 1047].forEach((f, i) => this.note(t + i * .1, f, f, .55, .14, 'sine', 1)); }
}
// quelle couche pour quel flux : le son suit ce que l'on voit
export function mixFor(id, def, step) {
  const s = def.steps[step], on = s ? s.on : null, v = {}, up = (k, x) => v[k] = Math.max(v[k] || 0, x), has = r => on && on.some(f => r.test(f)), all = !on, F = def.flux || (def.flux = []), any = r => F.some(f => r.test(f));
  const w = (r, k, x, y = x * .5) => { if (has(r)) up(k, x); else if (all && any(r)) up(k, y); };
  const feu = { charentais: 'gaz', armagnacais: 'gaz', 'terre-cuite': 'bois', philippin: 'bois' }[id]; if (feu) up(feu, all ? .55 : has(/^~/) ? 1 : .3);
  w(/^~/, 'bulle', 1, .5); if (v.bulle) up('fremit', v.bulle * .8); if (all && any(/^(vap|v1)$/)) { up('bulle', .45); up('fremit', .4); }
  w(/-bul$/, 'barbote', .9, .35); w(/^(steam|eauv|chemise)$/, 'siffle', 1, .4); w(/^trav$/, 'siffle', .6, .3); w(/^(vap|v\d|col|bras|haut|passe|gin|.*-vap)$/, 'souffle', .8, .4); w(/(goutte|gouttes|sort|cond)$/, 'goutte', 1, 1); w(/^(eau\d|eauf|entre|monte|vin|mout|froid|tour|sortie|retour|feints|deph|tombe|ruis2?|refl|reflux2?|.*-liq)$/, 'coule', .8, .3); w(/^air2?$/, 'pompe', 1, .35);
  if (id === 'rotovap') up('moteur', step === 1 ? 1 : .55); if (id === 'rotovap' && step !== 0) delete v.pompe; if (id === 'sous-vide' && !v.pompe) up('pompe', .22);
  if (id === 'doubler-thumper') { if (step === 2) v.toc = 1; else delete v.toc; } if (id === 'baijiu' && step === 1) v.verse = 1; if (id === 'three-chamber' && step === 2) { v.coule = 1; delete v.goutte; } return v;
}
