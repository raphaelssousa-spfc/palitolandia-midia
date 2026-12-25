// Pão fatiado x Mickey (1928). Plano 30 dias, vaga 2 (gancho: pergunta). Banco #5.
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 960, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 103, light: 'dia' },
  { id: 'p1', a: 104, b: 198, light: 'dia' },
  { id: 'p2', a: 199, b: 275, light: 'dia' },
  { id: 'susp', a: 276, b: 315, light: 'dia' },
  { id: 'virada', a: 316, b: 402, light: 'dia' },
  { id: 'cal', a: 403, b: 531, light: 'dia' },
  { id: 'faca', a: 532, b: 661, light: 'dia' },
  { id: 'cm', a: 662, b: 727, light: 'dia' },
  { id: 'manda', a: 728, b: 798, light: 'dia' },
  { id: 'segue', a: 799, b: 885, light: 'dia' },
  { id: 'fim', a: 886, b: 959, light: 'dourada' },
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
  hook: [{ f: 0, ...CA }, { f: 103, ...CB }],
  p1: [{ f: 104, ...CB }, { f: 198, ...CA }],
  p2: [{ f: 199, ...CA }, { f: 275, ...CB }],
  susp: [{ f: 276, ...CL2 }, { f: 315, pos: [0.05, 1.55, 3.2], look: [0.05, 2.0, 0], fov: 40 }],
  virada: [{ f: 316, ...CL }, { f: 402, ...CL2 }],
  cal: [{ f: 403, ...CB }, { f: 531, ...CA }],
  faca: [{ f: 532, ...CA }, { f: 661, ...CB }],
  cm: [{ f: 662, ...CL2 }, { f: 727, ...CL }],
  manda: [{ f: 728, ...CA }, { f: 798, ...CB }],
  segue: [{ f: 799, ...CL2 }, { f: 885, ...CL }],
  fim: [{ f: 886, ...CA }, { f: 959, ...CB }],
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
  if (['hook', 'p1', 'p2', 'cal', 'faca', 'manda', 'fim'].includes(S.id)) return { focus: dist(C.pos, [0, 2, 0]), cinf: 2 };
  return { focus: dist(C.pos, [0, 1.5, 0]), cinf: 6 }; };
export const worldAt = (f) => ({ pyrS: 1, scaf: false });

const life = (f, seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1), blink: blinkAt(f, seed) }; };
const R = (T, who, o, pos) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2] });
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], wv = q(f * 0.3 % 6.283, 1);
  const P = (who, seed, o, pos) => out.push(R(T, who, { seed, ...life(f, seed), facing: 0, ...o }, pos));
  switch (S.id) {
    case 'susp': P('amigo', 71, { expr: 'nervous', look: 0.5, L: 'hang', R: 'hip' }, L1); P('civB', 72, { expr: 'nervous', look: -0.5, L: 'hip', R: 'hang' }, R1); break;
    case 'virada': P('amigo', 71, { expr: 'shock', look: 0.3, L: 'up', R: 'up' }, L1); P('civB', 72, { expr: f < 370 ? 'shock' : 'laugh', look: -0.3, L: 'wave', R: 'up', wv }, R1); break;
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
    case 'hook': card('hk', (p, b) => PL.pmHook(p, f * 0.1));
      st('q', -12, PT, 1.1, ['O QUE VEIO', 'PRIMEIRO?', ['MICKEY OU', '#ffd23f'], ['PÃO FATIADO?', '#ffd23f']], '#7b3fe4', '#fff', [50, 50, 50, 50]); break;
    case 'p1': card('br', (p, b) => PL.pmBreak(p, R0(104)), 105);
      st('p1', 111, PT, 1.1, ['PÃO DE FORMA:', ['DESDE SEMPRE?', '#ffd23f']], '#2f6fb2', '#fff', [44, 46]); break;
    case 'p2': card('md', (p, b) => PL.pmModern(p, R0(199)), 200);
      st('p2', 206, PT, 1.1, ['DESENHO ANIMADO:', ['COISA MODERNA?', '#ffd23f']], '#e0453a', '#fff', [40, 46], 0.03); break;
    case 'susp': { const n = Math.floor((f - 276) / 8) % 3; out.push(FX('qm' + n, (p) => PL.qm(p, n), [0.03, 1.75, 0.3], 0.5));
      st('resp', 279, [0.03, 2.4, -0.6], 0.85, ['A RESPOSTA', 'É...'], K, '#ffd23f', [62, 62]); break; }
    case 'virada': st('dt', 320, [0.03, 2.0, -0.6], 0.92, ['OS DOIS', 'SÃO DE', ['1928!', '#ffd23f']], K, '#fff', [60, 60, 110], 0.02); break;
    case 'cal': card('cl', (p, b) => PL.pmCal(p, R0(403)), 404); break;
    case 'faca': card('fc', (p, b) => PL.pmKnife(p, R0(532)), 533);
      st('fc', 539, PT, 1.0, ['ANTES DISSO:', ['TUDO NA FACA!', '#ffd23f']], '#7b3fe4', '#fff', [44, 46]); break;
    case 'cm': st('cm', 666, [0.03, 2.25, -0.6], 0.9, ['COMENTA:', ['MICKEY OU PÃO?', '#ffd23f']], '#e0453a', '#fff', [58, 54]); break;
    case 'manda': card('tt', (p, b) => PL.pmTorto(p, R0(728)), 729);
      st('mg', 733, [0.03, 2.3, -0.6], 1.0, ['MANDA PRO AMIGO', ['QUE CORTA', '#ffd23f'], ['O PÃO TORTO', '#ffd23f']], '#2f6fb2', '#fff', [42, 46, 46]); break;
    case 'segue': st('c3', 801, [0.03, 2.25, -0.6], 0.9, ['SEGUE', '@PALITOLANDIA.IA', ['PRA VER O PRÓXIMO', '#ffd23f']], '#2f6fb2', '#fff', [90, 50, 38]); break;
    case 'fim': card('hk', (p, b) => PL.pmHook(p, f * 0.1)); st('logo', 889, PT, 1.1, ['PALITOLÂNDIA.IA', 'curiosidades animadas'], '#ffd23f', K, [54, 36]);
      if (f >= 893) { const t = q(((f - 893) / 40) % 1, 2); out.push(FX('fst' + t, (p) => T.fxStars(p, t), [0, 3.1, -0.4], 1.8)); } break;
  }
  return out;
};
