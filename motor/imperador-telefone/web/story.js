// O imperador e o telefone: Dom Pedro II testou o telefone em 1876 ('Meu Deus, isto fala!'). Plano 30 dias, vaga 6 (duração até 15 s). Banco #10.
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 440, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 105, light: 'dia' },
  { id: 'p1', a: 106, b: 183, light: 'dia' },
  { id: 'virada', a: 184, b: 230, light: 'dia' },
  { id: 'marca', a: 231, b: 291, light: 'dia' },
  { id: 'segue', a: 292, b: 376, light: 'dia' },
  { id: 'fim', a: 377, b: 439, light: 'dourada' },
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
  hook: [{ f: 0, ...CA }, { f: 105, ...CB }],
  p1: [{ f: 106, ...CB }, { f: 183, ...CA }],
  virada: [{ f: 184, ...CA }, { f: 230, ...CB }],
  marca: [{ f: 231, ...CB }, { f: 291, ...CA }],
  segue: [{ f: 292, ...CL2 }, { f: 376, ...CL }],
  fim: [{ f: 377, ...CA }, { f: 439, ...CB }],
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
  if (['hook', 'p1', 'virada', 'marca', 'fim'].includes(S.id)) return { focus: dist(C.pos, [0, 2, 0]), cinf: 2 };
  return { focus: dist(C.pos, [0, 1.5, 0]), cinf: 6 }; };
export const worldAt = (f) => ({ pyrS: 1, scaf: false });

const life = (f, seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1), blink: blinkAt(f, seed) }; };
const R = (T, who, o, pos) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2] });
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], wv = q(f * 0.3 % 6.283, 1);
  const P = (who, seed, o, pos) => out.push(R(T, who, { seed, ...life(f, seed), facing: 0, ...o }, pos));
  switch (S.id) {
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
    case 'hook': card('hk', (p, b) => PL.itHook(p, f * 0.1));
      st('q', -12, PT, 1.1, ['O BRASIL AINDA', 'TINHA IMPERADOR', ['QUANDO NASCEU', '#ffd23f'], ['O TELEFONE', '#ffd23f']], '#7b3fe4', '#fff', [44, 44, 44, 44]); break;
    case 'p1': card('ex', (p, b) => PL.itExpo(p, R0(106)), 107);
      st('p1', 112, PT, 1.1, ['DOM PEDRO II', ['PEGOU O FONE...', '#ffd23f']], '#2f6fb2', '#fff', [48, 44]); break;
    case 'virada': card('tk', (p, b) => PL.itTalk(p, R0(184)), 185);
      st('dt', 188, PT, 1.0, ['"MEU DEUS,', 'ISTO FALA!"'], K, '#ffd23f', [62, 62], 0.02); break;
    case 'marca': card('yo', (p, b) => PL.itYou(p, R0(231)), 232);
      st('mg', 236, [0.03, 2.3, -0.6], 1.0, ['COMENTA O QUE', ['VOCÊ FALARIA', '#ffd23f']], '#2f6fb2', '#fff', [46, 50]); break;
    case 'segue': st('c3', 294, [0.03, 2.25, -0.6], 0.9, ['SEGUE', '@PALITOLANDIA.IA', ['PRA VER O PRÓXIMO', '#ffd23f']], '#2f6fb2', '#fff', [90, 50, 38]); break;
    case 'fim': card('hk', (p, b) => PL.itHook(p, f * 0.1)); st('logo', 380, PT, 1.1, ['PALITOLÂNDIA.IA', 'curiosidades animadas'], '#ffd23f', K, [54, 36]);
      if (f >= 384) { const t = q(((f - 384) / 40) % 1, 2); out.push(FX('fst' + t, (p) => T.fxStars(p, t), [0, 3.1, -0.4], 1.8)); } break;
  }
  return out;
};
