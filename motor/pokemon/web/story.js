// Parece Mentira #18 — Pokémon x Google. Voz 27,6 s + logo (895 quadros); fim = mesma cena do quadro 1 (loop).
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 895, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 76, light: 'dia' },
  { id: 'lamp', a: 77, b: 192, light: 'dia' },
  { id: 'party', a: 193, b: 289, light: 'dia' },
  { id: 'susp', a: 290, b: 329, light: 'dia' },
  { id: 'virada', a: 330, b: 477, light: 'dia' },
  { id: 'vela', a: 478, b: 571, light: 'dia' },
  { id: 'cm', a: 572, b: 636, light: 'dia' },
  { id: 'manda', a: 637, b: 737, light: 'dia' },
  { id: 'segue', a: 738, b: 822, light: 'dia' },
  { id: 'fim', a: 823, b: 894, light: 'dourada' },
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
  hook: [{ f: 0, ...CA }, { f: 76, ...CB }],
  lamp: [{ f: 77, ...CB }, { f: 192, ...CA }],
  party: [{ f: 193, ...CA }, { f: 289, ...CB }],
  susp: [{ f: 290, ...CL2 }, { f: 329, pos: [0.05, 1.55, 3.2], look: [0.05, 2.0, 0], fov: 40 }],
  virada: [{ f: 330, ...CL }, { f: 477, ...CL2 }],
  vela: [{ f: 478, ...CA }, { f: 571, ...CB }],
  cm: [{ f: 572, ...CL2 }, { f: 636, ...CL }],
  manda: [{ f: 637, ...CA }, { f: 737, ...CB }],
  segue: [{ f: 738, ...CL }, { f: 822, ...CL2 }],
  fim: [{ f: 823, ...CB }, { f: 894, ...CA }],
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
  if (['hook','lamp','party','vela','manda','fim'].includes(S.id)) return { focus: dist(C.pos, [0, 2, 0]), cinf: 2 };
  return { focus: dist(C.pos, [0, 1.5, 0]), cinf: 6 }; };
export const worldAt = (f) => ({ pyrS: 1, scaf: false });

const life = (f, seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1), blink: blinkAt(f, seed) }; };
const R = (T, who, o, pos) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2] });
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], wv = q(f * 0.3 % 6.283, 1);
  const P = (who, seed, o, pos) => out.push(R(T, who, { seed, ...life(f, seed), facing: 0, ...o }, pos));
  switch (S.id) {
    case 'susp': P('amigo', 71, { expr: 'nervous', look: 0.5, L: 'hang', R: 'hip' }, L1); P('civB', 72, { expr: 'nervous', look: -0.5, L: 'hip', R: 'hang' }, R1); break;
    case 'virada': P('amigo', 71, { expr: 'shock', look: 0.3, L: 'up', R: 'up' }, L1); P('civB', 72, { expr: f < 380 ? 'shock' : 'laugh', look: -0.3, L: 'wave', R: 'up', wv }, R1); break;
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
  switch (S.id) {
    case 'hook': card('ms', (p, b) => PL.monSearch(p, f * 0.08));
      st('q', -12, PT, 1.1, ['O QUE VEIO 1º?', ['POKÉMON', '#ffd23f'], ['OU GOOGLE?', '#ffd23f']], '#a8323a', '#fff', [50, 66, 62]); break;
    case 'lamp': card('sk', (p, b) => PL.stuckKid(p, f * 0.1), 78);
      st('lp', 84, PT, 1.1, ['SEM GOOGLE,', ['COMO ACHAR DICA?', '#ffd23f']], '#2f6fb2', '#fff', [56, 48]); break;
    case 'party': card('mk', (p, b) => PL.modernKid(p, f * 0.1), 194);
      st('pt', 200, PT, 1.1, ['POKÉMON:', ['COISA DE HOJE?', '#ffd23f']], '#1f9d55', '#fff', [56, 52], 0.03); break;
    case 'susp': { const n = Math.floor((f - 290) / 8) % 3; out.push(FX('qm' + n, (p) => PL.qm(p, n), [0.03, 1.75, 0.3], 0.5));
      st('resp', 292, [0.03, 2.4, -0.6], 0.85, ['A RESPOSTA', 'É...'], K, '#ffd23f', [58, 62]); break; }
    case 'virada': st('dt', 334, [0.03, 2.0, -0.6], 0.92, ['POKÉMON', ['1996', '#ffd23f'], 'GOOGLE', ['1998', '#ffd23f'], ['2 ANOS E MEIO ANTES!', '#7fe08a']], K, '#fff', [52, 66, 52, 66, 40], 0.02); break;
    case 'vela': card('pr', (p, b) => PL.primo(p, f * 0.1), 479);
      st('vl', 486, [0.03, 2.25, -0.6], 1.0, ['TRAVOU NO JOGO?', ['LIGA PRO PRIMO!', '#ffd23f']], '#7b3fe4', '#fff', [48, 50]); break;
    case 'cm': st('cm', 575, [0.03, 2.25, -0.6], 0.9, ['COMENTA:', ['PIKACHU', '#ffd23f'], 'OU', ['CHARMANDER?', '#7fe08a']], '#e0453a', '#fff', [56, 70, 44, 60]); break;
    case 'manda': card('wd', (p, b) => PL.wedding(p, f * 0.1), 638);
      st('mg', 642, [0.03, 2.3, -0.6], 1.0, ['MANDA PRO AMIGO QUE', ['JOGA POKÉMON GO', '#ffd23f'], ['ATÉ EM CASAMENTO', '#ffd23f']], '#2f6fb2', '#fff', [38, 48, 44]); break;
    case 'segue': st('c3', 740, [0.03, 2.25, -0.6], 0.9, ['SEGUE', '@PALITOLANDIA.IA', ['PRA VER O PRÓXIMO', '#ffd23f']], '#2f6fb2', '#fff', [90, 50, 38]); break;
    case 'fim': card('ms', (p, b) => PL.monSearch(p, f * 0.08)); st('logo', 826, PT, 1.1, ['PALITOLÂNDIA.IA', 'curiosidades animadas'], '#ffd23f', K, [54, 36]);
      if (f >= 830) { const t = q(((f - 830) / 40) % 1, 2); out.push(FX('fst' + t, (p) => T.fxStars(p, t), [0, 3.1, -0.4], 1.8)); } break;
  }
  return out;
};
