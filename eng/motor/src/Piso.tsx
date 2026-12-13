import React from 'react';
import {
  AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing, random,
} from 'remotion';
import {loadFont} from '@remotion/fonts';
import timing from './timing_casa-01-piso-estoura.json';
import mouthData from './mouth_casa-01-piso-estoura.json';
import {Raphael} from './Raphael';

loadFont({family: 'InterD', url: staticFile('InterDisplay-Black.otf'), weight: '900'});
loadFont({family: 'InterD', url: staticFile('InterDisplay-ExtraBold.otf'), weight: '800'});
loadFont({family: 'InterD', url: staticFile('Inter-SemiBold.otf'), weight: '600'});

const FPS = 30;
const DURS: number[] = timing.durs;
const STARTS = DURS.map((_, i) => DURS.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = Math.round(DURS.reduce((a, b) => a + b, 0) * FPS);
const HANDLE = '@eng.raphaelserra';

const C = {
  navy: '#1A1A1A', yellow: '#D9480F', amber: '#E8890C', green: '#2F9E44', red: '#C92A2A',
  white: '#FFFFFF', brick: '#C9A48A', brickD: '#A9826A', mortar: '#EDE6DC',
  wall: '#FFFFFF', wallR: '#E9E4DC', wallT: '#F4F0EA', roof: '#2B2B2B', roofD: '#1A1A1A',
  grass: '#EFEBE4', grassD: '#DDD6CB', grassDD: '#CFC6B8', glass: '#9FD3F7', glassD: '#7FBCE8',
  crack: '#1A1A1A', cream: '#F6F3EE', grey: '#8A8278', light: '#A9A196',
};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const norm = (w: string) => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
// frame (relative to scene start) when a word that starts with `p` is spoken
const wt = (scene: number, p: string, nth = 0) => {
  const ws = timing.words.filter((w) => w.scene === scene && norm(w.w).startsWith(norm(p)));
  const w = ws[Math.min(nth, ws.length - 1)];
  return w ? Math.round((w.s - STARTS[scene]) * FPS) : 0;
};

// ---------- isometric helpers ----------
const CS = Math.cos(Math.PI / 6);
type P3 = [number, number, number];
const iso = ([x, y, z]: P3): [number, number] => [(x - y) * CS, (x + y) * 0.5 - z];
const pts = (ps: P3[]) => ps.map((p) => iso(p).join(',')).join(' ');
const Poly: React.FC<{p: P3[]; fill: string; stroke?: string; sw?: number; op?: number}> = ({p, fill, stroke, sw, op}) => (
  <polygon points={pts(p)} fill={fill} stroke={stroke ?? 'rgba(26,26,26,0.6)'} strokeWidth={sw ?? 2} strokeLinejoin="round" opacity={op ?? 1} />
);
const Box: React.FC<{x: number; y: number; z: number; w: number; d: number; h: number; top: string; left: string; right: string}> = ({x, y, z, w, d, h, top, left, right}) => {
  const x1 = x + w, y1 = y + d, z1 = z + h;
  return (
    <g>
      <Poly p={[[x, y1, z], [x1, y1, z], [x1, y1, z1], [x, y1, z1]]} fill={left} />
      <Poly p={[[x1, y, z], [x1, y1, z], [x1, y1, z1], [x1, y, z1]]} fill={right} />
      <Poly p={[[x, y, z1], [x1, y, z1], [x1, y1, z1], [x, y1, z1]]} fill={top} />
    </g>
  );
};
// map (u,v) on the front-left face (plane y = Y) starting at x = X0, z = Z0
const faceL = (X0: number, Y: number, Z0: number) => (u: number, v: number): [number, number] => iso([X0 + u, Y, Z0 + v]);
const faceR = (X: number, Y0: number, Z0: number) => (u: number, v: number): [number, number] => iso([X, Y0 + u, Z0 + v]);
const rectOn = (f: (u: number, v: number) => [number, number], u0: number, v0: number, u1: number, v1: number) =>
  [f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)].map((p) => p.join(',')).join(' ');

const partial = (ps: [number, number][], p: number): [number, number][] => {
  if (p <= 0) return [];
  const seg = ps.slice(1).map((q, i) => Math.hypot(q[0] - ps[i][0], q[1] - ps[i][1]));
  let L = seg.reduce((a, b) => a + b, 0) * Math.min(1, p);
  const out: [number, number][] = [ps[0]];
  for (let i = 0; i < seg.length; i++) {
    if (L >= seg[i]) { out.push(ps[i + 1]); L -= seg[i]; }
    else { const f = L / seg[i]; out.push([ps[i][0] + (ps[i + 1][0] - ps[i][0]) * f, ps[i][1] + (ps[i + 1][1] - ps[i][1]) * f]); break; }
  }
  return out;
};
const Crack: React.FC<{ps: [number, number][]; p: number; w: number; color?: string}> = ({ps, p, w, color}) => {
  const q = partial(ps, p);
  if (q.length < 2) return null;
  const d = 'M' + q.map((a) => a.join(',')).join(' L');
  return (
    <g>
      <path d={d} stroke="rgba(255,255,255,0.0)" strokeWidth={w + 5} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(2,2)" />
      <path d={d} stroke={color ?? C.crack} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
const Dust: React.FC<{ps: [number, number][]; f: number; start: number; dur: number; seed: string; n?: number}> = ({ps, f, start, dur, seed, n = 26}) => (
  <g>
    {new Array(n).fill(0).map((_, i) => {
      const k = random(seed + i);
      const born = start + k * dur;
      const age = (f - born) / FPS;
      if (age < 0 || age > 1.2) return null;
      const src = ps[Math.floor(random(seed + 'p' + i) * ps.length)];
      const vx = (random(seed + 'x' + i) - 0.5) * 160;
      const vy = -random(seed + 'y' + i) * 90;
      const x = src[0] + vx * age, y = src[1] + vy * age + 380 * age * age;
      const r = 3 + random(seed + 'r' + i) * 6;
      return <circle key={i} cx={x} cy={y} r={r} fill="#B89C82" opacity={Math.max(0, 1 - age / 1.2)} />;
    })}
  </g>
);

// ---------- shared UI ----------
const pop = (f: number, at: number, fps: number, damping = 11) => spring({frame: f - at, fps, config: {damping, stiffness: 170, mass: 0.8}});

const Sky: React.FC<{a: string; b: string}> = () => <AbsoluteFill style={{background: C.cream}} />;

const Chip: React.FC<{text: string; bg: string; color?: string; f: number; at: number; top: number; rot?: number; size?: number; icon?: React.ReactNode}> = ({text, bg, f, at, top, size = 64, icon}) => {
  const {fps} = useVideoConfig();
  const s = spring({frame: f - at, fps, config: {damping: 200}});
  if (f < at) return null;
  if (size >= 90) {
    const t = text.charAt(0) + text.slice(1).toLowerCase();
    return (
      <div style={{position: 'absolute', top: top - 30, left: 80, right: 80, display: 'flex', alignItems: 'center', gap: 24, opacity: s, translate: `0 ${(1 - s) * 30}px`}}>
        {icon && <div style={{width: 92, height: 92, borderRadius: 46, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{icon}</div>}
        <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 116, color: C.navy, letterSpacing: -5, lineHeight: 1}}>
          {t.split(' ').map((w, i, arr) => <span key={i} style={{color: i === arr.length - 1 ? bg : C.navy}}>{w}{i < arr.length - 1 ? ' ' : ''}</span>)}
        </div>
      </div>
    );
  }
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: s, translate: `0 ${(1 - s) * 24}px`}}>
      <div style={{background: bg, color: C.white, fontFamily: 'InterD', fontWeight: 800, fontSize: size * 0.82, padding: '16px 34px', borderRadius: 999, letterSpacing: 3, display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 16px 40px rgba(0,0,0,0.12)'}}>{icon}{text}</div>
    </div>
  );
};

const Handle: React.FC = () => (
  <>
    <div style={{position: 'absolute', top: 110, left: 80, fontFamily: 'InterD', fontWeight: 600, fontSize: 32, color: C.grey, letterSpacing: 6}}>CASA · 01</div>
    <div style={{position: 'absolute', top: 110, right: 80, fontFamily: 'InterD', fontWeight: 600, fontSize: 32, color: C.grey}}>{HANDLE}</div>
  </>
);

const HardHat: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M14 70 Q14 28 50 26 Q86 28 86 70 Z" fill={C.yellow} stroke={C.navy} strokeWidth="6" strokeLinejoin="round" />
    <rect x="6" y="66" width="88" height="14" rx="7" fill={C.amber} stroke={C.navy} strokeWidth="6" />
    <rect x="44" y="22" width="12" height="44" rx="5" fill={C.amber} stroke={C.navy} strokeWidth="5" />
  </svg>
);

const Progress: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: 0, left: 0, height: 6, width: `${(f / TOTAL) * 100}%`, background: C.navy}} />
  );
};

// ---------- word-by-word captions ----------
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
  const gStart = Math.round(g[0].s * fps);
  const s = pop(f, gStart - 1, fps, 14);
  return (
    <div style={{position: 'absolute', top: 1235, left: 0, right: 0, display: 'flex', justifyContent: 'center', scale: String(0.85 + 0.15 * s)}}><div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 26px', maxWidth: 960, background: 'rgba(246,243,238,0.94)', borderRadius: 28, padding: '10px 30px 18px'}}>
      {g.map((w, i) => {
        const active = t >= w.s && t < w.e + 0.05;
        const spoken = t >= w.s;
        const ws = active ? spring({frame: f - Math.round(w.s * fps), fps, config: {damping: 10, stiffness: 220}}) : 0;
        return (
          <span key={i} style={{
            fontFamily: 'InterD', fontWeight: 800, fontSize: 80, lineHeight: 1.25, letterSpacing: -2,
            color: active ? C.navy : C.light, borderBottom: `10px solid ${active ? C.yellow : 'transparent'}`,
            scale: String(1 + 0.04 * ws), display: 'inline-block',
          }}>{w.w.replace(/[,.:]$/, '').toLowerCase()}</span>
        );
      })}
    </div></div>
  );
};

// scene wrapper: whip-zoom in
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

// ---------- House ----------
const House: React.FC<{crackP: number; crackW: number; f: number; dustStart: number}> = ({crackP, crackW, f, dustStart}) => {
  const X0 = -160, X1 = 160, Y0 = -130, Y1 = 130, H = 230, HR = 120, o = 22, YM = 0;
  const fl = faceL(X0, Y1, 0), fr = faceR(X1, Y0, 0);
  const crackUV: [number, number][] = [[178, H], [168, 205], [186, 178], [160, 150], [176, 118], [150, 88], [164, 58], [140, 26], [150, 0]];
  const crack = crackUV.map(([u, v]) => fl(u, v));
  return (
    <g>
      <Box x={-310} y={-290} z={-40} w={620} d={580} h={40} top={C.grass} left={C.grassD} right={C.grassDD} />
      {/* path */}
      <Poly p={[[40, 130, 0.5], [110, 130, 0.5], [110, 290, 0.5], [40, 290, 0.5]]} fill="#F2E3C6" sw={0} />
      <Box x={X0} y={Y0} z={0} w={320} d={260} h={H} top={C.wallT} left={C.wall} right={C.wallR} />
      {/* back roof plane, gable, front roof plane */}
      <Poly p={[[X0 - o, Y0 - o, H], [X1 + o, Y0 - o, H], [X1 + o, YM, H + HR], [X0 - o, YM, H + HR]]} fill={C.roofD} />
      <Poly p={[[X1, Y0, H], [X1, Y1, H], [X1, YM, H + HR]]} fill={C.wallR} />
      <Poly p={[[X0 - o, Y1 + o, H], [X1 + o, Y1 + o, H], [X1 + o, YM, H + HR], [X0 - o, YM, H + HR]]} fill={C.roof} />
      {/* door + windows */}
      <polygon points={rectOn(fl, 50, 0, 115, 140)} fill="#8B5A3C" stroke={C.navy} strokeWidth={4} />
      <circle cx={fl(102, 70)[0]} cy={fl(102, 70)[1]} r={6} fill={C.yellow} />
      <polygon points={rectOn(fl, 210, 95, 290, 175)} fill={C.glass} stroke={C.navy} strokeWidth={5} />
      <polygon points={rectOn(fr, 70, 95, 190, 175)} fill={C.glassD} stroke={C.navy} strokeWidth={5} />
      <Crack ps={crack} p={crackP} w={crackW} />
      <Dust ps={partial(crack, crackP)} f={f} start={dustStart} dur={40} seed="h" />
    </g>
  );
};

const Warn: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><path d="M50 8 L94 88 L6 88 Z" fill="white" stroke={C.navy} strokeWidth="6" strokeLinejoin="round" /><rect x="44" y="34" width="12" height="30" rx="5" fill={C.navy} /><circle cx="50" cy="75" r="7" fill={C.navy} /></svg>
);
// ---------- scenes ----------
const Sfx: React.FC<{at: number; src: string; vol?: number}> = ({at, src, vol = 0.35}) => (
  <Sequence from={Math.max(0, Math.round(at))} layout="none"><Audio src={staticFile(src)} volume={vol} /></Sequence>
);
const brl = (n: number) => Math.round(n).toLocaleString('pt-BR');
const countTo = (f: number, a: number, b: number, to: number) => interpolate(f, [a, b], [0, to], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)});

const Coins: React.FC<{f: number; at: number; n?: number; seed: string; x?: number; y?: number; spread?: number}> = ({f, at, n = 14, seed, x = 540, y = 300, spread = 700}) => {
  if (f < at) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', pointerEvents: 'none'}}>
      {new Array(n).fill(0).map((_, i) => {
        const age = (f - at - random(seed + i) * 8) / FPS;
        if (age < 0 || age > 1.6) return null;
        const vx = (random(seed + 'x' + i) - 0.5) * spread;
        const vy = -400 - random(seed + 'y' + i) * 500;
        const cx = x + vx * age, cy = y + vy * age + 1100 * age * age;
        const rot = age * (300 + random(seed + 'r' + i) * 500);
        const sq = Math.abs(Math.cos((rot * Math.PI) / 180));
        return (
          <g key={i} transform={`translate(${cx},${cy}) scale(${0.25 + sq * 0.75},1)`} opacity={interpolate(age, [1.2, 1.6], [1, 0], clamp)}>
            <circle r={30} fill="#F2B632" stroke={C.navy} strokeWidth={4} />
            <circle r={21} fill="none" stroke="#B47E00" strokeWidth={3} />
            <text y={9} textAnchor="middle" fontFamily="InterD" fontWeight={900} fontSize={24} fill="#8A5A00">R$</text>
          </g>
        );
      })}
    </svg>
  );
};

const Pill: React.FC<{text: string; f: number; at: number; top: number; bg?: string; size?: number; color?: string}> = ({text, f, at, top, bg = C.navy, size = 40, color = C.white}) => {
  const {fps} = useVideoConfig();
  if (f < at) return null;
  const s = pop(f, at, fps, 12);
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: bg, color, fontFamily: 'InterD', fontWeight: 800, fontSize: size, padding: '14px 32px', borderRadius: 999, letterSpacing: 2, scale: String(s), boxShadow: '0 16px 40px rgba(0,0,0,0.12)'}}>{text}</div>
    </div>
  );
};
const XMark: React.FC<{f: number; at: number; cx: number; cy: number; r: number; w?: number}> = ({f, at, cx, cy, r, w = 26}) => {
  if (f < at) return null;
  const p1 = interpolate(f, [at, at + 5], [0, 1], clamp), p2 = interpolate(f, [at + 4, at + 9], [0, 1], clamp);
  return (
    <g stroke={C.red} strokeWidth={w} strokeLinecap="round">
      <line x1={cx - r} y1={cy - r} x2={cx - r + 2 * r * p1} y2={cy - r + 2 * r * p1} />
      {p2 > 0 && <line x1={cx + r} y1={cy - r} x2={cx + r - 2 * r * p2} y2={cy - r + 2 * r * p2} />}
    </g>
  );
};
const Stage: React.FC<{children: React.ReactNode; x?: number; y?: number; s?: number}> = ({children, x = 540, y = 820, s = 1}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(${x},${y}) scale(${s})`}>{children}</g></svg>
);
const Title: React.FC<{text: React.ReactNode; f: number; at?: number; top?: number; size?: number}> = ({text, f, at = 0, top = 230, size = 104}) => {
  const {fps} = useVideoConfig();
  if (f < at) return null;
  const s = spring({frame: f - at, fps, config: {damping: 200}});
  return <div style={{position: 'absolute', top, left: 60, right: 70, opacity: s, translate: `0 ${(1 - s) * 30}px`}}><div style={{display: 'inline-block', background: 'rgba(246,243,238,0.9)', borderRadius: 26, padding: '8px 20px 14px', fontFamily: 'InterD', fontWeight: 900, fontSize: size, color: C.navy, letterSpacing: -5, lineHeight: 1}}>{text}</div></div>;
};
const Hi: React.FC<{c?: string; children: React.ReactNode}> = ({c, children}) => <span style={{color: c ?? C.yellow}}>{children}</span>;
const cut = (f: number, at: number) => f >= at;
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...clamp, easing: Easing.bezier(0.33, 1, 0.68, 1)});
const CutFlash: React.FC<{cuts: number[]}> = ({cuts}) => {
  const f = useCurrentFrame();
  const o = Math.max(0, ...cuts.map((c) => interpolate(f, [c - 2, c, c + 5], [0, 0.6, 0], clamp)));
  return <AbsoluteFill style={{background: C.cream, opacity: o, pointerEvents: 'none'}} />;
};
const MOUTH: number[] = mouthData as number[];
const mouthAt = (g: number) => MOUTH[Math.max(0, Math.min(MOUTH.length - 1, g))] ?? 0;
const blinkAt = (g: number) => {
  const period = 96, k = Math.floor(g / period), start = k * period + Math.floor(random('bl' + k) * 50);
  const d = g - start;
  return d >= 0 && d < 5 ? [0.5, 1, 1, 0.5, 0.1][d] : 0;
};
const END_FRAME = Math.round(STARTS[7] * FPS) + wt(7, 'segue') - 4;
const AvatarCorner: React.FC = () => {
  const g = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inS = spring({frame: g - 4, fps, config: {damping: 12, stiffness: 140}});
  const out = interpolate(g, [END_FRAME, END_FRAME + 8], [1, 0], clamp);
  if (out <= 0) return null;
  const m = mouthAt(g);
  const SZ = 270;
  return (
    <div style={{position: 'absolute', left: 50, top: 1515, width: SZ, height: SZ, scale: String(inS * (0.9 + 0.1 * out)), opacity: out, rotate: `${Math.sin(g / 23) * 2 + m * 1.5}deg`, translate: `0 ${-m * 5}px`}}>
      <div style={{width: SZ, height: SZ, borderRadius: SZ / 2, overflow: 'hidden', background: C.white, border: `9px solid ${C.yellow}`, boxShadow: '0 18px 40px rgba(0,0,0,0.25)'}}>
        <Raphael mouth={m} blink={blinkAt(g)} look={Math.sin(g / 70) * 0.6} />
      </div>
    </div>
  );
};

// ---------- piso em corte ----------
const N = 6, TW = 140, TH = 44, AH = 24, SH = 110, WH = 330, WW = 56;
type FP = {J?: number; G?: number; st?: number; bulge?: number; mortar?: 'full' | 'blobs' | 'none'; mp?: number; rod?: number; hiJ?: number; hiG?: number; push?: (i: number) => number; f?: number; blobP?: number; hollowHi?: number; tileDrop?: number; double?: number};
const geo = (J: number, G: number, st: number) => {
  const tw = TW * st;
  const total = N * tw + (N - 1) * J;
  const x0 = -total / 2;
  return {tw, total, x0, wl: x0 - G, wr: x0 + total + G};
};
const Floor: React.FC<FP> = ({J = 10, G = 14, st = 1, bulge = 0, mortar = 'full', mp = 1, rod = 0, hiJ = 0, hiG = 0, push, f = 0, blobP = 1, hollowHi = 0, tileDrop = 0, double = 0}) => {
  const {tw, total, x0, wl, wr} = geo(J, G, st);
  const a = 32 * bulge;
  const tiles = new Array(N).fill(0).map((_, i) => {
    const x = x0 + i * (tw + J) + (push ? push(i) : 0);
    let tr = '';
    if (i === 2) tr = `rotate(${-a} ${x} 0)`;
    if (i === 3) tr = `rotate(${a} ${x + tw} 0)`;
    return {x, tr};
  });
  return (
    <g>
      {/* laje */}
      <rect x={wl - WW - 30} y={AH} width={wr - wl + 2 * WW + 60} height={SH} fill="#B9B2A8" stroke={C.navy} strokeWidth={4} />
      {new Array(22).fill(0).map((_, i) => <circle key={i} cx={wl - WW + random('s' + i) * (wr - wl + 2 * WW)} cy={AH + 14 + random('t' + i) * (SH - 26)} r={4 + random('r' + i) * 6} fill="#9A9288" />)}
      {/* paredes */}
      <rect x={wl - WW} y={-WH} width={WW} height={WH + AH} fill={C.white} stroke={C.navy} strokeWidth={4} />
      <rect x={wr} y={-WH} width={WW} height={WH + AH} fill={C.white} stroke={C.navy} strokeWidth={4} />
      {/* argamassa */}
      {mortar === 'full' && <rect x={x0} y={0} width={total * mp} height={AH} fill="#8F877C" />}
      {mortar === 'full' && double > 0 && <rect x={x0} y={AH * 0.5} width={total * mp} height={AH * 0.5} fill="#7A7268" opacity={double} />}
      {mortar === 'blobs' && tiles.map((t, i) => [0.18, 0.5, 0.82].map((k, j) => {
        const s = interpolate(blobP * 9 - (i * 3 + j) * 0.5, [0, 1], [0, 1], clamp);
        return <ellipse key={i + '-' + j} cx={t.x + tw * k} cy={AH} rx={tw * 0.11 * s} ry={AH * s} fill="#8F877C" />;
      }))}
      {mortar === 'blobs' && hollowHi > 0 && tiles.map((t, i) => [0.34, 0.66].map((k, j) => <rect key={'h' + i + j} x={t.x + tw * k - 18} y={2} width={36} height={AH - 4} rx={6} fill={C.red} opacity={hollowHi * 0.55} />))}
      {/* rejunte */}
      {J > 1 && tiles.slice(0, -1).map((t, i) => <rect key={'j' + i} x={t.x + tw} y={-TH} width={J} height={TH} fill={hiJ > 0 ? C.yellow : '#A39A8E'} opacity={hiJ > 0 ? 0.6 + 0.4 * hiJ : 1} />)}
      {/* peças */}
      {tiles.map((t, i) => (
        <g key={i} transform={t.tr}>
          <g transform={`translate(0 ${-tileDrop})`}>
            <rect x={t.x} y={-TH} width={tw} height={TH} fill="#D8C7AE" stroke={C.navy} strokeWidth={4} rx={3} />
            <rect x={t.x + 4} y={-TH + 3} width={tw - 8} height={7} fill="#F3EBDF" />
          </g>
        </g>
      ))}
      {/* folga na parede */}
      {hiG > 0 && [wl, x0 + total].map((x, i) => <rect key={'g' + i} x={x} y={-TH - 6} width={G} height={TH + 6} fill={C.yellow} opacity={hiG} />)}
      {/* rodapé */}
      {rod > 0 && [[wl, 1], [wr - 22, -1]].map(([x], i) => <rect key={'r' + i} x={x} y={-TH - 64 - (1 - rod) * 260} width={22 + G * 0.0} height={64} fill="#6E5A46" stroke={C.navy} strokeWidth={4} rx={3} opacity={Math.min(1, rod * 3)} />)}
    </g>
  );
};
const peak = (bulge: number) => {
  const {x0, tw} = geo(10, 14, 1);
  const x = x0 + 2 * (tw + 10);
  const a = (32 * bulge * Math.PI) / 180;
  return [x + tw * Math.cos(a), -TH - tw * Math.sin(a)] as [number, number];
};
const shake = (f: number, at: number, amp = 14, len = 14) => {
  const k = interpolate(f, [at, at + len], [1, 0], clamp);
  if (f < at || k <= 0) return [0, 0];
  return [Math.sin(f * 2.7) * amp * k, Math.cos(f * 3.3) * amp * k];
};
const Cam: React.FC<{children: React.ReactNode; px?: number; py?: number; s?: number; dx?: number; dy?: number; cy?: number}> = ({children, px = 0, py = -60, s = 1, dx = 0, dy = 0, cy = 980}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(${540 - px * s + dx},${cy - py * s + dy}) scale(${s})`}>{children}</g></svg>
);
const lerp = (f: number, a: number, b: number, v0: number, v1: number) => v0 + (v1 - v0) * ease(f, a, b);
const Arrow: React.FC<{x: number; y: number; dir: number; len?: number; color?: string; op?: number}> = ({x, y, dir, len = 70, color = C.yellow, op = 1}) => (
  <g opacity={op}><path d={`M${x} ${y} l${dir * len} 0`} stroke={color} strokeWidth={12} strokeLinecap="round" /><path d={`M${x + dir * (len + 22)} ${y} l${-dir * 30} -20 l0 40 Z`} fill={color} /></g>
);
const Burst: React.FC<{x: number; y: number; f: number; at: number}> = ({x, y, f, at}) => {
  if (f < at) return null;
  const p = ease(f, at, at + 8), o = interpolate(f, [at + 8, at + 22], [1, 0], clamp);
  return <g opacity={o}>{new Array(10).fill(0).map((_, i) => { const an = (i / 10) * Math.PI * 2; return <line key={i} x1={x + Math.cos(an) * 30} y1={y + Math.sin(an) * 30} x2={x + Math.cos(an) * (30 + 90 * p)} y2={y + Math.sin(an) * (30 + 90 * p)} stroke={C.yellow} strokeWidth={10} strokeLinecap="round" />; })}</g>;
};

const S0: React.FC = () => {
  const f = useCurrentFrame();
  const b = ease(f, 1, 12);
  const [dx, dy] = shake(f, 8, 16, 16);
  const pk = peak(b);
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Handle />
      <Sfx at={6} src="thud.wav" vol={0.8} />
      <Sfx at={9} src="pop.wav" vol={0.5} />
      <Cam s={lerp(f, 0, 50, 1.45, 1.6)} px={pk[0] * 0.6} py={-90} dx={dx} dy={dy}>
        <Floor J={3} G={2} bulge={b} f={f} />
        <Burst x={pk[0]} y={pk[1]} f={f} at={9} />
        <Dust ps={[pk, [pk[0] - 60, -TH], [pk[0] + 60, -TH]]} f={f} start={8} dur={12} seed="d0" n={30} />
      </Cam>
      <Title text={<>Por que o piso<br /><Hi c={C.red}>ESTOURA?</Hi></>} f={f} size={112} />
    </SceneIn>
  );
};

const Sun: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => (
  <g transform={`translate(${x},${y}) rotate(${f * 2})`}>{new Array(10).fill(0).map((_, i) => <rect key={i} x={-6} y={-92} width={12} height={28} rx={6} fill={C.amber} transform={`rotate(${i * 36})`} />)}<circle r={56} fill="#F5B52E" stroke={C.navy} strokeWidth={5} /></g>
);
const Moon: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x},${y})`}><circle r={52} fill="#F4F0E2" stroke={C.navy} strokeWidth={5} /><circle cx={26} cy={-16} r={48} fill="#3A4457" /></g>
);
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const tSol = wt(1, 'sol'), tEs = wt(1, 'estica'), tNo = wt(1, 'noite'), tEn = wt(1, 'encolhe');
  const st = f < tNo - 2 ? 1 + 0.05 * ease(f, tEs - 4, tEs + 10) : 1.05 - 0.08 * ease(f, tEn - 4, tEn + 10);
  const night = ease(f, tNo - 6, tNo + 4);
  const wig = f < tSol ? Math.sin(f / 3) * 0.012 : 0;
  return (
    <SceneIn>
      <Sky a="" b="" />
      <AbsoluteFill style={{background: '#2E3646', opacity: night * 0.85}} />
      <Handle />
      <Sfx at={tSol - 3} src="whoosh.wav" vol={0.4} />
      <Sfx at={tNo - 3} src="whoosh.wav" vol={0.4} />
      <Cam s={0.95}>
        <Floor st={st + wig} J={10} G={30} />
        {night < 1 && <g opacity={1 - night}><Sun x={lerp(f, 0, tNo, -300, 300)} y={-230 - 40 * Math.sin(ease(f, 0, tNo) * Math.PI)} f={f} /></g>}
        {night > 0 && <g opacity={night}><Moon x={lerp(f, tNo - 6, tNo + 30, 250, 120)} y={-210} /></g>}
        {f >= tEs - 4 && f < tNo - 2 && <><Arrow x={-470} y={-90} dir={-1} op={ease(f, tEs - 4, tEs + 4)} /><Arrow x={470} y={-90} dir={1} op={ease(f, tEs - 4, tEs + 4)} /></>}
        {f >= tEn - 4 && <><Arrow x={-500} y={-90} dir={1} color="#8FB8FF" op={ease(f, tEn - 4, tEn + 4)} /><Arrow x={500} y={-90} dir={-1} color="#8FB8FF" op={ease(f, tEn - 4, tEn + 4)} /></>}
      </Cam>
      {f < tSol - 2 && <Title text={<>Todo piso<br /><Hi>MEXE</Hi></>} f={f} />}
      {f >= tSol - 2 && f < tNo - 2 && <Title text={<>No sol:<br /><Hi>ESTICA</Hi></>} f={f} at={tSol - 2} />}
      {f >= tNo - 2 && <Title text={<>De noite:<br /><Hi c="#3D7BE0">ENCOLHE</Hi></>} f={f} at={tNo - 2} />}
    </SceneIn>
  );
};

const S2: React.FC = () => {
  const f = useCurrentFrame();
  const tRe = wt(2, 'rejunte'), tPa = wt(2, 'parede'), tRo = wt(2, 'rodape');
  const g = geo(10, 30, 1);
  const jx = g.x0 + 2 * g.tw + 10 + 5;
  let px = 0, py = -60, s = 0.95;
  if (f >= tRe - 6) { const k = ease(f, tRe - 6, tRe + 6); px = jx * k; py = -60 + 40 * k; s = 0.95 + 1.6 * k; }
  if (f >= tPa - 8) { const k = ease(f, tPa - 8, tPa + 6); px = jx + (g.wl + 10 - jx) * k; py = -20 - 40 * k; s = 2.55 - 0.95 * k; }
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Handle />
      <Sfx at={tRe - 4} src="whoosh.wav" vol={0.4} />
      <Sfx at={tPa - 6} src="whoosh.wav" vol={0.4} />
      <Sfx at={tRo + 2} src="thud.wav" vol={0.5} />
      <Cam px={px} py={py} s={s}>
        <Floor J={10} G={30} hiJ={f >= tRe - 4 && f < tPa - 6 ? 0.5 + 0.5 * Math.sin(f / 3) : 0} hiG={f >= tPa - 4 && f < tRo ? 0.6 + 0.4 * Math.sin(f / 3) : 0} rod={ease(f, tRo - 6, tRo + 6)} />
      </Cam>
      {f < tRe - 4 && <Title text={<>Precisa de<br /><Hi>FOLGA</Hi></>} f={f} />}
      {f >= tRe - 4 && f < tPa - 6 && <Title text={<>O <Hi>rejunte</Hi></>} f={f} at={tRe - 4} />}
      {f >= tPa - 6 && f < tRo - 4 && <Title text={<>Folga na<br /><Hi>parede</Hi></>} f={f} at={tPa - 6} />}
      {f >= tRo - 4 && <Title text={<>Escondida no<br /><Hi>rodapé</Hi></>} f={f} at={tRo - 4} />}
    </SceneIn>
  );
};

const S3: React.FC = () => {
  const f = useCurrentFrame();
  const tEm = wt(3, 'empurra'), tAte = wt(3, 'ate');
  const push = (i: number) => {
    const at = tEm - 4 + i * 4;
    return f < at ? 0 : Math.sin((f - at) / 1.5) * 5 * interpolate(f - at, [0, 12], [1, 0.25], clamp);
  };
  const [dx, dy] = shake(f, tAte, 10, 30);
  const red = f >= tAte ? 0.4 + 0.3 * Math.sin(f / 2.5) : 0;
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Handle />
      {[0, 1, 2, 3, 4, 5].map((i) => <Sfx key={i} at={tEm - 4 + i * 4} src="tick.wav" vol={0.5} />)}
      <Sfx at={tAte} src="thud.wav" vol={0.5} />
      <Cam s={0.98} dx={dx} dy={dy}>
        <Floor J={1} G={0} push={push} st={1.03} />
        <rect x={-520} y={-40} width={1040} height={50} fill={C.red} opacity={red * 0.6} />
        {f >= tEm - 4 && [-360, -120, 120, 360].map((x, i) => <Arrow key={i} x={x - 40} y={-110} dir={x < 0 ? 1 : -1} len={50} color={C.red} op={ease(f, tEm - 4 + i * 3, tEm + 2 + i * 3)} />)}
      </Cam>
      {f < tAte - 2 && <Title text={<>Sem folga:<br />uma <Hi c={C.red}>empurra</Hi></>} f={f} />}
      {f >= tAte - 2 && <Title text={<>Sem pra onde<br /><Hi c={C.red}>ir!</Hi></>} f={f} at={tAte - 2} />}
    </SceneIn>
  );
};

const S4: React.FC = () => {
  const f = useCurrentFrame();
  const tAr = wt(4, 'argamassa'), tMo = wt(4, 'montinhos'), tOc = wt(4, 'oca');
  const s = lerp(f, 0, tMo + 10, 1.0, 1.9);
  const hollow = f >= tOc - 3 ? 0.6 + 0.4 * Math.sin(f / 3) : 0;
  const knock = (at: number) => f >= at && f < at + 14 ? pop(f, at, 30, 8) : 0;
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Handle />
      <Sfx at={tMo - 4} src="pop.wav" vol={0.4} />
      <Sfx at={tOc - 2} src="tick.wav" vol={0.7} />
      <Sfx at={tOc + 8} src="tick.wav" vol={0.7} />
      <Cam s={s} px={-150} py={-40}>
        <Floor J={10} G={30} mortar="blobs" blobP={ease(f, tAr - 2, tMo + 12)} hollowHi={hollow} tileDrop={f < tAr ? 60 * (1 - ease(f, 0, tAr)) : 0} />
        {[tOc - 2, tOc + 8].map((at, i) => knock(at) > 0 && <text key={i} x={-260 + i * 150} y={-90} textAnchor="middle" fontFamily="InterD" fontWeight={900} fontSize={54} fill={C.navy} transform={`translate(${-260 + i * 150} -90) scale(${knock(at)}) translate(${260 - i * 150} 90)`}>TOC!</text>)}
      </Cam>
      {f < tMo - 4 && <Title text={<>Argamassa<br />em <Hi>montinhos</Hi></>} f={f} />}
      {f >= tMo - 4 && f < tOc - 4 && <Title text={<>Só em<br /><Hi>montinhos</Hi></>} f={f} at={tMo - 4} />}
      {f >= tOc - 4 && <Title text={<>Peça <Hi c={C.red}>OCA</Hi><br />por baixo</>} f={f} at={tOc - 4} />}
    </SceneIn>
  );
};

const S5: React.FC = () => {
  const f = useCurrentFrame();
  const tLe = wt(5, 'levanta'), tEs = wt(5, 'estoura');
  const b = Math.min(1, 0.25 * ease(f, tLe - 4, tEs - 3) + 0.75 * ease(f, tEs - 3, tEs + 3));
  const [dx, dy] = shake(f, tEs, 18, 20);
  const pk = peak(b);
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Handle />
      <Sfx at={tEs} src="thud.wav" vol={0.9} />
      <Sfx at={tEs + 2} src="pop.wav" vol={0.6} />
      <Cam s={lerp(f, 0, tEs + 4, 1.0, 1.25)} py={-90} dx={dx} dy={dy}>
        <Floor J={1} G={0} mortar="blobs" bulge={b} st={1} />
        <Burst x={pk[0]} y={pk[1]} f={f} at={tEs} />
        <Dust ps={[pk, [pk[0] - 80, -TH], [pk[0] + 80, -TH]]} f={f} start={tEs} dur={10} seed="d5" n={36} />
      </Cam>
      {f < tEs - 2 && <Title text={<>Ela <Hi c={C.red}>levanta</Hi>…</>} f={f} />}
      {f >= tEs - 2 && <Title text={<><Hi c={C.red}>POW!</Hi><br />Estourou</>} f={f} at={tEs - 2} size={120} />}
    </SceneIn>
  );
};

const Check: React.FC<{f: number; at: number; x: number; y: number}> = ({f, at, x, y}) => f < at ? null : (
  <g transform={`translate(${x},${y}) scale(${pop(f, at, 30, 8)})`}><circle r={80} fill={C.green} /><path d="M-36 0 L-10 26 L40 -28" stroke="white" strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
);
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const tAr = wt(6, 'argamassa'), tPe = wt(6, 'peca'), tCh = wt(6, 'chao'), tFo = wt(6, 'folga'), tPa = wt(6, 'parede');
  const mp = ease(f, tAr - 4, tPe + 6);
  const drop = f < tCh ? 70 : 70 * (1 - ease(f, tCh - 2, tCh + 8));
  const J = lerp(f, tFo - 4, tFo + 8, 2, 10), G = lerp(f, tFo - 4, tPa + 4, 2, 30);
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Handle />
      <Sfx at={tAr - 4} src="whoosh.wav" vol={0.4} />
      <Sfx at={tCh + 6} src="thud.wav" vol={0.5} />
      <Sfx at={tPa} src="pop.wav" vol={0.5} />
      <Cam s={0.95}>
        <Floor J={J} G={G} mortar="full" mp={mp} double={ease(f, tCh - 4, tCh + 4)} tileDrop={drop} rod={ease(f, tPa, tPa + 10)} hiG={f >= tFo && f < tPa + 10 ? 0.6 : 0} />
        <Check f={f} at={tPa + 6} x={360} y={-200} />
      </Cam>
      {f < tCh - 2 && <Title text={<>O <Hi c={C.green}>certo</Hi>: cola<br />na peça e no chão</>} f={f} size={92} />}
      {f >= tCh - 2 && f < tFo - 2 && <Title text={<>Sem <Hi c={C.green}>oco</Hi></>} f={f} at={tCh - 2} />}
      {f >= tFo - 2 && <Title text={<>E <Hi c={C.green}>folga</Hi><br />em volta</>} f={f} at={tFo - 2} />}
    </SceneIn>
  );
};

const S7: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tMa = wt(7, 'manda'), tSo = wt(7, 'som'), tSi = wt(7, 'sim'), tNa = wt(7, 'nao'), tSe = wt(7, 'segue'), tAte = wt(7, 'ate');
  const B = tSe - 4;
  const press = tSe + 14;
  const followed = f >= press;
  const total = Math.round(DURS[7] * fps);
  const g0 = Math.round(STARTS[7] * FPS);
  const b = 0.5 + 0.5 * Math.sin(f / 6);
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Sfx at={tSo - 2} src="pop.wav" vol={0.5} />
      <Sfx at={tSi} src="tick.wav" vol={0.6} />
      <Sfx at={tNa} src="tick.wav" vol={0.6} />
      <Sfx at={B} src="whoosh.wav" vol={0.45} />
      <Sfx at={press} src="pop.wav" vol={0.5} />
      {!cut(f, B) && (
        <>
          <Handle />
          <Cam s={lerp(f, 0, B, 0.9, 1.0)} py={-30}>
            <Floor J={1} G={0} mortar="blobs" bulge={0.25 + 0.15 * b} />
          </Cam>
          {f < tSo - 2 && <Title text={<>Manda pra quem<br />tá <Hi>trocando o piso</Hi></>} f={f} size={90} />}
          {f >= tSo - 2 && <Title text={<>O seu faz<br />som de <Hi>oco?</Hi></>} f={f} at={tSo - 2} />}
          {f >= tSi - 2 && <div style={{position: 'absolute', top: 1000, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 60}}>
            <div style={{background: C.green, color: C.white, fontFamily: 'InterD', fontWeight: 900, fontSize: 64, padding: '14px 56px', borderRadius: 999, scale: String(pop(f, tSi - 2, fps, 9))}}>SIM</div>
            {f >= tNa - 2 && <div style={{background: C.navy, color: C.white, fontFamily: 'InterD', fontWeight: 900, fontSize: 64, padding: '14px 56px', borderRadius: 999, scale: String(pop(f, tNa - 2, fps, 9))}}>NÃO</div>}
          </div>}
        </>
      )}
      {cut(f, B) && (
        <AbsoluteFill>
          <div style={{position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
            <div style={{width: 340, height: 340, borderRadius: 170, overflow: 'hidden', background: C.white, border: `12px solid ${C.yellow}`, boxShadow: '0 24px 60px rgba(0,0,0,0.18)', scale: String(pop(f, B, fps, 11))}}>
              <Raphael mouth={mouthAt(f + g0)} blink={blinkAt(f + g0)} />
            </div>
            <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 60, color: C.navy}}>{HANDLE}</div>
            <div style={{fontFamily: 'InterD', fontWeight: 700, fontSize: 34, color: C.grey, letterSpacing: 4}}>ENGENHEIRO CIVIL EXPLICA</div>
            <div style={{marginTop: 10, background: followed ? C.white : C.yellow, color: followed ? C.navy : C.white, border: `5px solid ${followed ? C.navy : C.yellow}`, fontFamily: 'InterD', fontWeight: 900, fontSize: 50, padding: '14px 80px', borderRadius: 999, scale: String(followed ? 0.94 + 0.06 * pop(f, press, fps, 9) : 1)}}>{followed ? 'Seguindo ✓' : 'Seguir'}</div>
          </div>
          {f >= tAte - 2 && <div style={{position: 'absolute', top: 1040, left: 0, right: 0, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 96, color: C.yellow, letterSpacing: -3, scale: String(pop(f, tAte - 2, fps, 9))}}>Até o próximo!</div>}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#000', opacity: interpolate(f, [total - 18, total], [0, 1], clamp)}} />
      <CutFlash cuts={[B]} />
    </SceneIn>
  );
};

const CapaPiso: React.FC = () => {
  const pk = peak(1);
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {new Array(19).fill(0).map((_, i) => <line key={'v' + i} x1={i * 60} y1={0} x2={i * 60} y2={1920} stroke="#1A1A1A" opacity={0.035} />)}
        {new Array(33).fill(0).map((_, i) => <line key={'h' + i} x1={0} y1={i * 60} x2={1080} y2={i * 60} stroke="#1A1A1A" opacity={0.035} />)}
        <g transform="translate(540,1180) scale(1.05)">
          <Floor J={1} G={0} mortar="blobs" bulge={1} />
          <Burst x={pk[0]} y={pk[1]} f={12} at={9} />
          <Dust ps={[pk, [pk[0] - 60, -TH], [pk[0] + 60, -TH]]} f={14} start={8} dur={6} seed="dc" n={30} />
        </g>
      </svg>
      <div style={{position: 'absolute', top: 290, left: 80, right: 80, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{background: C.navy, color: C.white, fontFamily: 'InterD', fontWeight: 800, fontSize: 32, letterSpacing: 5, padding: '12px 26px', borderRadius: 999}}>CASA</div>
        <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 40, color: C.yellow, letterSpacing: 2}}>#01</div>
      </div>
      <div style={{position: 'absolute', top: 390, left: 80, right: 70, fontFamily: 'InterD', fontWeight: 900, fontSize: 128, color: C.navy, letterSpacing: -6, lineHeight: 0.98}}>
        Por que o<br />piso <span style={{color: C.red}}>estoura?</span>
      </div>
      <div style={{position: 'absolute', top: 1540, left: 80, right: 80, display: 'flex', alignItems: 'center', gap: 20}}>
        <div style={{width: 150, height: 150, borderRadius: 75, overflow: 'hidden', background: C.white, border: `7px solid ${C.yellow}`, flexShrink: 0}}><Raphael mouth={0} blink={0} /></div>
        <div>
          <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 44, color: C.navy}}>{HANDLE}</div>
          <div style={{fontFamily: 'InterD', fontWeight: 600, fontSize: 30, color: C.grey}}>Engenheiro civil explica</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SCENES = [S0, S1, S2, S3, S4, S5, S6, S7];
const Main: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      {SCENES.map((S, i) => (
        <Sequence key={i} from={Math.round(STARTS[i] * fps)} durationInFrames={Math.round(DURS[i] * fps)}>
          <S />
          {i > 0 && <Flash />}
        </Sequence>
      ))}
      <Captions />
      <AvatarCorner />
      <Progress />
      <Audio src={staticFile('voice_casa-01-piso-estoura.wav')} />
    </AbsoluteFill>
  );
};
export const Root: React.FC = () => (
  <>
    <Composition id="PisoEstoura" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="CapaPiso" component={CapaPiso} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
