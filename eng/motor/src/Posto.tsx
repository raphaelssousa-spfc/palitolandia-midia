import React from 'react';
import {
  AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing, random,
} from 'remotion';
import {loadFont} from '@remotion/fonts';
import timing from './timing_pavimentacao-18-posto-concreto.json';
import mouthData from './mouth_pavimentacao-18-posto-concreto.json';
import {Raphael} from './Raphael';

loadFont({family: 'InterD', url: staticFile('InterDisplay-Black.otf'), weight: '900'});
loadFont({family: 'InterD', url: staticFile('InterDisplay-ExtraBold.otf'), weight: '800'});
loadFont({family: 'InterD', url: staticFile('Inter-SemiBold.otf'), weight: '600'});

const FPS = 30;
const DURS: number[] = timing.durs.map((d: number, i: number) => (i === timing.durs.length - 1 ? d - 1 : d));
const STARTS = DURS.map((_, i) => DURS.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = Math.round(DURS.reduce((a, b) => a + b, 0) * FPS);
const HANDLE = '@eng.raphaelserra';
const SERIES = 'PAVIMENTAÇÃO · 18';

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
const LEVELS = [0.85, 0.7, 0.7, 0.4, 0.12, 0.95, 0.95, 0.95];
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
      <div style={{fontFamily: 'InterD', fontWeight: 800, fontSize: 24, color: K.grey, letterSpacing: 4, whiteSpace: 'nowrap'}}>PISO</div>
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
const END_FRAME = Math.round(STARTS[7] * FPS) + wt(7, 'comenta') - 4;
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

// ---------- posto: helpers ----------
const Skrr: React.FC<{f: number; at: number; x: number; y: number; text?: string; size?: number; col?: string}> = ({f, at, x, y, text = 'SKRRR!', size = 120, col = K.red}) => {
  if (f < at) return null;
  return <div style={{position: 'absolute', left: x, top: y, fontFamily: 'InterD', fontWeight: 900, fontSize: size, color: col, letterSpacing: -2, scale: String(pop(f, at, 30, 8)), translate: shk(f, 12), textShadow: '0 8px 0 #111', whiteSpace: 'nowrap', rotate: '-4deg'}}>{text}</div>;
};
const CONC = '#B9B6AE', CONC2 = '#A19E96', FUEL = '#E8B23A';
// cobertura + bomba (vista lateral, chão em y=1000)
const Canopy: React.FC = () => (
  <g>
    <rect x={-300} y={330} width={1700} height={70} fill="#E63946" stroke="#111" strokeWidth={6} />
    <rect x={-300} y={400} width={1700} height={22} fill="#F4F4F0" stroke="#111" strokeWidth={4} />
    {[100, 980].map((x) => <rect key={x} x={x} y={422} width={46} height={578} fill="#D9D9D4" stroke="#111" strokeWidth={5} />)}
  </g>
);
const Pump: React.FC<{x: number; f: number; hose?: number}> = ({x, f, hose = 1}) => (
  <g transform={`translate(${x},0)`}>
    <rect x={-70} y={985} width={140} height={22} fill="#777" stroke="#111" strokeWidth={4} />
    <rect x={-60} y={690} width={120} height={295} rx={14} fill="#F4F4F0" stroke="#111" strokeWidth={6} />
    <rect x={-60} y={690} width={120} height={60} rx={14} fill="#E63946" stroke="#111" strokeWidth={6} />
    <rect x={-42} y={775} width={84} height={50} rx={6} fill="#10301C" stroke="#111" strokeWidth={4} />
    <text x={0} y={812} textAnchor="middle" fontFamily="InterD" fontWeight={900} fontSize={30} fill="#3DDC84">{(f * 0.37 % 99).toFixed(2)}</text>
    {hose > 0 && <path d={`M60 760 Q 130 ${880 + Math.sin(f / 9) * 10} 150 900`} stroke="#111" strokeWidth={12} fill="none" />}
    {hose > 0 && <g transform="translate(150,900) rotate(25)"><rect x={-14} y={-10} width={50} height={26} rx={6} fill="#222" /><rect x={30} y={-2} width={34} height={10} fill="#555" /></g>}
  </g>
);
// gotas de combustível caindo do bico até o chão
const FuelDrops: React.FC<{f: number; x: number; y0: number; n?: number; col?: string; speed?: number}> = ({f, x, y0, n = 3, col = FUEL, speed = 22}) => (
  <g>{new Array(n).fill(0).map((_, i) => {
    const per = Math.max(10, Math.round((1000 - y0) / speed)), p = ((f + i * Math.round(per / n)) % per) / per;
    const y = y0 + p * (1000 - y0);
    return <path key={i} d={`M${x} ${y - 16} Q${x + 10} ${y} ${x} ${y + 8} Q${x - 10} ${y} ${x} ${y - 16} Z`} fill={col} stroke="#111" strokeWidth={2} />;
  })}</g>
);
const Stain: React.FC<{x: number; r: number; col?: string; o?: number}> = ({x, r, col = '#2A1A08', o = 0.85}) => r > 0 ? <ellipse cx={x} cy={1002} rx={r} ry={r * 0.12 + 3} fill={col} opacity={o} /> : null;
// laje em corte (vista lateral)
const Slab: React.FC<{x0: number; x1: number; kind: 'conc' | 'asph'; hole?: number; hx?: number}> = ({x0, x1, kind, hole = 0, hx = 0}) => (
  <g>
    <rect x={x0} y={1000} width={x1 - x0} height={120} fill={kind === 'conc' ? CONC : K.asph} stroke="#111" strokeWidth={5} />
    {kind === 'conc' && new Array(Math.round((x1 - x0) / 40)).fill(0).map((_, i) => <circle key={i} cx={x0 + 20 + i * 40 + random('cc' + i) * 10} cy={1030 + random('cd' + i) * 70} r={3 + random('ce' + i) * 3} fill={CONC2} />)}
    {kind === 'asph' && new Array(Math.round((x1 - x0) / 30)).fill(0).map((_, i) => <circle key={i} cx={x0 + 15 + i * 30} cy={1030 + random('ad' + i) * 70} r={4 + random('ae' + i) * 5} fill={K.asphS} />)}
    {hole > 0 && <path d={`M${hx - 150 * hole} 998 Q${hx} ${1000 + 150 * hole} ${hx + 150 * hole} 998 Z`} fill={K.hole} stroke="#111" strokeWidth={4} />}
    <rect x={x0} y={1120} width={x1 - x0} height={140} fill={K.base} stroke="#111" strokeWidth={4} />
  </g>
);
// "macro": pedras + cola preta (camada de asfalto aumentada)
const STONES = new Array(26).fill(0).map((_, i) => ({x: 150 + (i % 7) * 125 + (Math.floor(i / 7) % 2) * 60 + random('mx' + i) * 30, y: 700 + Math.floor(i / 7) * 120 + random('my' + i) * 30, r: 44 + random('mr' + i) * 16, c: ['#8F8A80', '#A8A39A', '#7D786F'][i % 3]}));
const Macro: React.FC<{glue: number; drop?: number; loose?: number; f: number; wet?: number}> = ({glue, drop = 1, loose = 0, f, wet = 0}) => (
  <g>
    <rect x={90} y={630} width={900} height={530} rx={30} fill="#6A6E76" stroke={K.yellow} strokeWidth={8} />
    <rect x={110} y={650} width={860} height={490} rx={20} fill="#0A0A0A" opacity={glue} />
    {wet > 0 && <rect x={110} y={650} width={860} height={490} rx={20} fill={FUEL} opacity={0.28 * wet} />}
    {STONES.map((s, i) => {
      const d = interpolate(drop, [i / 30, i / 30 + 0.2], [0, 1], clamp);
      const lx = loose * (random('lx' + i) - 0.5) * 300, ly = -loose * (120 + random('ly' + i) * 250) + loose * loose * 200;
      return <g key={i} transform={`translate(${s.x + lx},${s.y - (1 - d) * 500 + ly}) rotate(${loose * (random('lr' + i) - 0.5) * 120 + f * loose})`} opacity={d}>
        <path d={`M${-s.r} 0 Q${-s.r} ${-s.r} 0 ${-s.r * 0.9} Q${s.r} ${-s.r} ${s.r * 0.95} 0 Q${s.r} ${s.r * 0.9} 0 ${s.r * 0.85} Q${-s.r} ${s.r} ${-s.r} 0 Z`} fill={s.c} stroke="#111" strokeWidth={4} />
      </g>;
    })}
    {glue > 0.3 && <rect x={110} y={650} width={860} height={490} rx={20} fill="none" stroke="#fff" strokeOpacity={0.15} strokeWidth={4} />}
  </g>
);

// ---------- cenas ----------
const S0: React.FC = () => {
  const f = useCurrentFrame();
  const tC = wt(0, 'concreto') - 3, tA = wt(0, 'asfalto') - 3;
  const cx = interpolate(f, [0, 40], [-250, 330], {...clamp, easing: Easing.out(Easing.quad)});
  return (
    <SceneIn>
      <Bg />
      <Sfx at={0} src="car.wav" vol={0.5} />
      <Sfx at={tC} src="pop.wav" vol={0.5} />
      <Sfx at={tA} src="whoosh.wav" vol={0.5} />
      <Svg>
        <CamG s={1.05 + f * 0.003} x={0} y={60} cx={540} cy={900}>
          <Canopy />
          <Slab x0={-300} x1={900} kind="conc" />
          <Slab x0={900} x1={1500} kind="asph" />
          {f >= tC && <rect x={-300} y={994} width={1200} height={130} fill="none" stroke={K.green} strokeWidth={10} opacity={0.5 + 0.5 * Math.sin(f / 4)} />}
          {f >= tA && <rect x={900} y={994} width={600} height={130} fill="none" stroke={K.red} strokeWidth={10} opacity={0.5 + 0.5 * Math.sin(f / 4)} />}
          <Pump x={620} f={f} />
          <Stain x={775} r={Math.min(60, f * 1.2)} />
          <FuelDrops f={f} x={770} y0={915} n={3} />
          <SideCar x={cx} y={1000} f={f < 40 ? f : 40} />
        </CamG>
      </Svg>
      <Shade /><Header />
      <Big lines={['Por que', 'CONCRETO?']} f={f} at={0} size={122} />
      <Pill text="E NÃO ASFALTO?" f={f} at={tA} x={140} y={1100} bg={K.red} color="#fff" size={64} rot={-3} />
    </SceneIn>
  );
};
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const tG = wt(1, 'gasolina') - 3, tD = wt(1, 'diesel') - 3, tO = wt(1, 'oleo') - 3;
  const z = interpolate(f, [0, 12], [1.3, 1.9], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)});
  return (
    <SceneIn>
      <Bg />
      {[tG, tD, tO].map((t, i) => <Sfx key={i} at={t} src="pop.wav" vol={0.5} />)}
      <Svg>
        <CamG s={z} x={-120} y={-60} cx={720} cy={960}>
          <Slab x0={-300} x1={1500} kind="conc" />
          <Pump x={620} f={f} />
          <Stain x={775} r={30 + f * 0.6} col={FUEL} o={0.6} />
          <Stain x={700} r={f >= tO ? 25 + (f - tO) * 0.8 : 0} />
          <FuelDrops f={f} x={770} y0={915} n={4} />
          {f >= tD && <FuelDrops f={f + 5} x={790} y0={915} n={3} col="#C9A227" />}
          {f >= tO && <FuelDrops f={f + 9} x={700} y0={700} n={2} col="#2A1A08" speed={30} />}
        </CamG>
      </Svg>
      <Header />
      <Pill text="GASOLINA" f={f} at={tG} x={130} y={320} bg={FUEL} size={70} rot={-3} />
      <Pill text="DIESEL" f={f} at={tD} x={470} y={440} bg="#C9A227" size={68} rot={2} />
      <Pill text="ÓLEO" f={f} at={tO} x={200} y={560} bg="#2A1A08" color="#fff" size={68} rot={-2} />
    </SceneIn>
  );
};
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const tP = wt(2, 'pedra') - 3, tC = wt(2, 'cola') - 3, tPe = wt(2, 'petroleo') - 3;
  const drop = interpolate(f, [tP, tP + 25], [0, 1], clamp);
  const glue = interpolate(f, [tC, tC + 12], [0, 1], clamp);
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tP} src="thud.wav" vol={0.45} /><Sfx at={tP + 10} src="thud.wav" vol={0.35} />
      <Sfx at={tC} src="whoosh.wav" vol={0.5} />
      <Sfx at={tPe} src="pop.wav" vol={0.5} />
      <Svg>
        <CamG s={1 + f * 0.0015} cx={540} cy={890}><Macro glue={glue} drop={drop} f={f} /></CamG>
        {f >= tPe && <g transform={`translate(860,${560 + Math.sin(f / 6) * 8})`}>
          <rect x={-60} y={-90} width={120} height={160} rx={18} fill="#111" stroke={K.yellow} strokeWidth={6} />
          <rect x={-30} y={-115} width={60} height={30} rx={6} fill="#333" stroke={K.yellow} strokeWidth={4} />
          <text x={0} y={10} textAnchor="middle" fontFamily="InterD" fontWeight={900} fontSize={34} fill={K.yellow}>OIL</text>
        </g>}
      </Svg>
      <Header />
      <Pill text="PEDRA" f={f} at={tP} x={130} y={320} bg="#A8A39A" size={70} rot={-3} />
      <Pill text="+ COLA PRETA" f={f} at={tC} x={130} y={440} bg="#111" color={K.yellow} size={66} rot={2} />
      <Pill text="DE PETRÓLEO" f={f} at={tPe} x={160} y={1080} bg={K.yellow} size={62} rot={-2} />
    </SceneIn>
  );
};
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tDi = wt(3, 'dissolve') - 3, tA = wt(3, 'agua') - 3, tAc = wt(3, 'acucar') - 3;
  const wet = interpolate(f, [0, tDi + 10], [0.2, 1], clamp);
  const glue = interpolate(f, [tDi, tDi + 40], [1, 0.25], clamp);
  const sugar = interpolate(f, [tAc - 4, tAc + 25], [1, 0.1], clamp);
  return (
    <SceneIn>
      <Bg />
      <Sfx at={0} src="pop.wav" vol={0.4} /><Sfx at={8} src="pop.wav" vol={0.35} />
      <Sfx at={tDi} src="whoosh.wav" vol={0.55} />
      <Sfx at={tAc} src="pop.wav" vol={0.5} />
      <Svg>
        <CamG s={1.05} cx={540} cy={890}><Macro glue={glue} f={f} wet={wet} /></CamG>
        {new Array(6).fill(0).map((_, i) => { const p = ((f + i * 7) % 28) / 28; return <path key={i} transform={`translate(${200 + i * 130},${600 + p * 420})`} d="M0 -22 Q14 0 0 10 Q-14 0 0 -22 Z" fill={FUEL} stroke="#111" strokeWidth={3} opacity={1 - p * 0.4} />; })}
        {f >= tA && <g transform={`translate(830,${470}) scale(${pop(f, tA, fps, 10)})`}>
          <path d="M-90 -110 L90 -110 L70 110 L-70 110 Z" fill="#CFEAFF" opacity={0.5} stroke="#fff" strokeWidth={6} />
          <rect x={-78} y={-50} width={156} height={150} fill="#5FA8D8" opacity={0.6} />
          <rect x={-30 * sugar} y={40 - 60 * sugar} width={60 * sugar} height={60 * sugar} rx={6} fill="#fff" stroke="#999" strokeWidth={3} transform={`rotate(${f * 2},0,${40 - 30 * sugar})`} />
          {f >= tAc && new Array(8).fill(0).map((_, i) => <circle key={i} cx={-50 + i * 14} cy={60 - ((f + i * 6) % 30) * 3} r={4} fill="#fff" opacity={0.8} />)}
        </g>}
      </Svg>
      <Header />
      <Pill text="GASOLINA DISSOLVE" f={f} at={tDi} x={110} y={320} bg={FUEL} size={64} rot={-3} />
      <Pill text="IGUAL AÇÚCAR 🍬" f={f} at={tAc} x={150} y={1080} bg="#fff" size={62} rot={2} />
    </SceneIn>
  );
};
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const tS = wt(4, 'solta') - 3, tA = wt(4, 'amolece') - 3, tB = wt(4, 'buraco') - 3;
  const hole = interpolate(f, [tA, tB + 6], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const cx = interpolate(f, [tB - 4, tB + 10], [-200, 700], clamp);
  const bump = f >= tB + 8 && f < tB + 20 ? 1 : 0;
  return (
    <SceneIn>
      <AbsoluteFill style={{translate: bump ? shk(f, 22) : '0px 0px'}}>
        <Bg />
        <Sfx at={tS} src="pop.wav" vol={0.5} /><Sfx at={tS + 5} src="pop.wav" vol={0.45} /><Sfx at={tS + 10} src="pop.wav" vol={0.4} />
        <Sfx at={tA} src="whoosh.wav" vol={0.45} />
        <Sfx at={tB + 8} src="thud.wav" vol={0.7} />
        <Svg>
          <CamG s={1.35} x={-60} y={-80} cx={600} cy={980}>
            <Slab x0={-300} x1={1500} kind="asph" hole={hole} hx={780} />
            <Pump x={560} f={f} />
            <Stain x={780} r={120 - hole * 40} col={FUEL} o={0.45} />
            {f >= tS && new Array(12).fill(0).map((_, i) => { const p = Math.min(1, (f - tS - i) / 22); if (p < 0) return null; return <circle key={i} cx={700 + i * 14 + p * (random('sp' + i) - 0.5) * 360} cy={1000 - Math.sin(p * Math.PI) * (80 + random('sh' + i) * 90) + p * 10} r={9 + random('sr' + i) * 7} fill="#8F8A80" stroke="#111" strokeWidth={3} />; })}
            <g transform={`translate(0,${bump ? 40 : 0}) rotate(${bump ? 6 : 0},${cx},1000)`}><SideCar x={cx} y={1000} f={f} /></g>
          </CamG>
        </Svg>
        <Header />
        <Pill text="PEDRA SOLTA" f={f} at={tS} x={130} y={320} bg="#A8A39A" size={66} rot={-3} />
        <Pill text="AMOLECE" f={f} at={tA} x={460} y={440} bg={K.amber} size={66} rot={2} />
        <Skrr f={f} at={tB} x={200} y={1060} text="BURACO!" size={110} />
      </AbsoluteFill>
    </SceneIn>
  );
};
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tC = wt(5, 'concreto') - 3, tF = wt(5, 'firme') - 3;
  const cam = useCam(5, 1);
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tC} src="whoosh.wav" vol={0.5} />
      <Sfx at={tF} src="cash.wav" vol={0.35} />
      {[10, 30, 50, 70].map((t) => <Sfx key={t} at={t} src="tick.wav" vol={0.3} />)}
      <Stage cam={{...cam, s: Math.min(cam.s, 1.25)}} s={1.1}>
        <Canopy />
        <Slab x0={-300} x1={1500} kind="conc" />
        <Pump x={560} f={f} />
        <FuelDrops f={f} x={710} y0={900} n={4} />
        {new Array(4).fill(0).map((_, i) => { const p = ((f + i * 7) % 28) / 28; return <circle key={i} cx={710 + (i - 1.5) * 40 * p} cy={995 - Math.sin(p * Math.PI) * 40} r={6} fill={FUEL} opacity={1 - p} />; })}
      </Stage>
      <Header />
      <Pill text="CONCRETO" f={f} at={tC} x={130} y={320} bg={CONC} size={72} rot={-3} />
      {f >= tF && <div style={{position: 'absolute', left: 150, top: 1080, display: 'flex', alignItems: 'center', gap: 20, scale: String(pop(f, tF, fps, 9))}}><Check ok size={100} /><span style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 76, color: K.green}}>FIRME</span></div>}
    </SceneIn>
  );
};
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tCa = wt(6, 'canaleta') - 3, tCx = wt(6, 'caixa') - 3, tS = wt(6, 'separa') - 3;
  const flow = f >= tCa ? (f - tCa) : -1;
  const sep = interpolate(f, [tS, tS + 20], [0, 1], clamp);
  const z = interpolate(f, [0, tCx, tCx + 10], [1, 1, 1.15], clamp);
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tCa} src="whoosh.wav" vol={0.5} />
      <Sfx at={tCx} src="pop.wav" vol={0.5} />
      <Sfx at={tS} src="cash.wav" vol={0.3} />
      <Svg>
        <CamG s={z} x={-115} cx={540} cy={800}>
          {/* vista de cima: piso de concreto com canaleta em volta */}
          <rect x={140} y={360} width={620} height={700} fill={CONC} stroke="#111" strokeWidth={6} />
          {new Array(6).fill(0).map((_, i) => <line key={i} x1={140} y1={360 + i * 117} x2={760} y2={360 + i * 117} stroke={CONC2} strokeWidth={3} />)}
          {[[330, 560], [570, 860]].map(([x, y], i) => <g key={i}><rect x={x - 40} y={y - 60} width={80} height={120} rx={10} fill="#F4F4F0" stroke="#111" strokeWidth={5} /><rect x={x - 40} y={y - 60} width={80} height={30} rx={8} fill="#E63946" /><ellipse cx={x + 70} cy={y + 20} rx={40} ry={26} fill={FUEL} opacity={0.6} /></g>)}
          {/* canaleta */}
          <path d="M120 340 L780 340 L780 1080 L120 1080 Z" fill="none" stroke="#2B2E33" strokeWidth={36} />
          <path d="M120 340 L780 340 L780 1080 L120 1080 Z" fill="none" stroke="#777" strokeWidth={36} strokeDasharray="6 14" />
          {flow >= 0 && new Array(14).fill(0).map((_, i) => {
            const p = (((flow * 0.012) + i / 14) % 1);
            const L = 2 * (660 + 740), d = p * L;
            const pt: P2 = d < 660 ? [120 + d, 340] : d < 1400 ? [780, 340 + (d - 660)] : d < 2060 ? [780 - (d - 1400), 1080] : [120, 1080 - (d - 2060)];
            return <circle key={i} cx={pt[0]} cy={pt[1]} r={17} fill={FUEL} stroke="#111" strokeWidth={3} />;
          })}
          {/* caixa separadora */}
          {f >= tCx && <g transform={`translate(890,1080) scale(${pop(f, tCx, fps, 10)})`}>
            <line x1={-110} y1={0} x2={-60} y2={0} stroke="#2B2E33" strokeWidth={30} />
            <rect x={-60} y={-110} width={190} height={230} rx={12} fill="#1C1E22" stroke={K.yellow} strokeWidth={7} />
            <rect x={-50} y={-100 + 60 * (1 - sep)} width={170} height={60} fill={FUEL} opacity={0.4 + 0.6 * sep} />
            <rect x={-50} y={-40} width={170} height={150} fill="#4F8FC9" opacity={0.85} />
            {sep > 0.5 && <text x={35} y={-55} textAnchor="middle" fontFamily="InterD" fontWeight={900} fontSize={30} fill="#111">ÓLEO</text>}
            {sep > 0.5 && <text x={35} y={50} textAnchor="middle" fontFamily="InterD" fontWeight={900} fontSize={30} fill="#fff">ÁGUA</text>}
          </g>}
        </CamG>
      </Svg>
      <Header />
      <Pill text="CANALETA" f={f} at={tCa} x={130} y={240} bg="#777" color="#fff" size={58} rot={-3} />
      <Pill text="ÁGUA ≠ ÓLEO" f={f} at={tS} x={150} y={1130} bg={K.yellow} size={62} rot={2} />
    </SceneIn>
  );
};
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tQ = wt(7, 'no') - 6, tSe = wt(7, 'segue'), tAte = wt(7, 'ate');
  const endStart = wt(7, 'comenta') - 4;
  const end = spring({frame: f - endStart, fps, config: {damping: 200}});
  const total = Math.round(DURS[7] * fps);
  const fadeOut = interpolate(f, [total - 18, total], [0, 1], clamp);
  const followed = f >= tSe + 12;
  return (
    <SceneIn>
      <Sfx at={tQ} src="pop.wav" vol={0.45} />
      <Sfx at={tQ + 8} src="pop.wav" vol={0.45} />
      <Sfx at={endStart} src="whoosh.wav" vol={0.45} />
      <Sfx at={tSe + 12} src="pop.wav" vol={0.5} />
      <Sfx at={tAte} src="cash.wav" vol={0.3} />
      <AbsoluteFill style={{opacity: 1 - end}}>
        <Bg />
        <Svg><CamG s={1.0 + f * 0.002} x={0} y={60} cx={540} cy={900}><Canopy /><Slab x0={-300} x1={1500} kind="conc" /><Pump x={620} f={f} /><FuelDrops f={f} x={770} y0={915} n={3} /><SideCar x={((f * 12) % 1500) - 300} y={1000} f={f} /></CamG></Svg>
        {f < tQ && <><Shade /><Header /><Big lines={['Manda pra', 'quem trabalha', 'EM POSTO ⛽']} f={f} at={0} size={100} /></>}
        {f >= tQ && <>
          <AbsoluteFill style={{background: 'rgba(10,12,16,0.65)'}} />
          <div style={{position: 'absolute', top: 300, left: 60, right: 60, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 64, color: '#fff', letterSpacing: -2}}>No posto da sua rua?</div>
          {[['A', 'CONCRETO', K.yellow, '#111', 0], ['B', 'ASFALTO', K.card, '#fff', 8]].map(([l, t, bg, c, d]) => {
            const s = pop(f, tQ + (d as number), fps, 9);
            return <div key={l as string} style={{position: 'absolute', top: 450 + (d as number) * 25, left: 130, right: 130, display: 'flex', alignItems: 'center', gap: 26, background: bg as string, color: c as string, border: `6px solid ${K.yellow}`, borderRadius: 30, padding: '22px 36px', scale: String(s), fontFamily: 'InterD', fontWeight: 900, fontSize: 70}}>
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
            <div style={{width: 300, height: 300, borderRadius: 150, overflow: 'hidden', background: K.card, border: `10px solid ${K.yellow}`, boxShadow: '0 18px 40px rgba(0,0,0,0.5)'}}><Raphael mouth={mouthAt(f + Math.round(STARTS[7] * FPS))} blink={blinkAt(f + Math.round(STARTS[7] * FPS))} /></div>
            <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 62, color: K.text}}>{HANDLE}</div>
            <div style={{fontFamily: 'InterD', fontWeight: 800, fontSize: 36, color: K.grey, letterSpacing: 3}}>ENGENHARIA DE ESTRADA</div>
            <div style={{marginTop: 20, background: followed ? K.card : K.yellow, color: followed ? K.yellow : '#111', border: `5px solid ${K.yellow}`, fontFamily: 'InterD', fontWeight: 900, fontSize: 52, padding: '16px 80px', borderRadius: 999, scale: String(followed ? 0.94 + 0.06 * pop(f, tSe + 12, fps, 9) : 1)}}>{followed ? 'Seguindo ✓' : 'Seguir'}</div>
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

const SCENES = [S0, S1, S2, S3, S4, S5, S6, S7];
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
      <Audio src={staticFile('voice_pavimentacao-18-posto-concreto.wav')} />
    </AbsoluteFill>
  );
};

const CapaPave18: React.FC = () => (
  <AbsoluteFill style={{background: K.bg}}>
    <Bg />
    <Svg>
      <CamG s={1.25} x={-40} y={200} cx={540} cy={950}>
        <Canopy />
        <Slab x0={-300} x1={1500} kind="asph" hole={1} hx={800} />
        <Pump x={580} f={30} />
        <Stain x={800} r={90} col={FUEL} o={0.45} />
        <FuelDrops f={7} x={730} y0={915} n={3} />
        {new Array(8).fill(0).map((_, i) => <circle key={i} cx={720 + i * 25} cy={930 - (i % 3) * 40} r={12} fill="#8F8A80" stroke="#111" strokeWidth={3} />)}
      </CamG>
    </Svg>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,22,26,0.9) 0%, rgba(20,22,26,0.5) 40%, rgba(20,22,26,0) 55%)'}} />
    <div style={{position: 'absolute', top: 290, left: 130, right: 80, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <div style={{background: K.yellow, color: '#111', fontFamily: 'InterD', fontWeight: 800, fontSize: 32, letterSpacing: 5, padding: '12px 26px', borderRadius: 999}}>PAVIMENTAÇÃO</div>
      <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 40, color: K.yellow, letterSpacing: 2}}>#18</div>
    </div>
    <div style={{position: 'absolute', top: 385, left: 130, right: 60, fontFamily: 'InterD', fontWeight: 900, fontSize: 100, color: K.text, letterSpacing: -5, lineHeight: 0.98, textShadow: '0 8px 30px rgba(0,0,0,0.8)'}}>
      Por que o posto<br />não usa<br />
      <span style={{display: 'inline-block', background: K.yellow, color: '#111', padding: '2px 26px 10px', borderRadius: 18, rotate: '-3deg', boxShadow: '0 14px 36px rgba(0,0,0,0.35)', letterSpacing: -3, margin: '10px 0', textShadow: 'none'}}>ASFALTO?</span>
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
    <Composition id="Posto" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="CapaPave18" component={CapaPave18} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
