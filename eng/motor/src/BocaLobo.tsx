import React from 'react';
import {
  AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing, random,
} from 'remotion';
import {loadFont} from '@remotion/fonts';
import timing from './timing_pavimentacao-13-boca-de-lobo.json';
import mouthData from './mouth_pavimentacao-13-boca-de-lobo.json';
import {Raphael} from './Raphael';

loadFont({family: 'InterD', url: staticFile('InterDisplay-Black.otf'), weight: '900'});
loadFont({family: 'InterD', url: staticFile('InterDisplay-ExtraBold.otf'), weight: '800'});
loadFont({family: 'InterD', url: staticFile('Inter-SemiBold.otf'), weight: '600'});

const FPS = 30;
const DURS: number[] = timing.durs;
const STARTS = DURS.map((_, i) => DURS.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = Math.round(DURS.reduce((a, b) => a + b, 0) * FPS);
const HANDLE = '@eng.raphaelserra';
const SERIES = 'PAVIMENTAÇÃO · 13';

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
const LEVELS = [0.08, 0.45, 0.65, 0.8, 0.95, 0.35, 0.06, 0.95, 0.95];
const Meter: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let sc = 0;
  for (let i = 0; i < STARTS.length; i++) if (t >= STARTS[i]) sc = i;
  const enter = Math.round(STARTS[sc] * fps) + (sc === 8 ? 40 : 10);
  const p = spring({frame: f - enter, fps, config: {damping: 16, stiffness: 110}});
  const prev = sc > 0 ? LEVELS[sc - 1] : 1;
  const w = prev + (LEVELS[sc] - prev) * p;
  const col = w > 0.66 ? K.green : w > 0.35 ? K.amber : K.red;
  return (
    <div style={{position: 'absolute', top: 165, left: 120, right: 80, display: 'flex', alignItems: 'center', gap: 18}}>
      <div style={{fontFamily: 'InterD', fontWeight: 800, fontSize: 24, color: K.grey, letterSpacing: 4, whiteSpace: 'nowrap'}}>RUA SEQUINHA</div>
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

const Tire: React.FC<{f: number; lift: number}> = ({f, lift}) => {
  const wob = lift * Math.sin(f / 3) * 5;
  return (
    <g transform={`translate(0,${-lift * 38}) rotate(${wob})`}>
      <path d="M-230 -200 Q-230 -330 0 -330 Q230 -330 230 -200 L230 -150 L190 -150 Q190 -290 0 -290 Q-190 -290 -190 -150 L-230 -150 Z" fill="#E63946" stroke="#111" strokeWidth={6} />
      <circle cx={0} cy={-150} r={150} fill="#1B1C1F" stroke="#111" strokeWidth={6} />
      <g transform={`translate(0,-150) rotate(${f * 14})`}>
        {new Array(16).fill(0).map((_, i) => <rect key={i} x={-8} y={-150} width={16} height={22} fill="#3A3D42" transform={`rotate(${i * 22.5})`} />)}
        <circle r={78} fill="#B9BDC2" stroke="#111" strokeWidth={5} />
        {new Array(5).fill(0).map((_, i) => <rect key={i} x={-9} y={-70} width={18} height={56} rx={6} fill="#8A9097" transform={`rotate(${i * 72})`} />)}
        <circle r={20} fill="#555" stroke="#111" strokeWidth={4} />
      </g>
    </g>
  );
};
const MOUTH: number[] = mouthData as number[];
const mouthAt = (g: number) => MOUTH[Math.max(0, Math.min(MOUTH.length - 1, g))] ?? 0;
const blinkAt = (g: number) => {
  const period = 96, k = Math.floor(g / period), start = k * period + Math.floor(random('bl' + k) * 50);
  const d = g - start;
  return d >= 0 && d < 5 ? [0.5, 1, 1, 0.5, 0.1][d] : 0;
};
const END_FRAME = Math.round(STARTS[8] * FPS) + wt(8, 'comenta') - 4;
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
// ---------- mistura asfáltica em close ----------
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

// ---------- desenho: rua em corte ----------
const W = {water: '#3FA2E8', waterD: '#1F6FB0', conc: '#B9B6AE', concD: '#8C8981', side: '#B5B0A6', dark: '#121417', soil: '#6E4A31'};
const roadY = (x: number) => 780 + 20 * Math.min(1, Math.max(0, x / 700));
const GAL = {cx: 380, cy: 1060, r: 105};
type Trash = {x: number; y: number; k: number; rot: number};
const TRASH: Trash[] = [
  {x: 712, y: 800, k: 0, rot: -20}, {x: 745, y: 798, k: 1, rot: 10}, {x: 760, y: 790, k: 2, rot: 40}, {x: 726, y: 784, k: 2, rot: -50},
  {x: 690, y: 792, k: 3, rot: 15}, {x: 740, y: 776, k: 1, rot: -15}, {x: 705, y: 774, k: 2, rot: 80}, {x: 765, y: 770, k: 0, rot: 70},
];
const TrashItem: React.FC<{t: Trash; s?: number}> = ({t, s = 1}) => (
  <g transform={`translate(${t.x},${t.y}) rotate(${t.rot}) scale(${s})`}>
    {t.k === 0 && <><rect x={-28} y={-10} width={56} height={20} rx={8} fill="#3DDC84" stroke="#111" strokeWidth={3} opacity={0.9} /><rect x={26} y={-5} width={10} height={10} fill="#E63946" stroke="#111" strokeWidth={2} /></>}
    {t.k === 1 && <path d="M-26 -14 Q-10 -26 8 -16 Q30 -18 26 4 Q30 20 6 16 Q-14 24 -26 10 Q-36 -2 -26 -14 Z" fill="#F2F2F2" stroke="#111" strokeWidth={3} />}
    {t.k === 2 && <path d="M-24 0 Q0 -18 24 0 Q0 18 -24 0 Z" fill="#7BB342" stroke="#2E4A14" strokeWidth={3} />}
    {t.k === 3 && <rect x={-20} y={-14} width={40} height={28} rx={3} fill="#D9A441" stroke="#111" strokeWidth={3} />}
  </g>
);
const SideCar: React.FC<{x: number; f: number; color?: string; bob?: number}> = ({x, f, color = '#E63946', bob = 0}) => {
  const y = roadY(x) - 2 + Math.sin(f / 5) * bob;
  return (
    <g transform={`translate(${x},${y}) rotate(${Math.sin(f / 7) * bob})`}>
      <path d="M-120 -30 L-110 -62 L-60 -66 L-30 -110 L60 -110 L95 -66 L125 -58 L130 -30 Z" fill={color} stroke="#111" strokeWidth={5} strokeLinejoin="round" />
      <path d="M-22 -100 L-48 -68 L5 -68 L5 -100 Z M18 -100 L18 -68 L82 -68 L55 -100 Z" fill="#BFE3FF" stroke="#111" strokeWidth={3} />
      {[-70, 75].map((wx) => <g key={wx} transform={`translate(${wx},-28) rotate(${f * 18})`}><circle r={28} fill="#1B1C1F" stroke="#111" strokeWidth={4} /><circle r={12} fill="#B9BDC2" /><rect x={-3} y={-12} width={6} height={24} fill="#555" /></g>)}
    </g>
  );
};
type SecP = {f: number; sheet?: number; gutter?: number; fall?: number; gal?: number; flood?: number | null; trash?: number; trashT?: number; carX?: number | null; carBob?: number; rain?: number; house?: boolean};
const Section: React.FC<SecP> = ({f, sheet = 0, gutter = 0, fall = 0, gal = 0, flood = null, trash = 0, trashT = 0, carX = null, carBob = 0, rain = 0, house = true}) => {
  const fl = flood ?? 9999;
  const wave = (y: number, amp = 6) => {
    let d = `M-200 ${y}`;
    for (let x = -200; x <= 1280; x += 40) d += ` L${x} ${y + Math.sin(x / 50 + f / 4) * amp}`;
    return d + ' L1280 1010 L-200 1010 Z';
  };
  return (
    <g>
      {/* solo */}
      <rect x={-300} y={790} width={1700} height={500} fill={W.soil} />
      {new Array(40).fill(0).map((_, i) => <circle key={i} cx={-200 + random('sx' + i) * 1500} cy={880 + random('sy' + i) * 360} r={3 + random('sr' + i) * 5} fill="#5A3B27" />)}
      {/* casa */}
      {house && <g>
        <rect x={880} y={560} width={260} height={180} fill="#D8C3A0" stroke="#111" strokeWidth={5} />
        <path d="M860 565 L1010 455 L1160 565 Z" fill="#B5462E" stroke="#111" strokeWidth={5} strokeLinejoin="round" />
        <rect x={920} y={630} width={64} height={110} fill="#7A4A2A" stroke="#111" strokeWidth={4} />
        <rect x={1010} y={600} width={70} height={60} fill="#BFE3FF" stroke="#111" strokeWidth={4} />
      </g>}
      {/* calçada */}
      <rect x={800} y={740} width={600} height={30} fill={W.side} stroke="#111" strokeWidth={4} />
      {/* base e asfalto */}
      <polygon points="-300,805 700,830 700,860 -300,840" fill={K.base} stroke="#111" strokeWidth={3} />
      <polygon points="-300,775 700,800 700,830 -300,805" fill={K.asph} stroke="#111" strokeWidth={4} />
      {/* caixa da boca de lobo */}
      <rect x={696} y={812} width={108} height={188} fill={W.concD} stroke="#111" strokeWidth={4} />
      <rect x={710} y={818} width={80} height={168} fill={W.dark} />
      {/* tubo até a galeria */}
      <polygon points="712,946 470,1012 470,1062 712,992" fill={W.concD} stroke="#111" strokeWidth={4} />
      <polygon points="712,954 470,1020 470,1054 712,984" fill={W.dark} />
      {/* galeria */}
      <circle cx={GAL.cx} cy={GAL.cy} r={GAL.r + 18} fill={W.conc} stroke="#111" strokeWidth={5} />
      <circle cx={GAL.cx} cy={GAL.cy} r={GAL.r} fill={W.dark} />
      <clipPath id="galc"><circle cx={GAL.cx} cy={GAL.cy} r={GAL.r} /></clipPath>
      {gal > 0 && <g clipPath="url(#galc)">
        <rect x={GAL.cx - GAL.r} y={GAL.cy + GAL.r - gal * 1.3 * GAL.r} width={GAL.r * 2} height={GAL.r * 2} fill={W.water} />
        {new Array(6).fill(0).map((_, i) => <circle key={i} cx={GAL.cx - GAL.r + ((i * 40 + f * 5) % (GAL.r * 2))} cy={GAL.cy + GAL.r - gal * 0.6 * GAL.r} r={6} fill="#fff" opacity={0.6} />)}
      </g>}
      {/* água descendo: caixa e tubo */}
      {fall > 0 && <g opacity={fall}>
        <path d={`M732 818 Q${745 + Math.sin(f / 2) * 6} 880 738 950 L762 950 Q${758 + Math.sin(f / 2 + 1) * 6} 880 768 818 Z`} fill={W.water} />
        <rect x={710} y={950} width={80} height={36} fill={W.water} />
        <polygon points="712,962 470,1028 470,1054 712,984" fill={W.water} />
        {new Array(5).fill(0).map((_, i) => { const p = ((f * 0.04 + i / 5) % 1); return <circle key={i} cx={712 - p * 242} cy={973 + p * 66} r={5} fill="#fff" opacity={0.7} />; })}
      </g>}
      {/* meio-fio e grade */}
      <rect x={770} y={740} width={34} height={74} fill={W.conc} stroke="#111" strokeWidth={4} />
      <rect x={700} y={806} width={70} height={10} fill="#2A2D31" stroke="#111" strokeWidth={3} />
      {new Array(6).fill(0).map((_, i) => <rect key={i} x={704 + i * 11} y={806} width={5} height={10} fill="#6B7078" />)}
      {/* lâmina d'água no asfalto */}
      {sheet > 0 && <g opacity={sheet}>
        <polygon points="-300,769 700,794 700,800 -300,775" fill={W.water} />
        {new Array(9).fill(0).map((_, i) => { const x = ((i * 120 + f * 9) % 1000) - 300; return <rect key={i} x={x} y={roadY(Math.max(0, x)) - 14} width={50} height={6} rx={3} fill="#CFEAFF" opacity={0.85} />; })}
      </g>}
      {gutter > 0 && <path d={`M690 ${806 - gutter * 18} Q735 ${800 - gutter * 22 + Math.sin(f / 3) * 3} 770 ${806 - gutter * 18} L770 806 L690 806 Z`} fill={W.water} />}
      {/* lixo */}
      {TRASH.map((t, i) => {
        const th = i / TRASH.length;
        if (trash <= th) return null;
        const p = Math.min(1, (trash - th) * TRASH.length);
        const yy = interpolate(p, [0, 1], [t.y - 220, t.y], {easing: Easing.bezier(0.5, 0, 0.75, 0)});
        const away = trashT > 0 ? {x: t.x + trashT * (300 + i * 40), y: yy - trashT * (500 + i * 30)} : {x: t.x, y: yy};
        return <TrashItem key={i} t={{...t, x: away.x, y: away.y, rot: t.rot + trashT * 200}} s={1.25} />;
      })}
      {carX !== null && <SideCar x={carX} f={f} bob={carBob} />}
      {/* enchente */}
      {flood !== null && <path d={wave(fl)} fill={W.water} opacity={0.72} />}
      {rain > 0 && new Array(50).fill(0).map((_, i) => {
        const x = -200 + random('qx' + i) * 1500, y0 = 300 + ((random('qy' + i) * 600 + f * 40) % 520);
        return <line key={i} x1={x} y1={y0} x2={x - 8} y2={y0 + 36} stroke="#9FD3F7" strokeWidth={4} strokeLinecap="round" opacity={0.7 * rain} />;
      })}
    </g>
  );
};
// ---------- desenho: rua vista de cima ----------
const GR = {y: 860, h: 120};
const TopStreet: React.FC<{f: number; water?: number; swirl?: number; leaf?: number; carY?: number | null; splash?: number}> = ({f, water = 0, swirl = 0, leaf = -1, carY = null, splash = 0}) => (
  <g>
    <rect x={-200} y={-200} width={920} height={2400} fill={K.asph} />
    {new Array(80).fill(0).map((_, i) => <circle key={i} cx={-200 + random('tx' + i) * 900} cy={random('ty' + i) * 1900} r={2 + random('tr' + i) * 3} fill={K.asphS} />)}
    {new Array(14).fill(0).map((_, i) => <rect key={i} x={300} y={((i * 170 + f * 5) % 2380) - 200} width={18} height={90} rx={4} fill={K.yellow} />)}
    <rect x={690} y={-200} width={50} height={2400} fill="#8A8F96" />
    <rect x={740} y={-200} width={34} height={2400} fill="#D2D2D2" stroke="#111" strokeWidth={4} />
    <rect x={774} y={-200} width={700} height={2400} fill={W.side} />
    {new Array(16).fill(0).map((_, i) => <line key={i} x1={774} y1={i * 130} x2={1400} y2={i * 130} stroke="#9C978E" strokeWidth={3} />)}
    {water > 0 && <g opacity={water}>
      <rect x={692} y={-200} width={46} height={GR.y + 200} fill={W.water} />
      {new Array(18).fill(0).map((_, i) => { const y = ((i * 70 + f * 10) % (GR.y + 200)) - 200; return <path key={i} d={`M700 ${y} L715 ${y + 14} L730 ${y}`} stroke="#E6F5FF" strokeWidth={4} fill="none" />; })}
    </g>}
    {/* grade */}
    <rect x={688} y={GR.y} width={54} height={GR.h} fill={W.dark} stroke="#111" strokeWidth={4} />
    {new Array(7).fill(0).map((_, i) => <rect key={i} x={692} y={GR.y + 6 + i * 16} width={46} height={7} fill="#6B7078" />)}
    {swirl > 0 && <g transform={`translate(715,${GR.y + 10}) rotate(${f * 12})`} opacity={swirl}>
      {[0, 120, 240].map((a) => <path key={a} d="M0 -34 A34 34 0 0 1 30 16" stroke="#E6F5FF" strokeWidth={6} fill="none" transform={`rotate(${a})`} strokeLinecap="round" />)}
    </g>}
    {leaf >= 0 && <g transform={`translate(715,${interpolate(leaf, [0, 1], [200, GR.y + 20])}) rotate(${f * 6})`}><path d="M-22 0 Q0 -16 22 0 Q0 16 -22 0 Z" fill="#7BB342" stroke="#2E4A14" strokeWidth={3} /></g>}
    {splash > 0 && new Array(12).fill(0).map((_, i) => {
      const per = 18, ph = ((f + i * 7) % per) / per;
      const x = random('px' + i + Math.floor((f + i * 7) / per)) * 640, y = 300 + random('py' + i + Math.floor((f + i * 7) / per)) * 900;
      return <circle key={i} cx={x} cy={y} r={6 + ph * 30} stroke="#9FD3F7" strokeWidth={4} fill="none" opacity={(1 - ph) * splash} />;
    })}
    {carY !== null && <g transform={`translate(470,${carY})`}>
      <rect x={-70} y={-130} width={140} height={260} rx={40} fill="#E63946" stroke="#111" strokeWidth={5} />
      <rect x={-52} y={-90} width={104} height={50} rx={12} fill="#BFE3FF" stroke="#111" strokeWidth={3} />
      <rect x={-52} y={50} width={104} height={40} rx={12} fill="#BFE3FF" stroke="#111" strokeWidth={3} />
    </g>}
  </g>
);
const Stage: React.FC<{cam: {s: number; x: number; y: number}; s?: number; children: React.ReactNode}> = ({cam, s = 1, children}) => (
  <Svg><CamG s={s * cam.s} x={cam.x} y={cam.y} cx={540} cy={850}>{children}</CamG></Svg>
);
const Wave: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => (
  <g transform={`translate(${x},${y})`}>{[0, 22, 44].map((d) => <path key={d} d={`M-60 ${d} Q-30 ${d - 14 + Math.sin(f / 4) * 4} 0 ${d} T60 ${d}`} stroke={W.water} strokeWidth={8} fill="none" strokeLinecap="round" />)}</g>
);

// ---------- cenas ----------
const S0: React.FC = () => {
  const f = useCurrentFrame();
  const total = Math.round(DURS[0] * FPS);
  const lvl = interpolate(f, [0, total], [800, 700], clamp);
  const s = interpolate(f, [0, total], [1.0, 1.12], clamp);
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={0} src="rain.wav" vol={0.45} />
      <Sfx at={4} src="car.wav" vol={0.4} />
      <Sfx at={wt(0, 'rio') - 2} src="whoosh.wav" vol={0.45} />
      <Stage cam={{s, x: 0, y: 40}}>
        <Section f={f} flood={lvl} trash={1} carX={-120 + f * 9} carBob={3} rain={1} />
        {new Array(10).fill(0).map((_, i) => { const p = ((f + i * 4) % 20) / 20; const cx = -120 + f * 9 - 120; return <circle key={i} cx={cx - p * 60} cy={lvl - 10 - Math.sin(p * Math.PI) * (40 + i * 6)} r={8} fill="#CFEAFF" opacity={1 - p} />; })}
      </Stage>
      <Big lines={['Por que a rua', 'VIRA RIO?']} f={f} at={0} size={116} />
    </SceneIn>
  );
};
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const cam = useCam(1, 1);
  const tN = wt(1, 'nao') - 3, tE = wt(1, 'escorre') - 3, tC = wt(1, 'canto') - 3;
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={0} src="rain.wav" vol={0.35} />
      <Sfx at={tN} src="pop.wav" vol={0.5} />
      <Sfx at={tE} src="whoosh.wav" vol={0.45} />
      <Stage cam={cam}>
        <Section f={f} rain={1} sheet={ease(f, tE, tE + 12)} gutter={ease(f, tC, tC + 15) * 0.6} house={false} />
        {f < tE && new Array(8).fill(0).map((_, i) => { const per = 14, ph = ((f + i * 5) % per) / per; const x = 40 + i * 80; return <ellipse key={i} cx={x} cy={roadY(x) - 4} rx={8 + ph * 34} ry={3 + ph * 8} stroke="#9FD3F7" strokeWidth={4} fill="none" opacity={1 - ph} />; })}
        {[0, 1, 2].map((i) => <Arrow key={i} x={120 + i * 200} y={roadY(120 + i * 200) - 60} dir={1} f={f} at={tE + i * 4} col={W.water} />)}
      </Stage>
      <Pill text="NÃO INFILTRA" f={f} at={tN} x={130} y={300} bg={K.red} color="#fff" size={64} rot={-3} />
      <Pill text="ESCORRE →" f={f} at={tE} x={480} y={420} bg={W.water} color="#fff" size={58} rot={2} />
    </SceneIn>
  );
};
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const cam = useCam(2, 2);
  const tS = wt(2, 'sarjeta') - 3, tL = wt(2, 'ladeira') - 3;
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tS} src="pop.wav" vol={0.5} />
      <Sfx at={tL} src="whoosh.wav" vol={0.45} />
      <Sfx at={0} src="rain.wav" vol={0.3} />
      <Stage cam={cam} s={1.05}>
        <TopStreet f={f} water={ease(f, 0, 12)} splash={1} leaf={interpolate(f, [tL - 10, tL + 40], [0, 0.85], clamp)} carY={1300 - f * 9} />
      </Stage>
      <Header />
      <Pill text="MEIO-FIO" f={f} at={6} x={560} y={430} bg="#fff" size={44} rot={4} />
      <Pill text="SARJETA" f={f} at={tS} x={330} y={520} bg={K.yellow} size={66} rot={-3} />
      <Pill text="LADEIRA ↓" f={f} at={tL} x={330} y={660} bg={W.water} color="#fff" size={56} rot={2} />
    </SceneIn>
  );
};
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const cam = useCam(3, 3);
  const tB = wt(3, 'boca') - 3, tG = wt(3, 'aquela') - 3;
  const cut = f >= tG;
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tB} src="pop.wav" vol={0.5} />
      <Sfx at={tG} src="whoosh.wav" vol={0.45} />
      <Sfx at={tG + 6} src="rain.wav" vol={0.3} />
      {!cut && <Stage cam={{s: 1 + ease(f, 0, tB + 10) * 0.7, x: -ease(f, 0, tB + 10) * 260, y: -ease(f, 0, tB + 10) * 170}}>
        <TopStreet f={f} water={1} swirl={ease(f, tB - 6, tB + 6)} splash={0.6} />
      </Stage>}
      {cut && <Stage cam={{s: 1.6 + (f - tG) * 0.004, x: -240, y: 60}}>
        <Section f={f} sheet={1} gutter={0.7} fall={ease(f, tG, tG + 10)} rain={1} house={false} />
      </Stage>}
      {cut && <><CutFlash cuts={[tG]} /></>}
      <Header />
      <Pill text="BOCA DE LOBO" f={f} at={tB} x={140} y={340} bg={K.yellow} size={74} rot={-3} />
      {cut && <Pill text="GRADE" f={f} at={tG + 4} x={560} y={480} bg="#fff" size={56} rot={3} />}
    </SceneIn>
  );
};
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const tG = wt(4, 'galeria') - 3, tC = wt(4, 'cano') - 3, tR = wt(4, 'rio') - 3;
  const pan = ease(f, 0, tG + 6);
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={0} src="whoosh.wav" vol={0.4} />
      <Sfx at={tG} src="pop.wav" vol={0.5} />
      <Sfx at={tC} src="thud.wav" vol={0.4} />
      <Sfx at={tR} src="rain.wav" vol={0.35} />
      <Stage cam={{s: 1.1 + pan * 0.15 + ease(f, tC, tC + 10) * 0.15, x: 60 + pan * 60, y: -pan * 160}}>
        <Section f={f} sheet={1} gutter={0.6} fall={1} gal={0.2 + ease(f, tG, tR + 20) * 0.45} house={false} />
        <Arrow x={250} y={GAL.cy} dir={-1} f={f} at={tR} col={W.water} />
        {f >= tR && <Wave x={110} y={GAL.cy - 20} f={f} />}
      </Stage>
      <Pill text="GALERIA" f={f} at={tG} x={130} y={330} bg={K.yellow} size={74} rot={-3} />
      <Pill text="CANO ENORME" f={f} at={tC} x={430} y={460} bg="#fff" size={52} rot={3} />
      <Pill text="→ RIO" f={f} at={tR} x={140} y={580} bg={W.water} color="#fff" size={64} rot={-2} />
    </SceneIn>
  );
};
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const tB = wt(5, 'boca') - 3, tL = wt(5, 'lixo') - 6, tN = wt(5, 'nao') - 3;
  const tr = interpolate(f, [tL, tL + 30], [0, 1], clamp);
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={0} src="whoosh.wav" vol={0.4} />
      {[0, 5, 10, 15, 20, 25].map((d) => <Sfx key={d} at={tL + d} src="pop.wav" vol={0.35} />)}
      <Sfx at={tN} src="thud.wav" vol={0.55} />
      <Stage cam={{s: 1.7 + ease(f, 0, 60) * 0.25, x: -260, y: 80}}>
        <Section f={f} sheet={1} gutter={0.6 + ease(f, tN - 10, tN + 25) * 1.6} fall={1 - tr} trash={tr} rain={1} house={false} />
        <XMark f={f} at={tN} cx={735} cy={860} r={60} w={18} />
      </Stage>
      <Pill text="LIXO" f={f} at={tL} x={150} y={340} bg={K.red} color="#fff" size={80} rot={-4} />
      <Pill text="+ FOLHA" f={f} at={tL + 10} x={470} y={350} bg="#7BB342" color="#111" size={64} rot={3} />
      <Pill text="ENTUPIU!" f={f} at={tN} x={300} y={520} bg={K.yellow} size={76} rot={-2} />
    </SceneIn>
  );
};
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const tS = wt(6, 'sobe') - 3, tCa = wt(6, 'calcada') - 3, tCr = wt(6, 'carro') - 3, tH = wt(6, 'casa') - 3;
  const lvl = interpolate(f, [tS, tCa, tH + 10], [790, 735, 680], clamp);
  const cam = tH > f ? (tCr > f ? {s: 1.05, x: -60, y: 40} : {s: 1.25, x: 120, y: 30}) : {s: 1.3, x: -260, y: 60};
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={0} src="rain.wav" vol={0.45} />
      <Sfx at={tS} src="whoosh.wav" vol={0.4} />
      <Sfx at={tCa} src="pop.wav" vol={0.45} /><Sfx at={tCr} src="pop.wav" vol={0.45} /><Sfx at={tH} src="thud.wav" vol={0.5} />
      <Stage cam={cam}>
        <Section f={f} flood={lvl} trash={1} carX={260} carBob={4 * ease(f, tCr - 10, tCr)} rain={1} />
      </Stage>
      <CutFlash cuts={[tCr, tH]} />
      <Big lines={['A ÁGUA', 'SOBE!']} accent={W.water} f={f} at={tS} size={110} />
      <Pill text="CALÇADA" f={f} at={tCa} x={620} y={520} bg="#fff" size={48} rot={3} />
      <Pill text="CARRO" f={f} at={tCr} x={180} y={540} bg={K.red} color="#fff" size={52} rot={-3} />
      <Pill text="CASA" f={f} at={tH} x={640} y={640} bg={K.yellow} size={60} rot={-2} />
    </SceneIn>
  );
};
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const t2 = wt(7, 'boca', 0) - 3;
  const clean = f >= t2;
  const out = ease(f, t2, t2 + 18);
  const lvl = clean ? interpolate(f, [t2 + 6, t2 + 40], [700, 820], clamp) : 700;
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={0} src="thud.wav" vol={0.5} />
      <Sfx at={t2} src="whoosh.wav" vol={0.5} />
      <Sfx at={t2 + 12} src="cash.wav" vol={0.35} />
      <Stage cam={{s: 1.15, x: -80, y: 40}}>
        <Section f={f} flood={lvl < 815 ? lvl : null} trash={1} trashT={out} carX={260} carBob={clean ? 0 : 3} rain={clean ? 1 - out : 1} sheet={clean ? 1 : 0} fall={clean ? out : 0} gutter={clean ? 0.6 : 0} gal={clean ? 0.3 + out * 0.3 : 0.9} />
      </Stage>
      <CutFlash cuts={[t2]} />
      {!clean && <Big lines={['LIXO =', 'ENCHENTE']} accent={K.red} f={f} at={0} size={116} />}
      {clean && <Big lines={['LIMPA =', 'RUA SECA']} accent={K.green} f={f} at={t2} size={116} />}
      {clean && <div style={{position: 'absolute', left: 820, top: 250, scale: String(pop(f, t2 + 12, 30, 9))}}><Check ok size={130} /></div>}
    </SceneIn>
  );
};
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tQ = wt(8, 'na', 1) - 4, tSe = wt(8, 'segue'), tAte = wt(8, 'ate');
  const endStart = wt(8, 'comenta') - 4;
  const end = spring({frame: f - endStart, fps, config: {damping: 200}});
  const total = Math.round(DURS[8] * fps);
  const fadeOut = interpolate(f, [total - 18, total], [0, 1], clamp);
  const followed = f >= tSe + 16;
  return (
    <SceneIn>
      <Sfx at={tQ} src="pop.wav" vol={0.45} />
      <Sfx at={tQ + 8} src="pop.wav" vol={0.45} />
      <Sfx at={endStart} src="whoosh.wav" vol={0.45} />
      <Sfx at={tSe + 16} src="pop.wav" vol={0.5} />
      <Sfx at={tAte} src="cash.wav" vol={0.3} />
      <AbsoluteFill style={{opacity: 1 - end}}>
        {f < tQ && <>
          <Bg /><Header />
          <Stage cam={{s: 1.0, x: 0, y: 60}}><Section f={f} sheet={1} gutter={0.6} fall={1} gal={0.4} carX={-100 + 7 * f} /></Stage>
          <Big lines={['Curte e', 'MANDA']} f={f} at={0} size={120} />
        </>}
        {f >= tQ && <>
          <Bg />
          <Stage cam={{s: 1.0, x: 0, y: 200}}><Section f={f} flood={700} trash={1} rain={1} /></Stage>
          <AbsoluteFill style={{background: 'rgba(10,12,16,0.55)'}} />
          <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 70, color: '#fff', letterSpacing: -3}}>Na sua rua, quando chove…</div>
          {[['A', 'ALAGA', K.card, '#fff', 0], ['B', 'ESCOA', K.yellow, '#111', 8]].map(([l, t, bg, c, d]) => {
            const s = pop(f, tQ + (d as number), fps, 9);
            return <div key={l as string} style={{position: 'absolute', top: 470 + (d as number) * 25, left: 180, right: 180, display: 'flex', alignItems: 'center', gap: 26, background: bg as string, color: c as string, border: `6px solid ${K.yellow}`, borderRadius: 30, padding: '22px 36px', scale: String(s), fontFamily: 'InterD', fontWeight: 900, fontSize: 80}}>
              <span style={{background: '#111', color: K.yellow, borderRadius: 18, padding: '0 22px'}}>{l as string}</span>{t as string}</div>;
          })}
        </>}
      </AbsoluteFill>
      {f >= endStart && (
        <AbsoluteFill style={{opacity: end}}>
          <Bg />
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <ConeIcon x={150} y={940} s={1.1} />
            <ConeIcon x={930} y={940} s={1.1} />
          </svg>
          <div style={{position: 'absolute', top: 360, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, translate: `0 ${(1 - end) * 60}px`}}>
            <div style={{width: 300, height: 300, borderRadius: 150, overflow: 'hidden', background: K.card, border: `10px solid ${K.yellow}`, boxShadow: '0 18px 40px rgba(0,0,0,0.5)'}}><Raphael mouth={mouthAt(f + Math.round(STARTS[8] * FPS))} blink={blinkAt(f + Math.round(STARTS[8] * FPS))} /></div>
            <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 62, color: K.text}}>{HANDLE}</div>
            <div style={{fontFamily: 'InterD', fontWeight: 800, fontSize: 36, color: K.grey, letterSpacing: 3}}>ENGENHARIA DE ESTRADA</div>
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

const SCENES = [S0, S1, S2, S3, S4, S5, S6, S7, S8];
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
      <Meter />
      <Captions />
      <AvatarCorner />
      <Progress />
      <Audio src={staticFile('voice_pavimentacao-13-boca-de-lobo.wav')} />
    </AbsoluteFill>
  );
};

const CapaPave13: React.FC = () => (
  <AbsoluteFill style={{background: K.bg}}>
    <Bg />
    <Svg><CamG s={1.15} x={-40} y={170} cx={540} cy={850}>
      <Section f={12} flood={690} trash={1} carX={300} carBob={0} rain={1} />
    </CamG></Svg>
    <div style={{position: 'absolute', top: 290, left: 130, right: 80, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <div style={{background: K.yellow, color: '#111', fontFamily: 'InterD', fontWeight: 800, fontSize: 32, letterSpacing: 5, padding: '12px 26px', borderRadius: 999}}>PAVIMENTAÇÃO</div>
      <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 40, color: K.yellow, letterSpacing: 2}}>#13</div>
    </div>
    <div style={{position: 'absolute', top: 385, left: 130, right: 60, fontFamily: 'InterD', fontWeight: 900, fontSize: 118, color: K.text, letterSpacing: -5, lineHeight: 0.98, textShadow: '0 8px 30px rgba(0,0,0,0.8)'}}>
      Por que<br />a rua vira<br />
      <span style={{display: 'inline-block', background: '#3FA2E8', color: '#fff', padding: '2px 26px 10px', borderRadius: 18, rotate: '-3deg', boxShadow: '0 14px 36px rgba(0,0,0,0.35)', letterSpacing: -3, margin: '10px 0', textShadow: 'none'}}>rio?</span>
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
    <Composition id="BocaLobo" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="CapaPave13" component={CapaPave13} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
