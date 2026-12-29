// BRINQUEDO 3D: "Por que essa obra tem três chefes?" (Banco #14). Tira um chefe por vez e a casa mostra o que dá errado.
import React from 'react';
import {AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {loadFont} from '@remotion/fonts';
import timing from './timing_obra-05-quem-manda.json';
import {Ball, Boneco, Box, C, CaixaDagua, Cam, Cone, curve, Cyl, Etiqueta, Flex, FPS, H, Legenda1, Lights, Many, nTijolos, Passo, Planta, pop, ramp, Relogio, Rig, rnd, Rua, Seta, Som, TelaFinal, Tijolos, V3, W} from './toy/kit';

loadFont({family: 'InterD', url: staticFile('InterDisplay-Black.otf'), weight: '900'});
const DURS: number[] = timing.durs, ST = DURS.map((_, i) => Math.round(DURS.slice(0, i).reduce((a, b) => a + b, 0) * FPS));
const TOTAL = Math.round(DURS.reduce((a, b) => a + b, 0) * FPS);
const norm = (w: string) => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const wt = (sc: number, p: string) => { const w = timing.words.find((x) => x.scene === sc && norm(x.w).startsWith(p)); if (!w) throw new Error(sc + p); return Math.round(w.s * FPS); };
const E = {
  chefes: wt(0, 'tres'), quem: wt(0, 'quem'), sem1: wt(2, 'sem'), laje: wt(2, 'laje'), apoio: wt(2, 'apoio'),
  peso: wt(3, 'peso'), barriga: wt(3, 'faz'), prat: wt(3, 'prateleira'), conta: wt(4, 'conta'), pilar: wt(4, 'pilar'), desce: wt(4, 'desce'), resp: wt(4, 'responde'),
  sem2: wt(5, 'sem'), pintor: wt(5, 'pintor'), acabou: wt(5, 'acabou'), encan: wt(5, 'encanador'), quebrou: wt(6, 'quebrou'), cano: wt(6, 'cano'), igual: wt(6, 'igual'),
  mestre: wt(7, 'mestre'), c1: wt(7, 'cano'), c2: wt(7, 'reboco'), c3: wt(7, 'tinta'),
  falta: wt(8, 'encarregado'), cada: wt(8, 'cada'), ninguem: wt(8, 'ninguem'), emb: wt(9, 'embaixo'), errao: wt(9, 'errao'), torta: wt(9, 'torta'),
  enc: wt(10, 'encarregado'), fica: wt(10, 'fica'), fileira: wt(10, 'fileira'), deu: wt(10, 'deu'), sete: wt(10, 'sete'), ele: wt(10, 'ele'), ali: wt(10, 'ali'),
  tres: wt(11, 'tres'), tirou: wt(11, 'tirou'), entorta: wt(11, 'entorta'), a: wt(12, 'engenheiro') - 13, b: wt(12, 'mestre') - 13, c: wt(12, 'encarregado') - 13, fim: wt(13, 'segue') - 4,
};
// ---------- medidas da casa (coordenadas do terreno; G leva pro mundo) ----------
const G: V3 = [0, -0.1, 8], g = (p: V3): V3 => [p[0] + G[0], p[1] + G[1], p[2] + G[2]];
const Y0 = 0.25, YL = 2.88, ZF = 1.3, PINK = '#FF7DA6', REB = '#C9C2B4', CONC = '#C4C8CE', ROSTO = -Math.PI / 2;
const ENG = C.white, MES = '#1F7BFF', ENC = '#FF5A1F', PEAO = C.yellow, LIMA = '#A8DB2B';
const inout = (f: number, a: number, b: number) => pop(f, a, 13) * (1 - ramp(f, b - 9, b));

// ---------- câmera (coordenadas do terreno): x,y,z, alvo x,y,z ----------
const CAM: [number, ...number[]][] = [
  [0, 0.9, 2.2, 13.4, 0, 1.5, 3], [70, -0.9, 2.4, 14.0, 0, 1.5, 3], [ST[1], -2.0, 3.0, 16, 0, 1.6, 2],
  [E.laje, -5.0, 3.0, 18.2, 0, 1.9, 0], [E.apoio + 15, -2.2, 2.6, 17.4, 0, 1.9, 0], [E.barriga + 8, 2.6, 2.0, 13.4, 0, 1.95, 0.6], [E.prat + 40, 2.2, 1.9, 12.0, 0, 1.7, 1.2],
  [E.conta, -3.6, 2.2, 13.2, -0.9, 1.6, 1.2], [E.pilar + 25, -1.4, 2.4, 14.6, 0, 1.7, 0.6], [E.desce + 30, 2.4, 2.5, 13.0, 0, 1.6, 0.6], [E.resp + 10, -2.8, 2.1, 11.0, -1.3, 1.6, 2],
  [E.sem2 + 6, -2.6, 2.4, 12.4, -1.1, 1.6, 1.6], [E.acabou, -3.2, 2.1, 10.2, -1.5, 1.6, 1.3], [E.encan, 0.2, 2.2, 10.8, -1.4, 1.6, 1.3], [E.cano, 0.6, 1.9, 8.8, -1.4, 1.65, 1.3], [ST[7] - 10, -2.2, 2.0, 9.8, -1.3, 1.6, 1.4],
  [E.mestre + 20, -4.2, 2.4, 11.4, -1.3, 1.6, 1.4], [E.c2, -2.2, 1.9, 9.4, -1.4, 1.65, 1.3], [ST[8] - 6, 0.4, 2.0, 10.4, -0.8, 1.6, 1.4],
  [E.falta, 2.4, 2.4, 12.6, 1.3, 1.6, 1.6], [E.ninguem, 5.6, 2.3, 10.4, 1.5, 1.6, 1.3], [E.emb, 7.6, 1.8, 8.0, 1.6, 1.35, 1.2], [E.torta, 8.2, 2.2, 8.6, 1.6, 1.7, 1.0],
  [E.fica, 6.6, 2.3, 10.2, 1.7, 1.6, 1.3], [E.fileira + 6, 3.6, 2.2, 11.4, 1.4, 1.6, 1.3], [E.sete, 0.2, 2.8, 14.6, -0.3, 2.2, 1.2], [E.ele + 14, -2.8, 2.3, 11.6, -1.2, 1.9, 1.4],
  [ST[11] + 12, -2.0, 2.8, 16.6, 0, 1.8, 1], [E.entorta, 1.8, 2.8, 16.2, 0, 1.6, 1], [ST[12] + 40, 3.2, 3.2, 17.4, 0, 0.1, 1], [ST[13], 4.6, 3.8, 18.6, 0, -0.2, 1], [TOTAL, 2.6, 5.2, 20.5, 0, 1.6, 0],
];
const camAt = (f: number): Cam => { const [a, b, c, d, e, h] = curve(CAM, f); return {pos: g([a, b, c]), look: g([d, e, h]), fov: 38}; };

// ---------- estado da casa ----------
const sagAt = (f: number) => (0.16 * ramp(f, E.laje, E.apoio) + 0.62 * ramp(f, E.peso + 8, E.barriga + 16)) * (1 - ramp(f, E.pilar + 4, E.pilar + 34)) + 0.03 * Math.sin(f * 0.5) * ramp(f, E.barriga, E.barriga + 10) * (1 - ramp(f, E.pilar - 10, E.pilar));
const arco = (x: number, L: number) => Math.max(0, Math.cos((Math.PI * x) / L));
const CH1 = 8, SX0 = -1.75, SX1 = -1.25, HP = YL - Y0 - 0.02;
const N1 = nTijolos(6, 12);
/** pilar que cresce do chão até o topo dado */
const Pilar: React.FC<{x: number; z: number; topo: number; k?: number; c?: string}> = ({x, z, topo, k = 1, c = CONC}) => (k < 0.02 ? null : <Box d={[0.36, 1, 0.36]} b={0.02} p={[x, Y0 + ((topo - Y0) * k) / 2, z]} s={[1, (topo - Y0) * k, 1]} c={c} />);
/** placa que cresce de baixo pra cima (ky) ou da esquerda pra direita (kx) */
const Placa: React.FC<{x0: number; x1: number; z: number; kx?: number; ky?: number; c: string; e?: number}> = ({x0, x1, z, kx = 1, ky = 1, c, e = 0.08}) => {
  if (kx < 0.01 || ky < 0.01) return null; const w = (x1 - x0) * kx;
  return <Box d={[1, 1, e]} b={0.004} s={[w, HP * ky, 1]} p={[x0 + w / 2, Y0 + (HP * ky) / 2, z]} c={c} rough={0.8} />;
};
const Rolinho: React.FC = () => <group><Cyl rad={0.03} h={0.7} p={[0.1, 0.3, 0]} c={C.wood} /><Cyl rad={0.11} h={0.42} ax="z" p={[0.1, 0.68, 0]} c={PINK} /></group>;
const Marreta: React.FC = () => <group rotation={[0, 0, -0.9]}><Cyl rad={0.035} h={0.7} p={[0, 0.3, 0]} c={C.wood} /><Box d={[0.42, 0.2, 0.2]} b={0.03} p={[0, 0.65, 0]} c={C.dark} /></group>;
const HITS = [0, 13, 26, 39, 52].map((k) => E.quebrou + k);
const torto = (r: number, x: number): [number, number, number, number] => { const t = 0.016 * r * (0.6 + 0.4 * Math.sin(r * 1.7 + 1)); return [0.055 * Math.sin(r * 2.1) * Math.min(1, r / 3), x * Math.sin(t) + 0.004 * r, -0.0085 * r * r, t]; };
const N2 = nTijolos(6, 10);

const Mundo: React.FC<{f: number; cam: Cam; capa?: boolean}> = ({f, cam, capa}) => {
  const sag = sagAt(f), s0 = (x: number) => sag * arco(x, 6.0), mid = 1 - ramp(f, E.sem1 - 4, E.sem1 + 14) + ramp(f, E.pilar - 6, E.pilar + 30);
  // chefes: gancho, final
  const hook = 1 - ramp(f, E.laje - 6, E.laje + 8), fimC = pop(f, E.tres - 14, 13), solto = ramp(f, E.tirou, E.tirou + 8) - ramp(f, E.entorta + 24, E.entorta + 34);
  const treme = solto * (0.07 + 0.012 * Math.sin(f * 0.9));
  // parede da esquerda
  const w1 = ramp(f, E.sem2, E.pintor), limpa = ramp(f, ST[7] - 4, ST[7] + 22), reb = f < E.c2 - 6 ? w1 * (1 - limpa) : ramp(f, E.c2 - 6, E.c2 + 18);
  const tinta = f < E.c3 - 8 ? ramp(f, E.pintor - 6, E.encan - 16) * (1 - limpa) : ramp(f, E.c3 - 8, E.c3 + 20);
  const quebra = f < E.c2 - 6 ? Math.max(0, Math.min(1, (f - E.quebrou) / 60)) : 0;
  const cano = Math.max(ramp(f, E.cano - 14, E.cano + 6) * (1 - limpa), ramp(f, E.c1 - 8, E.c1 + 14));
  const xPint = -2.75 + 2.5 * ramp(f, E.pintor - 6, E.encan - 16), bravo = ramp(f, E.quebrou + 4, E.quebrou + 16);
  const kPint = inout(f, E.pintor - 14, ST[7] + 6), kEnc = inout(f, E.encan - 12, ST[7] + 6);
  const hit = f >= HITS[0] - 8 && f < HITS[4] + 12 ? Math.sin(((f - HITS[0]) / 13) * Math.PI * 2 + 1.57) : 0;
  // parede da direita
  const n2 = N2 * ramp(f, E.cada - 4, E.torta - 14), rowsOk = 11 * Math.max(0, Math.min(1, (f - E.enc + 6) / (E.fileira - E.enc + 14)));
  const jeito = (r: number, x: number): [number, number, number, number] => { const k = 1 - Math.max(0, Math.min(1, rowsOk - r)), w = 1 + 0.12 * Math.sin(f * 0.5) * ramp(f, E.torta - 6, E.torta) * (1 - ramp(f, ST[10], ST[10] + 10)); return torto(r, x).map((v) => v * k * w) as any; };
  const nTot = n2 + ramp(f, E.fica + 40, E.fileira + 14) * (N1 - N2), kPed = inout(f, E.cada - 12, ST[11] + 4), acab2 = ramp(f, ST[11] - 6, ST[11] + 24), tin2 = ramp(f, ST[11] + 12, ST[11] + 44);
  const vaza = ramp(f, E.deu + 4, E.deu + 12) * (1 - ramp(f, E.ali - 4, E.ali + 4));
  const xE = 3.75 + (-2.85 - 3.75) * ramp(f, E.sete - 8, E.ele + 14), anda = f > E.sete - 8 && f < E.ele + 14, kE = inout(f, E.enc - 16, ST[11] + 4);
  const linhaY = Y0 + Math.min(11, rowsOk) * 0.213 + 0.02, prumo = inout(f, ST[9] + 2, E.deu);
  const debris: [number, number, number, number][] = new Array(60).fill(0).map((_, i) => { const t0 = HITS[i % 5] + rnd(i) * 3, t = (f - t0) / 30; if (t < 0 || quebra === 0) return [0, -50, 0, 0.001]; const y0 = YL - 0.3 - (i % 5) * 0.5 - rnd(i + 9) * 0.4, y = Math.max(0.08, y0 + 1.6 * rnd(i + 4) * t - 5 * t * t), tl = Math.min(t, 0.72); return [-1.5 + (rnd(i + 20) - 0.5) * (0.5 + 2.2 * tl), y, 1.55 + rnd(i + 40) * 1.5 * tl, (0.05 + rnd(i + 60) * 0.09) * (1 - limpa)]; });
  const tnk = 1 - 0.0 * f, zP = 1.445;
  return (
    <>
      <Rig cam={cam} />
      <Lights x0={-7} x1={7} />
      <Rua x0={-14} x1={14} />
      <group position={G}>
        <Box shadow={false} d={[15, 0.06, 19]} b={0.02} p={[0, 0, 6.2]} c="#D8AE74" />
        {[[4.9, 0.9], [4.9, 1.6]].map(([x, z], i) => <group key={i} position={[x + 0.2, 0.05, z - 1.6]}>{[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <Box key={r + '-' + c} d={[0.4, 0.2, 0.6]} b={0.02} p={[c * 0.42 - 0.4, 0.12 + r * 0.21, 0]} c={(r + c) % 2 ? '#D96B35' : '#C75D2B'} />))}</group>)}
        <Cyl rad={1.0} rt={0.05} h={0.9} p={[-4.7, 0.45, -0.6]} c="#E9CB8F" />
        <Cone p={[-4.3, 0, 3.4]} />
        {[0, 1, 2].map((i) => <Box key={i} d={[2.6, 0.07, 0.26]} b={0.02} p={[-1.3 + i * 0.12, 0.07 + (i === 2 ? 0.08 : 0), 6.0 + (i % 2) * 0.33]} r={[0, 0.18 + i * 0.06, 0]} c={C.wood} />)}
        {[[1.2, 6.3, 0.4], [1.55, 6.0, 1.2], [1.35, 6.15, 0.2]].map(([x, z, a], i) => <Box key={i} d={[0.42, 0.2, 0.2]} b={0.02} p={[x, i === 2 ? 0.33 : 0.13, z]} r={[0, a, 0]} c="#D96B35" />)}
        <Many kind="rock" max={40} c="#B98F5A" items={new Array(40).fill(0).map((_, i) => [(rnd(i) - 0.5) * 9, 0.04, 4.6 + rnd(i + 70) * 4, 0.04 + rnd(i + 30) * 0.06] as [number, number, number, number])} />
        <group rotation={[0, 0, treme]}>
          <Box d={[7, 0.25, 3.4]} b={0.03} p={[0, 0.125, 0]} c="#AEB3BB" />
          {[-3, 3].map((x) => [ZF, -ZF].map((z) => <Pilar key={x + '' + z} x={x} z={z} topo={YL} />))}
          {[ZF, -ZF].map((z) => <Pilar key={z} x={0} z={z} topo={YL - s0(0)} k={mid} c={f > E.pilar - 8 && f < ST[5] ? '#7FD491' : CONC} />)}
          <Flex d={[6.7, 0.32, 3.2]} p={[0, YL + 0.16, 0]} sag={s0} c="#D4D8DE" />
          {sag > 0.3 && [-0.55, -0.2, 0.12, 0.5].map((x, i) => <Box key={i} d={[0.05, 0.26, 0.02]} b={0.005} p={[x, YL + 0.1 - s0(x), 1.605]} r={[0, 0, (i % 2 ? 1 : -1) * 0.35]} s={[1, Math.min(1, (sag - 0.3) * 2.4), 1]} c="#2A2A2E" />)}
          <CaixaDagua p={[0, YL + 0.32 - s0(0) - 0.02, 0]} s={tnk * 1.15} />
          {/* parede da esquerda */}
          {w1 > 0.01 && <Tijolos p={[-2.79, Y0, ZF]} cols={6} rows={12} n={(N1 + 3) * ramp(f, E.sem2 - 4, E.pintor - 10)} />}
          <Placa x0={-2.8} x1={SX0} z={zP} ky={reb} c={REB} /><Placa x0={SX1} x1={-0.2} z={zP} ky={reb} c={REB} />
          <Placa x0={-2.8} x1={SX0} z={zP + 0.045} kx={Math.min(1, tinta * 2.6 / 1.05)} c={PINK} e={0.02} />
          <Placa x0={SX1} x1={-0.2} z={zP + 0.045} kx={Math.max(0, Math.min(1, (tinta * 2.6 - 1.55) / 1.05))} c={PINK} e={0.02} />
          {new Array(CH1).fill(0).map((_, i) => { const y = Y0 + (HP / CH1) * (CH1 - 1 - i + 0.5); if (quebra * CH1 > i + 0.2 || reb < 1 - (i + 0.3) / CH1) return null; return <Box key={i} d={[SX1 - SX0, HP / CH1, 0.08]} b={0.003} p={[(SX0 + SX1) / 2, y, zP]} c={REB} rough={0.8} />; })}
          {tinta > 0.4 && new Array(CH1).fill(0).map((_, i) => (quebra * CH1 > i + 0.2 ? null : <Box key={i} d={[SX1 - SX0, HP / CH1, 0.02]} b={0.003} s={[Math.min(1, (tinta * 2.6 - 1.05) / 0.5), 1, 1]} p={[SX0 + 0.25 * Math.min(1, (tinta * 2.6 - 1.05) / 0.5), Y0 + (HP / CH1) * (CH1 - i - 0.5), zP + 0.045]} c={PINK} rough={0.8} />))}
          {quebra > 0 && new Array(18).fill(0).map((_, i) => { const y = YL - 0.12 - (i >> 1) * 0.29; return quebra * 9 > (i >> 1) ? <Box key={i} d={[0.24, 0.24, 0.09]} b={0.01} p={[(i % 2 ? SX0 : SX1) + (rnd(i) - 0.5) * 0.12, y, zP + 0.02]} r={[0, 0, rnd(i + 3) * 1.5]} s={1 - limpa} c="#D8713C" /> : null; })}
          {cano > 0.01 && <group><Cyl rad={0.065} h={1} s={[1, 1.45 * cano, 1]} p={[-1.5, YL - 0.725 * cano, 1.415]} c="#7A4A2B" />{cano > 0.95 && <group><Ball rad={0.075} p={[-1.5, 1.43, 1.41]} c="#7A4A2B" /><Cyl rad={0.05} h={0.34} ax="z" p={[-1.5, 1.43, 1.62]} c={C.steel} metal={0.3} /><Cyl rad={0.045} h={0.16} p={[-1.5, 1.35, 1.77]} c={C.steel} metal={0.3} /><Box d={[0.24, 0.05, 0.07]} b={0.02} p={[-1.5, 1.54, 1.68]} c={C.red} /></group>}</group>}
          {/* parede da direita */}
          {nTot > 0.5 && <Tijolos p={[0.21, Y0, ZF]} cols={6} rows={12} n={nTot * 1.03} mexe={rowsOk >= 11 ? undefined : jeito} />}
          <Placa x0={0.2} x1={2.8} z={zP} ky={acab2} c={REB} /><Placa x0={0.2} x1={2.8} z={zP + 0.045} kx={tin2} c={PINK} e={0.02} />
          {tin2 > 0.7 && <group position={[1.5, 1.6, 1.5]} scale={pop(f, ST[11] + 40)}><Box d={[1.25, 1.05, 0.1]} b={0.03} c="#fff" /><Box d={[1.02, 0.82, 0.12]} b={0.02} c="#7CC9F2" rough={0.2} /><Box d={[0.06, 0.9, 0.14]} b={0.01} c="#fff" /></group>}
        </group>
        <Many kind="rock" max={60} c="#E98BA6" items={debris} />
        {/* problema 1 */}
        {[-0.75, 0, 0.75].map((x) => { const k = inout(f, E.peso - 4, ST[4]); return k > 0.01 && <Seta key={x} p={[x * 1.7, YL + (x ? 0.42 : 1.72) - s0(x * 1.7) + 0.13 + Math.abs(Math.sin(f * 0.16)) * 0.22, x ? 0.9 : 0]} s={k * 0.95} c={C.red} />; })}
        {f > E.prat - 16 && f < ST[4] + 12 && (() => { const k = inout(f, E.prat - 14, ST[4] + 10), sg = 0.34 * ramp(f, E.prat - 2, E.prat + 26); return (
          <group position={[0, 0.05, 3.3]} scale={k}>{[-1.3, 1.3].map((x) => <Box key={x} d={[0.14, 0.75, 0.5]} p={[x, 0.37, 0]} c="#8A5427" />)}<Flex d={[2.9, 0.09, 0.55]} p={[0, 0.78, 0]} sag={(x) => sg * arco(x, 2.7)} c={C.wood} />
            {new Array(11).fill(0).map((_, i) => { const x = -1.05 + i * 0.21, h = 0.5 + rnd(i) * 0.22; return <Box key={i} d={[0.18, h, 0.4]} b={0.02} p={[x, 0.83 + h / 2 - sg * arco(x, 2.7), 0]} r={[0, 0, -0.35 * sg * x * 2]} c={[C.red, C.blue, C.yellow, C.green, '#B06CF0'][i % 5]} />; })}</group>); })()}
        {f > ST[4] - 6 && f < ST[5] + 6 && <Boneco p={[-1.75, 0.03, 3.0]} ry={ROSTO + 0.25} s={1.12 * inout(f, ST[4] + 4, ST[5] + 4)} capacete={ENG} colete={LIMA} braE={f > E.pilar - 8 && f < E.resp - 10 ? -1.9 - 0.15 * Math.sin(f * 0.3) : -0.1} braD={-1.1} mao={<Planta p={[0.12, 0.2, -0.35]} r={[0, Math.PI / 2, 0]} s={0.95} />} />}
        {f > E.desce - 8 && f < ST[5] && [-3, 0, 3].map((x) => [0, 1].map((j) => { const u = ((f - E.desce) / 34 + j / 2) % 1; return <Seta key={x + '' + j} p={[x, 2.75 - u * 2.35, 1.72]} s={0.62 * Math.sin(Math.max(0, u) * Math.PI) * ramp(f, E.desce - 6, E.desce + 4) * (1 - ramp(f, ST[5] - 14, ST[5] - 4))} h={0.4} c="#18C34A" />; }))}
        {/* problema 2 */}
        {kPint > 0.01 && <Boneco p={[xPint + 0.1 - bravo * 0.1, 0.03, 2.35]} ry={bravo > 0.5 ? ROSTO - 0.35 : Math.PI / 2} s={1.05 * kPint} capacete={PEAO} braE={-0.4 - bravo * 2.5} braD={bravo > 0.5 ? -2.9 : -1.9 + 0.55 * Math.sin(f * 0.42) * (f < E.encan - 14 ? 1 : 0)} inclina={bravo * 0.12 * Math.sin(f * 0.8)} mao={<Rolinho />} />}
        {kEnc > 0.01 && <Boneco p={[-2.35, 0.03, 2.25]} ry={0.62} s={1.05 * kEnc} capacete={C.green} colete="#2F6FD0" braE={-0.5} braD={-1.75 - 0.75 * hit} inclina={0.1 - hit * 0.08} mao={<Marreta />} />}
        {f > ST[5] - 14 && f < E.pintor && <Boneco p={[-1.2, 0.03, 3.1]} ry={ROSTO} s={1.12 * pop(f, ST[5] - 6, 13) * (1 - ramp(f, E.sem2 + 8, E.sem2 + 20))} capacete={MES} colete={LIMA} braE={-0.2} braD={-2.6 + 0.4 * Math.sin(f * 0.5)} />}
        {f > ST[7] && f < E.c2 && <Boneco p={[-2.75, 0.03, 2.9]} ry={ROSTO + 0.95} s={1.12 * inout(f, E.mestre - 14, E.c2 - 6)} capacete={MES} colete={LIMA} braE={-0.3} braD={-1.75 + 0.22 * Math.sin(f * 0.35)} />}
        {f > E.c1 - 12 && f < ST[8] + 8 && [E.c1, E.c2, E.c3].map((t, i) => { const k = pop(f, t - 8, 13) * (1 - (i < 2 ? ramp(f, [E.c1, E.c2, E.c3][i + 1] - 14, [E.c1, E.c2, E.c3][i + 1] - 6) : ramp(f, ST[8] - 4, ST[8] + 6))); return k > 0.01 && <Boneco key={i} p={[-0.35 - (i === 2 ? 1.9 * (1 - ramp(f, E.c3 - 8, E.c3 + 20)) - 0.2 : 0), 0.03, 2.3]} ry={i === 2 ? Math.PI / 2 : 2.3} s={1.05 * k} capacete={i ? PEAO : C.green} colete={i ? C.orange : '#2F6FD0'} braE={-1.1} braD={-1.9 + 0.6 * Math.sin(f * 0.45)} mao={i === 2 ? <Rolinho /> : i === 1 ? <Box d={[0.4, 0.05, 0.3]} b={0.02} p={[0.1, 0.05, 0]} c={C.steel} /> : undefined} />; })}
        {/* problema 3 */}
        {f > ST[8] - 12 && f < E.cada + 8 && <Boneco p={[1.4, 0.03, 3.0]} ry={ROSTO} s={1.12 * pop(f, ST[8] - 2, 13) * (1 - ramp(f, E.falta + 8, E.falta + 22))} capacete={ENC} colete={LIMA} braE={-0.2} braD={-2.6 + 0.4 * Math.sin(f * 0.5)} />}
        {kPed > 0.01 && [0, 1].map((i) => { const w = f < ST[9] || (f > E.fica && f < E.deu), olha = vaza > 0.3; return <Boneco key={i} p={i ? [4.0, 0.03, 0.9] : [-0.25, 0.03, 2.35]} ry={i ? Math.PI + 0.1 : 0.55} s={1.05 * kPed} capacete={PEAO} braE={olha ? -2.8 : -0.8} braD={olha ? -2.8 : w ? -1.5 + 0.7 * Math.sin(f * 0.3 + i * 2) : -0.3} inclina={w ? 0.12 : 0} mao={w ? <Box d={[0.4, 0.2, 0.2]} b={0.02} c="#D96B35" /> : undefined} />; })}
        {prumo > 0.01 && <group><Cyl rad={0.022} h={2.35} p={[2.35, 1.62, 1.5]} s={[1, prumo, 1]} c="#FFE600" glow="#FFE600" /><Cyl rad={0.02} rt={0.13} h={0.3} p={[2.35, 0.45, 1.5]} s={prumo} c="#E0A11B" metal={0.4} /></group>}
        {f > E.enc && f < E.deu && <Cyl rad={0.025} h={2.7} ax="x" p={[1.5, linhaY, 1.45]} s={ramp(f, E.enc, E.enc + 8) * (1 - ramp(f, E.deu - 12, E.deu))} c="#2BE05F" glow="#2BE05F" />}
        {kE > 0.01 && <Boneco p={[xE, 0.03, 2.75]} ry={anda ? Math.PI + 0.25 : f > E.ele ? 0.75 : Math.PI - 0.75} passo={anda ? f * 0.42 : undefined} s={1.12 * kE} capacete={ENC} colete={LIMA} braE={-0.3} braD={f > E.ele ? -1.6 : -1.7 + 0.25 * Math.sin(f * 0.35)} />}
        {vaza > 0.01 && <Many max={90} c={C.water} rough={0.15} items={new Array(90).fill(0).map((_, i) => { const u = ((f / 24 + rnd(i)) % 1), a = (rnd(i + 5) - 0.5) * 1.5; return [-1.5 + a * u, 1.4 + (1.0 + rnd(i + 8)) * u - 3.3 * u * u, 1.75 + (0.7 + rnd(i + 3) * 1.0) * u, (0.045 + rnd(i + 11) * 0.05) * vaza] as [number, number, number, number]; })} />}
        {vaza > 0.01 && <Cyl rad={0.9} h={0.02} p={[-1.5, 0.05, 2.7]} s={[vaza, 1, vaza * 0.7]} shadow={false} c={C.water} o={0.7} />}
        <Relogio p={[1.05, 1.55, 2.3]} s={inout(f, E.deu + 10, ST[11] - 2) * 1.05} hora={6.5 + 0.5 * ramp(f, E.deu + 12, E.sete + 6)} tremor={f > E.sete ? 0.12 * Math.sin(f * 1.4) * (1 - ramp(f, E.ele, E.ele + 8)) : 0} />
        {/* gancho e final: os três chefes */}
        {hook > 0.01 && <>
          <Boneco p={[-1.2, 0.03, 3.6]} ry={ROSTO - 0.85} s={1.15 * (1 - ramp(f, E.sem1 - 2, E.sem1 + 12))} capacete={ENG} colete={LIMA} braE={-0.4} braD={-1.6 + 0.3 * Math.sin(f * 0.5)} />
          <Boneco p={[0, capa ? 0.5 : 0.03, 2.75]} ry={ROSTO} s={1.15 * hook} capacete={MES} colete={LIMA} braE={-2.6 + 0.3 * Math.sin(f * 0.45 + 2)} braD={-0.3} />
          <Boneco p={[1.2, 0.03, 3.6]} ry={ROSTO + 0.85} s={1.15 * hook} capacete={ENC} colete={LIMA} braE={-1.6 + 0.3 * Math.sin(f * 0.5 + 1)} braD={-0.4} />
          <Boneco p={[0, 0.03 + Math.abs(Math.sin(f * 0.25)) * 0.12, 4.7]} ry={ROSTO + 1.1 * Math.sin(f * 0.17)} s={(capa ? 0.92 : 0.95) * hook} capacete={PEAO} braE={-1.4} braD={-1.4} mao={<Box d={[0.42, 0.22, 0.95]} b={0.02} p={[0.12, 0.1, -0.4]} c="#D96B35" />} /></>}
        {fimC > 0.01 && f > E.tres - 14 && [[-1.7, ENG], [0, MES], [1.7, ENC]].map(([x, c], i) => <Boneco key={i} p={[x as number, 0.03 + Math.abs(Math.sin(f * 0.16 + i)) * 0.05, 3.1]} ry={ROSTO} s={Math.max(0.001, 1.18 * pop(f, E.tres - 14 + i * 4, 12) * (i === 1 ? 1 - solto : 1))} capacete={c as string} colete={LIMA} braE={f > ST[12] ? -2.7 + 0.35 * Math.sin(f * 0.3 + i) : -0.2} braD={-0.2} />)}
      </group>
    </>
  );
};

const Opcao: React.FC<{f: number; at: number; l: string; t: string; cor: string; y: number}> = ({f, at: a, l, t, cor, y}) => {
  const s = pop(f, a, 11) * (1 - ramp(f, E.fim - 5, E.fim + 2)); if (s <= 0.001) return null;
  return <div style={{position: 'absolute', left: 100, right: 180, top: y, height: 150, transform: `scale(${s})`, display: 'flex', alignItems: 'center', gap: 30, background: '#fff', borderRadius: 34, border: '7px solid #111', boxShadow: '0 14px 0 rgba(0,0,0,0.3)', fontFamily: 'InterD', fontWeight: 900}}>
    <div style={{width: 150, height: 150, marginLeft: -7, borderRadius: 34, background: cor, color: cor === '#FFFFFF' ? '#111' : '#fff', border: '7px solid #111', boxSizing: 'border-box', fontSize: 104, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{l}</div><div style={{fontSize: 68, color: '#111', letterSpacing: -2}}>{t}</div></div>;
};
const KEYS = ['três', 'chefes', 'manda', 'um', 'engenheiro', 'mestre', 'encarregado', 'comprida', 'pontas', 'peso', 'barriga', 'prateleira', 'conserto', 'conta', 'pilar', 'chão', 'responde', 'pintor', 'encanador', 'quebrou', 'cano', 'sapato', 'meia', 'ordem', 'reboco', 'tinta', 'jeito', 'confere', 'errinho', 'errão', 'torta', 'fileira', 'problema', 'sete', 'resolve', 'entorta', 'B', 'C', 'letra', 'segue'];

const Main: React.FC = () => {
  const f = useCurrentFrame(), cam = camAt(f), sg = sagAt(f), t = (p: V3) => ({f, cam, alvo: g(p)});
  return (
    <AbsoluteFill style={{background: C.sky}}>
      <ThreeCanvas width={W} height={H} shadows="soft" flat dpr={1} gl={{antialias: true}}><Mundo f={f} cam={cam} /></ThreeCanvas>
      <Etiqueta {...t([-1.2, 1.2, 3.85])} from={E.chefes} to={E.sem1 - 2} txt="ENGENHEIRO" corFundo="#5C6675" dx={-40} dy={330} />
      <Etiqueta {...t([0, 2.45, 2.75])} from={E.chefes + 10} to={E.sem1 - 2} txt="MESTRE" corFundo={MES} dx={0} dy={-260} />
      <Etiqueta {...t([1.2, 1.2, 3.85])} from={E.chefes + 20} to={E.sem1 - 2} txt="ENCARREGADO" corFundo={ENC} dx={40} dy={470} />
      <Etiqueta {...t([0, 2.9 - sg, 1.6])} from={E.laje + 6} to={ST[3] - 2} txt="SEM APOIO NO MEIO" dy={330} />
      <Etiqueta {...t([0.3, 2.9 - sg, 1.62])} from={E.barriga} to={E.prat - 8} txt="BARRIGA" dx={60} dy={300} />
      <Etiqueta {...t([0, 0.5, 3.6])} from={E.prat + 16} to={ST[4] - 2} txt="IGUALZINHO" corFundo="#A9662F" dy={260} />
      <Etiqueta {...t([-1.6, 1.4, 3.7])} from={E.conta - 14} to={E.pilar - 8} txt="PROJETO E CONTA" corFundo="#1C57B8" dx={170} dy={330} />
      <Etiqueta {...t([0, 1.6, 1.5])} from={E.pilar + 10} to={E.desce - 4} txt="PILAR NO MEIO" ok dx={120} dy={400} />
      <Etiqueta {...t([0, 0.35, 1.6])} from={E.desce + 8} to={E.resp - 14} txt="PESO VAI PRO CHÃO" ok dy={230} />
      <Etiqueta {...t([-1.75, 0.95, 3.35])} from={E.resp - 2} to={ST[5] - 6} txt="RESPONDE PELA OBRA" corFundo="#5C6675" dx={170} dy={340} />
      <Etiqueta {...t([-0.7, 2.3, 1.5])} from={E.acabou + 26} to={E.quebrou} txt="PINTURA NOVA" corFundo="#D6336C" dx={120} dy={-330} />
      <Etiqueta {...t([-1.5, 2.0, 1.5])} from={E.quebrou + 22} to={ST[7] - 4} txt="QUEBROU TUDO" dx={60} dy={560} />
      <Etiqueta {...t([-1.5, 2.45, 1.52])} from={E.c1 - 2} to={ST[8] - 2} txt="1º CANO" corFundo="#7A4A2B" dx={-150} dy={-330} />
      <Etiqueta {...t([-2.2, 0.75, 1.5])} from={E.c2} to={ST[8] - 2} txt="2º REBOCO" corFundo="#6F685C" dx={-40} dy={300} />
      <Etiqueta {...t([-2.5, 2.2, 1.5])} from={E.c3 - 2} to={ST[8] - 2} txt="3º TINTA" corFundo="#D6336C" dx={60} dy={200} />
      <Etiqueta {...t([1.5, 0.6, 1.4])} from={E.ninguem} to={ST[9] - 2} txt="NINGUÉM CONFERE" dy={300} />
      <Etiqueta {...t([2.2, 0.5, 1.4])} from={E.emb - 14} to={ST[10] - 2} txt="ERRINHO" corFundo="#F08A00" dx={-40} dy={270} />
      <Etiqueta {...t([1.9, 2.25, 0.75])} from={E.errao} to={ST[10] - 2} txt="ERRÃO" dx={-60} dy={-300} />
      <Etiqueta {...t([1.2, Y0 + 1.1, 1.42])} from={E.fica + 14} to={E.deu - 6} txt="LINHA E PRUMO" ok dy={420} />
      <Etiqueta {...t([-1.5, 1.4, 1.8])} from={E.deu + 12} to={E.ele - 4} txt="VAZOU!" dx={-80} dy={400} />
      <Etiqueta {...t([-1.5, 1.4, 1.8])} from={E.ali - 2} to={ST[11] - 2} txt="RESOLVIDO" ok dx={90} dy={390} />
      <Etiqueta {...t([0, 0.15, 3.1])} from={E.tirou + 10} to={E.entorta + 22} txt="FALTOU UM" dy={240} />
      <Passo f={f} from={ST[2] + 4} to={ST[4] - 1} n={1} txt="SEM ENGENHEIRO" /><Passo f={f} from={ST[4] + 2} to={ST[5] - 1} n={1} ok txt="FAZER A CONTA" />
      <Passo f={f} from={ST[5] + 2} to={ST[7] - 1} n={2} txt="SEM MESTRE" /><Passo f={f} from={ST[7] + 2} to={ST[8] - 1} n={2} ok txt="PÔR ORDEM" />
      <Passo f={f} from={ST[8] + 2} to={ST[10] - 1} n={3} txt="SEM ENCARREGADO" /><Passo f={f} from={ST[10] + 2} to={ST[11] - 1} n={3} ok txt="CONFERIR" />
      <Opcao f={f} at={E.a} l="A" t="ENGENHEIRO" cor="#FFFFFF" y={960} /><Opcao f={f} at={E.b} l="B" t="MESTRE" cor={MES} y={1140} /><Opcao f={f} at={E.c} l="C" t="ENCARREGADO" cor={ENC} y={1320} />
      <TelaFinal f={f} from={wt(13, 'proximo') + 14} total={TOTAL} />
      <Legenda1 f={f} words={timing.words} keys={KEYS} amarela={(w) => (norm(w.w) === 'a' ? w.scene === 12 : norm(w.w) === 'um' ? w.scene === 1 || w.scene === 11 : undefined)} />
      <Audio src={staticFile('voice_obra-05-quem-manda.wav')} />
      <Som at={0} src="whoosh.wav" vol={0.4} />
      {[E.chefes, E.chefes + 10, E.chefes + 20, E.conta - 14, E.prat - 12, E.encan - 10, E.c1 - 2, E.c2, E.c3 + 14, E.deu + 12, E.a, E.b, E.c, E.tres - 12, E.tres - 6].map((x) => <Som key={x} at={x} src="pop.wav" vol={0.42} />)}
      {[E.sem1, E.sem2 + 8, E.falta + 8, E.pilar - 4, ST[7], E.tirou, ST[11] + 6].map((x) => <Som key={x} at={x} src="whoosh.wav" vol={0.38} />)}
      {[ST[2] + 4, ST[5] + 2, ST[8] + 2, E.barriga + 4, E.pilar + 28, E.torta, E.entorta].map((x) => <Som key={x} at={x} src="thud.wav" vol={0.6} />)}
      {HITS.map((x) => <Som key={x} at={x} src="thud.wav" vol={0.7} />)}
      {[0, 14, 28, 42, 56, 70, 84].map((k) => <Som key={k} at={E.cada + k} src="tick.wav" vol={0.35} />)}{[0, 10, 20, 30, 40, 50, 60].map((k) => <Som key={k} at={E.fica + k} src="tick.wav" vol={0.35} />)}
      {[ST[4] + 2, ST[7] + 2, ST[10] + 2, E.ali].map((x) => <Som key={x} at={x} src="cash.wav" vol={0.22} />)}
      <Som at={E.deu + 4} src="rain.wav" vol={0.22} dur={E.ali - E.deu} />
      <Som at={wt(13, 'proximo') + 48} src="tick.wav" vol={0.5} />
    </AbsoluteFill>
  );
};
const Capa: React.FC = () => {
  const f = 30, cam: Cam = {pos: g([-0.5, 3.9, 13.0]), look: g([0, 2.1, 3]), fov: 38};
  return (
    <AbsoluteFill>
      <ThreeCanvas width={W} height={H} shadows="soft" flat dpr={1}><Mundo f={f} cam={cam} capa /></ThreeCanvas>
      <div style={{position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 158, lineHeight: 1.0, letterSpacing: -4, color: '#fff', WebkitTextStroke: '28px #000', paintOrder: 'stroke fill'}}>3 CHEFES?<br /><span style={{color: '#FFD400', fontSize: 132}}>QUEM MANDA?</span></div>
      <div style={{position: 'absolute', top: 1640, left: 0, right: 0, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill'}}>@eng.raphaelserra</div>
    </AbsoluteFill>
  );
};
export const Root: React.FC = () => (<><Composition id="QuemManda" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} /><Composition id="CapaQuemManda" component={Capa} durationInFrames={1} fps={FPS} width={W} height={H} /></>);
