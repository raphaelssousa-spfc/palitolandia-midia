import React from 'react';
import {
  AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing, random,
} from 'remotion';
import {loadFont} from '@remotion/fonts';
import timing from './timing_obra-02-capacete-cores.json';
import mouthData from './mouth_obra-02-capacete-cores.json';
import {Raphael} from './Raphael';

loadFont({family: 'InterD', url: staticFile('InterDisplay-Black.otf'), weight: '900'});
loadFont({family: 'InterD', url: staticFile('InterDisplay-ExtraBold.otf'), weight: '800'});
loadFont({family: 'InterD', url: staticFile('Inter-SemiBold.otf'), weight: '600'});

const FPS = 30;
const DURS: number[] = timing.durs;
const STARTS = DURS.map((_, i) => DURS.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = Math.round(DURS.reduce((a, b) => a + b, 0) * FPS);
const HANDLE = '@eng.raphaelserra';
const SERIES = 'MUNDO DA OBRA · 02';

const K = {
  bg: '#25282D', bg2: '#1C1E22', grain: '#3A3E44', card: '#30343A', text: '#FFFFFF', grey: '#9AA0A8', dim: '#6B7078',
  yellow: '#FFC20E', red: '#FF4D4D', green: '#3DDC84', blue: '#5FA8D8', amber: '#FF9F1C',
  asph: '#3A3D42', asphS: '#4A4E55', base: '#A8A39A', sub: '#D9C9A3', soil: '#9C6B45', hole: '#17191C', stroke: 'rgba(0,0,0,0.75)',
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
type P2 = [number, number];

// ---------- UI ----------
const Sfx: React.FC<{at: number; src: string; vol?: number; dur?: number}> = ({at, src, vol = 0.35, dur}) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={dur} layout="none"><Audio src={staticFile(src)} volume={vol} /></Sequence>
);
const Bg: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: K.bg}}>
      <svg width={1080} height={1920}>
        {new Array(260).fill(0).map((_, i) => <circle key={i} cx={random('ax' + i) * 1080} cy={random('ay' + i) * 1920} r={1 + random('ar' + i) * 3} fill={random('ac' + i) > 0.5 ? K.grain : K.bg2} />)}
        {new Array(13).fill(0).map((_, i) => <rect key={i} x={60} y={((i * 170 + f * 6) % 2210) - 170} width={20} height={100} rx={4} fill={K.yellow} opacity={0.85} />)}
      </svg>
    </AbsoluteFill>
  );
};
const Header: React.FC = () => (
  <div style={{position: 'absolute', top: 105, left: 120, right: 80, display: 'flex', justifyContent: 'space-between', fontFamily: 'InterD', fontWeight: 800, fontSize: 30, color: K.grey, letterSpacing: 5}}>
    <span>{SERIES}</span><span style={{letterSpacing: 0}}>{HANDLE}</span>
  </div>
);
const LEVELS = [0.9, 0.95, 0.4, 0.12, 0.9, 0.9, 0.95, 1];
const Meter: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let sc = 0;
  for (let i = 0; i < STARTS.length; i++) if (t >= STARTS[i]) sc = i;
  const enter = Math.round(STARTS[sc] * fps) + (sc === 7 ? 40 : 10);
  const p = spring({frame: f - enter, fps, config: {damping: 16, stiffness: 110}});
  const prev = sc > 0 ? LEVELS[sc - 1] : 1;
  const w = prev + (LEVELS[sc] - prev) * p;
  const col = w > 0.66 ? K.green : w > 0.35 ? K.amber : K.red;
  return (
    <div style={{position: 'absolute', top: 165, left: 120, right: 80, display: 'flex', alignItems: 'center', gap: 18}}>
      <div style={{fontFamily: 'InterD', fontWeight: 800, fontSize: 24, color: K.grey, letterSpacing: 4, whiteSpace: 'nowrap'}}>MISTURA</div>
      <div style={{flex: 1, height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.1)', overflow: 'hidden'}}>
        <div style={{width: `${w * 100}%`, height: '100%', background: col, borderRadius: 11, boxShadow: `0 0 18px ${col}`}} />
      </div>
      <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 30, color: col, width: 80, textAlign: 'right'}}>{Math.round(w * 100)}%</div>
    </div>
  );
};
const Big: React.FC<{lines: string[]; accent?: string; f: number; at?: number; top?: number; size?: number}> = ({lines, accent = K.yellow, f, at = 0, top = 240, size = 110}) => {
  const {fps} = useVideoConfig();
  if (f < at) return null;
  return (
    <div style={{position: 'absolute', top, left: 120, right: 60, fontFamily: 'InterD', fontWeight: 900, fontSize: size, color: K.text, letterSpacing: -5, lineHeight: 0.98}}>
      {lines.map((l, i) => {
        const s = spring({frame: f - at - i * 3, fps, config: {damping: 200}});
        const last = i === lines.length - 1;
        return <div key={i} style={{opacity: s, translate: `0 ${(1 - s) * 40}px`, color: last ? accent : K.text}}>{l}</div>;
      })}
    </div>
  );
};
const Pill: React.FC<{text: string; f: number; at: number; x: number; y: number; bg?: string; color?: string; size?: number; rot?: number}> = ({text, f, at, x, y, bg = K.yellow, color = '#111', size = 40, rot = 0}) => {
  const {fps} = useVideoConfig();
  if (f < at) return null;
  const s = pop(f, at, fps, 10);
  return <div style={{position: 'absolute', left: x, top: y, background: bg, color, fontFamily: 'InterD', fontWeight: 900, fontSize: size, padding: '10px 26px', borderRadius: 14, scale: String(s), rotate: `${rot}deg`, boxShadow: '0 14px 30px rgba(0,0,0,0.35)', whiteSpace: 'nowrap', transformOrigin: 'left center'}}>{text}</div>;
};
const XMark: React.FC<{f: number; at: number; cx: number; cy: number; r: number; w?: number}> = ({f, at, cx, cy, r, w = 22}) => {
  if (f < at) return null;
  const p1 = interpolate(f, [at, at + 5], [0, 1], clamp), p2 = interpolate(f, [at + 4, at + 9], [0, 1], clamp);
  return (
    <g stroke={K.red} strokeWidth={w} strokeLinecap="round">
      <line x1={cx - r} y1={cy - r} x2={cx - r + 2 * r * p1} y2={cy - r + 2 * r * p1} />
      {p2 > 0 && <line x1={cx + r} y1={cy - r} x2={cx + r - 2 * r * p2} y2={cy - r + 2 * r * p2} />}
    </g>
  );
};
const Rain: React.FC<{f: number; a: number}> = ({f, a}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', pointerEvents: 'none'}} opacity={a}>
    {new Array(70).fill(0).map((_, i) => {
      const sp = 38 + random('rs' + i) * 20;
      const y = ((random('ry' + i) * 1920 + f * sp) % 1500) + 200;
      const x = random('rx' + i) * 1180 - 50 - (y - 200) * 0.25;
      return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 42} stroke="#9FD3F7" strokeWidth={3} opacity={0.55} strokeLinecap="round" />;
    })}
  </svg>
);
const HardHat: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M14 70 Q14 28 50 26 Q86 28 86 70 Z" fill={K.yellow} stroke="#111" strokeWidth="6" strokeLinejoin="round" />
    <rect x="6" y="66" width="88" height="14" rx="7" fill="#E0A800" stroke="#111" strokeWidth="6" />
    <rect x="44" y="22" width="12" height="44" rx="5" fill="#E0A800" stroke="#111" strokeWidth="5" />
  </svg>
);
const ConeIcon: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-50 0 L50 0 L40 -12 L-40 -12 Z" fill="#111" />
    <path d="M-34 -12 L34 -12 L10 -140 L-10 -140 Z" fill="#FF6B1A" stroke="#111" strokeWidth={4} strokeLinejoin="round" />
    <path d="M-24 -50 L24 -50 L19 -75 L-19 -75 Z" fill="white" />
    <path d="M-15 -98 L15 -98 L12 -115 L-12 -115 Z" fill="white" />
  </g>
);

// captions
type Wd = {w: string; s: number; e: number; scene: number};
const GROUPS: Wd[][] = (() => {
  const g: Wd[][] = []; let cur: Wd[] = [];
  for (const w of timing.words as Wd[]) { cur.push(w); if (/[,.!?:]$/.test(w.w) || cur.length === 3) { g.push(cur); cur = []; } }
  if (cur.length) g.push(cur);
  return g;
})();
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const gi = GROUPS.findIndex((g, i) => t >= g[0].s - 0.05 && t < (GROUPS[i + 1] ? GROUPS[i + 1][0].s - 0.05 : g[g.length - 1].e + 0.5));
  if (gi < 0) return null;
  const g = GROUPS[gi];
  const s = pop(f, Math.round(g[0].s * fps) - 1, fps, 14);
  return (
    <div style={{position: 'absolute', top: 1255, left: 0, right: 0, display: 'flex', justifyContent: 'center', scale: String(0.85 + 0.15 * s)}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 28px', maxWidth: 960, background: 'rgba(28,30,34,0.92)', borderRadius: 26, padding: '8px 30px 16px'}}>
        {g.map((w, i) => {
          const active = t >= w.s && t < w.e + 0.05;
          return <span key={i} style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 84, lineHeight: 1.2, letterSpacing: -1, textTransform: 'uppercase', color: active ? K.yellow : t >= w.s ? K.text : K.dim, borderBottom: `10px solid ${active ? K.yellow : 'transparent'}`}}>{w.w.replace(/[,.:]$/, '')}</span>;
        })}
      </div>
    </div>
  );
};
const SceneIn: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{scale: String(interpolate(f, [0, 9], [1.06, 1], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)})), filter: `blur(${interpolate(f, [0, 6], [6, 0], clamp)}px)`}}>{children}</AbsoluteFill>;
};
const Flash: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: K.bg2, opacity: interpolate(f, [0, 6], [0.9, 0], clamp)}} />;
};
const Progress: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', top: 0, left: 0, height: 8, width: `${(f / TOTAL) * 100}%`, background: K.yellow}} />;
};
// camera that changes framing at every spoken phrase
const phraseStarts = (scene: number): number[] => {
  const ws = (timing.words as Wd[]).filter((w) => w.scene === scene);
  const out: number[] = [];
  ws.forEach((w, i) => { if (i === 0 || /[,.!?:]$/.test(ws[i - 1].w)) out.push(Math.round((w.s - STARTS[scene]) * FPS)); });
  return out;
};
const CAMS = [{s: 1, x: 0, y: 0}, {s: 1.42, x: -40, y: -60}, {s: 0.94, x: 40, y: 30}, {s: 1.24, x: 90, y: -10}, {s: 1.55, x: -20, y: -90}];
const useCam = (scene: number, seed = 0) => {
  const f = useCurrentFrame();
  const ps = phraseStarts(scene);
  let k = 0;
  ps.forEach((p, i) => { if (f >= p - 3) k = i; });
  const a = CAMS[(k + seed) % CAMS.length], b = CAMS[(Math.max(0, k - 1) + seed) % CAMS.length];
  const t = k === 0 ? 1 : interpolate(f, [ps[k] - 3, ps[k] + 5], [0, 1], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const drift = Math.sin(f / 40) * 6;
  return {s: b.s + (a.s - b.s) * t, x: b.x + (a.x - b.x) * t + drift, y: b.y + (a.y - b.y) * t, cut: ps.slice(1)};
};
const RoadStage: React.FC<{children: React.ReactNode; y?: number; s?: number; x?: number; cam?: {s: number; x: number; y: number}}> = ({children, y = 860, s = 1.12, x = 570, cam}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(${x + (cam?.x ?? 0)},${y + (cam?.y ?? 0)}) scale(${s * (cam?.s ?? 1)})`}>{children}</g></svg>
);
const CutFlash: React.FC<{cuts: number[]}> = ({cuts}) => {
  const f = useCurrentFrame();
  const o = Math.max(0, ...cuts.map((c) => interpolate(f, [c - 3, c, c + 5], [0, 0.35, 0], clamp)));
  return <AbsoluteFill style={{background: '#fff', opacity: o, pointerEvents: 'none'}} />;
};

const MOUTH: number[] = mouthData as number[];
const mouthAt = (g: number) => MOUTH[Math.max(0, Math.min(MOUTH.length - 1, g))] ?? 0;
const blinkAt = (g: number) => {
  const period = 96, k = Math.floor(g / period), start = k * period + Math.floor(random('bl' + k) * 50);
  const d = g - start;
  return d >= 0 && d < 5 ? [0.5, 1, 1, 0.5, 0.1][d] : 0;
};
const END_FRAME = Math.round(STARTS[6] * FPS) + wt(6, 'comenta') - 4;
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
      <div style={{width: SZ, height: SZ, borderRadius: SZ / 2, overflow: 'hidden', background: K.card, border: `9px solid ${K.yellow}`, boxShadow: '0 18px 40px rgba(0,0,0,0.5)'}}>
        <Raphael mouth={m} blink={blinkAt(g)} look={Math.sin(g / 70) * 0.6} />
      </div>
    </div>
  );
};

const Note: React.FC<{text: string}> = ({text}) => <div style={{position: 'absolute', top: 480, left: 124, fontFamily: 'InterD', fontWeight: 600, fontSize: 28, color: K.grey}}>{text}</div>;
const Check: React.FC<{ok: boolean; size?: number}> = ({ok, size = 64}) => (
  <div style={{width: size, height: size, borderRadius: size / 2, background: ok ? K.green : K.red, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: size * 0.62, color: ok ? '#0B3D25' : '#fff'}}>{ok ? '✓' : '✕'}</div>
);
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const lerpC = (a: string, b: string, t: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t)))).join(',')})`; };
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute'}}><Defs />{children}</svg>;
const Defs: React.FC = () => (
  <defs>
    <radialGradient id="glass" cx="35%" cy="30%" r="75%">
      <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
      <stop offset="35%" stopColor="#CFEAFF" stopOpacity={0.75} />
      <stop offset="100%" stopColor="#5E93C2" stopOpacity={0.7} />
    </radialGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#070A12" /><stop offset="100%" stopColor="#1B2335" />
    </linearGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="9" /></filter>
    <filter id="blur2"><feGaussianBlur stdDeviation="22" /></filter>
  </defs>
);
const CamG: React.FC<{s: number; x?: number; y?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({s, x = 0, y = 0, cx = 540, cy = 900, children}) => (
  <g transform={`translate(${cx + x},${cy + y}) scale(${s}) translate(${-cx},${-cy})`}>{children}</g>
);
const Sparkle: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${f * 3})`} opacity={0.9}>
    <path d="M0 -40 L8 -8 L40 0 L8 8 L0 40 L-8 8 L-40 0 L-8 -8 Z" fill="#FFFFFF" />
  </g>
);
const pl = (ps: P2[]) => ps.map((p) => p.join(',')).join(' ');
const Arrow: React.FC<{x: number; y: number; dir: number; f: number; at: number; col?: string}> = ({x, y, dir, f, at, col = K.yellow}) => {
  if (f < at) return null;
  const p = ease(f, at, at + 10), wig = Math.sin(f / 3) * 8;
  return (
    <g transform={`translate(${x + dir * (p * 40 + wig)},${y}) scale(${dir},1)`} opacity={p}>
      <path d="M-50 -16 L20 -16 L20 -40 L70 0 L20 40 L20 16 L-50 16 Z" fill={col} stroke="#111" strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

const Stage: React.FC<{cam: {s: number; x: number; y: number}; s?: number; children: React.ReactNode}> = ({cam, s = 1, children}) => (
  <Svg><CamG s={s * cam.s} x={cam.x} y={cam.y} cx={540} cy={850}>{children}</CamG></Svg>
);
const shk = (f: number, a: number) => `${(random('sx' + f) - 0.5) * a}px ${(random('sy' + f) - 0.5) * a}px`;
const TopCar: React.FC<{x: number; y: number; f: number; shake?: number; rot?: number; color?: string}> = ({x, y, f, shake = 0, rot = 0, color = '#E63946'}) => {
  const dx = (random('cx' + f) - 0.5) * shake, dy = (random('cy' + f) - 0.5) * shake;
  return (
    <g transform={`translate(${x + dx},${y + dy}) rotate(${rot + (random('cr' + f) - 0.5) * shake * 0.2})`}>
      <rect x={-75} y={-135} width={150} height={270} rx={42} fill={color} stroke="#111" strokeWidth={6} />
      <rect x={-56} y={-92} width={112} height={52} rx={12} fill="#BFE3FF" stroke="#111" strokeWidth={4} />
      <rect x={-56} y={56} width={112} height={40} rx={12} fill="#BFE3FF" stroke="#111" strokeWidth={4} />
      <rect x={-60} y={-142} width={30} height={12} rx={5} fill="#FFF3B0" /><rect x={30} y={-142} width={30} height={12} rx={5} fill="#FFF3B0" />
    </g>
  );
};
const BeamDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}><defs>
    <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.55} /><stop offset="100%" stopColor="#FFF3B0" stopOpacity={0} /></linearGradient>
  </defs></svg>
);
const SideCar: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => (
  <g transform={`translate(${x},${y + Math.sin(f / 4) * 2})`}>
    <path d="M-200 -20 L-190 -80 Q-150 -90 -110 -150 L60 -150 Q110 -100 160 -80 L200 -70 L205 -20 Z" fill="#E63946" stroke="#111" strokeWidth={6} strokeLinejoin="round" />
    <path d="M-100 -140 L-40 -140 L-40 -90 L-140 -90 Z" fill="#BFE3FF" stroke="#111" strokeWidth={4} />
    <path d="M-25 -140 L50 -140 L95 -90 L-25 -90 Z" fill="#BFE3FF" stroke="#111" strokeWidth={4} />
    <circle cx={-70} cy={-48} r={18} fill="#E8B48A" stroke="#111" strokeWidth={3} />
    {[-120, 120].map((wx) => <g key={wx} transform={`translate(${wx},-10) rotate(${f * 12})`}><circle r={40} fill="#1B1C1F" stroke="#111" strokeWidth={5} /><circle r={18} fill="#B9BDC2" /><rect x={-4} y={-18} width={8} height={36} fill="#777" /></g>)}
    <rect x={185} y={-72} width={20} height={24} rx={5} fill="#FFF3B0" />
  </g>
);
// pista em corte (de lado) com água
const SideRoad: React.FC<{f: number; water: number; stripe?: boolean}> = ({f, water, stripe = true}) => (
  <g>
    <rect x={-400} y={1000} width={1900} height={90} fill={K.asph} stroke="#111" strokeWidth={5} />
    <rect x={-400} y={1090} width={1900} height={140} fill={K.base} stroke="#111" strokeWidth={4} />
    {new Array(30).fill(0).map((_, i) => <circle key={i} cx={-380 + random('pb' + i) * 1860} cy={1110 + random('pc' + i) * 100} r={5 + random('pd' + i) * 7} fill="#8F8A80" />)}
    {stripe && <rect x={420} y={994} width={260} height={10} fill="#F4F4F0" />}
    {water > 0 && <path d={`M-400 ${1000 - water * 42} ${new Array(24).fill(0).map((_, i) => `Q${-360 + i * 80} ${1000 - water * 42 + Math.sin(f / 5 + i) * 8} ${-320 + i * 80} ${1000 - water * 42}`).join(' ')} L1500 1000 L-400 1000 Z`} fill="#4F8FC9" opacity={0.75} />}
  </g>
);
const Ray: React.FC<{pts: P2[]; p: number; col?: string; w?: number}> = ({pts, p, col = '#FFF3B0', w = 12}) => {
  if (p <= 0) return null;
  const segs: number[] = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d; }
  let rem = p * L; const out: P2[] = [pts[0]];
  for (let i = 1; i < pts.length && rem > 0; i++) { const t = Math.min(1, rem / segs[i - 1]); out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]); rem -= segs[i - 1]; }
  const tip = out[out.length - 1];
  return (
    <g>
      <polyline points={pl(out)} stroke={col} strokeWidth={w * 2.4} fill="none" opacity={0.3} strokeLinejoin="round" filter="url(#blur)" />
      <polyline points={pl(out)} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={tip[0]} cy={tip[1]} r={w * 1.3} fill="#fff" />
    </g>
  );
};
const Shade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,22,26,0.92) 0%, rgba(20,22,26,0.75) 26%, rgba(20,22,26,0) 40%)'}} />;
const Skrr: React.FC<{f: number; at: number; x: number; y: number; text?: string; size?: number; col?: string}> = ({f, at, x, y, text = 'SKRRR!', size = 120, col = K.red}) => {
  if (f < at) return null;
  return <div style={{position: 'absolute', left: x, top: y, fontFamily: 'InterD', fontWeight: 900, fontSize: size, color: col, letterSpacing: -2, scale: String(pop(f, at, 30, 8)), translate: shk(f, 12), textShadow: '0 8px 0 #111', whiteSpace: 'nowrap', rotate: '-4deg'}}>{text}</div>;
};
const Road: React.FC<{scroll: number}> = ({scroll}) => (
  <g>
    <rect x={-900} y={1000} width={2900} height={110} fill={K.asph} stroke="#111" strokeWidth={5} />
    <rect x={-900} y={1110} width={2900} height={220} fill={K.base} />
    {new Array(30).fill(0).map((_, i) => <circle key={i} cx={-880 + random('pb' + i) * 2800} cy={1130 + random('pc' + i) * 120} r={5 + random('pd' + i) * 7} fill="#8F8A80" />)}
    {new Array(15).fill(0).map((_, i) => <rect key={i} x={(((i * 200 - scroll) % 3000) + 3000) % 3000 - 900} y={1045} width={110} height={12} fill="#F4F4F0" />)}
  </g>
);
const Speed: React.FC<{f: number}> = ({f}) => (
  <g opacity={0.5}>{new Array(8).fill(0).map((_, i) => { const xx = 1200 - (((f * 40 + i * 190) % 1700)); return <rect key={i} x={xx} y={560 + i * 52} width={140} height={6} rx={3} fill="#fff" />; })}</g>
);
const Obra: React.FC<{bx: number}> = ({bx}) => (
  <g>
    {[0, 1, 2, 3].map((i) => <rect key={i} x={bx + i * 130} y={480} width={34} height={520} fill="#B8B4AC" stroke="#111" strokeWidth={4} />)}
    {[480, 650, 820].map((yy) => <rect key={yy} x={bx - 30} y={yy} width={460} height={28} fill="#9E9A92" stroke="#111" strokeWidth={4} />)}
    <rect x={bx + 450} y={180} width={22} height={820} fill={K.yellow} stroke="#111" strokeWidth={4} />
    <rect x={bx + 150} y={170} width={500} height={20} fill={K.yellow} stroke="#111" strokeWidth={4} />
    <line x1={bx + 220} y1={190} x2={bx + 220} y2={330} stroke="#111" strokeWidth={4} />
    <rect x={bx + 200} y={330} width={40} height={30} fill="#777" stroke="#111" strokeWidth={3} />
    <ConeIcon x={bx - 70} y={1000} s={0.7} />
  </g>
);
// ---------- capacete: helpers ----------
const HC = {white: '#F4F4F0', blue: '#2F7DE1', yellow: '#FFC20E', green: '#2FB86A', red: '#E63946'};
const Helmet: React.FC<{c: string; glow?: number}> = ({c, glow = 0}) => (
  <g>
    {glow > 0 && <ellipse cx={0} cy={-40} rx={95} ry={70} fill={c} opacity={0.45 * glow} filter="url(#blur)" />}
    <path d="M-54 -8 Q-54 -74 0 -76 Q54 -74 54 -8 Z" fill={c} stroke="#111" strokeWidth={6} strokeLinejoin="round" />
    <rect x={-9} y={-78} width={18} height={62} rx={7} fill={c} stroke="#111" strokeWidth={5} />
    <path d="M-30 -60 Q-38 -40 -36 -20" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.55} />
    <rect x={-68} y={-16} width={136} height={18} rx={9} fill={c} stroke="#111" strokeWidth={6} />
  </g>
);
type WP = {x: number; y: number; s?: number; hat: string; f: number; arm?: number; armR?: number; prop?: string; drop?: number; walk?: number; vest?: string; glow?: number; hatRot?: number};
const Worker: React.FC<WP> = ({x, y, s = 1, hat, f, arm = 8, armR = 8, prop, drop = 0, walk = 0, vest = '#FF7A1A', glow = 0, hatRot = 0}) => {
  const lg = Math.sin(walk) * 16;
  const bob = walk ? Math.abs(Math.sin(walk)) * -8 : Math.sin(f / 9 + x) * 2;
  const Prop = () => {
    if (prop === 'plan') return <g transform="translate(0,150) rotate(-60)"><rect x={-70} y={-15} width={140} height={30} rx={14} fill="#3E7CC9" stroke="#111" strokeWidth={5} /><ellipse cx={70} cy={0} rx={8} ry={15} fill="#BFE3FF" stroke="#111" strokeWidth={4} /></g>;
    if (prop === 'clip') return <g transform="translate(10,130) rotate(-15)"><rect x={-40} y={-55} width={80} height={105} rx={8} fill="#A0703F" stroke="#111" strokeWidth={5} /><rect x={-30} y={-42} width={60} height={82} fill="#fff" />{[0, 1, 2].map((i) => <line key={i} x1={-20} y1={-25 + i * 24} x2={20} y2={-25 + i * 24} stroke="#999" strokeWidth={5} />)}</g>;
    if (prop === 'brick') return <rect x={-40} y={140} width={80} height={36} rx={4} fill="#C4593A" stroke="#111" strokeWidth={5} />;
    if (prop === 'ext') return <g transform="translate(0,150)"><rect x={-24} y={-10} width={48} height={110} rx={18} fill={HC.red} stroke="#111" strokeWidth={5} /><rect x={-12} y={-26} width={24} height={20} fill="#333" /><path d="M10 -20 Q60 -40 70 10" stroke="#111" strokeWidth={9} fill="none" /></g>;
    return null;
  };
  return (
    <g transform={`translate(${x},${y + bob}) scale(${s})`}>
      <g transform={`rotate(${lg},0,-170)`}><rect x={-36} y={-172} width={32} height={168} rx={10} fill="#2B3A55" stroke="#111" strokeWidth={5} /><rect x={-44} y={-12} width={44} height={20} rx={8} fill="#3B2A1C" stroke="#111" strokeWidth={4} /></g>
      <g transform={`rotate(${-lg},0,-170)`}><rect x={4} y={-172} width={32} height={168} rx={10} fill="#2B3A55" stroke="#111" strokeWidth={5} /><rect x={4} y={-12} width={44} height={20} rx={8} fill="#3B2A1C" stroke="#111" strokeWidth={4} /></g>
      <g transform={`translate(-58,-312) rotate(${arm})`}><rect x={-17} y={0} width={34} height={150} rx={17} fill="#6C7480" stroke="#111" strokeWidth={5} /><circle cx={0} cy={150} r={19} fill="#E8B48A" stroke="#111" strokeWidth={4} /></g>
      <rect x={-62} y={-335} width={124} height={175} rx={32} fill="#6C7480" stroke="#111" strokeWidth={6} />
      <path d="M-62 -300 Q-62 -335 -30 -335 L-14 -335 L-14 -160 L-62 -160 Z M62 -300 Q62 -335 30 -335 L14 -335 L14 -160 L62 -160 Z" fill={vest} stroke="#111" strokeWidth={5} />
      <rect x={-62} y={-240} width={48} height={14} fill="#EDEDED" /><rect x={14} y={-240} width={48} height={14} fill="#EDEDED" />
      <g transform={`translate(58,-312) rotate(${-armR})`}><rect x={-17} y={0} width={34} height={150} rx={17} fill="#6C7480" stroke="#111" strokeWidth={5} /><Prop /><circle cx={0} cy={150} r={19} fill="#E8B48A" stroke="#111" strokeWidth={4} /></g>
      <rect x={-14} y={-360} width={28} height={30} fill="#D9A27A" />
      <circle cx={0} cy={-385} r={46} fill="#E8B48A" stroke="#111" strokeWidth={6} />
      <circle cx={-16} cy={-388} r={6} fill="#111" /><circle cx={16} cy={-388} r={6} fill="#111" />
      <path d="M-16 -366 Q0 -354 16 -366" stroke="#111" strokeWidth={5} fill="none" strokeLinecap="round" />
      <g transform={`translate(0,${-405 - drop}) rotate(${hatRot})`}><Helmet c={hat} glow={glow} /></g>
    </g>
  );
};
const Ground: React.FC = () => (
  <g>
    <rect x={-900} y={1180} width={2900} height={1100} fill="#6E5039" />
    <rect x={-900} y={1180} width={2900} height={14} fill="#4E3826" />
    {new Array(26).fill(0).map((_, i) => <circle key={i} cx={-880 + random('gx' + i) * 2800} cy={1210 + random('gy' + i) * 200} r={4 + random('gr' + i) * 6} fill="#5A402C" />)}
  </g>
);
const Site: React.FC<{bx?: number}> = ({bx = 600}) => <g opacity={0.55}><g transform="translate(0,180)"><Obra bx={bx} /></g></g>;
const Wall: React.FC<{n: number; x: number; y: number}> = ({n, x, y}) => (
  <g>{new Array(Math.max(0, Math.floor(n))).fill(0).map((_, i) => { const row = Math.floor(i / 5), col = i % 5; const off = row % 2 ? 40 : 0; return <rect key={i} x={x + col * 80 + off} y={y - (row + 1) * 40} width={78} height={38} rx={3} fill="#C4593A" stroke="#111" strokeWidth={4} />; })}</g>
);
const Barrow: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M-120 -120 L80 -120 L50 -40 L-90 -40 Z" fill="#8A8D92" stroke="#111" strokeWidth={6} strokeLinejoin="round" />
    <path d="M-110 -128 Q-10 -175 70 -128 Z" fill="#9E9A92" stroke="#111" strokeWidth={4} />
    <line x1={60} y1={-110} x2={170} y2={-150} stroke="#111" strokeWidth={10} strokeLinecap="round" />
    <g transform={`translate(-70,-30) rotate(${f * 10})`}><circle r={32} fill="#1B1C1F" stroke="#111" strokeWidth={5} /><rect x={-3} y={-28} width={6} height={56} fill="#777" /></g>
  </g>
);
const Bubble: React.FC<{f: number; at: number; x: number; y: number; text: string}> = ({f, at, x, y, text}) => {
  if (f < at) return null;
  return <div style={{position: 'absolute', left: x, top: y, background: '#fff', color: '#111', fontFamily: 'InterD', fontWeight: 900, fontSize: 54, padding: '18px 32px', borderRadius: 40, scale: String(pop(f, at, 30, 9)), boxShadow: '0 14px 30px rgba(0,0,0,0.4)', whiteSpace: 'nowrap', transformOrigin: 'left bottom'}}>{text}</div>;
};
const dropY = (f: number, at: number) => (f < at ? 900 : 900 * (1 - spring({frame: f - at, fps: 30, config: {damping: 9, stiffness: 160, mass: 0.7}})));
const ROW = [HC.white, HC.blue, HC.yellow, HC.green, HC.red];

// ---------- cenas ----------
const S0: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <SceneIn>
      <Bg />
      {ROW.map((_, i) => <Sfx key={i} at={1 + i * 4 + 6} src="pop.wav" vol={0.5} />)}
      <Sfx at={0} src="whoosh.wav" vol={0.5} />
      <Svg>
        <CamG s={1.02 + f * 0.0025} x={0} y={20} cx={540} cy={1000}>
          <Site />
          <Ground />
          {ROW.map((c, i) => <Worker key={i} x={140 + i * 200} y={1180} s={0.8} hat={c} f={f} drop={dropY(f, 1 + i * 4)} hatRot={f < 1 + i * 4 + 8 ? (random('hr' + i) - 0.5) * 40 : 0} arm={i % 2 ? 20 : 8} armR={i === 2 ? 150 + Math.sin(f / 3) * 20 : 10} />)}
        </CamG>
      </Svg>
      <Shade /><Header />
      <Big lines={['Por que', 'cada COR?']} f={f} at={0} size={130} />
    </SceneIn>
  );
};
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const tL = wt(1, 'longe') - 3, tS = wt(1, 'sem') - 3;
  const pos: [number, number, string][] = [[160, 1150, HC.white], [380, 1100, HC.blue], [620, 1160, HC.yellow], [830, 1110, HC.green], [980, 1170, HC.red], [480, 1190, HC.blue]];
  const k = Math.min(pos.length - 1, Math.floor(f / 13));
  const scan = pos[k];
  const z = interpolate(f, [0, tL, tL + 10], [1.35, 1.35, 1.0], {...clamp, easing: Easing.bezier(0.33, 1, 0.68, 1)});
  return (
    <SceneIn>
      <Bg />
      <Sfx at={0} src="whoosh.wav" vol={0.4} />
      {[13, 26, 39, 52].map((t) => <Sfx key={t} at={t} src="tick.wav" vol={0.35} />)}
      <Sfx at={tS} src="pop.wav" vol={0.5} />
      <Svg>
        <CamG s={z} x={0} y={0} cx={540} cy={1000}>
          <Site bx={500} />
          <Ground />
          {pos.map(([x, y, c], i) => <Worker key={i} x={x + Math.sin(f / 12 + i) * 30} y={y} s={0.68} hat={c} f={f} walk={f / 4 + i} />)}
          <circle cx={scan[0] + Math.sin(f / 12 + k) * 30} cy={scan[1] - 280} r={80} fill="none" stroke={K.yellow} strokeWidth={10} />
          <line x1={scan[0] + 50 + Math.sin(f / 12 + k) * 30} y1={scan[1] - 222} x2={scan[0] + 115 + Math.sin(f / 12 + k) * 30} y2={scan[1] - 160} stroke={K.yellow} strokeWidth={16} strokeLinecap="round" />
        </CamG>
      </Svg>
      <Header />
      <Pill text="DE LONGE 👀" f={f} at={Math.max(2, tL)} x={130} y={300} bg="#fff" size={70} rot={-3} />
      <Bubble f={f} at={tS} x={300} y={440} text="Quem é você? 🤔" />
      <Svg><XMark f={f} at={tS + 10} cx={540} cy={485} r={60} w={20} /></Svg>
    </SceneIn>
  );
};
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const tB = wt(2, 'branco') - 3, tE = wt(2, 'engenheiro') - 3, tM = wt(2, 'mestre') - 3;
  const cam = useCam(2, 1);
  const g = 0.6 + Math.sin(f / 5) * 0.4;
  return (
    <SceneIn>
      <Bg />
      <Sfx at={Math.max(0, tB)} src="cash.wav" vol={0.3} />
      <Sfx at={tE} src="pop.wav" vol={0.5} />
      <Sfx at={tM} src="pop.wav" vol={0.5} />
      <Stage cam={{...cam, s: cam.s * 0.8}}>
        <Site bx={420} />
        <Ground />
        <Worker x={340} y={1180} s={1.05} hat={HC.white} f={f} prop="plan" armR={70 + Math.sin(f / 6) * 10} glow={f >= tE ? g : 0.3} />
        <Worker x={760} y={1180} s={1.05} hat={HC.white} f={f} prop="clip" armR={35} arm={20 + Math.sin(f / 5) * 8} glow={f >= tM ? g : 0.3} />
      </Stage>
      <CutFlash cuts={cam.cut} />
      <Header />
      <Pill text="⚪ BRANCO" f={f} at={Math.max(2, tB)} x={130} y={300} bg="#fff" size={80} rot={-3} />
      <Pill text="ENGENHEIRO" f={f} at={tE} x={90} y={1110} bg={K.yellow} size={52} rot={-2} />
      <Pill text="MESTRE DE OBRA" f={f} at={tM} x={560} y={1110} bg={K.yellow} size={46} rot={2} />
    </SceneIn>
  );
};
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const tA = wt(3, 'azul') - 3, tY = wt(3, 'amarelo') - 3, tM = wt(3, 'massa') - 3;
  const cam = useCam(3, 2);
  const n = interpolate(f, [0, 95], [3, 22], clamp);
  const bx = interpolate(f, [tY - 10, tY + 70], [1250, 640], clamp);
  return (
    <SceneIn>
      <Bg />
      <Sfx at={Math.max(0, tA)} src="pop.wav" vol={0.5} />
      <Sfx at={tY} src="truck.wav" vol={0.3} />
      {[20, 40, 60, 80].map((t) => <Sfx key={t} at={t} src="tick.wav" vol={0.35} />)}
      <Sfx at={tM} src="thud.wav" vol={0.5} />
      <Stage cam={{...cam, s: cam.s * 0.95}}>
        <Ground />
        <Wall n={n} x={60} y={1180} />
        <Worker x={300} y={1180} s={1} hat={HC.blue} f={f} prop="brick" armR={60 + Math.sin(f / 4) * 35} arm={15} />
        <Worker x={bx + 230} y={1180} s={1} hat={HC.yellow} f={f} walk={f / 4} arm={60} armR={60} />
        <Barrow x={bx} y={1180} f={f} />
      </Stage>
      <CutFlash cuts={cam.cut} />
      <Header />
      <Pill text="🔵 AZUL" f={f} at={Math.max(2, tA)} x={130} y={300} bg={HC.blue} color="#fff" size={76} rot={-3} />
      <Pill text="🟡 AMARELO" f={f} at={tY} x={520} y={300} bg={K.yellow} size={66} rot={2} />
      <Pill text="MÃO NA MASSA 🧱" f={f} at={tM} x={150} y={1100} bg="#fff" size={64} rot={-2} />
    </SceneIn>
  );
};
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const tV = wt(4, 'verde') - 3, tT = wt(4, 'tecnico') - 3, tR = wt(4, 'vermelho') - 3, tBr = wt(4, 'brigadista') - 3;
  const pan = interpolate(f, [tR - 6, tR + 8], [260, -260], {...clamp, easing: Easing.bezier(0.33, 1, 0.68, 1)});
  const z = 0.95 + f * 0.0012;
  return (
    <SceneIn>
      <Bg />
      <Sfx at={Math.max(0, tV)} src="pop.wav" vol={0.5} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={tT + 6 + i * 9} src="tick.wav" vol={0.45} />)}
      <Sfx at={tR - 6} src="whoosh.wav" vol={0.55} />
      <Sfx at={tBr} src="rain.wav" vol={0.25} dur={40} />
      <Svg>
        <CamG s={z} x={pan} y={0} cx={540} cy={950}>
          <Ground />
          <rect x={-900} y={1180} width={2900} height={6} fill="#4E3826" />
          <Worker x={280} y={1180} s={1.05} hat={HC.green} f={f} prop="clip" armR={40} arm={10} glow={f >= tV ? 0.7 : 0} />
          {[0, 1, 2].map((i) => f >= tT + 6 + i * 9 && <g key={i} transform={`translate(${470},${560 + i * 110}) scale(${pop(f, tT + 6 + i * 9, 30, 9)})`}><circle r={40} fill={K.green} stroke="#111" strokeWidth={5} /><path d="M-18 0 L-4 14 L20 -14" stroke="#0B3D25" strokeWidth={10} fill="none" strokeLinecap="round" /></g>)}
          <Worker x={800} y={1180} s={1.05} hat={HC.red} f={f} prop="ext" armR={50} arm={10} glow={f >= tR ? 0.7 : 0} vest="#FF7A1A" />
          {f >= tBr && new Array(14).fill(0).map((_, i) => { const p = ((f - tBr + i * 4) % 30) / 30; return <circle key={i} cx={1000 + p * 300} cy={760 + Math.sin(i * 2) * 50 * p} r={14 + p * 36} fill="#fff" opacity={0.75 * (1 - p)} />; })}
        </CamG>
      </Svg>
      <Header />
      <Pill text="🟢 VERDE" f={f} at={Math.max(2, tV)} x={130} y={300} bg={HC.green} color="#fff" size={76} rot={-3} />
      {f < tR && <Pill text="TÉC. DE SEGURANÇA" f={f} at={tT} x={120} y={1100} bg="#fff" size={56} rot={2} />}
      <Pill text="🔴 VERMELHO" f={f} at={tR} x={460} y={420} bg={HC.red} color="#fff" size={66} rot={2} />
      <Pill text="BRIGADISTA 🧯" f={f} at={tBr} x={300} y={1100} bg="#fff" size={60} rot={-2} />
    </SceneIn>
  );
};
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const tL = wt(5, 'lei') - 3, tE = wt(5, 'empresa') - 4, tO = wt(5, 'lei', 1) - 4, tC = wt(5, 'protege') - 3;
  const ph = f < tE ? 0 : f < tO ? 1 : 2;
  const hatDrop = ph === 2 ? dropY(f, tO) : 0;
  const tHit = tC;
  const bY = f < tHit - 12 ? -900 : f < tHit ? interpolate(f, [tHit - 12, tHit], [-700, -480], {...clamp, easing: Easing.in(Easing.quad)}) : -480 - Math.sin(Math.min(1, (f - tHit) / 20) * Math.PI) * 110 + Math.max(0, f - tHit - 20) * 25;
  const bX = f < tHit ? 540 : 540 + (f - tHit) * 10;
  return (
    <SceneIn>
      <Bg />
      <Sfx at={Math.max(0, tL)} src="thud.wav" vol={0.5} />
      <Sfx at={tE} src="whoosh.wav" vol={0.5} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={tE + 4 + i * 6} src="pop.wav" vol={0.45} />)}
      <Sfx at={tO} src="whoosh.wav" vol={0.5} />
      <Sfx at={tO + 8} src="pop.wav" vol={0.5} />
      <Sfx at={tHit} src="thud.wav" vol={0.6} />
      <Svg>
        {ph === 0 && <CamG s={1 + f * 0.002} cx={540} cy={800}>
          <g transform={`translate(540,800) rotate(${-3 + Math.sin(f / 10) * 2})`}>
            <rect x={-260} y={-330} width={520} height={660} rx={20} fill="#F1ECE2" stroke="#111" strokeWidth={8} />
            <text x={0} y={-200} textAnchor="middle" fontFamily="InterD" fontWeight={900} fontSize={110} fill="#111">LEI</text>
            {[0, 1, 2].map((i) => <rect key={i} x={-190} y={-140 + i * 50} width={380 - i * 60} height={18} rx={9} fill="#C9C2B4" />)}
            {ROW.map((c, i) => <g key={i} transform={`translate(${-200 + i * 100},120) scale(0.7)`}><Helmet c={c} /></g>)}
            <XMark f={f} at={tL + 6} cx={0} cy={90} r={170} w={28} />
          </g>
        </CamG>}
        {ph === 1 && <g>
          {[0, 1, 2].map((i) => {
            const s = pop(f, tE + 4 + i * 6, 30, 10);
            const sets = [[HC.white, HC.blue, HC.yellow], [HC.blue, HC.white, HC.green], [HC.yellow, HC.red, HC.white]][i];
            return <g key={i} transform={`translate(${200 + i * 340},${780 + Math.sin(f / 8 + i) * 10}) scale(${s})`}>
              <rect x={-8} y={60} width={16} height={340} fill="#777" stroke="#111" strokeWidth={4} />
              <rect x={-150} y={-150} width={300} height={230} rx={14} fill={['#1F3B70', '#5C2A2A', '#24523A'][i]} stroke="#111" strokeWidth={6} />
              <text x={0} y={-95} textAnchor="middle" fontFamily="InterD" fontWeight={900} fontSize={40} fill="#fff">{'EMPRESA ' + 'ABC'[i]}</text>
              {sets.map((c, j) => <g key={j} transform={`translate(${-90 + j * 90},40) scale(0.62)`}><Helmet c={c} /></g>)}
            </g>;
          })}
        </g>}
        {ph === 2 && <CamG s={1.25} cx={540} cy={1000} y={-60}>
          <Ground />
          <Worker x={540} y={1180} s={1.15} hat={HC.yellow} f={f} drop={hatDrop} arm={f >= tHit ? 120 : 10} armR={f >= tHit ? 120 : 10} glow={f >= tHit ? 0.8 : 0} />
          {f >= tHit - 12 && <g transform={`translate(${bX},${1180 + bY * 1.15 - 120}) rotate(${f >= tHit ? (f - tHit) * 18 : 0})`}><rect x={-40} y={-20} width={80} height={40} rx={4} fill="#C4593A" stroke="#111" strokeWidth={5} /></g>}
          {f >= tHit && f < tHit + 24 && <Sparkle x={540} y={1180 - 590} s={1.4} f={f} />}
        </CamG>}
      </Svg>
      <Header />
      {ph === 0 && <Pill text="COR ≠ LEI" f={f} at={Math.max(2, tL)} x={130} y={300} bg={K.red} color="#fff" size={76} rot={-3} />}
      {ph === 1 && <Pill text="CADA EMPRESA, UM PADRÃO" f={f} at={tE} x={90} y={300} bg="#fff" size={54} rot={-2} />}
      {ph === 2 && <Pill text="USAR É OBRIGATÓRIO ✓" f={f} at={tO + 6} x={100} y={300} bg={K.green} color="#0B3D25" size={58} rot={-2} />}
      {ph === 2 && <Skrr f={f} at={tHit} x={700} y={520} text="TOC!" size={110} col={K.yellow} />}
      {ph === 2 && <Pill text="PROTEGE A CABEÇA 🛡️" f={f} at={tHit + 6} x={130} y={1100} bg={K.yellow} size={58} rot={2} />}
    </SceneIn>
  );
};
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tQ = wt(6, 'voce') - 4, tSe = wt(6, 'segue'), tAte = wt(6, 'ate');
  const endStart = wt(6, 'comenta') - 4;
  const end = spring({frame: f - endStart, fps, config: {damping: 200}});
  const total = Math.round(DURS[6] * fps);
  const fadeOut = interpolate(f, [total - 18, total], [0, 1], clamp);
  const followed = f >= tSe + 16;
  return (
    <SceneIn>
      <Sfx at={0} src="whoosh.wav" vol={0.4} />
      <Sfx at={tQ} src="pop.wav" vol={0.45} />
      <Sfx at={tQ + 8} src="pop.wav" vol={0.45} />
      <Sfx at={endStart} src="whoosh.wav" vol={0.45} />
      <Sfx at={tSe + 16} src="pop.wav" vol={0.5} />
      <Sfx at={tAte} src="cash.wav" vol={0.3} />
      <AbsoluteFill style={{opacity: 1 - end}}>
        <Bg />
        <Svg><CamG s={1.0 + f * 0.001} x={0} y={20} cx={540} cy={1000}><Site /><Ground />
          {ROW.map((c, i) => <Worker key={i} x={140 + i * 200} y={1180} s={0.8} hat={c} f={f} armR={140 + Math.sin(f / 3 + i) * 25} arm={10} />)}
        </CamG></Svg>
        {f < tQ && <><Shade /><Header /><Big lines={['Manda pro', 'AMIGO 📲']} f={f} at={0} size={120} /></>}
        {f >= tQ && <>
          <AbsoluteFill style={{background: 'rgba(10,12,16,0.6)'}} />
          <div style={{position: 'absolute', top: 290, left: 60, right: 60, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 70, color: '#fff', letterSpacing: -2}}>Na obra, você ia de...</div>
          {[['A', 'BRANCO ⚪', '#F4F4F0', '#111', 0], ['B', 'AZUL 🔵', HC.blue, '#fff', 8]].map(([l, t, bg, c, d]) => {
            const s = pop(f, tQ + (d as number), fps, 9);
            return <div key={l as string} style={{position: 'absolute', top: 440 + (d as number) * 25, left: 110, right: 110, display: 'flex', alignItems: 'center', gap: 26, background: bg as string, color: c as string, border: `6px solid ${K.yellow}`, borderRadius: 30, padding: '22px 36px', scale: String(s), fontFamily: 'InterD', fontWeight: 900, fontSize: 70}}>
              <span style={{background: '#111', color: K.yellow, borderRadius: 18, padding: '0 22px'}}>{l as string}</span>{t as string}</div>;
          })}
        </>}
      </AbsoluteFill>
      {f >= endStart && (
        <AbsoluteFill style={{opacity: end}}>
          <Bg />
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            {ROW.map((c, i) => <g key={i} transform={`translate(${220 + i * 160},${290 + Math.sin(f / 6 + i) * 8}) scale(0.9)`}><Helmet c={c} /></g>)}
          </svg>
          <div style={{position: 'absolute', top: 360, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, translate: `0 ${(1 - end) * 60}px`}}>
            <div style={{width: 300, height: 300, borderRadius: 150, overflow: 'hidden', background: K.card, border: `10px solid ${K.yellow}`, boxShadow: '0 18px 40px rgba(0,0,0,0.5)'}}><Raphael mouth={mouthAt(f + Math.round(STARTS[6] * FPS))} blink={blinkAt(f + Math.round(STARTS[6] * FPS))} /></div>
            <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 62, color: K.text}}>{HANDLE}</div>
            <div style={{fontFamily: 'InterD', fontWeight: 800, fontSize: 36, color: K.grey, letterSpacing: 3}}>O MUNDO DA OBRA</div>
            <div style={{marginTop: 20, background: followed ? K.card : K.yellow, color: followed ? K.yellow : '#111', border: `5px solid ${K.yellow}`, fontFamily: 'InterD', fontWeight: 900, fontSize: 52, padding: '16px 80px', borderRadius: 999, scale: String(followed ? 0.94 + 0.06 * pop(f, tSe + 16, fps, 9) : 1)}}>{followed ? 'Seguindo ✓' : 'Seguir'}</div>
          </div>
          {f >= tAte - 2 && (
            <div style={{position: 'absolute', top: 960, left: 0, right: 0, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 96, color: K.yellow, letterSpacing: -3, scale: String(pop(f, tAte - 2, fps, 9))}}>Até o próximo!</div>
          )}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#000', opacity: fadeOut}} />
    </SceneIn>
  );
};

const SCENES = [S0, S1, S2, S3, S4, S5, S6];
const Main: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: K.bg}}>
      {SCENES.map((S, i) => (
        <Sequence key={i} from={Math.round(STARTS[i] * fps)} durationInFrames={Math.round(DURS[i] * fps)}>
          <S />
          {i > 0 && <Flash />}
        </Sequence>
      ))}
      <Captions />
      <AvatarCorner />
      <Progress />
      <Audio src={staticFile('voice_obra-02-capacete-cores.wav')} />
    </AbsoluteFill>
  );
};

const CapaObra02: React.FC = () => (
  <AbsoluteFill style={{background: K.bg}}>
    <Bg />
    <Svg>
      <CamG s={1.0} x={0} y={170} cx={540} cy={1000}>
        <Site /><Ground />
        {ROW.map((c, i) => <Worker key={i} x={140 + i * 200} y={1180} s={0.8} hat={c} f={0} drop={i === 2 ? 160 : 0} hatRot={i === 2 ? -14 : 0} glow={0.5} armR={i === 2 ? 150 : 10} />)}
      </CamG>
    </Svg>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,22,26,0.85) 0%, rgba(20,22,26,0.35) 40%, rgba(20,22,26,0) 52%)'}} />
    <div style={{position: 'absolute', top: 290, left: 130, right: 80, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <div style={{background: K.yellow, color: '#111', fontFamily: 'InterD', fontWeight: 800, fontSize: 32, letterSpacing: 5, padding: '12px 26px', borderRadius: 999}}>MUNDO DA OBRA</div>
      <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 40, color: K.yellow, letterSpacing: 2}}>#02</div>
    </div>
    <div style={{position: 'absolute', top: 385, left: 130, right: 60, fontFamily: 'InterD', fontWeight: 900, fontSize: 104, color: K.text, letterSpacing: -5, lineHeight: 0.98, textShadow: '0 8px 30px rgba(0,0,0,0.8)'}}>
      Por que cada<br />capacete tem<br />
      <span style={{display: 'inline-block', background: K.yellow, color: '#111', padding: '2px 26px 10px', borderRadius: 18, rotate: '-3deg', boxShadow: '0 14px 36px rgba(0,0,0,0.35)', letterSpacing: -3, margin: '10px 0', textShadow: 'none'}}>uma COR?</span>
    </div>
    <div style={{position: 'absolute', top: 1560, left: 110, right: 110, display: 'flex', alignItems: 'center', gap: 20, background: 'rgba(20,22,26,0.85)', borderRadius: 100, padding: '14px 20px'}}>
      <div style={{width: 150, height: 150, borderRadius: 75, overflow: 'hidden', background: K.card, border: `7px solid ${K.yellow}`, flexShrink: 0}}><Raphael mouth={0} blink={0} /></div>
      <div>
        <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 44, color: K.text, textShadow: '0 4px 16px #000'}}>{HANDLE}</div>
        <div style={{fontFamily: 'InterD', fontWeight: 600, fontSize: 30, color: K.grey}}>Engenheiro civil explica</div>
      </div>
    </div>
  </AbsoluteFill>
);
export const Root: React.FC = () => (
  <>
    <Composition id="Capacete" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="CapaObra02" component={CapaObra02} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
