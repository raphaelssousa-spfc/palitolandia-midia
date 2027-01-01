// Vênus: um dia dura mais que um ano (rotação 243 dias x órbita 225 dias). Plano 30 dias, vaga 5 (gancho: afirmação impossível). Banco #23.
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 866, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 68, light: 'dia' },
  { id: 'p1', a: 69, b: 137, light: 'dia' },
  { id: 'p2', a: 138, b: 224, light: 'dia' },
  { id: 'p3', a: 225, b: 305, light: 'dia' },
  { id: 'susp', a: 306, b: 345, light: 'dia' },
  { id: 'virada', a: 346, b: 463, light: 'dia' },
  { id: 'v2', a: 464, b: 545, light: 'dia' },
  { id: 'bolo', a: 546, b: 636, light: 'dia' },
  { id: 'marca', a: 637, b: 713, light: 'dia' },
  { id: 'segue', a: 714, b: 799, light: 'dia' },
  { id: 'fim', a: 800, b: 865, light: 'dourada' },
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
  hook: [{ f: 0, ...CA }, { f: 68, ...CB }],
  p1: [{ f: 69, ...CB }, { f: 137, ...CA }],
  p2: [{ f: 138, ...CA }, { f: 224, ...CB }],
  p3: [{ f: 225, ...CB }, { f: 305, ...CA }],
  susp: [{ f: 306, ...CL2 }, { f: 345, pos: [0.05, 1.55, 3.2], look: [0.05, 2.0, 0], fov: 40 }],
  virada: [{ f: 346, ...CA }, { f: 463, ...CB }],
  v2: [{ f: 464, ...CB }, { f: 545, ...CA }],
  bolo: [{ f: 546, ...CA }, { f: 636, ...CB }],
  marca: [{ f: 637, ...CB }, { f: 713, ...CA }],
  segue: [{ f: 714, ...CL2 }, { f: 799, ...CL }],
  fim: [{ f: 800, ...CA }, { f: 865, ...CB }],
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
  if (['hook', 'p1', 'p2', 'p3', 'virada', 'v2', 'bolo', 'marca', 'fim'].includes(S.id)) return { focus: dist(C.pos, [0, 2, 0]), cinf: 2 };
  return { focus: dist(C.pos, [0, 1.5, 0]), cinf: 6 }; };
export const worldAt = (f) => ({ pyrS: 1, scaf: false });

const life = (f, seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1), blink: blinkAt(f, seed) }; };
const R = (T, who, o, pos) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2] });
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], wv = q(f * 0.3 % 6.283, 1);
  const P = (who, seed, o, pos) => out.push(R(T, who, { seed, ...life(f, seed), facing: 0, ...o }, pos));
  switch (S.id) {
    case 'susp': P('amigo', 71, { expr: 'nervous', look: 0.5, L: 'hang', R: 'hip' }, L1); P('civB', 72, { expr: 'nervous', look: -0.5, L: 'hip', R: 'hang' }, R1); break;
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
  const card = (key, fn, a = -99) => out.push(FX(key + f, (p) => fn(p, bob), CP, 1.5 * pop(f, a)));
  const R0 = (a) => (f - a) * 0.1;
  switch (S.id) {
    case 'hook': card('hk', (p, b) => PL.vnHook(p, f * 0.1));
      st('q', -12, PT, 1.1, ['EM VÊNUS,', ['1 DIA DURA', '#ffd23f'], ['MAIS QUE 1 ANO', '#ffd23f']], '#7b3fe4', '#fff', [54, 52, 46]); break;
    case 'p1': card('hu', (p, b) => PL.vnHuh(p, R0(69)), 70);
      st('p1', 76, PT, 1.1, ['COMO ASSIM?', ['DIA > ANO?', '#ffd23f']], '#2f6fb2', '#fff', [50, 50]); break;
    case 'p2': card('sl', (p, b) => PL.vnSlow(p, R0(138)), 139);
      st('p2', 144, PT, 1.1, ['GIRA EM VOLTA', ['DE SI... DEVAGAR', '#ffd23f']], '#2f6fb2', '#fff', [44, 42]); break;
    case 'p3': card('fs', (p, b) => PL.vnFast(p, R0(225)), 226);
      st('p3', 231, PT, 1.1, ['E EM VOLTA', ['DO SOL... RÁPIDO', '#ffd23f']], '#e0453a', '#fff', [46, 42], 0.03); break;
    case 'susp': { const n = Math.floor((f - 306) / 8) % 3; out.push(FX('qm' + n, (p) => PL.qm(p, n), [0.03, 1.75, 0.3], 0.5));
      st('resp', 309, [0.03, 2.4, -0.6], 0.85, ['A RESPOSTA', 'É...'], K, '#ffd23f', [62, 62]); break; }
    case 'virada': card('b0', (p, b) => PL.vnBars(p, R0(346), 0), 347);
      st('dt', 352, PT, 1.0, ['1 VOLTA NELA:', ['243 DIAS', '#ffd23f']], K, '#fff', [52, 76], 0.02); break;
    case 'v2': card('b1', (p, b) => PL.vnBars(p, R0(464), 1));
      st('d2', 468, PT, 1.0, ['VOLTA NO SOL:', ['225 DIAS', '#ffd23f']], K, '#fff', [52, 76], -0.02); break;
    case 'bolo': card('bd', (p, b) => PL.vnBday(p, R0(546)), 547);
      st('bl', 553, PT, 1.0, ['ANIVERSÁRIO', ['ANTES DO DIA', '#ffd23f'], ['ACABAR!', '#ffd23f']], '#7b3fe4', '#fff', [48, 48, 48]); break;
    case 'marca': card('td', (p, b) => PL.vnTired(p, R0(637)), 638);
      st('mg', 643, [0.03, 2.3, -0.6], 1.0, ['MANDA PRA QUEM', 'RECLAMA QUE', ['O DIA É LONGO', '#ffd23f']], '#2f6fb2', '#fff', [44, 44, 46]); break;
    case 'segue': st('c3', 716, [0.03, 2.25, -0.6], 0.9, ['SEGUE', '@PALITOLANDIA.IA', ['PRA VER O PRÓXIMO', '#ffd23f']], '#2f6fb2', '#fff', [90, 50, 38]); break;
    case 'fim': card('hk', (p, b) => PL.vnHook(p, f * 0.1)); st('logo', 803, PT, 1.1, ['PALITOLÂNDIA.IA', 'curiosidades animadas'], '#ffd23f', K, [54, 36]);
      if (f >= 807) { const t = q(((f - 807) / 40) % 1, 2); out.push(FX('fst' + t, (p) => T.fxStars(p, t), [0, 3.1, -0.4], 1.8)); } break;
  }
  return out;
};
