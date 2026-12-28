// Primeiro vídeo no estilo BRINQUEDO 3D (molde da série): "um problema de cada vez".
import React from 'react';
import {AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {loadFont} from '@remotion/fonts';
import * as THREE from 'three';
import timing from './timing_obra-04-rolo-molhado.json';
import {Balde, Boneco, C, Cam, Cone, curve, DRUM, Etiqueta, Fio, FPS, H, Legenda1, Lights, Many, Manta, NOZ, NOZBAD, Passo, pop, project, ramp, Rig, rnd, Rolo, Rua, Som, TelaFinal, Termometro, V3, W, Cyl} from './toy/kit';

loadFont({family: 'InterD', url: staticFile('InterDisplay-Black.otf'), weight: '900'});

const DURS: number[] = timing.durs, ST = DURS.map((_, i) => Math.round(DURS.slice(0, i).reduce((a, b) => a + b, 0) * FPS));
const TOTAL = Math.round(DURS.reduce((a, b) => a + b, 0) * FPS);
const norm = (w: string) => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const wt = (sc: number, p: string) => { const w = timing.words.find((x) => x.scene === sc && norm(x.w).startsWith(p)); if (!w) throw new Error(p); return Math.round(w.s * FPS); };
const E = {
  seco: wt(1, 'seco'), chega: wt(2, 'chega'), cem: wt(2, 'cem'), grud: wt(2, 'grudento'), gruda: wt(3, 'gruda'), sai: wt(3, 'sai'),
  joga: wt(4, 'molhar'), agua: wt(4, 'agua'), fica: wt(4, 'fica'), ferro: wt(4, 'ferro'), massa: wt(4, 'massa'), nao: wt(4, 'nao'),
  demais: wt(5, 'jogaram'), esfria: wt(6, 'esfria'), passa: wt(6, 'passa'), apertar: wt(6, 'apertar'), chuv: wt(7, 'chuveirinho'), tempo: wt(7, 'tempo'),
  para: wt(8, 'parou'), quente: wt(9, 'quente'), afunda: wt(9, 'afunda'), vai: wt(10, 'vai'), volta: wt(10, 'volta'), liso: wt(10, 'lisinha'),
  a: wt(11, 'arrancada') - 13, b: wt(11, 'afundada') - 13, c: wt(11, 'lisinha') - 13, fim: wt(12, 'segue') - 4,
};
const X0 = -8, X1 = 30, MH = 0.2, LOOSE = 0.29; // topo da manta pronta / solta

// ---------- posição do rolo ----------
const RX: [number, number][] = [[0, -6.4], [ST[1], -4.4], [ST[2], -3.3], [ST[3], -2.3], [E.sai, -0.4], [ST[4] - 6, 0.9], [E.joga + 14, 1.1], [E.nao, 2.0], [ST[5], 2.7], [ST[6], 4.4], [ST[7], 7.3], [ST[8], 11.0], [E.para + 8, 11.95], [ST[10] + 20, 12.0], [E.vai + 14, 13.9], [E.volta + 22, 11.2], [E.liso + 6, 14.8], [ST[12], 20], [TOTAL, 23]];
const stopA = E.para + 8, stopB = ST[10] + 20;
const rx0 = (f: number) => (f > stopA && f < stopB ? 11.95 + 0.05 * ((f - stopA) / (stopB - stopA)) : curve(RX as any, f)[0]);
const RXF = new Array(TOTAL + 1).fill(0).map((_, f) => rx0(f));
const MAXF: number[] = []; RXF.forEach((x, i) => MAXF.push(Math.max(i ? MAXF[i - 1] : -99, x + DRUM.dx)));
const at = (a: number[], f: number) => a[Math.max(0, Math.min(TOTAL, Math.round(f)))];
const rxS = (f: number) => { let s = 0, n = 0; for (let k = -18; k <= 18; k += 3) { const w = 1 - Math.abs(k) / 21; s += at(RXF, f + k) * w; n += w; } return s / n; };

// ---------- manta ----------
const TORN: [number, number, number][] = [[-1.2, 0.5, 0.42], [-0.5, -0.6, 0.5], [0.35, 0.75, 0.4], [0.75, -0.25, 0.48], [1.65, 0.45, 0.5], [2.0, -0.8, 0.36]];
const vn = (x: number, z: number, s: number) => { const X = x * s, Z = z * s, i = Math.floor(X), j = Math.floor(Z), u = X - i, v = Z - j, h = (a: number, b: number) => rnd(a * 7.13 + b * 57.7), q = (t: number) => t * t * (3 - 2 * t); return (h(i, j) * (1 - q(u)) + h(i + 1, j) * q(u)) * (1 - q(v)) + (h(i, j + 1) * (1 - q(u)) + h(i + 1, j + 1) * q(u)) * q(v); };
const cH = new THREE.Color(C.hot), cL = new THREE.Color('#4B4B50'), cB = new THREE.Color(C.base), cF = new THREE.Color('#7E9CC0'), tmp = new THREE.Color();
const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const coldA = 4.7, coldB = 9.0, dentX = 12;
const manta = (f: number) => {
  const mx = at(MAXF, f), dent = ramp(f, E.quente, E.afunda + 10), heal = ramp(f, E.volta + 2, E.volta + 26);
  return (x: number, z: number): [number, THREE.Color] => {
    const done = 1 - sm(mx - 0.12, mx + 0.1, x), n = vn(x, z, 7);
    let h = MH + (1 - done) * (LOOSE - MH + (n - 0.5) * 0.09);
    tmp.copy(cL).lerp(cH, done).multiplyScalar(0.9 + n * 0.2);
    let hole = 0;
    if (x < 3.2) for (const [a, b, r] of TORN) if (x < mx - 0.25) hole = Math.max(hole, 1 - sm(0.72, 1.0, Math.hypot(x - a, z - b) / r + (vn(x, z, 5) - 0.5) * 0.7));
    if (hole > 0) { h -= hole * 0.13; tmp.lerp(cB, hole); }
    const cold = sm(coldA, coldA + 0.6, x) * (1 - sm(coldB - 0.6, coldB, x)) * ramp(f, E.demais, E.esfria + 24);
    if (cold > 0) { tmp.lerp(cF, cold * 0.75); const q = vn(x, z, 3.4); h += cold * done * (0.02 + 0.3 * q * (0.5 + n * 0.5)); tmp.multiplyScalar(1 - cold * done * 0.55 * (1 - q)); }
    const d = dent * (1 - heal);
    if (d > 0) for (const c of [dentX - DRUM.dx, dentX + DRUM.dx]) { const u = Math.abs(x - c); if (u < 1.1) h += d * (-0.1 * (1 - sm(0.2, 0.56, u)) + 0.26 * sm(0.42, 0.66, u) * (1 - sm(0.7, 1.05, u))); }
    return [h, tmp];
  };
};

// ---------- câmera: [quadro, dx,y,z (câmera em relação ao rolo), dx,y,z (alvo)] ----------
const CAM: [number, ...number[]][] = [
  [0, 4.6, 1.9, 4.6, 1.3, 1.0, 0.3], [85, 7.4, 3.0, 7.2, 0.8, 1.4, 0], [ST[1] + 40, 5.6, 2.6, 8.8, 0.8, 1.4, 0],
  [E.chega + 20, 5.4, 2.3, 7.4, 2.0, 0.8, 0.6], [E.grud - 22, 3.0, 1.7, 6.6, 1.5, 0.6, 0.6], [E.grud + 30, -0.9, 1.15, 5.3, 0.75, 0.5, 0.7], [ST[3] + 12, -1.0, 1.7, 6.4, 0.7, 0.6, 0.4],
  [E.sai + 14, -2.4, 3.4, 8.8, -0.2, 0.5, 0], [E.joga - 10, 3.2, 3.0, 10, 1.2, 1.2, 0.5], [E.joga + 20, 4.6, 2.8, 8.4, 1.4, 1.1, 0.4],
  [E.fica + 4, 3.1, 1.9, 6.6, 1.8, 0.85, 0.9], [E.nao, 2.2, 1.75, 6.1, 1.8, 0.8, 0.9], [ST[5] - 4, 3.4, 2.2, 7.6, 1.4, 1.0, 0.5], [E.demais + 14, 5.0, 4.2, 10, 1.0, 1.0, 0.4],
  [E.esfria, 0.2, 3.9, 10.8, -0.1, 0.9, 0.4], [E.passa, -1.4, 3.4, 8.6, -0.1, 0.6, 0.3], [E.apertar, -1.0, 2.6, 6.6, 0.1, 0.35, 0.3],
  [ST[7] + 34, 4.6, 3.4, 8.0, 1.4, 1.2, 0.2], [E.chuv + 26, 5.4, 2.7, 4.8, 1.9, 1.5, 0.1], [E.tempo, 4.8, 2.6, 5.6, 1.8, 1.55, 0.2], [E.para + 14, 6.4, 3.4, 9.8, 0.3, 1.7, 0],
  [E.quente, 5.4, 2.5, 6.4, 1.7, 0.6, 0.3], [E.afunda + 12, 4.4, 2.2, 5.2, 1.95, 0.35, 0.5], [E.vai + 6, 1.8, 4.6, 9.2, 0.3, 0.6, 0], [E.volta + 16, -2.5, 4.8, 10.8, 0, 0.9, 0], [E.liso + 6, -7.0, 4.6, 7.4, -0.6, 0.7, 0],
  [ST[11] + 45, -9.0, 7.2, 11.5, 0, -1.3, 0], [ST[12], -10.5, 8.6, 13.5, 0.4, -1.3, 0], [TOTAL, -9, 10.5, 16.5, 1.5, 0.8, 0],
];
const camAt = (f: number): Cam => { const [a, b, c, d, e, g] = curve(CAM, f), x = rxS(f); return {pos: [x + a, b, c], look: [x + d, e, g], fov: 38}; };

// ---------- coisas grudadas no tambor / gotas ----------
const CH = new Array(70).fill(0).map((_, i) => ({a: rnd(i) * 6.283, z: (rnd(i + 200) - 0.5) * 2.2, s: 0.07 + rnd(i + 400) * 0.1}));
const Grude: React.FC<{n: number; stripe?: boolean}> = ({n, stripe}) => (
  <Many kind="rock" max={70} c="#26282D" items={CH.map((c, i) => { const k = Math.max(0, Math.min(1, n * 70 - i)); const z = stripe ? NOZ[NOZBAD] + c.z * 0.17 : c.z; return [Math.cos(c.a) * DRUM.r, Math.sin(c.a) * DRUM.r, z, c.s * k] as [number, number, number, number]; })} />
);
const gotas = (f: number, on: number, bad: boolean, x: number) => {
  const out: [number, number, number, number][] = [];
  if (on > 0) for (const s of [1, -1]) NOZ.forEach((z, k) => { if (bad && k === NOZBAD) return; for (let i = 0; i < 4; i++) { const u = ((f / 9 + i / 4 + k * 0.13) % 1); out.push([x + s * (DRUM.dx + 0.6 - 0.16 * u), 1.72 - u * 0.62, z + (rnd(i + k * 5) - 0.5) * 0.08, 0.05 * on * (1 - u * 0.3)]); } });
  return out;
};
const jorro = (f: number, t0: number, n: number, a: V3, b: V3, big = 1) => new Array(n).fill(0).map((_, i) => {
  const u = (f - t0 - rnd(i) * 7) / 13; if (u < 0 || u > 1.5) return [0, -50, 0, 0.0001] as [number, number, number, number];
  const v = Math.min(u, 1), o = u > 1 ? (u - 1) * 1.4 : 0;
  return [a[0] + (b[0] - a[0]) * v + (rnd(i + 50) - 0.5) * (0.3 + v * 0.9 + o), a[1] + (b[1] - a[1]) * v + Math.sin(v * Math.PI) * 0.7 - o * 1.6 + (rnd(i + 90) - 0.5) * 0.4, a[2] + (b[2] - a[2]) * v + (rnd(i + 130) - 0.5) * (0.3 + v * 1.3), (0.06 + rnd(i + 170) * 0.08) * big * (u > 1 ? 1 - (u - 1) * 2 : 1)] as [number, number, number, number];
});

const THROWS = [E.joga, E.demais, E.demais + 17, E.demais + 34, E.demais + 51];
const filmeAt = (f: number) => 0.11 * ramp(f, E.agua - 8, E.fica + 6) * (1 - ramp(f, ST[5] - 26, ST[5] - 6));
const Mundo: React.FC<{f: number; cam: Cam}> = ({f, cam}) => {
  const x = at(RXF, f), fr = x + DRUM.dx, vibra = f > stopA && f < stopB ? 0 : Math.sin(f * 0.6) * 0.006, filme = filmeAt(f);
  const dent = ramp(f, E.quente, E.afunda + 10) * (1 - ramp(f, stopB - 4, stopB + 10));
  const hookW = 1 - ramp(f, ST[1] - 6, ST[1] + 18);
  const barra = f < ST[1] + 20 ? hookW : pop(f, E.chuv - 6);
  const molh = Math.max(hookW, ramp(f, E.joga + 14, E.joga + 26));
  const wetOn = f < ST[1] + 20 ? hookW : f > E.chuv + 4 && !(f > stopA && f < stopB) ? 1 : 0;
  const g1 = ramp(f, E.gruda - 14, ST[4] - 6) * (1 - ramp(f, E.joga + 14, E.joga + 30));
  const hx = fr + 0.2, hz = 2.55;
  const lastT = [...THROWS].reverse().find((t) => f >= t - 9), sw = lastT === undefined ? 0 : ramp(f, lastT - 9, lastT - 3) - 2 * ramp(f, lastT - 1, lastT + 5) + ramp(f, lastT + 7, lastT + 15);
  const hs = Math.max(pop(f, ST[4] - 4, 13) * (1 - ramp(f, E.agua - 14, E.agua - 4)), pop(f, ST[5] - 2, 13) * (1 - ramp(f, ST[6] + 2, ST[6] + 14)));
  const sleep = ramp(f, E.para + 10, E.para + 24) * (1 - ramp(f, ST[10], ST[10] + 12));
  const poca = ramp(f, E.demais + 8, E.demais + 60), pocaS = 1 - ramp(f, E.passa - 8, E.passa + 26);
  const t1 = pop(f, ST[2] + 8, 12) * (1 - ramp(f, E.grud - 26, E.grud - 14)), t2 = pop(f, ST[6] - 14, 12) * (1 - ramp(f, E.passa + 6, E.passa + 18));
  const cola = ramp(f, E.grud - 14, E.grud + 10) * (1 - ramp(f, ST[4] - 20, ST[4] - 8)), calor = ramp(f, E.chega - 6, E.chega + 20) * (1 - ramp(f, ST[3] + 20, ST[3] + 50));
  return (
    <>
      <Rig cam={cam} />
      <Lights x0={X0} x1={X1} />
      <Rua x0={X0} x1={X1} />
      <Manta cx={rxS(f)} fn={manta(f)} half={17} />
      <Rolo x={x} y={MH + vibra - dent * 0.1 + filme * DRUM.r * 0.85} giro={x / DRUM.r} barra={barra} molhado={molh} filme={filme}
        tambor={() => <Grude n={g1} />}
        piloto={<Boneco p={[-0.12, 1.28, 0]} s={0.95} sentado braE={-1.15 + sleep * 1.0} braD={-1.15 + sleep * 1.0} dorme={sleep} inclina={0.05 + sleep * 0.1} capacete={C.white} />} />
      {cola > 0.02 && [1.12, 0.7, 0.2, -0.35, -0.9].map((z, i) => { const w = Math.sin(f * 0.12 + i * 1.7) * 0.05, ang = 3.55 + (i % 2) * 0.2 - cola * 0.12, A: V3 = [fr - 0.78 - (i % 3) * 0.13 + w, MH, z], B: V3 = [fr + Math.cos(ang) * DRUM.r, MH + DRUM.r + Math.sin(ang) * DRUM.r, z + 0.04]; const k = cola; return <Fio key={z} a={A} b={[A[0] + (B[0] - A[0]) * k, A[1] + 0.02 + (B[1] - A[1]) * k, B[2]]} rad={0.05} c="#26282D" />; })}
      {calor > 0.02 && <Many max={26} c="#FFFFFF" o={0.38} items={new Array(26).fill(0).map((_, i) => { const u = (f / 62 + rnd(i)) % 1; return [fr - 2.4 + rnd(i + 31) * 5.4, 0.3 + u * 1.5, -1.0 + rnd(i + 77) * 2.3 + Math.sin(u * 5 + i) * 0.1, 0.065 * Math.sin(u * Math.PI) * calor * (0.6 + rnd(i + 5) * 0.7)] as [number, number, number, number]; })} />}
      <Many max={40} c={C.water} rough={0.15} items={gotas(f, wetOn, false, x)} />
      {hs > 0.01 && <Boneco p={[hx, 0.17, hz]} ry={Math.PI / 2} s={1.05 * hs} capacete={C.blue} braE={-1.3 - sw * 0.9} braD={-1.3 - sw * 0.9} inclina={-sw * 0.12} mao={<Balde p={[0.1, 0.02, -0.42]} r={[0, 0, sw < -0.2 ? -1.3 * Math.min(1, -sw) : 0]} s={1.25} cheio={sw >= -0.2} />} />}
      {THROWS.map((t) => <Many key={t} max={46} c={C.water} rough={0.15} items={f > t - 4 && f < t + 30 ? jorro(f, t - 1, 46, [hx, 1.5, hz - 0.8], [fr, 1.6, 0.3], t === E.joga ? 1 : 1.35) : []} />)}
      {poca > 0.01 && pocaS > 0.01 && [[5.0, 0.4, 0.75], [6.0, -0.45, 0.85], [6.9, 0.5, 0.7], [5.6, 0.85, 0.45], [7.8, -0.2, 0.7]].map(([a, b, rr], i) => <Cyl key={i} rad={rr} h={0.03} p={[a, 0.335 + i * 0.006, b]} s={[poca * pocaS * 1.15, 1, poca * pocaS * 0.7]} shadow={false} c={C.water} o={0.72} rough={0.08} />)}
      {t1 > 0.01 && <Termometro p={[0.1, 0.17, 2.5]} s={t1 * 0.72} t={0.15 + 0.85 * ramp(f, ST[2] + 14, E.cem + 8)} />}
      {t2 > 0.01 && <Termometro p={[4.1, 0.17, 2.5]} s={t2 * 0.8} t={1 - 0.88 * ramp(f, E.esfria - 4, E.esfria + 44)} />}
      {[-7, -3.4, 5.6, 9.4, 17.6, 20.5, 24].map((c) => <Cone key={c} p={[c, 0.17, 3.15]} />)}
    </>
  );
};

const Zzz: React.FC<{f: number; cam: Cam}> = ({f, cam}) => {
  const o = ramp(f, E.para + 14, E.para + 26) * (1 - ramp(f, E.quente - 10, E.quente)); if (o <= 0) return null;
  const [x, y] = project(cam, [at(RXF, f) + 0.7, 3.3, 0.9]);
  return <>{[0, 1, 2].map((i) => { const u = ((f / 45 + i / 3) % 1); return <div key={i} style={{position: 'absolute', left: x + u * 130, top: y - 60 - u * 230, fontFamily: 'InterD', fontWeight: 900, fontSize: 60 + u * 60, color: '#fff', WebkitTextStroke: '12px #1F4E8C', paintOrder: 'stroke fill', opacity: o * Math.sin(u * Math.PI)}}>Z</div>; })}</>;
};
const Opcao: React.FC<{f: number; at: number; l: string; t: string; cor: string; y: number}> = ({f, at: a, l, t, cor, y}) => {
  const s = pop(f, a, 11) * (1 - ramp(f, E.fim - 5, E.fim + 2)); if (s <= 0.001) return null;
  return <div style={{position: 'absolute', left: 120, right: 200, top: y, height: 150, transform: `scale(${s})`, display: 'flex', alignItems: 'center', gap: 34, background: '#fff', borderRadius: 34, border: '7px solid #111', boxShadow: '0 14px 0 rgba(0,0,0,0.3)', fontFamily: 'InterD', fontWeight: 900}}>
    <div style={{width: 150, height: 150, marginLeft: -7, borderRadius: 34, background: cor, color: '#fff', border: '7px solid #111', boxSizing: 'border-box', fontSize: 104, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{l}</div><div style={{fontSize: 74, color: '#111', letterSpacing: -2}}>{t}</div></div>;
};

const KEYS = ['molhado', 'lavar', 'seco', 'cem', 'graus', 'mole', 'grudento', 'chiclete', 'gruda', 'ferro', 'conserto', 'molhar', 'água', 'problema', 'demais', 'esfria', 'endurece', 'apertar', 'chuveirinho', 'pouquinho', 'parou', 'toneladas', 'quente', 'afunda', 'volta', 'lisinha', 'B', 'C', 'letra', 'segue'];

const Main: React.FC = () => {
  const f = useCurrentFrame(), cam = camAt(f), x = at(RXF, f), fr = x + DRUM.dx;
  return (
    <AbsoluteFill style={{background: C.sky}}>
      <ThreeCanvas width={W} height={H} shadows="soft" flat dpr={1} gl={{antialias: true}}><Mundo f={f} cam={cam} /></ThreeCanvas>
      <Etiqueta f={f} from={E.seco - 2} to={ST[2] + 4} cam={cam} alvo={[fr + 0.3, 1.5, 0.9]} txt="TAMBOR SECO" dx={-120} dy={-300} />
      <Etiqueta f={f} from={E.cem - 4} to={E.grud - 18} cam={cam} alvo={[fr + 0.75, 0.3, 1.1]} txt="MAIS DE 100 °C" dx={-260} dy={280} />
      <Etiqueta f={f} from={E.grud} to={ST[3] - 2} cam={cam} alvo={[fr - 0.8, 0.36, 1.12]} txt="GRUDA IGUAL CHICLETE" dy={270} />
      <Etiqueta f={f} from={E.sai + 6} to={ST[4] - 2} cam={cam} alvo={[at(RXF, ST[4]) - 0.3, 0.12, 0.5]} txt="ARRANCOU" dy={270} />
      <Etiqueta f={f} from={E.agua + 6} to={ST[5] - 14} cam={cam} alvo={[fr + 0.5, 0.42, 1.2]} txt="ÁGUA" corFundo="#0B84E3" dx={210} dy={-230} />
      <Etiqueta f={f} from={E.ferro} to={ST[5] - 14} cam={cam} alvo={[fr - 0.56, 1.44, 1.22]} txt="FERRO" corFundo="#5C6675" dx={-90} dy={-250} />
      <Etiqueta f={f} from={E.massa} to={ST[5] - 14} cam={cam} alvo={[fr + 0.95, 0.27, 1.1]} txt="MASSA QUENTE" corFundo="#24272D" dx={-150} dy={230} />
      <Etiqueta f={f} from={E.esfria + 6} to={E.passa - 4} cam={cam} alvo={[4.1, 0.6, 2.7]} txt="ESFRIOU" corFundo="#2B6BE4" dx={230} dy={190} />
      <Etiqueta f={f} from={E.passa + 14} to={ST[7] - 2} cam={cam} alvo={[at(RXF, ST[7]) - 0.4, 0.36, 0.7]} txt="FICOU MAL SOCADO" dy={280} />
      <Etiqueta f={f} from={E.chuv + 30} to={ST[8] - 2} cam={cam} alvo={[fr + 0.52, 1.45, 0.5]} txt="SÓ UM POUQUINHO" ok dy={330} />
      <Etiqueta f={f} from={E.quente + 45} to={ST[10] + 22} cam={cam} alvo={[dentX + DRUM.dx + 0.7, 0.44, 0.75]} txt="AFUNDOU" dy={260} />
      <Etiqueta f={f} from={E.liso - 6} to={ST[11] + 16} cam={cam} alvo={[at(RXF, E.liso) - 2.4, 0.2, 0.5]} txt="LISINHA" ok dy={240} />
      <Passo f={f} from={ST[2] + 4} to={ST[4] - 1} n={1} txt="GRUDA" /><Passo f={f} from={ST[4] + 2} to={ST[5] - 1} n={1} ok txt="MOLHAR" />
      <Passo f={f} from={ST[5] + 2} to={ST[7] - 1} n={2} txt="ÁGUA DEMAIS" /><Passo f={f} from={ST[7] + 2} to={ST[8] - 1} n={2} ok txt="CHUVEIRINHO" />
      <Passo f={f} from={ST[8] + 2} to={ST[10] - 1} n={3} txt="ROLO PARADO" /><Passo f={f} from={ST[10] + 2} to={ST[11] - 1} n={3} ok txt="NÃO PARAR" />
      <Zzz f={f} cam={cam} />
      <Opcao f={f} at={E.a} l="A" t="ARRANCADA" cor="#E5261F" y={960} /><Opcao f={f} at={E.b} l="B" t="AFUNDADA" cor="#F08A00" y={1140} /><Opcao f={f} at={E.c} l="C" t="LISINHA" cor="#18A34A" y={1320} />
      <TelaFinal f={f} from={wt(12, 'proximo') + 14} total={TOTAL} />
      <Legenda1 f={f} words={timing.words} keys={KEYS} amarela={(w) => (norm(w.w) === 'a' ? w.scene === 11 && w.w === 'A,' : w.scene === 10 && norm(w.w) === 'parar' ? true : undefined)} />
      <Audio src={staticFile('voice_obra-04-rolo-molhado.wav')} />
      <Som at={0} src="truck.wav" vol={0.18} dur={ST[1]} />{[ST[1], ST[3], ST[7], ST[10]].map((t) => <Som key={t} at={t} src="truck.wav" vol={0.13} dur={120} />)}
      <Som at={2} src="whoosh.wav" vol={0.4} /><Som at={4} src="rain.wav" vol={0.13} dur={ST[1]} />
      {[ST[2] + 4, ST[5] + 2, ST[8] + 2].map((t) => <Som key={t} at={t} src="thud.wav" vol={0.6} />)}
      {[ST[4] + 2, ST[7] + 2, ST[10] + 2].map((t) => <Som key={t} at={t} src="cash.wav" vol={0.22} />)}
      {[E.cem - 4, E.agua + 6, E.ferro, E.massa, E.esfria + 6, E.chuv + 4, E.a, E.b, E.c].map((t) => <Som key={t} at={t} src="pop.wav" vol={0.42} />)}
      {[E.sai + 6, E.afunda].map((t) => <Som key={t} at={t} src="thud.wav" vol={0.75} />)}
      {[...THROWS, ST[11]].map((t) => <Som key={t} at={t} src="whoosh.wav" vol={0.38} />)}
      <Som at={E.joga + 10} src="rain.wav" vol={0.2} dur={50} /><Som at={E.demais + 10} src="rain.wav" vol={0.2} dur={110} /><Som at={E.chuv + 6} src="rain.wav" vol={0.1} dur={150} />
      <Som at={wt(12, 'proximo') + 48} src="tick.wav" vol={0.5} />
    </AbsoluteFill>
  );
};

const Capa: React.FC = () => {
  const f = ST[4] - 8, cam: Cam = {pos: [at(RXF, f) + 6.4, 2.5, 7.4], look: [at(RXF, f) + 0.75, 2.75, 0], fov: 42};
  return (
    <AbsoluteFill>
      <ThreeCanvas width={W} height={H} shadows="soft" flat dpr={1}><Mundo f={f} cam={cam} /></ThreeCanvas>
      <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 142, lineHeight: 1.0, letterSpacing: -4, color: '#fff', WebkitTextStroke: '26px #000', paintOrder: 'stroke fill'}}>MOLHADO<br /><span style={{color: '#FFD400'}}>O DIA TODO?</span></div>
      <div style={{position: 'absolute', top: 1560, left: 0, right: 0, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill'}}>@eng.raphaelserra</div>
    </AbsoluteFill>
  );
};
export const Root: React.FC = () => (<><Composition id="RoloMolhado" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} /><Composition id="CapaRoloMolhado" component={Capa} durationInFrames={1} fps={FPS} width={W} height={H} /></>);
