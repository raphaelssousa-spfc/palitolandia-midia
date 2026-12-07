// Verdade ou Mito #4 — formiga que planta a comida (VERDADE). Voz 26,8 s + logo (880 quadros); fim = mesma cena do quadro 1 (loop).
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 880, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 72, light: 'dia' },
  { id: 'vm', a: 73, b: 117, light: 'dia' },
  { id: 'trail', a: 118, b: 203, light: 'dia' },
  { id: 'tools', a: 204, b: 298, light: 'dia' },
  { id: 'susp', a: 299, b: 341, light: 'dia' },
  { id: 'virada', a: 342, b: 372, light: 'dia' },
  { id: 'fungo', a: 373, b: 534, light: 'dia' },
  { id: 'horta', a: 535, b: 588, light: 'dia' },
  { id: 'cm', a: 589, b: 648, light: 'dia' },
  { id: 'manda', a: 649, b: 723, light: 'dia' },
  { id: 'segue', a: 724, b: 806, light: 'dia' },
  { id: 'fim', a: 807, b: 879, light: 'dourada' },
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
  hook: [{ f: 0, ...CA }, { f: 72, ...CB }],
  vm: [{ f: 73, ...CB }, { f: 117, ...CA }],
  trail: [{ f: 118, ...CA }, { f: 203, ...CB }],
  tools: [{ f: 204, ...CB }, { f: 298, ...CA }],
  susp: [{ f: 299, ...CL2 }, { f: 341, pos: [0.05, 1.55, 3.2], look: [0.05, 2.0, 0], fov: 40 }],
  virada: [{ f: 342, ...CL }, { f: 372, ...CL2 }],
  fungo: [{ f: 373, ...CA }, { f: 534, ...CB }],
  horta: [{ f: 535, ...CB }, { f: 588, ...CA }],
  cm: [{ f: 589, ...CL2 }, { f: 648, ...CL }],
  manda: [{ f: 649, ...CA }, { f: 723, ...CB }],
  segue: [{ f: 724, ...CL }, { f: 806, ...CL2 }],
  fim: [{ f: 807, ...CB }, { f: 879, ...CA }],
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
  if (['hook','vm','trail','tools','fungo','horta','manda','fim'].includes(S.id)) return { focus: dist(C.pos, [0, 2, 0]), cinf: 2 };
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
  const C = (key, fn, a = -99) => card(key + f, (p) => fn(p), a);
  const dinner = () => C('dn', (p) => PL.antDinner(p, f * 0.1));
  switch (S.id) {
    case 'hook': dinner();
      st('q', -12, [0.03, 2.15, -0.6], 1.2, ['TEM FORMIGA QUE', ['PLANTA A PRÓPRIA', '#ffd23f'], ['COMIDA', '#ffd23f']], '#a8323a', '#fff', [48, 50, 60]); break;
    case 'vm': dinner(); st('vm', 74, [0.03, 2.3, -0.6], 0.95, [['VERDADE', '#7b3fe4'], 'OU', ['MITO?', '#7b3fe4']], '#fff', K, [80, 50, 90]); break;
    case 'trail': C('tr', (p) => PL.antTrail(p, f * 0.1), 119);
      st('tr', 126, PT, 1.1, ['CORTA FOLHA E', ['LEVA PRA CASA...', '#ffd23f']], '#1f9d55', '#fff', [52, 50], 0.03); break;
    case 'tools': C('nt', (p) => PL.noTools(p, (f - 204) * 0.3), 205);
      st('nt', 210, PT, 1.1, ['MAS FORMIGA', ['NÃO TEM TRATOR!', '#ffd23f']], '#2f6fb2', '#fff', [54, 50]); break;
    case 'susp': { const n = Math.floor((f - 299) / 8) % 3; out.push(FX('qm' + n, (p) => PL.qm(p, n), [0.03, 1.75, 0.3], 0.5));
      st('resp', 301, [0.03, 2.4, -0.6], 0.85, ['E A RESPOSTA', 'É...'], K, '#ffd23f', [58, 62]); break; }
    case 'virada': out.push(FX('stamp', (p) => PL.stamp(p, true), [0.03, 1.55, 0.2], 1.0 * pop(f, 344, 8))); break;
    case 'fungo': { const t = q(ramp(f, 450, 525), 2); C('fg', (p) => PL.fungus(p, t, false, f * 0.15), 374);
      if (f < 448) st('f1', 378, PT, 1.1, ['ELA NÃO COME', ['A FOLHA!', '#ffd23f']], '#a8323a', '#fff', [54, 62]);
      else st('f2', 450, PT, 1.1, ['A FOLHA VIRA ADUBO', ['PRA UM FUNGO', '#ffd23f'], ['E ELA COME O FUNGO!', '#7fe08a']], K, '#fff', [42, 52, 42]); break; }
    case 'horta': C('ht', (p) => PL.fungus(p, 1, true, f * 0.15), 536);
      st('ht', 540, PT, 1.1, ['HORTA DEBAIXO', ['DA TERRA!', '#ffd23f']], '#7b3fe4', '#fff', [52, 62]); break;
    case 'cm': st('cm', 592, [0.03, 2.25, -0.6], 0.9, ['COMENTA:', ['COZINHA', '#ffd23f'], 'OU', ['DELIVERY?', '#7fe08a']], '#e0453a', '#fff', [56, 72, 44, 70]); break;
    case 'manda': C('cc', (p) => PL.sadCactus(p, f * 0.1), 650);
      st('mg', 654, PT, 1.1, ['MARCA O AMIGO QUE', ['NÃO CUIDA NEM', '#ffd23f'], ['DE UM CACTO!', '#ffd23f']], '#2f6fb2', '#fff', [40, 48, 52]); break;
    case 'segue': st('c3', 726, [0.03, 2.25, -0.6], 0.9, ['SEGUE', '@PALITOLANDIA.IA', ['PRA VER O PRÓXIMO', '#ffd23f']], '#2f6fb2', '#fff', [90, 50, 38]); break;
    case 'fim': dinner(); st('logo', 810, PT, 1.1, ['PALITOLÂNDIA.IA', 'curiosidades animadas'], '#ffd23f', K, [54, 36]);
      if (f >= 814) { const t = q(((f - 814) / 40) % 1, 2); out.push(FX('fst' + t, (p) => T.fxStars(p, t), [0, 3.1, -0.4], 1.8)); } break;
  }
  return out;
};
