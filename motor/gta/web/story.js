// Verdade ou Mito #3 — GTA 6 x Avatar (VERDADE; tema quente). Voz 27,8 s + logo (926 quadros); fim = mesma cena do quadro 1 (loop).
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 926, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 110, light: 'dia' },
  { id: 'vm', a: 111, b: 157, light: 'dia' },
  { id: 'rec', a: 158, b: 234, light: 'dia' },
  { id: 'avatar', a: 235, b: 314, light: 'dia' },
  { id: 'susp', a: 315, b: 358, light: 'dia' },
  { id: 'virada', a: 359, b: 394, light: 'dia' },
  { id: 'grana', a: 395, b: 474, light: 'dia' },
  { id: 'cine', a: 475, b: 520, light: 'dia' },
  { id: 'placar', a: 521, b: 566, light: 'dia' },
  { id: 'cm', a: 567, b: 641, light: 'dia' },
  { id: 'manda', a: 642, b: 769, light: 'dia' },
  { id: 'segue', a: 770, b: 855, light: 'dia' },
  { id: 'fim', a: 856, b: 925, light: 'dourada' },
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
  hook: [{ f: 0, ...CA }, { f: 110, ...CB }],
  vm: [{ f: 111, ...CB }, { f: 157, ...CA }],
  rec: [{ f: 158, ...CA }, { f: 234, ...CB }],
  avatar: [{ f: 235, ...CB }, { f: 314, ...CA }],
  susp: [{ f: 315, ...CL2 }, { f: 358, pos: [0.05, 1.55, 3.2], look: [0.05, 2.0, 0], fov: 40 }],
  virada: [{ f: 359, ...CL }, { f: 394, ...CL2 }],
  grana: [{ f: 395, ...CA }, { f: 474, ...CB }],
  cine: [{ f: 475, ...CB }, { f: 520, ...CA }],
  placar: [{ f: 521, ...CA }, { f: 566, ...CB }],
  cm: [{ f: 567, ...CL2 }, { f: 641, ...CL }],
  manda: [{ f: 642, ...CA }, { f: 769, ...CB }],
  segue: [{ f: 770, ...CL }, { f: 855, ...CL2 }],
  fim: [{ f: 856, ...CB }, { f: 925, ...CA }],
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
  if (['hook','vm','rec','avatar','grana','cine','placar','manda','fim'].includes(S.id)) return { focus: dist(C.pos, [0, 2, 0]), cinf: 2 };
  return { focus: dist(C.pos, [0, 1.5, 0]), cinf: 6 }; };
export const worldAt = (f) => ({ pyrS: 1, scaf: false });

const life = (f, seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1), blink: blinkAt(f, seed) }; };
const R = (T, who, o, pos) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2] });
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], wv = q(f * 0.3 % 6.283, 1);
  const P = (who, seed, o, pos) => out.push(R(T, who, { seed, ...life(f, seed), facing: 0, ...o }, pos));
  switch (S.id) {
    case 'susp': P('amigo', 71, { expr: 'nervous', look: 0.5, L: 'hang', R: 'hip' }, L1); P('civB', 72, { expr: 'nervous', look: -0.5, L: 'hip', R: 'hang' }, R1); break;
    case 'virada': P('amigo', 71, { expr: 'shock', look: 0.3, L: 'up', R: 'up' }, L1); P('civB', 72, { expr: 'laugh', look: -0.3, L: 'wave', R: 'up', wv }, R1); break;
    case 'cm': P('amigo', 71, { expr: 'grin', look: 0, L: 'hang', R: 'point' }, L1); P('civB', 72, { expr: 'nervous', look: 0, L: 'hip', R: 'up' }, R1); break;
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
  const card = (key, fn, a = -99) => out.push(FX(key, fn, CP, 1.5 * pop(f, a)));
  const wob = q(0.12 * Math.sin(f * 0.15), 2);
  const scale = (tl, a) => card('sc' + tl, (p) => PL.scaleGF(p, tl), a);
  switch (S.id) {
    case 'hook': scale(wob);
      st('q', -12, [0.03, 2.15, -0.6], 1.2, ['GTA 6 FEZ NUM DIA', ['MAIS QUE O AVATAR', '#ffd23f'], ['NO CINEMA INTEIRO?', '#ffd23f']], '#a8323a', '#fff', [46, 46, 46]); break;
    case 'vm': scale(wob); st('vm', 112, [0.03, 2.3, -0.6], 0.95, [['VERDADE', '#7b3fe4'], 'OU', ['MITO?', '#7b3fe4']], '#fff', K, [80, 50, 90]); break;
    case 'rec': card('gb' + bob, (p) => PL.gameBox(p, bob, true), 159);
      st('rec', 164, PT, 1.1, ['RECORDE', ['NO MUNDO?', '#ffd23f']], '#1f9d55', '#fff', [66, 62], 0.03); break;
    case 'avatar': { const t = q(ramp(f, 240, 312), 2); card('cn' + t, (p) => PL.cinema(p, t, false), 236);
      st('av', 242, PT, 1.1, ['O FILME MAIS', ['RICO DA HISTÓRIA!', '#ffd23f']], '#2f6fb2', '#fff', [54, 48]); break; }
    case 'susp': { const n = Math.floor((f - 315) / 8) % 3; out.push(FX('qm' + n, (p) => PL.qm(p, n), [0.03, 1.75, 0.3], 0.5));
      st('resp', 317, [0.03, 2.4, -0.6], 0.85, ['E A RESPOSTA', 'É...'], K, '#ffd23f', [58, 62]); break; }
    case 'virada': out.push(FX('stamp', (p) => PL.stamp(p, true), [0.03, 1.55, 0.2], 1.0 * pop(f, 360, 8))); break;
    case 'grana': { const t = q(ramp(f, 396, 470), 2); card('mn' + t, (p) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; PL.cardBg(g, '#1f6a3a', '#7fd06a'); g.restore(); PL.money(p, t); }, 396);
      st('bi', 400, PT, 1.1, [['QUASE US$ 4 BI', '#ffd23f'], 'EM 1 DIA!'], K, '#fff', [58, 66], 0.03); break; }
    case 'cine': card('cs', (p) => PL.cinema(p, 1, true), 476);
      st('av3', 478, PT, 1.1, ['AVATAR NO CINEMA:', ['MENOS DE US$ 3 BI', '#ffd23f']], '#a8323a', '#fff', [44, 48]); break;
    case 'placar': { const tl = q(0.35 * E.back(ramp(f, 522, 540)), 2); scale(tl, -99);
      st('pl', 526, PT, 1.1, [['JOGO 1 X 0 FILME', '#ffd23f']], K, '#fff', [58], -0.03); break; }
    case 'cm': st('cm', 570, [0.03, 2.25, -0.6], 0.9, ['COMENTA:', ['JÁ COMPROU', '#ffd23f'], 'OU', ['VAI ESPERAR?', '#7fe08a']], '#e0453a', '#fff', [56, 66, 44, 60]); break;
    case 'manda': card('fg' + bob, (p) => PL.folga(p, bob), 643);
      st('mg', 648, PT, 1.1, ['MANDA PRO AMIGO', ['QUE PEDIU FOLGA!', '#ffd23f']], '#2f6fb2', '#fff', [46, 48]); break;
    case 'segue': st('c3', 772, [0.03, 2.25, -0.6], 0.9, ['SEGUE', '@PALITOLANDIA.IA', ['PRA VER O PRÓXIMO', '#ffd23f']], '#2f6fb2', '#fff', [90, 50, 38]); break;
    case 'fim': scale(wob); st('logo', 859, PT, 1.1, ['PALITOLÂNDIA.IA', 'curiosidades animadas'], '#ffd23f', K, [54, 36]);
      if (f >= 863) { const t = q(((f - 863) / 40) % 1, 2); out.push(FX('fst' + t, (p) => T.fxStars(p, t), [0, 3.1, -0.4], 1.8)); } break;
  }
  return out;
};
