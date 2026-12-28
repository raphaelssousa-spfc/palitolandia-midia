// Primeiro vídeo no estilo BRINQUEDO 3D (molde da série): "um problema de cada vez".
import React from 'react';
import {AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {loadFont} from '@remotion/fonts';
import * as THREE from 'three';
import timing from './timing_obra-04-rolo-molhado.json';
import {Balde, Boneco, C, Cam, Cone, curve, DRUM, Etiqueta, FPS, H, Legenda1, Lights, Many, Manta, NOZ, NOZBAD, pop, project, ramp, Rig, rnd, Rolo, Rua, Som, TelaFinal, Termometro, V3, W, Cyl} from './toy/kit';

loadFont({family: 'InterD', url: staticFile('InterDisplay-Black.otf'), weight: '900'});

const DURS: number[] = timing.durs, ST = DURS.map((_, i) => Math.round(DURS.slice(0, i).reduce((a, b) => a + b, 0) * FPS));
const TOTAL = Math.round(DURS.reduce((a, b) => a + b, 0) * FPS);
const norm = (w: string) => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const wt = (sc: number, p: string) => { const w = timing.words.find((x) => x.scene === sc && norm(x.w).startsWith(p)); if (!w) throw new Error(p); return Math.round(w.s * FPS); };
const E = {
  gruda: wt(1, 'gruda'), arranca: wt(1, 'arranca'), joga: wt(2, 'joga'), parou: wt(2, 'parou'), demais: wt(3, 'agua'), esfria: wt(3, 'esfria'),
  chuv: wt(4, 'chuveirinho'), entope: wt(5, 'entope'), faixa: wt(5, 'faixa'), limpa: wt(6, 'limpa'), rasp: wt(6, 'raspador'), para: wt(7, 'para'), afunda: wt(7, 'afunda'),
  vai: wt(8, 'vai'), volta: wt(8, 'volta'), liso: wt(8, 'liso'), a: wt(9, 'arrancada') - 12, b: wt(9, 'afundada') - 12, c: wt(9, 'lisinha') - 12, fim: wt(10, 'segue') - 4,
};
const X0 = -8, X1 = 30, MH = 0.2, LOOSE = 0.29; // topo da manta pronta / solta

// ---------- posição do rolo ----------
const RX: [number, number][] = [[0, -5.6], [ST[1], -3.2], [ST[2], 0.6], [E.joga + 14, 0.9], [ST[3], 2.6], [ST[4], 5.6], [ST[5], 8.4], [ST[6], 11.4], [ST[7], 14.3], [E.para + 6, 14.9], [ST[8] + 6, 14.95], [E.vai + 8, 16.6], [E.volta + 16, 14.0], [E.liso + 6, 17.6], [ST[10], 21.5], [TOTAL, 25]];
const stopA = E.para + 6, stopB = ST[8] + 6;
const rx0 = (f: number) => (f > stopA && f < stopB ? 14.9 + 0.05 * ((f - stopA) / (stopB - stopA)) : curve(RX as any, f)[0]);
const RXF = new Array(TOTAL + 1).fill(0).map((_, f) => rx0(f));
const MAXF: number[] = []; RXF.forEach((x, i) => MAXF.push(Math.max(i ? MAXF[i - 1] : -99, x + DRUM.dx)));
const at = (a: number[], f: number) => a[Math.max(0, Math.min(TOTAL, Math.round(f)))];
const rxS = (f: number) => { let s = 0, n = 0; for (let k = -18; k <= 18; k += 3) { const w = 1 - Math.abs(k) / 21; s += at(RXF, f + k) * w; n += w; } return s / n; };

// ---------- manta ----------
const TORN: [number, number, number][] = [[-1.2, 0.5, 0.42], [-0.5, -0.6, 0.5], [0.35, 0.75, 0.4], [0.75, -0.25, 0.48], [1.65, 0.45, 0.5], [2.0, -0.8, 0.36]];
const vn = (x: number, z: number, s: number) => { const X = x * s, Z = z * s, i = Math.floor(X), j = Math.floor(Z), u = X - i, v = Z - j, h = (a: number, b: number) => rnd(a * 7.13 + b * 57.7), q = (t: number) => t * t * (3 - 2 * t); return (h(i, j) * (1 - q(u)) + h(i + 1, j) * q(u)) * (1 - q(v)) + (h(i, j + 1) * (1 - q(u)) + h(i + 1, j + 1) * q(u)) * q(v); };
const cH = new THREE.Color(C.hot), cL = new THREE.Color('#4B4B50'), cB = new THREE.Color(C.base), cF = new THREE.Color('#7E9CC0'), tmp = new THREE.Color();
const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const coldA = 4.4, coldB = 7.3, dentX = 14.9;
const manta = (f: number) => {
  const mx = at(MAXF, f), dent = ramp(f, E.para + 14, ST[8] - 4), heal = ramp(f, E.volta + 2, E.volta + 24), clogX = at(MAXF, E.entope), clogE = at(MAXF, E.limpa + 6);
  return (x: number, z: number): [number, THREE.Color] => {
    const done = 1 - sm(mx - 0.12, mx + 0.1, x), n = vn(x, z, 7);
    let h = MH + (1 - done) * (LOOSE - MH + (n - 0.5) * 0.09);
    tmp.copy(cL).lerp(cH, done).multiplyScalar(0.9 + n * 0.2);
    let hole = 0;
    if (x < 3.2) for (const [a, b, r] of TORN) if (x < mx - 0.25) hole = Math.max(hole, 1 - sm(0.72, 1.0, Math.hypot(x - a, z - b) / r + (vn(x, z, 5) - 0.5) * 0.7));
    if (x > clogX && x < clogE && x < mx - 0.25) hole = Math.max(hole, (1 - sm(0.17, 0.27, Math.abs(z - NOZ[NOZBAD]) + (vn(x, z, 5) - 0.5) * 0.2)) * sm(clogX, clogX + 0.3, x) * (1 - sm(clogE - 0.3, clogE, x)));
    if (hole > 0) { h -= hole * 0.13; tmp.lerp(cB, hole); }
    const cold = sm(coldA, coldA + 0.6, x) * (1 - sm(coldB - 0.6, coldB, x)) * ramp(f, E.demais, E.esfria + 16);
    if (cold > 0) { tmp.lerp(cF, cold * 0.75); h += cold * done * (0.02 + 0.13 * vn(x, z, 3.2) * (0.5 + n * 0.5)); }
    const d = dent * (1 - heal);
    if (d > 0) for (const c of [dentX - DRUM.dx, dentX + DRUM.dx]) { const u = Math.abs(x - c); if (u < 1.1) h += d * (-0.1 * (1 - sm(0.2, 0.56, u)) + 0.26 * sm(0.42, 0.66, u) * (1 - sm(0.7, 1.05, u))); }
    return [h, tmp];
  };
};

// ---------- câmera: [quadro, dx,y,z (câmera em relação ao rolo), dx,y,z (alvo)] ----------
const CAM: [number, ...number[]][] = [
  [0, 4.6, 1.9, 4.6, 1.3, 1.0, 0.3], [60, 7.6, 3.0, 7.2, 0.8, 1.5, 0],
  [ST[1] + 10, 4.2, 1.7, 6.2, 0.9, 0.9, 0.3], [E.arranca, -3.6, 3.6, 7.0, -0.9, 0.5, 0], [ST[2] + 4, 2.0, 3.0, 9.6, 1.1, 1.25, 0.6],
  [E.parou + 12, 6.4, 3.2, 8.4, 1.2, 1.1, 0.3], [E.demais + 18, 5.0, 4.6, 9.4, 0.9, 1.0, 0.4], [E.esfria + 24, -1.4, 3.7, 9.6, -0.6, 1.0, 0.4],
  [ST[4] - 8, -0.8, 3.7, 10.4, -0.7, 1.0, 0.4], [ST[4] + 14, 4.8, 3.6, 7.2, 1.4, 1.2, 0.2], [E.chuv + 18, 5.3, 2.5, 3.9, 1.9, 1.35, 0.1], [E.entope + 10, 5.0, 2.8, 3.4, 2.0, 1.3, 0.35], [E.faixa, 0.6, 4.4, 8.2, 0.6, 0.8, 0.3], [E.faixa + 34, -2.2, 4.6, 7.6, 0.1, 0.5, 0.3],
  [E.limpa + 14, 4.4, 3.2, 6.2, 1.7, 1.2, 0.2], [E.rasp + 16, 5.8, 1.9, 3.9, 2.2, 0.85, 0.1], [E.para + 10, 6.2, 3.4, 9.2, 0.3, 1.8, 0], [E.afunda + 14, 5.4, 2.6, 5.4, 1.9, 0.3, 0.3],
  [E.vai + 6, 1.8, 4.6, 8.6, 0.4, 0.5, 0], [E.volta + 12, -2.5, 4.8, 10.4, 0, 0.9, 0], [E.liso + 6, -7.0, 4.4, 6.6, -0.6, 0.8, 0], [ST[9] + 30, -9.0, 7.2, 11.5, 0, -1.3, 0], [ST[10], -10.5, 8.6, 13.5, 0.4, -1.3, 0], [TOTAL, -9, 10.5, 16.5, 1.5, 0.8, 0],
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

const Mundo: React.FC<{f: number; cam: Cam}> = ({f, cam}) => {
  const x = at(RXF, f), vibra = f > stopA && f < stopB ? 0 : Math.sin(f * 0.6) * 0.008;
  const dent = ramp(f, E.para + 14, ST[8] - 4) * (1 - ramp(f, stopB - 4, stopB + 8));
  const hookW = 1 - ramp(f, ST[1] - 8, ST[1] + 4);
  const barra = f < ST[1] + 2 ? hookW : pop(f, E.chuv - 6);
  const molh = Math.max(hookW, ramp(f, E.joga + 14, E.joga + 24));
  const wetOn = f < ST[1] ? hookW : f > E.chuv + 4 && !(f > stopA && f < stopB) ? 1 : 0;
  const bad = f > E.entope && f < E.limpa + 10;
  const g1 = ramp(f, E.gruda - 22, ST[2] - 6) * (1 - ramp(f, E.joga + 14, E.joga + 26)), g2 = ramp(f, E.faixa - 14, ST[6] - 4) * (1 - ramp(f, E.rasp, E.rasp + 18));
  const giro = x / DRUM.r;
  // ajudante do balde: 1º balde no "joga", depois 3 baldes seguidos no "água demais"
  const hx = x + DRUM.dx + 0.2, hz = 2.55, throws = [E.joga, E.demais - 2, E.demais + 15, E.demais + 32];
  const lastT = [...throws].reverse().find((t) => f >= t - 9), sw = lastT === undefined ? 0 : ramp(f, lastT - 9, lastT - 3) - 2 * ramp(f, lastT - 1, lastT + 5) + ramp(f, lastT + 7, lastT + 14);
  const hs = pop(f, ST[2] - 6, 13) * (1 - ramp(f, ST[4] + 2, ST[4] + 14));
  const sleep = ramp(f, E.para + 8, E.para + 18) * (1 - ramp(f, ST[8] - 2, ST[8] + 6));
  const poca = ramp(f, E.demais + 8, E.demais + 40), pocaS = 1 - ramp(f, ST[5], ST[5] + 20);
  const term = pop(f, E.esfria - 18, 12) * (1 - ramp(f, ST[4] + 10, ST[4] + 22));
  return (
    <>
      <Rig cam={cam} />
      <Lights x0={X0} x1={X1} />
      <Rua x0={X0} x1={X1} />
      <Manta cx={rxS(f)} fn={manta(f)} half={17} />
      <Rolo x={x} y={MH + vibra - dent * 0.1} giro={giro} barra={barra} raspador={pop(f, E.rasp - 4)} molhado={molh * (bad ? 0.6 : 1)} entupido={bad ? 1 : 0}
        tambor={(i) => <><Grude n={g1} />{f > ST[5] - 5 && <Grude n={g2 * 0.75} stripe />}</>}
        piloto={<Boneco p={[-0.12, 1.28, 0]} s={0.95} sentado braE={-1.15 + sleep * 1.0} braD={-1.15 + sleep * 1.0} dorme={sleep} inclina={0.05 + sleep * 0.1} capacete={C.white} />} />
      <Many max={40} c={C.water} rough={0.15} items={gotas(f, wetOn, bad, x)} />
      {hs > 0.01 && <Boneco p={[hx, 0.17, hz]} ry={Math.PI / 2} s={1.05 * hs} capacete={C.blue} braE={-1.3 - sw * 0.9} braD={-1.3 - sw * 0.9} inclina={-sw * 0.12} mao={<Balde p={[0.1, 0.02, -0.42]} r={[0, 0, sw < -0.2 ? -1.3 * Math.min(1, -sw) : 0]} s={1.25} cheio={sw >= -0.2} />} />}
      {throws.map((t) => <Many key={t} max={46} c={C.water} rough={0.15} items={f > t - 4 && f < t + 30 ? jorro(f, t - 1, 46, [hx, 1.5, hz - 0.8], [x + DRUM.dx, 1.6, 0.3], t === E.joga ? 1 : 1.35) : []} />)}
      {poca > 0.01 && pocaS > 0.01 && [[4.9, 0.4, 0.75], [5.9, -0.45, 0.85], [6.7, 0.5, 0.65], [5.5, 0.85, 0.45]].map(([a, b, r], i) => <Cyl key={i} rad={r} h={0.03} p={[a, 0.335 + i * 0.006, b]} s={[poca * pocaS * 1.15, 1, poca * pocaS * 0.7]} shadow={false} c={C.water} o={0.72} rough={0.08} />)}
      {term > 0.01 && <Termometro p={[at(RXF, ST[4]) - 1.5, 0.17, 2.5]} s={term * 0.8} t={1 - 0.88 * ramp(f, E.esfria - 6, E.esfria + 34)} />}
      <Many kind="rock" max={24} c="#26282D" items={f > E.rasp && f < E.rasp + 40 ? new Array(24).fill(0).map((_, i) => { const u = (f - E.rasp - rnd(i) * 16) / 20; return u < 0 ? [0, -50, 0, 0.001] : [at(RXF, E.rasp) + DRUM.dx + 1.0 + u * (0.4 + rnd(i + 5) * 0.8), Math.max(0.32, 1.0 + u * 0.9 - u * u * 2.3), NOZ[NOZBAD] + (rnd(i + 9) - 0.5) * 0.7, u > 1.4 ? Math.max(0.001, 0.09 * (1 - (u - 1.4) * 3)) : 0.09]; }) as any : []} />
      {[-6, -2.4, 3.1, 8.6, 12.0, 20, 24].map((c) => <Cone key={c} p={[c, 0.17, 3.15]} />)}
    </>
  );
};

const Zzz: React.FC<{f: number; cam: Cam}> = ({f, cam}) => {
  const o = ramp(f, E.para + 14, E.para + 22) * (1 - ramp(f, ST[8] - 6, ST[8])); if (o <= 0) return null;
  const [x, y] = project(cam, [at(RXF, f) + 0.7, 3.3, 0.9]);
  return <>{[0, 1, 2].map((i) => { const u = ((f / 45 + i / 3) % 1); return <div key={i} style={{position: 'absolute', left: x + u * 130, top: y - 60 - u * 230, fontFamily: 'InterD', fontWeight: 900, fontSize: 60 + u * 60, color: '#fff', WebkitTextStroke: '12px #1F4E8C', paintOrder: 'stroke fill', opacity: o * Math.sin(u * Math.PI)}}>Z</div>; })}</>;
};
const Opcao: React.FC<{f: number; at: number; l: string; t: string; cor: string; y: number}> = ({f, at: a, l, t, cor, y}) => {
  const s = pop(f, a, 11) * (1 - ramp(f, E.fim - 5, E.fim + 2)); if (s <= 0.001) return null;
  return <div style={{position: 'absolute', left: 120, right: 200, top: y, height: 150, transform: `scale(${s})`, display: 'flex', alignItems: 'center', gap: 34, background: '#fff', borderRadius: 34, border: '7px solid #111', boxShadow: '0 14px 0 rgba(0,0,0,0.3)', fontFamily: 'InterD', fontWeight: 900}}>
    <div style={{width: 150, height: 150, marginLeft: -7, borderRadius: 34, background: cor, color: '#fff', border: '7px solid #111', boxSizing: 'border-box', fontSize: 104, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{l}</div><div style={{fontSize: 74, color: '#111', letterSpacing: -2}}>{t}</div></div>;
};

const KEYS = ['molhado', 'lavar', 'seco', 'gruda', 'arranca', 'água', 'grudar', 'demais', 'esfria', 'socada', 'chuveirinho', 'entope', 'seca', 'limpa', 'raspador', 'para', 'afunda', 'volta', 'liso', 'A', 'B', 'C', 'letra', 'segue'];

const Main: React.FC = () => {
  const f = useCurrentFrame(), cam = camAt(f), x = at(RXF, f), fr = x + DRUM.dx;
  return (
    <AbsoluteFill style={{background: C.sky}}>
      <ThreeCanvas width={W} height={H} shadows="soft" flat dpr={1} gl={{antialias: true}}><Mundo f={f} cam={cam} /></ThreeCanvas>
      <Etiqueta f={f} from={ST[1] + 6} to={E.gruda - 18} cam={cam} alvo={[fr, 1.5, 0.9]} txt="TAMBOR SECO" dx={-60} dy={-330} />
      <Etiqueta f={f} from={E.arranca + 4} to={ST[2] - 1} cam={cam} alvo={[0.35, 0.12, 0.75]} txt="ARRANCOU" dy={250} />
      <Etiqueta f={f} from={E.demais + 14} to={ST[4] - 2} cam={cam} alvo={[5.5, 0.35, 0.8]} txt="ÁGUA DEMAIS" dy={250} />
      <Etiqueta f={f} from={E.chuv + 4} to={ST[5] - 1} cam={cam} alvo={[fr + 0.62, 1.95, 0.5]} txt="CHUVEIRINHO" ok dy={-330} />
      <Etiqueta f={f} from={E.entope + 4} to={E.faixa - 2} cam={cam} alvo={[fr + 0.62, 1.75, NOZ[NOZBAD]]} txt="BICO ENTUPIDO" dy={-360} />
      <Etiqueta f={f} from={E.faixa + 10} to={ST[6] - 1} cam={cam} alvo={[at(RXF, ST[6]) - 0.1, 0.12, NOZ[NOZBAD]]} txt="FAIXA SECA" dy={260} />
      <Etiqueta f={f} from={E.rasp + 3} to={ST[7] - 1} cam={cam} alvo={[fr + 1.0, 1.0, 0.9]} txt="RASPADOR" ok dy={300} />
      <Etiqueta f={f} from={E.afunda} to={ST[8] - 1} cam={cam} alvo={[dentX + DRUM.dx + 0.7, 0.44, 0.75]} txt="AFUNDOU" dy={260} />
      <Etiqueta f={f} from={E.liso - 6} to={ST[9] + 18} cam={cam} alvo={[at(RXF, E.liso) - 2.4, 0.2, 0.5]} txt="LISINHO" ok dy={240} />
      <Zzz f={f} cam={cam} />
      <Opcao f={f} at={E.a} l="A" t="ARRANCADA" cor="#E5261F" y={960} /><Opcao f={f} at={E.b} l="B" t="AFUNDADA" cor="#F08A00" y={1140} /><Opcao f={f} at={E.c} l="C" t="LISINHA" cor="#18A34A" y={1320} />
      <TelaFinal f={f} from={wt(10, 'proximo') + 14} total={TOTAL} />
      <Legenda1 f={f} words={timing.words} keys={KEYS} amarela={(w) => (norm(w.w) === 'a' ? w.scene === 9 && w.w !== 'a' : norm(w.w) === 'para' ? !(w.scene === 7 && w.w !== 'para') : undefined)} />
      <Audio src={staticFile('voice_obra-04-rolo-molhado.wav')} />
      <Som at={0} src="truck.wav" vol={0.22} dur={ST[1]} /><Som at={ST[1]} src="truck.wav" vol={0.16} dur={ST[2] - ST[1]} /><Som at={ST[4]} src="truck.wav" vol={0.14} dur={ST[6] - ST[4]} /><Som at={ST[8]} src="truck.wav" vol={0.18} dur={100} />
      <Som at={2} src="whoosh.wav" vol={0.4} /><Som at={4} src="rain.wav" vol={0.16} dur={ST[1]} />
      {[ST[1] + 6, E.demais + 14, E.chuv + 2, E.rasp, E.a, E.b, E.c].map((t) => <Som key={t} at={t} src="pop.wav" vol={0.5} />)}
      {[E.arranca, E.entope + 4, E.afunda].map((t) => <Som key={t} at={t} src="thud.wav" vol={0.75} />)}
      {[E.joga, E.demais - 2, E.demais + 15, E.demais + 32, ST[8], ST[9]].map((t) => <Som key={t} at={t} src="whoosh.wav" vol={0.4} />)}
      <Som at={E.joga + 10} src="rain.wav" vol={0.25} dur={ST[4] - E.joga} /><Som at={E.chuv + 6} src="rain.wav" vol={0.12} dur={150} />
      <Som at={wt(10, 'proximo') + 48} src="tick.wav" vol={0.5} />
    </AbsoluteFill>
  );
};

const Capa: React.FC = () => {
  const f = ST[2] - 8, cam: Cam = {pos: [at(RXF, f) + 6.4, 2.5, 7.4], look: [at(RXF, f) + 0.75, 2.75, 0], fov: 42};
  return (
    <AbsoluteFill>
      <ThreeCanvas width={W} height={H} shadows="soft" flat dpr={1}><Mundo f={f} cam={cam} /></ThreeCanvas>
      <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 142, lineHeight: 1.0, letterSpacing: -4, color: '#fff', WebkitTextStroke: '26px #000', paintOrder: 'stroke fill'}}>MOLHADO<br /><span style={{color: '#FFD400'}}>O DIA TODO?</span></div>
      <div style={{position: 'absolute', top: 1560, left: 0, right: 0, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill'}}>@eng.raphaelserra</div>
    </AbsoluteFill>
  );
};
export const Root: React.FC = () => (<><Composition id="RoloMolhado" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} /><Composition id="CapaRoloMolhado" component={Capa} durationInFrames={1} fps={FPS} width={W} height={H} /></>);
