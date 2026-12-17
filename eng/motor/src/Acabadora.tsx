import React from 'react';
import {
  AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing, random,
} from 'remotion';
import {loadFont} from '@remotion/fonts';
import timing from './timing_pavimentacao-19-acabadora.json';
import mouthData from './mouth_pavimentacao-19-acabadora.json';
import {Raphael} from './Raphael';

loadFont({family: 'InterD', url: staticFile('InterDisplay-Black.otf'), weight: '900'});
loadFont({family: 'InterD', url: staticFile('InterDisplay-ExtraBold.otf'), weight: '800'});
loadFont({family: 'InterD', url: staticFile('Inter-SemiBold.otf'), weight: '600'});

const FPS = 30;
const DURS: number[] = timing.durs.map((d: number, i: number) => (i === timing.durs.length - 1 ? d - 1 : d));
const STARTS = DURS.map((_, i) => DURS.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = Math.round(DURS.reduce((a, b) => a + b, 0) * FPS);
const HANDLE = '@eng.raphaelserra';
const SERIES = 'PAVIMENTAÇÃO · 19';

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
const LEVELS = [0.55, 0.6, 0.7, 0.8, 0.3, 0.75, 0.98, 0.98];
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
      <div style={{fontFamily: 'InterD', fontWeight: 800, fontSize: 24, color: K.grey, letterSpacing: 4, whiteSpace: 'nowrap'}}>NÍVEL</div>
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

// ---------- acabadora: helpers ----------
const Skrr: React.FC<{f: number; at: number; x: number; y: number; text?: string; size?: number; col?: string}> = ({f, at, x, y, text = 'SKRRR!', size = 120, col = K.red}) => {
  if (f < at) return null;
  return <div style={{position: 'absolute', left: x, top: y, fontFamily: 'InterD', fontWeight: 900, fontSize: size, color: col, letterSpacing: -2, scale: String(pop(f, at, 30, 8)), translate: shk(f, 12), textShadow: '0 8px 0 #111', whiteSpace: 'nowrap', rotate: '-4deg'}}>{text}</div>;
};
const PY = '#F2B705', PY2 = '#C99400', HOT = '#2B2622';
const bump = (x: number, amp: number) => amp * (Math.sin(x / 110) * 0.6 + Math.sin(x / 47 + 1) * 0.4);
const MAT = 954;
// base de brita (chão embaixo), com altos e baixos opcionais
const Ground: React.FC<{off: number; amp?: number}> = ({off, amp = 0}) => {
  const pts: P2[] = [];
  for (let x = -500; x <= 1700; x += 20) pts.push([x, 1000 - bump(x + off, amp)]);
  return (
    <g>
      <rect x={-500} y={1230} width={2200} height={300} fill={K.soil} stroke="#111" strokeWidth={4} />
      <polygon points={pl([...pts, [1700, 1230], [-500, 1230]])} fill={K.base} stroke="#111" strokeWidth={5} />
      {new Array(40).fill(0).map((_, i) => { const x = ((i * 61 - off) % 2200 + 2200) % 2200 - 500; return <circle key={i} cx={x} cy={1060 + random('gb' + i) * 150} r={5 + random('gr' + i) * 7} fill="#8F8A80" />; })}
    </g>
  );
};
// capa de asfalto já espalhada (atrás da máquina)
const Mat: React.FC<{x0: number; off: number; amp?: number; follow?: boolean; f: number; steam?: boolean}> = ({x0, off, amp = 0, follow = false, f, steam = true}) => {
  const top: P2[] = [], bot: P2[] = [];
  for (let x = x0; x <= 1700; x += 20) { const b = bump(x + off, amp); top.push([x, follow ? MAT - b : MAT]); bot.push([x, 1000 - b]); }
  return (
    <g>
      <polygon points={pl([...top, ...bot.reverse()])} fill={HOT} stroke="#111" strokeWidth={5} />
      <polyline points={pl(top)} stroke="#55504A" strokeWidth={5} fill="none" />
      {steam && new Array(7).fill(0).map((_, i) => { const p = ((f * 1.2 + i * 13) % 45) / 45; const x = x0 + 40 + i * 120; return <path key={i} d={`M${x} ${MAT - 10 - p * 120} q 14 -20 0 -40 q -14 -20 0 -40`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.35 * (1 - p)} strokeLinecap="round" />; })}
    </g>
  );
};
// vibroacabadora (vista lateral, frente pra esquerda)
const Paver: React.FC<{x: number; f: number; vib?: number; lift?: number; cut?: number; sensor?: boolean; beam?: number}> = ({x, f, vib = 0, lift = 0, cut = 0, sensor = false, beam = 0}) => {
  const sv = vib ? Math.sin(f * 2.2) * 2.5 * vib : 0;
  return (
    <g transform={`translate(${x},0)`}>
      {/* esteira de rodagem */}
      <rect x={-155} y={948} width={310} height={52} rx={26} fill="#1B1C1F" stroke="#111" strokeWidth={5} />
      {[-115, -38, 38, 115].map((wx) => <g key={wx} transform={`translate(${wx},974) rotate(${-f * 8})`}><circle r={20} fill="#555" stroke="#111" strokeWidth={4} /><rect x={-3} y={-18} width={6} height={36} fill="#222" /></g>)}
      {/* funil (silo) */}
      <path d="M-140 945 L-270 945 L-330 790 L-300 790 L-150 850 Z" fill={PY2} stroke="#111" strokeWidth={6} strokeLinejoin="round" />
      <path d={`M-290 815 Q-220 ${780 + Math.sin(f / 6) * 6} -160 850 L-160 940 L-260 940 Z`} fill={HOT} />
      {/* corpo */}
      <rect x={-145} y={800} width={300} height={150} rx={14} fill={PY} stroke="#111" strokeWidth={6} opacity={1 - cut * 0.75} />
      {cut > 0 && <g opacity={cut}>
        <rect x={-145} y={800} width={300} height={150} rx={14} fill="none" stroke="#111" strokeWidth={6} strokeDasharray="14 10" />
        <rect x={-260} y={915} width={420} height={18} fill="#444" stroke="#111" strokeWidth={4} />
        {new Array(9).fill(0).map((_, i) => { const p = ((f * 0.03 + i / 9) % 1); return <ellipse key={i} cx={-250 + p * 400} cy={905} rx={24} ry={14} fill={HOT} stroke="#000" strokeWidth={2} />; })}
      </g>}
      <rect x={-120} y={830} width={110} height={40} rx={8} fill="#111" opacity={1 - cut} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={20 + i * 30} y={918} width={18} height={26} fill="#111" opacity={1 - cut} />)}
      {/* cabine */}
      <rect x={-40} y={640} width={12} height={160} fill="#333" /><rect x={130} y={640} width={12} height={160} fill="#333" />
      <rect x={-70} y={622} width={230} height={24} rx={8} fill={PY} stroke="#111" strokeWidth={5} />
      <rect x={60} y={745} width={60} height={55} rx={8} fill="#333" />
      <circle cx={70} cy={712 + Math.sin(f / 9) * 2} r={22} fill="#E8B48A" stroke="#111" strokeWidth={4} />
      <path d="M48 704 Q70 680 92 704 Z" fill="#FF6B1A" stroke="#111" strokeWidth={3} />
      <rect x={52} y={734} width={36} height={40} rx={10} fill="#FF6B1A" stroke="#111" strokeWidth={4} />
      {/* escapamento */}
      <rect x={-110} y={700} width={18} height={100} fill="#444" stroke="#111" strokeWidth={4} />
      {new Array(4).fill(0).map((_, i) => { const p = ((f + i * 9) % 36) / 36; return <circle key={i} cx={-101 + p * 60} cy={690 - p * 140} r={14 + p * 26} fill="#777" opacity={0.5 * (1 - p)} />; })}
      {/* rosca */}
      <g transform={`translate(175,972) rotate(${f * 14})`}><circle r={24} fill="#888" stroke="#111" strokeWidth={4} /><path d="M-20 -8 L20 8 M-20 8 L20 -8" stroke="#111" strokeWidth={5} /></g>
      <path d={`M150 952 Q185 ${930 + Math.sin(f / 4) * 4} 210 952 Z`} fill={HOT} />
      {/* mesa */}
      <g transform={`translate(${sv},${-lift})`}>
        <line x1={-40} y1={880} x2={215} y2={925 + lift} stroke="#333" strokeWidth={14} />
        <rect x={210} y={898} width={160} height={56} rx={6} fill="#6A6E76" stroke="#111" strokeWidth={6} />
        <rect x={222} y={938} width={136} height={10} fill="#FF5A1F" opacity={0.6 + 0.4 * Math.sin(f / 3)} />
        <rect x={215} y={868} width={150} height={12} fill="#444" />
        <line x1={365} y1={868} x2={365} y2={820} stroke="#333" strokeWidth={6} /><line x1={300} y1={820} x2={365} y2={820} stroke="#333" strokeWidth={6} />
      </g>
      {/* sensor + braço */}
      {sensor && <g>
        <line x1={150} y1={840} x2={420} y2={840} stroke="#333" strokeWidth={10} />
        <rect x={395} y={840} width={50} height={46} rx={8} fill="#111" stroke={K.yellow} strokeWidth={4} />
        <circle cx={420} cy={862} r={7} fill={beam > 0 ? K.green : '#555'} />
        {beam > 0 && <path d={`M405 886 L435 886 L${420 + 18} 920 L${420 - 18} 920 Z`} fill={K.green} opacity={0.25 + 0.25 * Math.sin(f / 2)} />}
      </g>}
    </g>
  );
};
// estacas + fio-guia
const StringLine: React.FC<{off: number; o?: number}> = ({off, o = 1}) => (
  <g opacity={o}>
    {new Array(10).fill(0).map((_, i) => { const x = ((i * 260 - off) % 2600 + 2600) % 2600 - 500; return <g key={i}><rect x={x - 6} y={915} width={12} height={90} fill="#C08A4A" stroke="#111" strokeWidth={3} /><rect x={x - 8} y={930} width={16} height={10} fill="#FF4D4D" /></g>; })}
    <line x1={-500} y1={922} x2={1700} y2={922} stroke="#F4F4F0" strokeWidth={4} />
  </g>
);
// caminhão basculante despejando (traseira em x, voltado pra direita)
const Truck: React.FC<{x: number; f: number; tilt: number; sc?: number}> = ({x, f, tilt, sc = 0.85}) => (
  <g transform={`translate(${x},1003) scale(${sc}) translate(0,-1003)`}>
    <rect x={-360} y={915} width={360} height={30} fill="#333" stroke="#111" strokeWidth={4} />
    <g transform={`rotate(${tilt * 30},0,915)`}>
      <path d="M-330 780 L0 780 L-10 915 L-330 915 Z" fill="#FF6B1A" stroke="#111" strokeWidth={6} strokeLinejoin="round" />
      <path d="M-320 790 Q-160 740 -10 790 L-10 800 L-320 800 Z" fill={HOT} />
    </g>
    <rect x={-470} y={790} width={120} height={155} rx={18} fill="#E63946" stroke="#111" strokeWidth={6} />
    <rect x={-455} y={808} width={70} height={55} rx={8} fill="#BFE3FF" stroke="#111" strokeWidth={4} />
    {[-400, -230, -90].map((wx) => <g key={wx} transform={`translate(${wx},965) rotate(${f * 4})`}><circle r={38} fill="#1B1C1F" stroke="#111" strokeWidth={5} /><circle r={15} fill="#B9BDC2" /></g>)}
    {tilt > 0.4 && new Array(10).fill(0).map((_, i) => { const p = ((f * 1.5 + i * 7) % 30) / 30; return <circle key={i} cx={-5 + p * 25 + (random('tm' + i) - 0.5) * 30} cy={850 + p * 90} r={10 + random('tr' + i) * 8} fill={HOT} stroke="#000" strokeWidth={2} />; })}
  </g>
);
const Roller: React.FC<{x: number; f: number}> = ({x, f}) => (
  <g transform={`translate(${x},${Math.sin(f / 2) * 1.5})`}>
    {[-130, 130].map((wx) => <g key={wx} transform={`translate(${wx},${MAT - 62})`}><circle r={62} fill="#9AA0A8" stroke="#111" strokeWidth={6} /><line x1={-50} y1={0} x2={50} y2={0} stroke="#555" strokeWidth={6} transform={`rotate(${-f * 6})`} /></g>)}
    <rect x={-180} y={760} width={360} height={110} rx={16} fill={PY} stroke="#111" strokeWidth={6} />
    <rect x={-40} y={650} width={140} height={110} rx={10} fill="#BFE3FF" stroke="#111" strokeWidth={5} />
    <rect x={-60} y={635} width={180} height={20} rx={6} fill={PY} stroke="#111" strokeWidth={5} />
  </g>
);
const Ruler: React.FC<{x0: number; x1: number; y: number; f: number; at: number; ok?: boolean}> = ({x0, x1, y, f, at, ok = true}) => {
  if (f < at) return null;
  const p = ease(f, at, at + 14);
  return <g><line x1={x0} y1={y} x2={x0 + (x1 - x0) * p} y2={y} stroke={ok ? K.green : K.red} strokeWidth={8} strokeDasharray="22 12" /><circle cx={x0 + (x1 - x0) * p} cy={y} r={12} fill={ok ? K.green : K.red} /></g>;
};

// ---------- cenas ----------
const S0: React.FC = () => {
  const f = useCurrentFrame();
  const tR = wt(0, 'retinho') - 3;
  const off = f * 4;
  return (
    <SceneIn>
      <Bg />
      <Sfx at={0} src="truck.wav" vol={0.45} />
      <Sfx at={tR} src="pop.wav" vol={0.55} />
      <Svg>
        <CamG s={0.84 + f * 0.003} x={140} y={80} cx={540} cy={920}>
          <Ground off={off} />
          <Mat x0={540 + 210} off={off} f={f} />
          <Truck x={540 - 300} f={f} tilt={1} />
          <Paver x={540} f={f} vib={1} />
          <Ruler x0={760} x1={1300} y={MAT - 22} f={f} at={tR} />
        </CamG>
      </Svg>
      <Shade /><Header />
      <Big lines={['Como fica', 'tão RETINHO?']} f={f} at={0} size={118} />
    </SceneIn>
  );
};
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const tC = wt(1, 'caminhao') - 3, tM = wt(1, 'massa') - 3, tQ = wt(1, 'quente') - 3;
  const tilt = interpolate(f, [tC, tC + 25], [0.1, 1], clamp);
  const z = interpolate(f, [0, 14], [1.1, 1.55], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)});
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tC} src="truck.wav" vol={0.5} />
      <Sfx at={tM} src="thud.wav" vol={0.5} /><Sfx at={tM + 12} src="thud.wav" vol={0.4} />
      <Sfx at={tQ} src="whoosh.wav" vol={0.45} />
      <Svg>
        <CamG s={z} x={150} y={-40} cx={380} cy={900}>
          <Ground off={0} />
          <Mat x0={750} off={0} f={f} />
          <Truck x={250} f={0} tilt={tilt} />
          <Paver x={560} f={f} />
          {f >= tQ && new Array(5).fill(0).map((_, i) => { const p = ((f + i * 9) % 40) / 40; return <path key={i} d={`M${250 + i * 25} ${760 - p * 140} q 12 -18 0 -36 q -12 -18 0 -36`} stroke="#FF9F1C" strokeWidth={7} fill="none" opacity={0.7 * (1 - p)} strokeLinecap="round" />; })}
        </CamG>
      </Svg>
      <Header />
      <Pill text="CAMINHÃO" f={f} at={tC} x={130} y={320} bg="#E63946" color="#fff" size={68} rot={-3} />
      <Pill text="MASSA QUENTE 🔥" f={f} at={tM} x={150} y={1090} bg="#FF9F1C" size={64} rot={2} />
      <Pill text="~150 °C" f={f} at={tQ} x={560} y={440} bg="#111" color={K.yellow} size={62} rot={-2} />
    </SceneIn>
  );
};
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tE = wt(2, 'esteira') - 3, tR = wt(2, 'rosca') - 3, tL = wt(2, 'lados') - 3;
  const top = f >= tR;
  const cut = interpolate(f, [tE, tE + 10], [0, 1], clamp);
  const spread = interpolate(f, [tR, tL + 15], [0, 1], clamp);
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tE} src="whoosh.wav" vol={0.5} />
      <Sfx at={tR} src="whoosh.wav" vol={0.5} />
      <Sfx at={tL} src="pop.wav" vol={0.5} />
      {!top && <Svg>
        <CamG s={1.6} x={60} y={-60} cx={540} cy={900}>
          <Ground off={0} />
          <Mat x0={750} off={0} f={f} />
          <Paver x={540} f={f} cut={cut} />
          <Arrow x={430} y={860} dir={1} f={f} at={tE + 4} />
        </CamG>
      </Svg>}
      {top && <Svg>
        <g transform={`translate(540,800) scale(${0.9 + pop(f, tR, fps, 14) * 0.1})`}>
          {/* vista de cima: faixa da pista e a rosca dos dois lados */}
          <rect x={-470} y={-330} width={940} height={660} rx={20} fill={K.base} stroke="#111" strokeWidth={6} />
          <rect x={-470} y={40} width={940} height={290} fill={HOT} opacity={0.95} />
          <rect x={-470 * spread} y={-80} width={940 * spread + 1} height={120} fill={HOT} opacity={0.55} />
          {[-1, 1].map((d) => <g key={d}>
            <rect x={d < 0 ? -440 : 0} y={-30} width={440} height={20} fill="#555" />
            {new Array(11).fill(0).map((_, i) => { const xx = d * (((i * 40) + f * 4 * 0) % 440); return <path key={i} d={`M${xx + d * ((f * 6) % 40)} -55 l ${d * 18} 70`} stroke="#999" strokeWidth={10} strokeLinecap="round" />; })}
            {new Array(8).fill(0).map((_, i) => { const p = ((f * 0.03 + i / 8) % 1) * spread; return <ellipse key={i} cx={d * p * 430} cy={-20 + (random('ty' + i) - 0.5) * 50} rx={22} ry={16} fill={HOT} stroke="#000" strokeWidth={2} />; })}
          </g>)}
          <ellipse cx={0} cy={-20} rx={70} ry={50} fill={HOT} stroke="#000" strokeWidth={3} />
          <Arrow x={-150} y={-160} dir={-1} f={f} at={tL} />
          <Arrow x={150} y={-160} dir={1} f={f} at={tL} />
        </g>
      </Svg>}
      <Header />
      <Pill text="ESTEIRA ➜" f={f} at={tE} x={130} y={320} bg={K.yellow} size={68} rot={-3} />
      {top && <Pill text="ROSCA ⟷" f={f} at={tR} x={360} y={1080} bg="#9AA0A8" size={68} rot={2} />}
    </SceneIn>
  );
};
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const tM = wt(3, 'mesa') - 3, tP = wt(3, 'pesada') - 3, tV = wt(3, 'vibra') - 3, tA = wt(3, 'alisa') - 3;
  const z = interpolate(f, [0, 12], [1.4, 2.1], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const vib = f >= tV ? 1 : 0;
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tM} src="whoosh.wav" vol={0.5} />
      <Sfx at={tP} src="thud.wav" vol={0.55} />
      <Sfx at={tV} src="truck.wav" vol={0.4} />
      <Sfx at={tA} src="pop.wav" vol={0.5} />
      <Svg>
        <CamG s={z} x={-260} y={-120} cx={830} cy={950}>
          <Ground off={0} />
          <Mat x0={750} off={0} f={f} />
          {/* massa fofa e irregular na frente da mesa */}
          {new Array(9).fill(0).map((_, i) => <circle key={i} cx={700 + i * 7} cy={950 - random('lm' + i) * 30} r={14 + random('ln' + i) * 10} fill={HOT} stroke="#000" strokeWidth={2} />)}
          <Paver x={540} f={f} vib={vib} />
          {f >= tA && <rect x={920} y={MAT - 3} width={interpolate(f, [tA, tA + 20], [0, 500], clamp)} height={6} fill="#fff" opacity={0.6} />}
          {vib > 0 && [0, 1, 2].map((i) => <path key={i} d={`M${745 + i * 30} ${820 - ((f + i * 4) % 12)} l 10 -14 l -10 -14 l 10 -14`} stroke={K.yellow} strokeWidth={6} fill="none" />)}
        </CamG>
      </Svg>
      <Header />
      <Pill text="MESA" f={f} at={tM} x={130} y={320} bg="#6A6E76" color="#fff" size={72} rot={-3} />
      <Pill text="PESADA + QUENTE" f={f} at={tP} x={330} y={440} bg="#FF5A1F" color="#fff" size={58} rot={2} />
      <Skrr f={f} at={tV} x={150} y={1060} text="VRRRR" size={110} col={K.yellow} />
    </SceneIn>
  );
};
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const tA = wt(4, 'altos') - 3, tS = wt(4, 'sem') - 3, tO = wt(4, 'ondulado') - 3;
  const amp = interpolate(f, [tA - 6, tA + 10], [0, 40], clamp);
  const off = f * 4;
  const carX = interpolate(f, [tO - 4, tO + 40], [1500, 700], clamp);
  const cb = bump(carX + off, amp);
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tA} src="thud.wav" vol={0.5} />
      <Sfx at={tS} src="whoosh.wav" vol={0.45} />
      <Sfx at={tO} src="car.wav" vol={0.5} />
      <Sfx at={tO + 10} src="thud.wav" vol={0.45} /><Sfx at={tO + 20} src="thud.wav" vol={0.4} />
      <Svg>
        <CamG s={1.3} x={-120} y={-40} cx={760} cy={950}>
          <Ground off={off} amp={amp} />
          <Mat x0={750} off={off} amp={amp} follow={f >= tS} f={f} steam={false} />
          <Paver x={540} f={f} lift={f >= tS ? bump(750 + off, amp) : 0} />
          {f >= tO && <g transform={`rotate(${Math.sin((carX + off) / 60) * 5},${carX},${MAT})`}><SideCar x={carX} y={MAT - 30 - cb} f={f} /></g>}
          <Ruler x0={760} x1={1500} y={MAT - 40} f={f} at={tO} ok={false} />
        </CamG>
      </Svg>
      <Header />
      <Pill text="ALTOS E BAIXOS" f={f} at={tA} x={130} y={320} bg={K.amber} size={62} rot={-3} />
      <Skrr f={f} at={tO} x={170} y={1070} text="ONDULADO!" size={104} />
    </SceneIn>
  );
};
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const tSe = wt(5, 'sensor') - 3, tF = wt(5, 'fio') - 3;
  const off = f * 3;
  const z = interpolate(f, [tSe - 4, tSe + 10], [1.1, 1.9], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)});
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tSe} src="tick.wav" vol={0.5} /><Sfx at={tSe + 10} src="tick.wav" vol={0.4} />
      <Sfx at={tF} src="whoosh.wav" vol={0.5} />
      {[0, 20, 40, 60, 80].map((t) => <Sfx key={t} at={tF + t} src="tick.wav" vol={0.25} />)}
      <Svg>
        <CamG s={z} x={-200} y={-60} cx={960} cy={900}>
          <Ground off={off} amp={10} />
          <Mat x0={750} off={off} f={f} />
          <StringLine off={off} o={interpolate(f, [tF - 6, tF + 4], [0.25, 1], clamp)} />
          <Paver x={540} f={f} sensor beam={f >= tSe ? 1 : 0} />
        </CamG>
      </Svg>
      <Header />
      <Pill text="SENSOR 📡" f={f} at={tSe} x={130} y={320} bg={K.green} size={68} rot={-3} />
      <Pill text="FIO ESTICADO" f={f} at={tF} x={300} y={1080} bg="#F4F4F0" size={64} rot={2} />
    </SceneIn>
  );
};
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tSu = wt(6, 'subiu') - 3, tC = wt(6, 'corrige') - 3, tR = wt(6, 'rolo') - 3;
  const off = f * 4;
  const amp = 22;
  const lift = f >= tC ? 0 : bump(750 + off, amp);
  const rx = interpolate(f, [tR - 6, tR + 40], [1700, 1050], clamp);
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tSu} src="pop.wav" vol={0.5} />
      <Sfx at={tC} src="tick.wav" vol={0.5} /><Sfx at={tC + 6} src="cash.wav" vol={0.3} />
      <Sfx at={tR} src="truck.wav" vol={0.45} />
      <Svg>
        <CamG s={1.15} x={-80} y={0} cx={640} cy={950}>
          <Ground off={off} amp={amp} />
          <StringLine off={off} />
          <Mat x0={750} off={off} amp={amp} f={f} steam={false} />
          <Paver x={540} f={f} sensor beam={1} lift={lift} />
          {f >= tSu && f < tC + 20 && <g transform={`translate(760,${1040 - pop(f, tSu, fps, 9) * 30})`}><path d="M0 -60 L30 -10 L12 -10 L12 40 L-12 40 L-12 -10 L-30 -10 Z" fill={K.amber} stroke="#111" strokeWidth={4} /></g>}
          <Ruler x0={760} x1={1600} y={MAT - 30} f={f} at={tC} />
          {f >= tR - 6 && <Roller x={rx} f={f} />}
        </CamG>
      </Svg>
      <Header />
      <Pill text="SUBIU?" f={f} at={tSu} x={130} y={320} bg={K.amber} size={68} rot={-3} />
      {f >= tC && <div style={{position: 'absolute', left: 150, top: 440, display: 'flex', alignItems: 'center', gap: 20, scale: String(pop(f, tC, fps, 9))}}><Check ok size={90} /><span style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 68, color: K.green}}>CORRIGE NA HORA</span></div>}
      <Pill text="ROLO ✓" f={f} at={tR} x={500} y={1090} bg={K.yellow} size={62} rot={2} />
    </SceneIn>
  );
};
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tQ = wt(7, 'na') - 6, tSe = wt(7, 'segue'), tAte = wt(7, 'ate');
  const endStart = wt(7, 'comenta') - 4;
  const end = spring({frame: f - endStart, fps, config: {damping: 200}});
  const total = Math.round(DURS[7] * fps);
  const fadeOut = interpolate(f, [total - 18, total], [0, 1], clamp);
  const followed = f >= tSe + 12;
  const off = f * 4;
  return (
    <SceneIn>
      <Sfx at={tQ} src="pop.wav" vol={0.45} />
      <Sfx at={tQ + 8} src="pop.wav" vol={0.45} />
      <Sfx at={endStart} src="whoosh.wav" vol={0.45} />
      <Sfx at={tSe + 12} src="pop.wav" vol={0.5} />
      <Sfx at={tAte} src="cash.wav" vol={0.3} />
      <AbsoluteFill style={{opacity: 1 - end}}>
        <Bg />
        <Svg><CamG s={0.84 + f * 0.002} x={140} y={80} cx={540} cy={920}><Ground off={off} /><Mat x0={750} off={off} f={f} /><Truck x={240} f={f} tilt={1} /><Paver x={540} f={f} vib={1} /><SideCar x={((f * 10) % 1100) + 800} y={MAT - 30} f={f} /></CamG></Svg>
        {f < tQ && <><Shade /><Header /><Big lines={['Manda pro amigo', 'que acha que é', 'COM RODO 😂']} f={f} at={0} size={100} /></>}
        {f >= tQ && <>
          <AbsoluteFill style={{background: 'rgba(10,12,16,0.65)'}} />
          <div style={{position: 'absolute', top: 300, left: 60, right: 60, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 64, color: '#fff', letterSpacing: -2}}>Na sua rua é...</div>
          {[['A', 'RETINHO', K.yellow, '#111', 0], ['B', 'ONDULADO', K.card, '#fff', 8]].map(([l, t, bg, c, d]) => {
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
      <Audio src={staticFile('voice_pavimentacao-19-acabadora.wav')} />
    </AbsoluteFill>
  );
};

const CapaPave19: React.FC = () => (
  <AbsoluteFill style={{background: K.bg}}>
    <Bg />
    <Svg>
      <CamG s={0.95} x={150} y={240} cx={540} cy={950}>
        <Ground off={0} />
        <Mat x0={750} off={0} f={20} />
        <Truck x={240} f={0} tilt={1} />
        <Paver x={540} f={20} vib={1} />
        <line x1={760} y1={MAT - 22} x2={1400} y2={MAT - 22} stroke={K.green} strokeWidth={8} strokeDasharray="22 12" />
      </CamG>
    </Svg>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,22,26,0.9) 0%, rgba(20,22,26,0.5) 40%, rgba(20,22,26,0) 55%)'}} />
    <div style={{position: 'absolute', top: 290, left: 130, right: 80, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <div style={{background: K.yellow, color: '#111', fontFamily: 'InterD', fontWeight: 800, fontSize: 32, letterSpacing: 5, padding: '12px 26px', borderRadius: 999}}>PAVIMENTAÇÃO</div>
      <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 40, color: K.yellow, letterSpacing: 2}}>#19</div>
    </div>
    <div style={{position: 'absolute', top: 385, left: 130, right: 60, fontFamily: 'InterD', fontWeight: 900, fontSize: 100, color: K.text, letterSpacing: -5, lineHeight: 0.98, textShadow: '0 8px 30px rgba(0,0,0,0.8)'}}>
      Como o asfalto<br />fica tão<br />
      <span style={{display: 'inline-block', background: K.yellow, color: '#111', padding: '2px 26px 10px', borderRadius: 18, rotate: '-3deg', boxShadow: '0 14px 36px rgba(0,0,0,0.35)', letterSpacing: -3, margin: '10px 0', textShadow: 'none'}}>RETINHO?</span>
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
    <Composition id="Acabadora" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="CapaPave19" component={CapaPave19} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
