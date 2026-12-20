import React from 'react';
import {
  AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing, random,
} from 'remotion';
import {loadFont} from '@remotion/fonts';
import timing from './timing_casa-02-pe-parede.json';
import mouthData from './mouth_casa-02-pe-parede.json';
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
    <div style={{position: 'absolute', top: 110, left: 80, fontFamily: 'InterD', fontWeight: 600, fontSize: 32, color: C.grey, letterSpacing: 6}}>CASA · 02</div>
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
const Check: React.FC<{f: number; at: number; x: number; y: number}> = ({f, at, x, y}) => f < at ? null : (
  <g transform={`translate(${x},${y}) scale(${pop(f, at, 30, 8)})`}><circle r={80} fill={C.green} /><path d="M-36 0 L-10 26 L40 -28" stroke="white" strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
);

// ---------- parede em elevação, com terra em corte ----------
const WL = -390, WR = 390, WT = -780, BAL = -56;
const PLASTER = '#F4EFE6', PAINT2 = '#FFFFFF', STAIN = '#B9A68C', SALT = '#FFFFFF', WATER = '#3D8BE0', SOIL = '#8A6A4B', SOILD = '#6E5238';
const wave = (x: number, k: number) => Math.sin(x / 47 + k) * 14 + Math.sin(x / 19 + k * 2) * 6;
const stainPath = (h: number, k = 0) => {
  if (h <= 0) return '';
  const xs = new Array(41).fill(0).map((_, i) => WL + ((WR - WL) * i) / 40);
  return `M${WL},${BAL} ` + xs.map((x) => `L${x},${BAL - h + wave(x, k) * Math.min(1, h / 80)}`).join(' ') + ` L${WR},${BAL} Z`;
};
const BLIS: [number, number][] = [[-270, -190], [-120, -250], [30, -175], [175, -255], [300, -185], [-330, -310], [110, -330], [-40, -330]];
const Bricks: React.FC<{y0?: number}> = ({y0 = WT}) => {
  const rows: React.ReactNode[] = [];
  for (let r = 0, y = BAL - 52; y > y0 - 1; r++, y -= 52) {
    for (let x = WL - (r % 2 ? 60 : 0); x < WR; x += 120) {
      const x0 = Math.max(WL, x), x1 = Math.min(WR, x + 120);
      rows.push(
        <g key={r + '-' + x}>
          <rect x={x0 + 3} y={y + 3} width={x1 - x0 - 6} height={46} fill={C.brick} stroke={C.brickD} strokeWidth={3} rx={3} />
          {x1 - x0 > 70 && [0.3, 0.7].map((k) => <circle key={k} cx={x0 + (x1 - x0) * k} cy={y + 26} r={6} fill={C.brickD} />)}
        </g>,
      );
    }
  }
  return <g><rect x={WL} y={y0} width={WR - WL} height={BAL - y0} fill={C.mortar} />{rows}</g>;
};
const Rise: React.FC<{f: number; top: number; cap?: number; n?: number; seed: string; op?: number}> = ({f, top, cap, n = 46, seed, op = 1}) => (
  <g opacity={op}>
    {new Array(n).fill(0).map((_, i) => {
      const P = 70 + random(seed + 'p' + i) * 40;
      const prog = ((f + random(seed + i) * P) % P) / P;
      const x = WL + 20 + random(seed + 'x' + i) * (WR - WL - 40) + Math.sin(f / 9 + i) * 5;
      let y = 230 - prog * (230 - top);
      if (cap !== undefined) y = Math.max(y, cap + prog * 30);
      const o = interpolate(prog, [0, 0.1, 0.85, 1], [0, 1, 1, 0]);
      return <circle key={i} cx={x} cy={y} r={8} fill={WATER} stroke="#fff" strokeWidth={2} opacity={o} />;
    })}
  </g>
);
const Flakes: React.FC<{f: number; at: number; x: number; y: number; seed: string; n?: number}> = ({f, at, x, y, seed, n = 9}) => {
  if (f < at) return null;
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const age = (f - at - random(seed + i) * 6) / FPS;
        if (age < 0) return null;
        const yy = Math.min(-4, y + 140 * age * age * 4 + 20 * age);
        const xx = x + (random(seed + 'x' + i) - 0.5) * 120 * Math.min(1, age * 2) + Math.sin(age * 8 + i) * 10;
        const o = interpolate(age, [0.9, 1.4], [1, 0], clamp);
        const s = 10 + random(seed + 's' + i) * 12;
        return <polygon key={i} points={`${-s},${-s * 0.5} ${s},${-s * 0.7} ${s * 0.6},${s * 0.6} ${-s * 0.8},${s * 0.4}`} fill={i % 3 ? PLASTER : SALT} stroke="#9C8E78" strokeWidth={2} transform={`translate(${xx},${yy}) rotate(${age * 400 + i * 40})`} opacity={o} />;
      })}
    </g>
  );
};
type WP = {f: number; wet?: number; k?: number; salt?: number; blis?: number; popAt?: number[]; reveal?: number; revealH?: number; water?: number; waterTop?: number; cap?: number;
  paintP?: number; wet2?: number; barrier?: number; newPl?: number; soilDrops?: number; vapor?: number};
const Wall: React.FC<WP> = ({f, wet = 0, k = 0, salt = 0, blis = 0, popAt = [], reveal = 0, revealH = 420, water = 0, waterTop = -300, cap, paintP = 0, wet2 = 0, barrier = 0, newPl = 0, soilDrops = 0, vapor = 0}) => {
  const H = 380 * wet;
  const saltPts = new Array(60).fill(0).map((_, i) => {
    const x = WL + 20 + random('sx' + i) * (WR - WL - 40);
    const hh = BAL - H * (0.55 + random('sy' + i) * 0.5) + wave(x, k) * 0.6;
    return [x, hh, random('sr' + i)] as [number, number, number];
  });
  return (
    <g>
      {/* terra em corte */}
      <rect x={-620} y={0} width={1240} height={320} fill={SOIL} />
      <rect x={-620} y={-6} width={1240} height={12} fill={SOILD} />
      {new Array(30).fill(0).map((_, i) => <ellipse key={i} cx={-600 + random('pe' + i) * 1200} cy={30 + random('pf' + i) * 270} rx={8 + random('pg' + i) * 12} ry={6 + random('ph' + i) * 7} fill={SOILD} />)}
      {soilDrops > 0 && new Array(26).fill(0).map((_, i) => {
        const x = -580 + random('dx' + i) * 1160, y = 40 + random('dy' + i) * 250;
        const s = (0.8 + 0.25 * Math.sin(f / 5 + i)) * soilDrops;
        return <path key={i} d="M0 -16 C 8 -4, 12 4, 0 12 C -12 4, -8 -4, 0 -16 Z" fill={WATER} stroke="#fff" strokeWidth={2} transform={`translate(${x},${y}) scale(${s * 1.4})`} />;
      })}
      {/* viga baldrame */}
      <rect x={WL - 30} y={BAL} width={WR - WL + 60} height={110} fill="#B9B2A8" stroke={C.navy} strokeWidth={4} />
      {barrier > 0 && <rect x={WL - 34} y={BAL - 6} width={(WR - WL + 68) * barrier} height={118} fill="#1F3F7A" opacity={0.92} rx={4} />}
      {/* parede: reboco + tinta */}
      <rect x={WL} y={WT} width={WR - WL} height={BAL - WT} fill={PLASTER} stroke={C.navy} strokeWidth={4} />
      <path d={stainPath(H, k)} fill={STAIN} opacity={0.85} />
      <path d={stainPath(H * 0.55, k + 1.3)} fill="#A38F74" opacity={0.6} />
      {salt > 0 && saltPts.map(([x, y, r], i) => i < 60 * salt && <circle key={i} cx={x} cy={y} r={(4 + r * 9) * (0.5 + 0.5 * salt)} fill={SALT} stroke="#B8AFA2" strokeWidth={2} />)}
      {paintP > 0 && <rect x={WL + 2} y={WT + 2} width={(WR - WL - 4) * paintP} height={BAL - WT - 2} fill={PAINT2} />}
      {wet2 > 0 && <path d={stainPath(380 * wet2, k + 2)} fill={STAIN} opacity={0.85} />}
      {/* bolhas */}
      {blis > 0 && BLIS.map(([x, y], i) => {
        const pa = popAt[i];
        const popped = pa !== undefined && f >= pa;
        const b = Math.min(1, blis * (0.7 + 0.3 * random('b' + i))) * (1 + 0.06 * Math.sin(f / 4 + i));
        if (popped) {
          return (
            <g key={i}>
              <path transform={`translate(${x},${y}) scale(1.4) translate(${-x},${-y})`} d={`M${x - 44},${y} Q${x - 30},${y - 30} ${x},${y - 26} Q${x + 36},${y - 30} ${x + 46},${y + 2} Q${x + 30},${y + 28} ${x - 4},${y + 24} Q${x - 36},${y + 26} ${x - 44},${y} Z`} fill={C.brick} stroke="#6E5238" strokeWidth={4} />
              <path d={`M${x - 46},${y} l-24,-14 M${x + 46},${y} l22,12 M${x},${y - 26} l6,-22`} stroke={C.navy} strokeWidth={4} strokeLinecap="round" />
              <Flakes f={f} at={pa} x={x} y={y} seed={'fl' + i} />
            </g>
          );
        }
        return (
          <g key={i}>
            <ellipse cx={x + 8} cy={y + 14} rx={70 * b} ry={44 * b} fill="rgba(60,40,20,0.35)" />
            <ellipse cx={x} cy={y} rx={66 * b} ry={42 * b} fill="#F7F1E6" stroke="#7A6A55" strokeWidth={4} />
            <ellipse cx={x + 10 * b} cy={y + 10 * b} rx={50 * b} ry={26 * b} fill="#E3D8C6" />
            <ellipse cx={x - 20 * b} cy={y - 14 * b} rx={20 * b} ry={9 * b} fill="#fff" />
          </g>
        );
      })}
      {/* corte mostrando o tijolo */}
      {reveal > 0 && (
        <g>
          <clipPath id="rv"><rect x={WL} y={BAL - revealH} width={(WR - WL) * reveal} height={revealH} /></clipPath>
          <g clipPath="url(#rv)"><Bricks y0={BAL - revealH} />{water > 0 && <Rise f={f} top={waterTop} cap={cap} seed="rw" op={water} />}</g>
          <rect x={WL + (WR - WL) * reveal - 4} y={BAL - revealH} width={8} height={revealH} fill={C.navy} opacity={reveal < 1 ? 1 : 0} />
        </g>
      )}
      {newPl > 0 && <rect x={WL + 2} y={BAL - 420 * newPl} width={WR - WL - 4} height={420 * newPl} fill="#EAF4EA" stroke={C.green} strokeWidth={5} />}
      {water > 0 && reveal <= 0 && <Rise f={f} top={waterTop} cap={cap} seed="rw2" op={water} />}
      {vapor > 0 && new Array(7).fill(0).map((_, i) => {
        const x = WL + 70 + i * 110, ph = ((f + i * 9) % 40) / 40;
        const y = BAL - H - 20 - ph * 140;
        return <path key={i} d={`M${x},${y} q14,-18 0,-36 q-14,-18 0,-36`} stroke="#7FB3EA" strokeWidth={7} fill="none" strokeLinecap="round" opacity={vapor * (1 - ph)} />;
      })}
    </g>
  );
};
const ArrowUp: React.FC<{x: number; y: number; len?: number; color?: string; op?: number}> = ({x, y, len = 160, color = WATER, op = 1}) => (
  <g opacity={op}><path d={`M${x} ${y} l0 ${-len}`} stroke={color} strokeWidth={16} strokeLinecap="round" /><path d={`M${x} ${y - len - 34} l-30 40 l60 0 Z`} fill={color} /></g>
);
const popsFrom = (at: number, gap = 4) => BLIS.map((_, i) => at + i * gap);

const S0: React.FC = () => {
  const f = useCurrentFrame();
  const [dx, dy] = shake(f, 20, 10, 14);
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Handle />
      {[0, 1, 2, 3].map((i) => <Sfx key={i} at={18 + i * 9} src="pop.wav" vol={0.5} />)}
      <Cam s={lerp(f, 0, 80, 1.55, 1.75)} px={-20} py={-230} dx={dx} dy={dy} cy={960}>
        <Wall f={f} wet={0.6 + 0.25 * ease(f, 0, 40)} salt={ease(f, 0, 30)} blis={ease(f, 0, 14)} popAt={[18, 27, 36, 45, 999, 999, 999, 999]} />
      </Cam>
      <Title text={<>Por que o pé da<br />parede <Hi c={C.red}>ESTUFA?</Hi></>} f={f} size={108} />
    </SceneIn>
  );
};

const S1: React.FC = () => {
  const f = useCurrentFrame();
  const tTe = wt(1, 'terra'), tEm = wt(1, 'embaixo');
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Handle />
      <Sfx at={tTe - 4} src="whoosh.wav" vol={0.4} />
      <Sfx at={tTe} src="rain.wav" vol={0.25} />
      <Cam s={lerp(f, 0, 70, 0.95, 1.05)} py={lerp(f, 0, tTe + 6, -300, -120)} cy={900}>
        <Wall f={f} wet={0.55} salt={0.6} soilDrops={ease(f, tTe - 6, tTe + 8)} />
        {f >= tEm - 2 && <ArrowUp x={0} y={250} len={170} op={ease(f, tEm - 2, tEm + 6)} />}
      </Cam>
      {f < tTe - 2 && <Title text={<>A água vem<br />do <Hi c={WATER}>CHÃO</Hi></>} f={f} />}
      {f >= tTe - 2 && <Title text={<>Terra <Hi c={WATER}>úmida</Hi><br />embaixo da casa</>} f={f} at={tTe - 2} size={96} />}
    </SceneIn>
  );
};

const S2: React.FC = () => {
  const f = useCurrentFrame();
  const tTi = wt(2, 'tijolo'), tFu = wt(2, 'furinhos'), tPu = wt(2, 'puxa'), tEs = wt(2, 'esponja');
  const s = f < tFu ? lerp(f, 0, tFu, 0.95, 1.1) : lerp(f, tFu - 2, tFu + 10, 1.1, 1.9);
  const px = f < tFu ? 0 : lerp(f, tFu - 2, tFu + 10, 0, -150);
  const py = f < tFu ? -260 : lerp(f, tFu - 2, tFu + 10, -260, -170);
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Handle />
      <Sfx at={2} src="whoosh.wav" vol={0.4} />
      <Sfx at={tFu - 2} src="whoosh.wav" vol={0.4} />
      <Sfx at={tEs} src="pop.wav" vol={0.4} />
      <Cam s={s} px={px} py={py} cy={900}>
        <Wall f={f} wet={0.55} reveal={ease(f, 0, tTi + 8)} revealH={480} water={ease(f, tPu - 6, tPu + 2)} waterTop={-420} soilDrops={1} />
        {f >= tPu && <ArrowUp x={-300} y={-60} len={200} op={ease(f, tPu, tPu + 6)} />}
      </Cam>
      {f < tFu - 2 && <Title text={<>O <Hi>tijolo</Hi>…</>} f={f} />}
      {f >= tFu - 2 && f < tEs - 4 && <Title text={<>Cheio de<br /><Hi>furinhos</Hi></>} f={f} at={tFu - 2} />}
      {f >= tEs - 4 && <Title text={<>Igual<br /><Hi c={WATER}>ESPONJA</Hi></>} f={f} at={tEs - 4} />}
    </SceneIn>
  );
};

const S3: React.FC = () => {
  const f = useCurrentFrame();
  const tSe = wt(3, 'seca'), tSal = wt(3, 'sal'), tSa = wt(3, 'salitre'), tPo = wt(3, 'po');
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Handle />
      <Sfx at={tSe - 2} src="whoosh.wav" vol={0.35} />
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={tSal + i * 5} src="tick.wav" vol={0.45} />)}
      <Cam s={lerp(f, 0, tPo + 8, 1.2, 1.9)} px={lerp(f, 0, tPo, 0, 60)} py={-300} cy={900}>
        <Wall f={f} wet={0.75} k={f / 40} salt={ease(f, tSal - 4, tPo + 6)} water={1 - ease(f, tSe, tSe + 10)} waterTop={-330} vapor={f >= tSe - 4 ? 1 - ease(f, tPo, tPo + 20) : 0} />
      </Cam>
      {f < tSal - 2 && <Title text={<>A água<br /><Hi c={WATER}>seca</Hi>…</>} f={f} />}
      {f >= tSal - 2 && f < tSa - 2 && <Title text={<>…e deixa<br /><Hi>SAL</Hi></>} f={f} at={tSal - 2} />}
      {f >= tSa - 2 && <Title text={<>O <Hi>SALITRE</Hi><br />(pó branco)</>} f={f} at={tSa - 2} />}
    </SceneIn>
  );
};

const S4: React.FC = () => {
  const f = useCurrentFrame();
  const tCr = wt(4, 'cresce'), tEm = wt(4, 'empurra'), tEst = wt(4, 'estufa'), tEf = wt(4, 'esfarela');
  const pops = popsFrom(tEf - 2, 3);
  const [dx, dy] = shake(f, tEf, 12, 18);
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Handle />
      <Sfx at={tEm} src="thud.wav" vol={0.45} />
      {pops.slice(0, 5).map((p, i) => <Sfx key={i} at={p} src="pop.wav" vol={0.5} />)}
      <Cam s={lerp(f, 0, tEst, 1.9, 1.35)} px={lerp(f, 0, tEst, -120, 0)} py={-240} dx={dx} dy={dy} cy={930}>
        <Wall f={f} wet={0.85} salt={1} blis={ease(f, tEm - 4, tEst + 4)} popAt={pops} />
      </Cam>
      {f < tEm - 2 && <Title text={<>O sal<br /><Hi>CRESCE</Hi></>} f={f} />}
      {f >= tEm - 2 && f < tEst - 2 && <Title text={<>E <Hi c={C.red}>EMPURRA</Hi><br />a tinta</>} f={f} at={tEm - 2} />}
      {f >= tEst - 2 && <Title text={<><Hi c={C.red}>Estufa</Hi> e<br /><Hi c={C.red}>esfarela</Hi></>} f={f} at={tEst - 2} />}
    </SceneIn>
  );
};

const Roller: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-26} y={-150} width={52} height={300} rx={20} fill="#FFFFFF" stroke={C.navy} strokeWidth={5} />
    <path d="M26 0 l60 0 l0 120" stroke={C.navy} strokeWidth={10} fill="none" strokeLinecap="round" />
    <rect x={72} y={110} width={28} height={130} rx={12} fill={C.yellow} stroke={C.navy} strokeWidth={5} />
  </g>
);
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const tRe = wt(5, 'resolve'), tVo = wt(5, 'volta');
  const pp = ease(f, 0, tRe - 2);
  const back = ease(f, tVo - 2, tVo + 14);
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Handle />
      <Sfx at={1} src="whoosh.wav" vol={0.4} />
      <Sfx at={tVo} src="thud.wav" vol={0.5} />
      <Cam s={1.05} py={-300} cy={900}>
        <Wall f={f} wet={0.8} salt={1} paintP={pp} wet2={0.8 * back} blis={back} popAt={[]} />
        {pp < 1 && <Roller x={WL + (WR - WL) * pp} y={-240 + Math.sin(f / 2) * 60} />}
        <XMark f={f} at={tRe} cx={0} cy={-330} r={150} w={30} />
      </Cam>
      {f < tRe - 2 && <Title text={<>Pintar<br />por cima?</>} f={f} />}
      {f >= tRe - 2 && f < tVo - 2 && <Title text={<><Hi c={C.red}>NÃO</Hi> resolve</>} f={f} at={tRe - 2} />}
      {f >= tVo - 2 && <Title text={<>Volta<br /><Hi c={C.red}>TUDO</Hi></>} f={f} at={tVo - 2} />}
    </SceneIn>
  );
};

const S6: React.FC = () => {
  const f = useCurrentFrame();
  const tOb = wt(6, 'obra'), tVi = wt(6, 'viga'), tCa = wt(6, 'casa'), tTr = wt(6, 'trocar'), tIz = wt(6, 'impermeabilizante');
  const casa = f >= tCa - 4;
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Handle />
      <Sfx at={tVi - 2} src="whoosh.wav" vol={0.4} />
      <Sfx at={tCa - 4} src="whoosh.wav" vol={0.4} />
      <Sfx at={tTr} src="thud.wav" vol={0.45} />
      <Sfx at={tIz + 6} src="pop.wav" vol={0.5} />
      {!casa && (
        <Cam s={lerp(f, 0, tVi, 1.0, 1.35)} py={lerp(f, 0, tVi, -250, -80)} cy={880}>
          <Wall f={f} wet={0.6 * (1 - ease(f, tVi, tVi + 20))} barrier={ease(f, tVi - 4, tVi + 8)} water={1} waterTop={-360} cap={f >= tVi + 4 ? 0 : undefined} soilDrops={1} />
        </Cam>
      )}
      {casa && (
        <Cam s={1.05} py={-280} cy={900}>
          <Wall f={f} wet={0.75} salt={1} blis={1} popAt={[]} reveal={ease(f, tTr - 4, tTr + 8)} revealH={420} newPl={ease(f, tIz - 2, tIz + 12)} />
          <Check f={f} at={tIz + 12} x={250} y={-560} />
        </Cam>
      )}
      {f < tVi - 2 && <Title text={<>O <Hi c={C.green}>certo</Hi>:<br />na obra…</>} f={f} />}
      {f >= tVi - 2 && !casa && <Title text={<>Impermeabilizar<br />a <Hi c="#1F3F7A">baldrame</Hi></>} f={f} at={tVi - 2} size={92} />}
      {casa && f < tIz - 2 && <Title text={<>Casa pronta:<br /><Hi c={C.green}>troca o reboco</Hi></>} f={f} at={tCa - 4} size={92} />}
      {f >= tIz - 2 && <Title text={<>Com <Hi c={C.green}>impermea-<br />bilizante</Hi></>} f={f} at={tIz - 2} size={96} />}
    </SceneIn>
  );
};

const S7: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tSu = wt(7, 'sua'), tEs = wt(7, 'estufa'), tPo = wt(7, 'po'), tSe = wt(7, 'segue'), tAte = wt(7, 'ate');
  const B = tSe - 4;
  const press = tSe + 14;
  const followed = f >= press;
  const total = Math.round(DURS[7] * fps);
  const g0 = Math.round(STARTS[7] * FPS);
  return (
    <SceneIn>
      <Sky a="" b="" />
      <Sfx at={tEs} src="tick.wav" vol={0.6} />
      <Sfx at={tPo} src="tick.wav" vol={0.6} />
      <Sfx at={B} src="whoosh.wav" vol={0.45} />
      <Sfx at={press} src="pop.wav" vol={0.5} />
      {!cut(f, B) && (
        <>
          <Handle />
          <Cam s={lerp(f, 0, B, 1.0, 1.15)} py={-300} cy={940}>
            <Wall f={f} wet={0.8} k={f / 30} salt={1} blis={1} popAt={[10, 999, 30, 999, 50, 999, 999, 999]} />
          </Cam>
          {f < tSu - 2 && <Title text={<>Manda pra quem<br />tem essa <Hi>parede</Hi></>} f={f} size={90} />}
          {f >= tSu - 2 && <Title text={<>Na sua: estufa<br />ou solta <Hi>pó?</Hi></>} f={f} at={tSu - 2} size={96} />}
          {f >= tEs - 2 && <div style={{position: 'absolute', top: 1010, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40}}>
            <div style={{background: C.red, color: C.white, fontFamily: 'InterD', fontWeight: 900, fontSize: 60, padding: '14px 44px', borderRadius: 999, scale: String(pop(f, tEs - 2, fps, 9))}}>ESTUFA</div>
            {f >= tPo - 2 && <div style={{background: C.navy, color: C.white, fontFamily: 'InterD', fontWeight: 900, fontSize: 60, padding: '14px 44px', borderRadius: 999, scale: String(pop(f, tPo - 2, fps, 9))}}>PÓ BRANCO</div>}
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

const CapaParede: React.FC = () => (
  <AbsoluteFill style={{background: C.cream}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <g transform="translate(540,1290) scale(1.3)">
        <Wall f={14} wet={0.85} salt={1} blis={1} popAt={[2, 999, 4, 999, 0, 999, 6, 999]} />
      </g>
    </svg>
    <div style={{position: 'absolute', top: 290, left: 80, right: 80, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <div style={{background: C.navy, color: C.white, fontFamily: 'InterD', fontWeight: 800, fontSize: 32, letterSpacing: 5, padding: '12px 26px', borderRadius: 999}}>CASA</div>
      <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 40, color: C.yellow, letterSpacing: 2}}>#02</div>
    </div>
    <div style={{position: 'absolute', top: 380, left: 80, right: 70}}><div style={{display: 'inline-block', background: 'rgba(246,243,238,0.92)', borderRadius: 26, padding: '6px 18px 14px', fontFamily: 'InterD', fontWeight: 900, fontSize: 124, color: C.navy, letterSpacing: -6, lineHeight: 0.98}}>
      Por que o pé<br />da parede <span style={{color: C.red}}>estufa?</span>
    </div></div>
    <div style={{position: 'absolute', top: 1560, left: 80, right: 80, display: 'flex', alignItems: 'center', gap: 20}}>
      <div style={{width: 150, height: 150, borderRadius: 75, overflow: 'hidden', background: C.white, border: `7px solid ${C.yellow}`, flexShrink: 0}}><Raphael mouth={0} blink={0} /></div>
      <div>
        <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 44, color: C.white}}>{HANDLE}</div>
        <div style={{fontFamily: 'InterD', fontWeight: 600, fontSize: 30, color: '#EDE3D6'}}>Engenheiro civil explica</div>
      </div>
    </div>
  </AbsoluteFill>
);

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
      <Audio src={staticFile('voice_casa-02-pe-parede.wav')} />
    </AbsoluteFill>
  );
};
export const Root: React.FC = () => (
  <>
    <Composition id="PeParede" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="CapaParede" component={CapaParede} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
