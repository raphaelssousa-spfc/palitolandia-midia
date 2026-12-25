// Hino Nacional: música 1831 x letra 1909 (78 anos), oficial 1922. Plano 30 dias, vaga 3 (gancho: afirmação impossível). Banco #14.
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 990, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 134, light: 'dia' },
  { id: 'p1', a: 135, b: 218, light: 'dia' },
  { id: 'ouv', a: 219, b: 264, light: 'dia' },
  { id: 'susp', a: 265, b: 307, light: 'dia' },
  { id: 'virada', a: 308, b: 474, light: 'dia' },
  { id: 'banda', a: 475, b: 583, light: 'dia' },
  { id: 'ofi', a: 584, b: 692, light: 'dia' },
  { id: 'cm', a: 693, b: 759, light: 'dia' },
  { id: 'manda', a: 760, b: 830, light: 'dia' },
  { id: 'segue', a: 831, b: 917, light: 'dia' },
  { id: 'fim', a: 918, b: 989, light: 'dourada' },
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
  hook: [{ f: 0, ...CA }, { f: 134, ...CB }],
  p1: [{ f: 135, ...CB }, { f: 218, ...CA }],
  ouv: [{ f: 219, ...CA }, { f: 264, ...CB }],
  susp: [{ f: 265, ...CL2 }, { f: 307, pos: [0.05, 1.55, 3.2], look: [0.05, 2.0, 0], fov: 40 }],
  virada: [{ f: 308, ...CL }, { f: 474, ...CL2 }],
  banda: [{ f: 475, ...CB }, { f: 583, ...CA }],
  ofi: [{ f: 584, ...CA }, { f: 692, ...CB }],
  cm: [{ f: 693, ...CL2 }, { f: 759, ...CL }],
  manda: [{ f: 760, ...CA }, { f: 830, ...CB }],
  segue: [{ f: 831, ...CL2 }, { f: 917, ...CL }],
  fim: [{ f: 918, ...CA }, { f: 989, ...CB }],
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
  if (['hook', 'p1', 'ouv', 'banda', 'ofi', 'manda', 'fim'].includes(S.id)) return { focus: dist(C.pos, [0, 2, 0]), cinf: 2 };
  return { focus: dist(C.pos, [0, 1.5, 0]), cinf: 6 }; };
export const worldAt = (f) => ({ pyrS: 1, scaf: false });

const life = (f, seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1), blink: blinkAt(f, seed) }; };
const R = (T, who, o, pos) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2] });
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], wv = q(f * 0.3 % 6.283, 1);
  const P = (who, seed, o, pos) => out.push(R(T, who, { seed, ...life(f, seed), facing: 0, ...o }, pos));
  switch (S.id) {
    case 'susp': P('amigo', 71, { expr: 'nervous', look: 0.5, L: 'hang', R: 'hip' }, L1); P('civB', 72, { expr: 'nervous', look: -0.5, L: 'hip', R: 'hang' }, R1); break;
    case 'virada': P('amigo', 71, { expr: 'shock', look: 0.3, L: 'up', R: 'up' }, L1); P('civB', 72, { expr: f < 395 ? 'shock' : 'laugh', look: -0.3, L: 'wave', R: 'up', wv }, R1); break;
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
  const card = (key, fn, a = -99) => out.push(FX(key + f, (p) => fn(p, bob), CP, 1.5 * pop(f, a)));
  const R0 = (a) => (f - a) * 0.1;
  switch (S.id) {
    case 'hook': card('hk', (p, b) => PL.hnHook(p, f * 0.1));
      st('q', -12, PT, 1.1, ['O HINO FICOU', ['78 ANOS', '#ffd23f'], 'SEM A LETRA', ['DE HOJE!', '#ffd23f']], '#1f8a4a', '#fff', [48, 64, 48, 52]); break;
    case 'p1': card('cr', (p, b) => PL.hnCrowd(p, R0(135)), 136);
      st('p1', 141, [0.03, 1.15, -0.6], 1.0, ['PARECE MENTIRA...'], '#e0453a', '#fff', [44], 0.03); break;
    case 'ouv': card('cr', (p, b) => PL.hnCrowd(p, R0(135)));
      st('ov', 222, [0.03, 1.15, -0.6], 1.0, [['TODO MUNDO SABE!', '#ffd23f']], '#2f6fb2', '#fff', [42]); break;
    case 'susp': { const n = Math.floor((f - 265) / 8) % 3; out.push(FX('qm' + n, (p) => PL.qm(p, n), [0.03, 1.75, 0.3], 0.5));
      st('resp', 268, [0.03, 2.4, -0.6], 0.85, ['FAZ A', 'CONTA...'], K, '#ffd23f', [62, 62]); break; }
    case 'virada': st('dt', 312, [0.03, 2.0, -0.6], 0.92, ['MÚSICA', ['1831', '#ffd23f'], 'LETRA DE HOJE', ['1909', '#ffd23f']], K, '#fff', [48, 70, 48, 70], 0.02);
      if (f >= 395) st('dif', 395, [0.03, 1.2, -0.5], 0.8, [['78 ANOS!', '#7fe08a']], K, '#fff', [64], -0.04); break;
    case 'banda': card('bd', (p, b) => PL.hnBand(p, R0(475)), 476); break;
    case 'ofi': card('of', (p, b) => PL.hnDecree(p, R0(600)), 585); break;
    case 'cm': st('cm', 697, [0.03, 2.25, -0.6], 0.9, ['COMENTA SE', 'VOCÊ SABE', ['O HINO INTEIRO', '#ffd23f']], '#e0453a', '#fff', [54, 54, 46]); break;
    case 'manda': card('fr', (p, b) => PL.hnFriend(p, R0(760)), 761);
      st('mg', 765, [0.03, 2.3, -0.6], 1.0, ['MANDA PRO AMIGO', ['QUE SÓ SABE', '#ffd23f'], ['O COMEÇO', '#ffd23f']], '#2f6fb2', '#fff', [42, 46, 46]); break;
    case 'segue': st('c3', 833, [0.03, 2.25, -0.6], 0.9, ['SEGUE', '@PALITOLANDIA.IA', ['PRA VER O PRÓXIMO', '#ffd23f']], '#2f6fb2', '#fff', [90, 50, 38]); break;
    case 'fim': card('hk', (p, b) => PL.hnHook(p, f * 0.1)); st('logo', 921, PT, 1.1, ['PALITOLÂNDIA.IA', 'curiosidades animadas'], '#ffd23f', K, [54, 36]);
      if (f >= 925) { const t = q(((f - 925) / 40) % 1, 2); out.push(FX('fst' + t, (p) => T.fxStars(p, t), [0, 3.1, -0.4], 1.8)); } break;
  }
  return out;
};
