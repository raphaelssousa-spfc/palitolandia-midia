import React from 'react';
import {
  AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing, random,
} from 'remotion';
import {loadFont} from '@remotion/fonts';
import timing from './timing_casa-03-baldrame.json';

loadFont({family: 'InterD', url: staticFile('InterDisplay-Black.otf'), weight: '900'});
loadFont({family: 'InterD', url: staticFile('InterDisplay-ExtraBold.otf'), weight: '800'});
loadFont({family: 'InterD', url: staticFile('Inter-SemiBold.otf'), weight: '600'});

const FPS = 30;
const DURS: number[] = timing.durs;
const STARTS = DURS.map((_, i) => DURS.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = Math.round(DURS.reduce((a, b) => a + b, 0) * FPS);
const HANDLE = '@eng.raphaelserra';

const C = {
  navy: '#1A1A1A', orange: '#D9480F', amber: '#E8890C', green: '#2F9E44', red: '#C92A2A', blue: '#1F6FD1',
  white: '#FFFFFF', cream: '#F6F3EE', grey: '#8A8278', light: '#A9A196',
  brick: '#C9A48A', brickD: '#A9826A', wall: '#FFFFFF', roof: '#2B2B2B', glass: '#9FD3F7',
  soil: '#8A6A4B', soilD: '#6E5238', grass: '#7FA35A', conc: '#B9B2A8', concD: '#8F877C', xray: '#DCE9F5',
};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const norm = (w: string) => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const wt = (scene: number, p: string, nth = 0) => {
  const ws = timing.words.filter((w) => w.scene === scene && norm(w.w).startsWith(norm(p)));
  const w = ws[Math.min(nth, ws.length - 1)];
  return w ? Math.round((w.s - STARTS[scene]) * FPS) : 0;
};
const pop = (f: number, at: number, fps: number, damping = 11) => spring({frame: f - at, fps, config: {damping, stiffness: 170, mass: 0.8}});
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...clamp, easing: Easing.bezier(0.33, 1, 0.68, 1)});
const lerp = (f: number, a: number, b: number, v0: number, v1: number) => v0 + (v1 - v0) * ease(f, a, b);
const shake = (f: number, at: number, amp = 14, len = 14) => {
  const k = interpolate(f, [at, at + len], [1, 0], clamp);
  if (f < at || k <= 0) return [0, 0];
  return [Math.sin(f * 2.7) * amp * k, Math.cos(f * 3.3) * amp * k];
};

// ---------- UI ----------
const Bg: React.FC = () => <AbsoluteFill style={{background: C.cream}} />;
const Header: React.FC = () => (
  <>
    <div style={{position: 'absolute', top: 110, left: 80, fontFamily: 'InterD', fontWeight: 600, fontSize: 32, color: C.grey, letterSpacing: 6}}>CASA</div>
    <div style={{position: 'absolute', top: 110, right: 80, fontFamily: 'InterD', fontWeight: 600, fontSize: 32, color: C.grey}}>{HANDLE}</div>
  </>
);
const Progress: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', top: 0, left: 0, height: 6, width: `${(f / TOTAL) * 100}%`, background: C.orange}} />;
};
const Sfx: React.FC<{at: number; src: string; vol?: number}> = ({at, src, vol = 0.35}) => (
  <Sequence from={Math.max(0, Math.round(at))} layout="none"><Audio src={staticFile(src)} volume={vol} /></Sequence>
);
const Title: React.FC<{text: React.ReactNode; f: number; at?: number; top?: number; size?: number}> = ({text, f, at = 0, top = 210, size = 100}) => {
  const {fps} = useVideoConfig();
  if (f < at) return null;
  const s = spring({frame: f - at, fps, config: {damping: 200}});
  return <div style={{position: 'absolute', top, left: 60, right: 70, opacity: s, translate: `0 ${(1 - s) * 30}px`}}><div style={{display: 'inline-block', background: 'rgba(246,243,238,0.92)', borderRadius: 26, padding: '8px 20px 14px', fontFamily: 'InterD', fontWeight: 900, fontSize: size, color: C.navy, letterSpacing: -4, lineHeight: 1}}>{text}</div></div>;
};
const Hi: React.FC<{c?: string; children: React.ReactNode}> = ({c, children}) => <span style={{color: c ?? C.orange}}>{children}</span>;
const Pill: React.FC<{text: string; f: number; at: number; top: number; bg?: string; size?: number; left?: number}> = ({text, f, at, top, bg = C.navy, size = 44, left}) => {
  const {fps} = useVideoConfig();
  if (f < at) return null;
  const s = pop(f, at, fps, 12);
  return (
    <div style={{position: 'absolute', top, left: left ?? 0, right: left === undefined ? 0 : undefined, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: bg, color: C.white, fontFamily: 'InterD', fontWeight: 800, fontSize: size, padding: '14px 32px', borderRadius: 999, letterSpacing: 2, scale: String(s), boxShadow: '0 16px 40px rgba(0,0,0,0.14)'}}>{text}</div>
    </div>
  );
};
const SceneIn: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{
      scale: String(interpolate(f, [0, 9], [1.06, 1], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)})),
      filter: `blur(${interpolate(f, [0, 6], [6, 0], clamp)}px)`,
    }}>{children}</AbsoluteFill>
  );
};
const Flash: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: C.cream, opacity: interpolate(f, [0, 6], [0.9, 0], clamp)}} />;
};
const Cam: React.FC<{children: React.ReactNode; px?: number; py?: number; s?: number; dx?: number; dy?: number; cy?: number}> = ({children, px = 0, py = -240, s = 0.7, dx = 0, dy = 0, cy = 800}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(${540 - px * s + dx},${cy - py * s + dy}) scale(${s})`}>{children}</g></svg>
);

// ---------- captions ----------
type W = {w: string; s: number; e: number; scene: number};
const GROUPS: W[][] = (() => {
  const g: W[][] = []; let cur: W[] = [];
  for (const w of timing.words as W[]) {
    cur.push(w);
    if (/[,.!?:]$/.test(w.w) || cur.length === 3) { g.push(cur); cur = []; }
  }
  if (cur.length) g.push(cur);
  return g;
})();
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const gi = GROUPS.findIndex((g, i) => t >= g[0].s - 0.05 && t < (GROUPS[i + 1] ? GROUPS[i + 1][0].s - 0.05 : g[g.length - 1].e + 0.6));
  if (gi < 0) return null;
  const g = GROUPS[gi];
  const s = pop(f, Math.round(g[0].s * fps) - 1, fps, 14);
  return (
    <div style={{position: 'absolute', top: 1255, left: 0, right: 0, display: 'flex', justifyContent: 'center', scale: String(0.85 + 0.15 * s)}}><div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 26px', maxWidth: 960, background: 'rgba(246,243,238,0.94)', borderRadius: 28, padding: '10px 30px 18px'}}>
      {g.map((w, i) => {
        const active = t >= w.s && t < w.e + 0.05;
        const ws = active ? spring({frame: f - Math.round(w.s * fps), fps, config: {damping: 10, stiffness: 220}}) : 0;
        return (
          <span key={i} style={{
            fontFamily: 'InterD', fontWeight: 800, fontSize: 80, lineHeight: 1.25, letterSpacing: -2,
            color: active ? C.navy : C.light, borderBottom: `10px solid ${active ? C.orange : 'transparent'}`,
            scale: String(1 + 0.04 * ws), display: 'inline-block',
          }}>{w.w.replace(/[,.:]$/, '').toLowerCase()}</span>
        );
      })}
    </div></div>
  );
};

// ---------- casa em corte ----------
const PIL = [-370, 0, 370];
const WT = -520; // topo da parede
type HP = {
  f: number; xr?: number; glow?: number; roofOp?: number; hiRoof?: number; hiLaje?: number; hiWall?: number;
  downW?: number; along?: number; downF?: number; fan?: number; beamOp?: number; beamIn?: number;
  wob?: number; split?: number; sink?: number; crackP?: number; scan?: number;
};
const Flow: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; op: number; color?: string; w?: number}> = ({x1, y1, x2, y2, f, op, color = C.orange, w = 14}) => {
  if (op <= 0) return null;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  return (
    <g opacity={op}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeDasharray="26 18" strokeDashoffset={-f * 5} strokeLinecap="round" />
      <path d={`M${x2 + Math.cos(ang) * 30},${y2 + Math.sin(ang) * 30} L${x2 + Math.cos(ang + 2.5) * 34},${y2 + Math.sin(ang + 2.5) * 34} L${x2 + Math.cos(ang - 2.5) * 34},${y2 + Math.sin(ang - 2.5) * 34} Z`} fill={color} />
    </g>
  );
};
const Soil: React.FC<{xr: number}> = ({xr}) => (
  <g>
    <rect x={-1000} y={0} width={2000} height={1600} fill={C.soil} />
    {new Array(70).fill(0).map((_, i) => <ellipse key={i} cx={-980 + random('pe' + i) * 1960} cy={40 + random('pf' + i) * 1100} rx={8 + random('pg' + i) * 14} ry={6 + random('ph' + i) * 7} fill={C.soilD} />)}
    <rect x={-1000} y={0} width={2000} height={1600} fill={C.xray} opacity={0.75 * xr} />
    <rect x={-1000} y={-14} width={2000} height={18} fill={C.grass} />
  </g>
);
const Beam: React.FC<{glow: number; op: number; inX?: number}> = ({glow, op, inX = 0}) => (
  <g opacity={op} transform={`translate(${inX},0)`}>
    {glow > 0 && <rect x={-430} y={-40} width={860} height={110} rx={20} fill={C.orange} opacity={0.35 * glow} />}
    <rect x={-410} y={-20} width={820} height={70} fill={glow > 0.5 ? '#F08C5A' : C.conc} stroke={C.navy} strokeWidth={5} />
    {[-300, -150, 0, 150, 300].map((x) => <line key={x} x1={x - 60} y1={15} x2={x + 60} y2={15} stroke={C.concD} strokeWidth={4} strokeDasharray="10 8" />)}
  </g>
);
const Found: React.FC<{op: number}> = ({op}) => (
  <g opacity={op}>
    {PIL.map((x) => (
      <g key={x}>
        <rect x={x - 22} y={50} width={44} height={200} fill={C.conc} stroke={C.navy} strokeWidth={4} />
        <path d={`M${x - 110},${310} L${x + 110},${310} L${x + 110},${280} L${x + 34},${246} L${x - 34},${246} L${x - 110},${280} Z`} fill={C.conc} stroke={C.navy} strokeWidth={4} strokeLinejoin="round" />
      </g>
    ))}
  </g>
);
const Walls: React.FC<HP> = ({f, xr = 0, hiWall = 0, wob = 0, split = 0}) => {
  const panels: [number, number][] = [[-390, -130], [-130, 130], [130, 390]];
  return (
    <g>
      {panels.map(([a, b], i) => {
        const gap = split * 14;
        const rot = wob * Math.sin(f / 4 + i * 2.1) * 4;
        const ty = wob * Math.sin(f / 3 + i * 1.7) * 14;
        return (
          <g key={i} transform={`translate(${(i - 1) * gap},${ty}) rotate(${rot},${(a + b) / 2},-20)`}>
            <rect x={a} y={WT} width={b - a} height={-20 - WT} fill={C.wall} stroke={C.navy} strokeWidth={5} />
            {xr > 0 && new Array(9).fill(0).map((_, r) => <line key={r} x1={a + 4} y1={WT + 54 * (r + 1)} x2={b - 4} y2={WT + 54 * (r + 1)} stroke={C.brickD} strokeWidth={3} opacity={0.5 * xr} />)}
            {hiWall > 0 && <rect x={a} y={WT} width={b - a} height={-20 - WT} fill={C.orange} opacity={0.3 * hiWall} />}
            {i === 0 && <><rect x={-300} y={-230} width={110} height={210} fill="#8B5A3C" stroke={C.navy} strokeWidth={5} /><circle cx={-206} cy={-120} r={7} fill={C.amber} /></>}
            {i === 2 && <rect x={170} y={-420} width={170} height={150} fill={C.glass} stroke={C.navy} strokeWidth={6} />}
            {i === 1 && <rect x={-70} y={-420} width={140} height={150} fill={C.glass} stroke={C.navy} strokeWidth={6} />}
          </g>
        );
      })}
      {/* pilares vistos no raio-x */}
      {xr > 0 && PIL.map((x) => <rect key={x} x={x - 20} y={WT} width={40} height={-20 - WT} fill={C.conc} opacity={0.7 * xr} stroke={C.navy} strokeWidth={3} />)}
    </g>
  );
};
const Roof: React.FC<HP> = ({xr = 0, hiRoof = 0, hiLaje = 0, roofOp = 1}) => (
  <g opacity={roofOp}>
    <rect x={-405} y={WT - 30} width={810} height={34} fill={C.conc} stroke={C.navy} strokeWidth={4} opacity={0.4 + 0.6 * Math.max(xr, hiLaje)} />
    {hiLaje > 0 && <rect x={-405} y={WT - 30} width={810} height={34} fill={C.orange} opacity={0.6 * hiLaje} />}
    <path d={`M-460,${WT - 26} L460,${WT - 26} L0,${WT - 270} Z`} fill={C.roof} stroke={C.navy} strokeWidth={5} strokeLinejoin="round" />
    {hiRoof > 0 && <path d={`M-460,${WT - 26} L460,${WT - 26} L0,${WT - 270} Z`} fill={C.orange} opacity={0.55 * hiRoof} />}
  </g>
);
const HouseBody: React.FC<HP> = (p) => (
  <g>
    <Walls {...p} />
    <Roof {...p} />
  </g>
);
const CRACK: [number, number][] = [[150, -505], [128, -450], [165, -400], [132, -330], [170, -260], [136, -190], [168, -120], [140, -60], [150, -20]];
const House: React.FC<HP> = (p) => {
  const {f, xr = 0, glow = 0, downW = 0, along = 0, downF = 0, fan = 0, beamOp = 1, beamIn = 0, sink = 0, crackP = 0, scan = -1} = p;
  const sk = sink;
  const crackPts = CRACK.slice(0, Math.max(0, Math.ceil(CRACK.length * crackP)));
  return (
    <g>
      <Soil xr={xr} />
      <g opacity={Math.max(xr, 0)}>
        <Found op={1} />
      </g>
      <g transform={`translate(0,${60 * sk}) rotate(${-2.2 * sk},-390,0)`}>
        <Beam glow={glow} op={beamOp * Math.min(1, xr * 2)} inX={beamIn} />
      </g>
      {sk > 0 ? (
        <>
          <clipPath id="lh"><rect x={-1000} y={-1000} width={1145} height={1010} /></clipPath>
          <clipPath id="rh"><rect x={145} y={-1000} width={1000} height={1010} /></clipPath>
          <g clipPath="url(#lh)"><HouseBody {...p} /></g>
          <g transform={`translate(0,${50 * sk}) rotate(${2.5 * sk},145,-20)`}><g clipPath="url(#rh)"><HouseBody {...p} /></g></g>
        </>
      ) : <HouseBody {...p} />}
      {crackPts.length > 1 && <path d={'M' + crackPts.map((q) => q.join(',')).join(' L')} stroke={C.navy} strokeWidth={16} fill="none" strokeLinejoin="round" strokeLinecap="round" transform={`translate(0,${25 * sk})`} />}
      {/* fluxo de carga */}
      {PIL.map((x, i) => <Flow key={'d' + i} x1={x} y1={WT - 120} x2={x} y2={-60} f={f} op={downW} />)}
      {along > 0 && <>
        <Flow x1={-160} y1={15} x2={-300} y2={15} f={f} op={along} w={10} />
        <Flow x1={160} y1={15} x2={300} y2={15} f={f} op={along} w={10} />
      </>}
      {PIL.map((x, i) => <Flow key={'f' + i} x1={x} y1={70} x2={x} y2={215} f={f} op={downF} />)}
      {fan > 0 && PIL.map((x) => [-0.7, -0.35, 0, 0.35, 0.7].map((a, j) => (
        <Flow key={x + '-' + j} x1={x + a * 60} y1={330} x2={x + Math.sin(a) * 150} y2={330 + Math.cos(a) * 130} f={f} op={fan} w={8} color={C.amber} />
      )))}
      {scan >= 0 && scan <= 1 && <rect x={-1000} y={-820 + 1180 * scan} width={2000} height={14} fill="#5FB0FF" opacity={0.9} />}
    </g>
  );
};
const Check: React.FC<{f: number; at: number; x: number; y: number}> = ({f, at, x, y}) => f < at ? null : (
  <g transform={`translate(${x},${y}) scale(${pop(f, at, 30, 8)})`}><circle r={80} fill={C.green} /><path d="M-36 0 L-10 26 L40 -28" stroke="white" strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
);
const XMark: React.FC<{f: number; at: number; cx: number; cy: number; r: number}> = ({f, at, cx, cy, r}) => {
  if (f < at) return null;
  const p1 = ease(f, at, at + 5), p2 = ease(f, at + 4, at + 9);
  return (
    <g stroke={C.red} strokeWidth={30} strokeLinecap="round">
      <line x1={cx - r} y1={cy - r} x2={cx - r + 2 * r * p1} y2={cy - r + 2 * r * p1} />
      {p2 > 0 && <line x1={cx + r} y1={cy - r} x2={cx + r - 2 * r * p2} y2={cy - r + 2 * r * p2} />}
    </g>
  );
};
const Dust: React.FC<{f: number; at: number; x: number; y: number; seed: string}> = ({f, at, x, y, seed}) => (
  <g>{new Array(18).fill(0).map((_, i) => {
    const age = (f - at - random(seed + i) * 10) / FPS;
    if (age < 0 || age > 1.2) return null;
    const vx = (random(seed + 'x' + i) - 0.5) * 220, vy = -random(seed + 'y' + i) * 120;
    return <circle key={i} cx={x + vx * age} cy={y + vy * age + 380 * age * age} r={4 + random(seed + 'r' + i) * 7} fill="#B89C82" opacity={1 - age / 1.2} />;
  })}</g>
);

// ---------- cenas ----------
const S0: React.FC = () => {
  const f = useCurrentFrame();
  const scan = ease(f, 2, 40);
  const xr = ease(f, 10, 42);
  const [dx, dy] = shake(f, 44, 10, 12);
  return (
    <AbsoluteFill>
      <Bg /><Header />
      <Sfx at={2} src="whoosh.wav" vol={0.45} />
      <Sfx at={44} src="thud.wav" vol={0.5} />
      <Cam s={lerp(f, 0, 100, 0.66, 0.78)} py={lerp(f, 0, 100, -300, -120)} cy={830} dx={dx} dy={dy}>
        <House f={f} xr={xr} scan={scan < 1 ? scan : -1} glow={ease(f, 40, 50) * (0.75 + 0.25 * Math.sin(f / 4))} />
      </Cam>
      <Title text={<>Por que o mais<br />importante fica<br /><Hi>ENTERRADO?</Hi></>} f={f} at={-12} size={96} />
    </AbsoluteFill>
  );
};

const S1: React.FC = () => {
  const f = useCurrentFrame();
  const tRa = wt(1, 'raio'), tEm = wt(1, 'embaixo'), tBa = wt(1, 'baldrame');
  const s = f < tEm ? 0.7 : lerp(f, tEm - 2, tEm + 14, 0.7, 0.95);
  const py = f < tEm ? -240 : lerp(f, tEm - 2, tEm + 14, -240, -150);
  const cy = f < tEm ? 820 : lerp(f, tEm - 2, tEm + 14, 820, 1000);
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={tRa - 4} src="whoosh.wav" vol={0.4} />
      <Sfx at={tEm - 2} src="whoosh.wav" vol={0.4} />
      <Sfx at={tBa} src="pop.wav" vol={0.55} />
      <Cam s={s} py={py} cy={cy}>
        <House f={f} xr={ease(f, 0, tRa + 10)} scan={f < tRa + 20 ? ease(f, 0, tRa + 20) : -1} glow={f >= tBa - 3 ? 0.75 + 0.25 * Math.sin(f / 4) : ease(f, tEm, tEm + 10) * 0.4} />
      </Cam>
      {f < tEm - 2 && <Title text={<>De <Hi c={C.blue}>raio-x</Hi></>} f={f} />}
      {f >= tEm - 2 && f < tBa - 3 && <Title text={<>Embaixo<br />das <Hi>paredes</Hi>…</>} f={f} at={tEm - 2} />}
      {f >= tBa - 3 && <Title text={<>Viga<br /><Hi>BALDRAME</Hi></>} f={f} at={tBa - 3} size={118} />}
      <Pill text="⬇ fica no chão" f={f} at={tBa + 4} top={1110} bg={C.orange} />
    </SceneIn>
  );
};

const S2: React.FC = () => {
  const f = useCurrentFrame();
  const tTe = wt(2, 'telhado'), tLa = wt(2, 'laje'), tPa = wt(2, 'parede'), tDe = wt(2, 'desce'), tEl = wt(2, 'ela');
  const [dx, dy] = shake(f, tTe, 8, 10);
  const [dx2, dy2] = shake(f, tLa, 8, 10);
  const [dx3, dy3] = shake(f, tPa, 8, 10);
  const lab = (t: number, n: number) => (f >= t ? ease(f, t, t + 4) * (1 - 0.5 * ease(f, n, n + 6)) : 0);
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={tTe} src="thud.wav" vol={0.5} />
      <Sfx at={tLa} src="thud.wav" vol={0.5} />
      <Sfx at={tPa} src="thud.wav" vol={0.5} />
      <Sfx at={tDe} src="whoosh.wav" vol={0.4} />
      <Cam s={0.72} py={-250} cy={820} dx={dx + dx2 + dx3} dy={dy + dy2 + dy3}>
        <House f={f} xr={0.6} hiRoof={lab(tTe, tLa)} hiLaje={lab(tLa, tPa)} hiWall={lab(tPa, tDe)} downW={ease(f, tDe - 4, tDe + 4)} glow={f >= tEl - 2 ? 0.75 + 0.25 * Math.sin(f / 4) : 0} />
      </Cam>
      {f < tDe - 2 && <div style={{position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 22}}>
        {[['TELHADO', tTe], ['LAJE', tLa], ['PAREDE', tPa]].map(([t, at]) => f >= (at as number) - 2 && (
          <div key={t as string} style={{background: C.navy, color: C.white, fontFamily: 'InterD', fontWeight: 900, fontSize: 52, padding: '12px 30px', borderRadius: 999, scale: String(pop(f, (at as number) - 2, 30, 9))}}>{t}</div>
        ))}
      </div>}
      {f >= tDe - 2 && <Title text={<>Todo o <Hi>PESO</Hi><br />desce pra ela</>} f={f} at={tDe - 2} />}
    </SceneIn>
  );
};

const S3: React.FC = () => {
  const f = useCurrentFrame();
  const tEs = wt(3, 'espalha'), tEn = wt(3, 'entrega'), tFu = wt(3, 'fundo', 1);
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={tEs - 2} src="whoosh.wav" vol={0.4} />
      <Sfx at={tEn} src="whoosh.wav" vol={0.4} />
      <Sfx at={tFu} src="thud.wav" vol={0.45} />
      <Cam s={0.82} py={lerp(f, tEn - 4, tFu + 6, -100, 60)} cy={900}>
        <House f={f} xr={1} glow={0.75 + 0.25 * Math.sin(f / 4)} downW={1 - ease(f, tEs, tEs + 10)} along={ease(f, tEs - 4, tEs + 4)} downF={ease(f, tEn - 2, tEn + 6)} fan={ease(f, tFu - 6, tFu + 2)} />
      </Cam>
      {f < tEn - 2 && <Title text={<><Hi>Espalha</Hi> o peso</>} f={f} />}
      {f >= tEn - 2 && <Title text={<>Entrega pra<br /><Hi c={C.amber}>FUNDAÇÃO</Hi></>} f={f} at={tEn - 2} />}
      <Pill text="sapata ou estaca" f={f} at={tFu - 2} top={1110} bg={C.navy} />
    </SceneIn>
  );
};

const S4: React.FC = () => {
  const f = useCurrentFrame();
  const tAm = wt(4, 'amarra'), tJu = wt(4, 'junta');
  const tie = ease(f, tAm - 2, tAm + 10);
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={tAm} src="whoosh.wav" vol={0.45} />
      <Sfx at={tAm + 10} src="thud.wav" vol={0.5} />
      <Sfx at={tJu} src="pop.wav" vol={0.5} />
      <Cam s={0.85} py={-230} cy={800}>
        <House f={f} xr={0.5} roofOp={ease(f, tJu - 4, tJu + 6)} wob={1 - tie} split={1 - tie} beamIn={-1300 * (1 - tie)} glow={tie > 0.95 ? 0.75 + 0.25 * Math.sin(f / 4) : 0} />
        {tie > 0.95 && [-130, 130].map((x, i) => <g key={x} transform={`translate(${x},15) scale(${pop(f, tAm + 10 + i * 3, 30, 8)})`}><circle r={34} fill={C.green} stroke={C.navy} strokeWidth={5} /><path d="M-14 0 L-4 10 L16 -12" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" /></g>)}
        <Check f={f} at={tJu + 2} x={330} y={-700} />
      </Cam>
      {f < tAm - 2 && <Title text={<>Parede <Hi c={C.red}>solta</Hi>?</>} f={f} />}
      {f >= tAm - 2 && f < tJu - 4 && <Title text={<><Hi>AMARRA</Hi><br />as paredes</>} f={f} at={tAm - 2} />}
      {f >= tJu - 4 && <Title text={<>Casa trabalha<br /><Hi c={C.green}>JUNTA</Hi></>} f={f} at={tJu - 4} />}
    </SceneIn>
  );
};

const S5: React.FC = () => {
  const f = useCurrentFrame();
  const tSe = wt(5, 'sem'), tAf = wt(5, 'afunda'), tRa = wt(5, 'racha');
  const gone = ease(f, tSe + 2, tSe + 10);
  const sink = ease(f, tAf - 4, tAf + 14);
  const [dx, dy] = shake(f, tRa, 14, 16);
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={tSe + 2} src="whoosh.wav" vol={0.45} />
      <Sfx at={tAf} src="thud.wav" vol={0.5} />
      <Sfx at={tRa} src="thud.wav" vol={0.6} />
      <Cam s={lerp(f, 0, tRa + 10, 0.72, 0.9)} px={lerp(f, tAf, tRa + 10, 0, 120)} py={lerp(f, 0, tRa + 10, -240, -230)} cy={820} dx={dx} dy={dy}>
        <House f={f} xr={0.5} beamOp={1 - gone} sink={sink} crackP={ease(f, tRa - 3, tRa + 8)} />
        <XMark f={f} at={tSe} cx={0} cy={15} r={90} />
        <Dust f={f} at={tRa} x={150} y={-150} seed="d" />
      </Cam>
      {f < tAf - 2 && <Title text={<><Hi c={C.red}>SEM</Hi> ela…</>} f={f} />}
      {f >= tAf - 2 && f < tRa - 3 && <Title text={<>Cada parte<br /><Hi c={C.red}>afunda</Hi></>} f={f} at={tAf - 2} />}
      {f >= tRa - 3 && <Title text={<>A parede<br /><Hi c={C.red}>RACHA</Hi></>} f={f} at={tRa - 3} size={118} />}
    </SceneIn>
  );
};

const S6: React.FC = () => {
  const f = useCurrentFrame();
  const tMa = wt(6, 'mas'), tSe = wt(6, 'segura');
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={2} src="whoosh.wav" vol={0.4} />
      <Sfx at={tSe} src="pop.wav" vol={0.55} />
      <Cam s={lerp(f, 0, 60, 0.95, 0.7)} py={lerp(f, 0, 60, -60, -240)} cy={820}>
        <House f={f} xr={1 - 0.6 * ease(f, 0, tMa)} glow={0.7 + 0.3 * Math.sin(f / 3)} />
        <Check f={f} at={tSe + 2} x={0} y={-820} />
      </Cam>
      {f < tMa - 2 && <Title text={<>Ninguém <Hi c={C.grey}>vê</Hi>…</>} f={f} />}
      {f >= tMa - 2 && <Title text={<>…mas <Hi>SEGURA</Hi><br />TUDO</>} f={f} at={tMa - 2} size={110} />}
    </SceneIn>
  );
};

const S7: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tTe = wt(7, 'tem'), tSi = wt(7, 'sim'), tNa = wt(7, 'nao'), tCo = wt(7, 'comenta'), tSe = wt(7, 'segue');
  const B = tCo - 4;
  const end = spring({frame: f - B, fps, config: {damping: 200}});
  const total = Math.round(DURS[7] * fps);
  const followed = f >= tSe + 14;
  const fly = ease(f, 4, 30);
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={4} src="whoosh.wav" vol={0.45} />
      <Sfx at={tSi} src="tick.wav" vol={0.6} />
      <Sfx at={tNa} src="tick.wav" vol={0.6} />
      <Sfx at={B} src="whoosh.wav" vol={0.45} />
      <Sfx at={tSe + 14} src="pop.wav" vol={0.5} />
      {f < B && (
        <>
          <Cam s={0.62} py={-240} cy={860}>
            <House f={f} xr={f < tTe ? 0.6 : 0.3} glow={f < tTe ? 0.8 : 0} sink={f >= tTe ? 0.6 : 0} crackP={f >= tTe ? ease(f, tTe, tTe + 8) : 0} />
          </Cam>
          {f < tTe - 2 && (
            <svg width={1080} height={1920} style={{position: 'absolute'}}>
              <g transform={`translate(${200 + 640 * fly},${560 - 200 * Math.sin(fly * Math.PI)}) rotate(${-15 + 30 * fly}) scale(${1 - 0.3 * fly})`}>
                <rect x={-80} y={-140} width={160} height={280} rx={28} fill="#2B2B2B" stroke="#fff" strokeWidth={7} />
                <rect x={-60} y={-104} width={120} height={80} rx={10} fill={C.orange} />
                <circle cx={0} cy={96} r={15} fill="#fff" />
              </g>
            </svg>
          )}
          {f < tTe - 2 && <Title text={<>Manda pra quem<br /><Hi>vai construir</Hi> 📩</>} f={f} size={88} />}
          {f >= tTe - 2 && <Title text={<>Tem <Hi c={C.red}>trinca</Hi><br />na sua casa?</>} f={f} at={tTe - 2} />}
          {f >= tSi - 2 && <div style={{position: 'absolute', top: 1060, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40}}>
            <div style={{background: C.red, color: C.white, fontFamily: 'InterD', fontWeight: 900, fontSize: 64, padding: '12px 56px', borderRadius: 999, scale: String(pop(f, tSi - 2, fps, 9))}}>SIM</div>
            {f >= tNa - 2 && <div style={{background: C.green, color: C.white, fontFamily: 'InterD', fontWeight: 900, fontSize: 64, padding: '12px 56px', borderRadius: 999, scale: String(pop(f, tNa - 2, fps, 9))}}>NÃO</div>}
          </div>}
        </>
      )}
      {f >= B && (
        <AbsoluteFill style={{opacity: end}}>
          <Cam s={0.5} py={-240} cy={1000}>
            <g opacity={0.25}><House f={f} xr={1} glow={0.8} /></g>
          </Cam>
          <div style={{position: 'absolute', top: 470, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, translate: `0 ${(1 - end) * 60}px`}}>
            <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 76, color: C.navy, letterSpacing: -2}}>{HANDLE}</div>
            <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 66, color: C.orange, letterSpacing: -2, textAlign: 'center', lineHeight: 1.05}}>Segue pra ver<br />o próximo</div>
            <div style={{marginTop: 20, background: followed ? C.white : C.orange, color: followed ? C.orange : C.white, border: `5px solid ${C.orange}`, fontFamily: 'InterD', fontWeight: 900, fontSize: 52, padding: '16px 80px', borderRadius: 999, scale: String(followed ? 0.94 + 0.06 * pop(f, tSe + 14, fps, 9) : 1)}}>{followed ? 'Seguindo ✓' : 'Seguir'}</div>
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#000', opacity: interpolate(f, [total - 18, total], [0, 1], clamp)}} />
    </SceneIn>
  );
};

const CapaBaldrame: React.FC = () => (
  <AbsoluteFill style={{background: C.cream}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <g transform="translate(540,1120) scale(0.78)">
        <House f={0} xr={1} glow={1} downW={1} along={1} downF={1} fan={1} />
      </g>
    </svg>
    <div style={{position: 'absolute', top: 300, left: 70, right: 70}}><div style={{display: 'inline-block', background: 'rgba(246,243,238,0.94)', borderRadius: 26, padding: '6px 18px 14px', fontFamily: 'InterD', fontWeight: 900, fontSize: 112, color: C.navy, letterSpacing: -5, lineHeight: 0.98}}>
      O mais importante<br />da casa fica <span style={{color: C.orange}}>enterrado</span>
    </div></div>
    <div style={{position: 'absolute', top: 1500, left: 0, right: 0, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 44, color: C.white}}>{HANDLE}</div>
  </AbsoluteFill>
);

const SCENES = [S0, S1, S2, S3, S4, S5, S6, S7];
const Main: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: C.cream}}>
      {SCENES.map((S, i) => (
        <Sequence key={i} from={Math.round(STARTS[i] * fps)} durationInFrames={Math.round(DURS[i] * fps)}>
          <S />
          {i > 0 && <Flash />}
        </Sequence>
      ))}
      <Captions />
      <Progress />
      <Audio src={staticFile('voice_casa-03-baldrame.wav')} />
    </AbsoluteFill>
  );
};
export const Root: React.FC = () => (
  <>
    <Composition id="Baldrame" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="CapaBaldrame" component={CapaBaldrame} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
