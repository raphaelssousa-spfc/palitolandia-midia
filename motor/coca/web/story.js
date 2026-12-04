// Parece Mentira #15 — Coca-Cola x Torre Eiffel. Voz 27,6 s + logo (920 quadros); fim = mesma cena do quadro 1 (loop).
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 920, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 90, light: 'dia' },
  { id: 'torre', a: 91, b: 200, light: 'dia' },
  { id: 'tv', a: 201, b: 312, light: 'dia' },
  { id: 'susp', a: 313, b: 353, light: 'dia' },
  { id: 'virada', a: 354, b: 533, light: 'dia' },
  { id: 'vovo', a: 534, b: 614, light: 'dia' },
  { id: 'cm', a: 615, b: 674, light: 'dia' },
  { id: 'manda', a: 675, b: 765, light: 'dia' },
  { id: 'segue', a: 766, b: 850, light: 'dia' },
  { id: 'fim', a: 851, b: 919, light: 'dourada' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const BASE = { fogNear: 120, fogFar: 1000, shadowExt: 9 };
export const LIGHTS = {
  dia: { ...BASE, az: 50, el: 50, sky: '#fff6e8', ground: '#7fb85a', hemi: 1.2, sun: '#fff3dc', sunI: 2.1, fog: '#dcecfa', skyTop: '#4f9fe6', skyHor: '#d4e9fb', sat: 1.1, vig: 0.2 },
  quente: { ...BASE, az: 60, el: 52, sky: '#fff0d0', ground: '#d9b077', hemi: 1.2, sun: '#fff0cc', sunI: 2.3, fog: '#f3e2bf', skyTop: '#3f9be8', skyHor: '#f6e4c0', sat: 1.15, vig: 0.2 },
  poente: { ...BASE, az: 75, el: 16, sky: '#ffcf9e', ground: '#8a5a48', hemi: 1.0, sun: '#ff9a5a', sunI: 2.2, fog: '#e88a6a', skyTop: '#5a3f8a', skyHor: '#ff9a6a', sat: 1.2, vig: 0.32 },
  dourada: { ...BASE, az: 30, el: 18, sky: '#ffe0b8', ground: '#a8b860', hemi: 1.05, sun: '#ffb874', sunI: 2.3, fog: '#ffe0c0', skyTop: '#6e8fe0', skyHor: '#ffcf9e', sat: 1.16, vig: 0.26 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light], shadowExt: 9 });
const L1 = [-0.48, 0, 0.1], R1 = [0.52, 0, -0.1], C1 = [0.02, 0, -0.6];
const FLY = { pos: [0.05, 1.8, 5.6], look: [0.05, 2.6, -6], fov: 46 }, FLY2 = { pos: [0.05, 1.8, 5.0], look: [0.05, 2.5, -6], fov: 44 };
const CL = { pos: [0.05, 1.45, 4.4], look: [0.05, 1.95, 0], fov: 40 }, CL2 = { pos: [0.05, 1.5, 3.8], look: [0.05, 2.0, 0], fov: 40 };
const CA = { pos: [0.03, 2.0, 5.0], look: [0.03, 2.0, -0.4], fov: 41 }, CB = { pos: [0.03, 2.0, 5.0], look: [0.03, 2.0, -0.4], fov: 39 };
const CAMS = {
  hook: [{ f: 0, ...CA }, { f: 90, ...CB }],
  torre: [{ f: 91, ...CB }, { f: 200, ...CA }],
  tv: [{ f: 201, ...CA }, { f: 312, ...CB }],
  susp: [{ f: 313, ...CL2 }, { f: 353, pos: [0.05, 1.55, 3.2], look: [0.05, 2.0, 0], fov: 40 }],
  virada: [{ f: 354, ...CL }, { f: 533, ...CL2 }],
  vovo: [{ f: 534, ...CA }, { f: 614, ...CB }],
  cm: [{ f: 615, ...CL2 }, { f: 674, ...CL }],
  manda: [{ f: 675, ...CA }, { f: 765, ...CB }],
  segue: [{ f: 766, ...CL }, { f: 850, ...CL2 }],
  fim: [{ f: 851, ...CB }, { f: 919, ...CA }],
};
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: [] });
  const fl = (a, n, k) => (f >= a && f < a + n ? k * (1 - (f - a) / n) : 0);
  c.flash = SHOTS.slice(1).reduce((acc, s) => acc + fl(s.a, 4, 0.3), 0);
  c.shadowAt = [0, 0, -0.3];
  return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f);
  if (['hook','torre','tv','vovo','manda','fim'].includes(S.id)) return { focus: dist(C.pos, [0, 2, 0]), cinf: 2 };
  return { focus: dist(C.pos, [0, 1.5, 0]), cinf: 6 }; };
export const worldAt = (f) => ({ pyrS: 1, scaf: false });

const life = (f, seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1), blink: blinkAt(f, seed) }; };
const R = (T, who, o, pos) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2] });
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], wv = q(f * 0.3 % 6.283, 1);
  const P = (who, seed, o, pos) => out.push(R(T, who, { seed, ...life(f, seed), facing: 0, ...o }, pos));
  switch (S.id) {
    case 'susp': P('amigo', 71, { expr: 'nervous', look: 0.5, L: 'hang', R: 'hip' }, L1); P('civB', 72, { expr: 'nervous', look: -0.5, L: 'hip', R: 'hang' }, R1); break;
    case 'virada': P('amigo', 71, { expr: 'shock', look: 0.3, L: 'up', R: 'up' }, L1); P('civB', 72, { expr: f < 420 ? 'shock' : 'laugh', look: -0.3, L: 'wave', R: 'up', wv }, R1); break;
    case 'cm': P('amigo', 71, { expr: 'grin', look: 0, L: 'hang', R: 'point' }, L1); P('civB', 72, { expr: 'laugh', look: 0, L: 'up', R: 'hip' }, R1); break;
    case 'segue': P('amigo', 71, { expr: 'laugh', look: 0, L: 'hang', R: 'wave', wv }, L1); P('civB', 72, { expr: 'grin', look: 0, L: 'wave', R: 'hip', wv }, R1); break;
  }
  return out;
};

const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
import * as PL from './placas.js';
const plate = PL.plate, K = '#1a1030';
const pop = (f, a, d = 12) => Math.max(E.back(ramp(f, a, a + d)), 0.001);
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const st = (key, a, pos, s, lines, bg, fg, sizes, rot) => { if (f >= a) out.push(FX(key, (p) => plate(p, lines, bg, fg, sizes, rot), pos, s * pop(f, a))); };
  const bob = q((f * 0.12) % 6.283, 1), CP = [0.03, 0.05, -0.4], PT = [0.03, 2.1, -0.6];
  const card = (key, fn, a = -99) => out.push(FX(key + bob, (p) => fn(p, bob), CP, 1.5 * pop(f, a)));
  const tower = (p) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; PL.cardBg(g); g.save(); g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.clip(); g.fillStyle = '#7fbf5a'; g.fillRect(16, 740, 560, 80); g.restore(); PL.eiffelT(g, 300, 760, 1.15, true, 0); g.restore(); };
  switch (S.id) {
    case 'hook': card('sip', PL.sip);
      st('q', -12, PT, 1.1, ['QUEM VEIO 1º?', ['COCA-COLA OU', '#ffd23f'], ['TORRE EIFFEL?', '#ffd23f']], '#a8323a', '#fff', [50, 58, 58]); break;
    case 'torre': out.push(FX('tw', tower, CP, 1.5 * pop(f, 92)));
      st('tw', 100, PT, 1.1, ['DE FERRO,', ['VELHINHA...', '#ffd23f']], '#2f6fb2', '#fff', [56, 66]); break;
    case 'tv': card('tv', (p, b) => PL.tvXmas(p, f * 0.05), 202);
      st('tv', 208, PT, 1.1, ['REFRI É', ['COISA MODERNA?', '#ffd23f']], '#1f9d55', '#fff', [56, 52], 0.03); break;
    case 'susp': { const n = Math.floor((f - 313) / 8) % 3; out.push(FX('qm' + n, (p) => PL.qm(p, n), [0.03, 1.75, 0.3], 0.5));
      st('resp', 315, [0.03, 2.4, -0.6], 0.85, ['A RESPOSTA', 'É...'], K, '#ffd23f', [58, 62]); break; }
    case 'virada': st('dt', 358, [0.03, 2.3, -0.6], 1.05, [['COCA-COLA: 1886', '#ffd23f'], 'TORRE EIFFEL: 1889', ['QUASE 3 ANOS ANTES!', '#7fe08a']], K, '#fff', [52, 44, 42], 0.02); break;
    case 'vovo': card('vv', PL.vovo, 535);
      st('vv', 540, PT, 1.1, ['A COCA É A', ['VOVÓ DA TORRE!', '#ffd23f']], '#7b3fe4', '#fff', [52, 56]); break;
    case 'cm': st('cm', 618, [0.03, 2.25, -0.6], 0.9, ['COMENTA:', ['COCA', '#ffd23f'], 'OU', ['GUARANÁ?', '#7fe08a']], '#e0453a', '#fff', [56, 76, 44, 72]); break;
    case 'manda': card('bf', PL.breakfast, 676);
      st('mg', 680, PT, 1.1, ['MANDA PRO AMIGO', ['DO REFRI NO CAFÉ!', '#ffd23f']], '#2f6fb2', '#fff', [46, 46]); break;
    case 'segue': st('c3', 768, [0.03, 2.25, -0.6], 0.9, ['SEGUE', '@PALITOLANDIA.IA', ['PRA VER O PRÓXIMO', '#ffd23f']], '#2f6fb2', '#fff', [90, 50, 38]); break;
    case 'fim': card('sip', PL.sip); st('logo', 854, PT, 1.1, ['PALITOLÂNDIA.IA', 'curiosidades animadas'], '#ffd23f', K, [54, 36]);
      if (f >= 858) { const t = q(((f - 858) / 40) % 1, 2); out.push(FX('fst' + t, (p) => T.fxStars(p, t), [0, 3.1, -0.4], 1.8)); } break;
  }
  return out;
};
