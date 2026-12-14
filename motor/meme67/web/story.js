// Verdade ou Mito #5 — o meme 67 foi o campeão do Google no Brasil em 2026? (MITO: 1º Copa do Mundo, 67 em 7º; meme nº1). TEMA QUENTE. Voz 27,0 s + logo (880 quadros); fim = mesma cena do quadro 1 (loop).
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 880, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 96, light: 'dia' },
  { id: 'vm', a: 97, b: 143, light: 'dia' },
  { id: 'dizem', a: 144, b: 262, light: 'dia' },
  { id: 'copa', a: 263, b: 337, light: 'dia' },
  { id: 'susp', a: 338, b: 380, light: 'dia' },
  { id: 'virada', a: 381, b: 405, light: 'dia' },
  { id: 'rank1', a: 406, b: 461, light: 'dia' },
  { id: 'setimo', a: 462, b: 570, light: 'dia' },
  { id: 'cm', a: 571, b: 639, light: 'dia' },
  { id: 'manda', a: 640, b: 727, light: 'dia' },
  { id: 'segue', a: 728, b: 811, light: 'dia' },
  { id: 'fim', a: 812, b: 879, light: 'dourada' },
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
  hook: [{ f: 0, ...CA }, { f: 96, ...CB }],
  vm: [{ f: 97, ...CB }, { f: 143, ...CA }],
  dizem: [{ f: 144, ...CA }, { f: 262, ...CB }],
  copa: [{ f: 263, ...CB }, { f: 337, ...CA }],
  susp: [{ f: 338, ...CL2 }, { f: 380, pos: [0.05, 1.55, 3.2], look: [0.05, 2.0, 0], fov: 40 }],
  virada: [{ f: 381, ...CL }, { f: 405, ...CL2 }],
  rank1: [{ f: 406, ...CA }, { f: 461, ...CB }],
  setimo: [{ f: 462, ...CB }, { f: 570, ...CA }],
  cm: [{ f: 571, ...CL2 }, { f: 639, ...CL }],
  manda: [{ f: 640, ...CA }, { f: 727, ...CB }],
  segue: [{ f: 728, ...CL }, { f: 811, ...CL2 }],
  fim: [{ f: 812, ...CB }, { f: 879, ...CA }],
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
  if (['hook','vm','dizem','copa','rank1','setimo','manda','fim'].includes(S.id)) return { focus: dist(C.pos, [0, 2, 0]), cinf: 2 };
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
  const CP = [0.03, 0.05, -0.4], PT = [0.03, 2.1, -0.6];
  const card = (key, fn, a = -99) => out.push(FX(key, fn, CP, 1.5 * pop(f, a)));
  const C = (key, fn, a = -99) => card(key + f, (p) => fn(p), a);
  const tt = q(f * 0.1, 1);
  const vovo = () => C('vv', (p) => PL.vovo67(p, tt));
  switch (S.id) {
    case 'hook': vovo();
      st('q', -12, [0.03, 2.15, -0.6], 1.2, ['O 67 FOI O', ['CAMPEÃO DO GOOGLE', '#ffd23f'], ['NO BRASIL?', '#ffd23f']], '#a8323a', '#fff', [56, 42, 58]); break;
    case 'vm': vovo(); st('vm', 98, [0.03, 2.3, -0.6], 0.95, [['VERDADE', '#7b3fe4'], 'OU', ['MITO?', '#7b3fe4']], '#fff', K, [80, 50, 90]); break;
    case 'dizem': C('cw', (p) => PL.crowd67(p, tt), 145);
      if (f < 210) st('d1', 150, PT, 1.1, ['DIZEM QUE', ['TODO MUNDO FAZIA!', '#ffd23f']], '#1f9d55', '#fff', [56, 44], 0.03);
      else st('d2', 212, PT, 1.1, ['ATÉ A VOVÓ', ['NO ÔNIBUS!', '#ffd23f']], '#7b3fe4', '#fff', [56, 56], 0.03); break;
    case 'copa': C('tv', (p) => PL.copaTV(p, tt), 264);
      st('cp', 270, PT, 1.1, ['MAS TEVE', ['COPA DO MUNDO!', '#ffd23f']], '#2f6fb2', '#fff', [56, 50]); break;
    case 'susp': { const n = Math.floor((f - 338) / 8) % 3; out.push(FX('qm' + n, (p) => PL.qm(p, n), [0.03, 1.75, 0.3], 0.5));
      st('resp', 340, [0.03, 2.4, -0.6], 0.85, ['E A RESPOSTA', 'É...'], K, '#ffd23f', [58, 62]); break; }
    case 'virada': out.push(FX('stamp', (p) => PL.stamp(p, false), [0.03, 1.55, 0.2], 1.0 * pop(f, 383, 8))); break;
    case 'rank1': C('r1', (p) => PL.rank67(p, 1, tt), 407);
      st('r1', 412, [0.03, 2.25, -0.6], 1.0, ['1º LUGAR:', ['COPA DO MUNDO!', '#ffd23f']], '#1f9d55', '#fff', [56, 50], 0.03); break;
    case 'setimo': if (f < 508) { C('r7', (p) => PL.rank67(p, 7, tt), 463);
        st('r7', 468, [0.03, 2.25, -0.6], 1.0, ['O 67 FICOU', ['EM 7º...', '#ffd23f']], '#a8323a', '#fff', [56, 62]); }
      else { C('m1', (p) => PL.meme1(p, tt), 508);
        st('m1', 514, [0.03, 2.25, -0.6], 1.0, ['MAS FOI O', ['MEME Nº1 DO ANO!', '#ffd23f']], '#7b3fe4', '#fff', [56, 46]); } break;
    case 'cm': st('cm', 574, [0.03, 2.25, -0.6], 0.9, ['COMENTA:', ['TIME MEME', '#ffd23f'], 'OU', ['TIME COPA?', '#7fe08a']], '#e0453a', '#fff', [56, 64, 44, 64]); break;
    case 'manda': C('ch', (p) => PL.chat67(p, Math.min(6, Math.floor((f - 640) / 12))), 641);
      st('mg', 646, PT, 1.1, ['MARCA O AMIGO QUE', ['RESPONDE TUDO', '#ffd23f'], ['COM 6 7!', '#ffd23f']], '#2f6fb2', '#fff', [40, 50, 58]); break;
    case 'segue': st('c3', 730, [0.03, 2.25, -0.6], 0.9, ['SEGUE', '@PALITOLANDIA.IA', ['PRA VER O PRÓXIMO', '#ffd23f']], '#2f6fb2', '#fff', [90, 50, 38]); break;
    case 'fim': vovo(); st('logo', 815, PT, 1.1, ['PALITOLÂNDIA.IA', 'curiosidades animadas'], '#ffd23f', K, [54, 36]);
      if (f >= 819) { const t = q(((f - 819) / 40) % 1, 2); out.push(FX('fst' + t, (p) => T.fxStars(p, t), [0, 3.1, -0.4], 1.8)); } break;
  }
  return out;
};
