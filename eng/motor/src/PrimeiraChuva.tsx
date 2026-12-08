import React from 'react';
import {
  AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing, random,
} from 'remotion';
import {loadFont} from '@remotion/fonts';
import timing from './timing_pavimentacao-17-primeira-chuva.json';
import mouthData from './mouth_pavimentacao-17-primeira-chuva.json';
import {Raphael} from './Raphael';

loadFont({family: 'InterD', url: staticFile('InterDisplay-Black.otf'), weight: '900'});
loadFont({family: 'InterD', url: staticFile('InterDisplay-ExtraBold.otf'), weight: '800'});
loadFont({family: 'InterD', url: staticFile('Inter-SemiBold.otf'), weight: '600'});

const FPS = 30;
const DURS: number[] = timing.durs;
const STARTS = DURS.map((_, i) => DURS.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = Math.round(DURS.reduce((a, b) => a + b, 0) * FPS);
const HANDLE = '@eng.raphaelserra';
const SERIES = 'PAVIMENTAÇÃO · 17';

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
const LEVELS = [0.75, 0.85, 0.7, 0.45, 0.25, 0.12, 0.65, 0.85, 0.9];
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
      <div style={{fontFamily: 'InterD', fontWeight: 800, fontSize: 24, color: K.grey, letterSpacing: 4, whiteSpace: 'nowrap'}}>ADERÊNCIA</div>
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

// ---------- primeira chuva: helpers ----------
const Car2: React.FC<{x: number; y: number; f: number; spin?: number; rot?: number; drip?: number; brake?: number}> = ({x, y, f, spin = 12, rot = 0, drip = 0, brake = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <path d="M-200 -20 L-190 -80 Q-150 -90 -110 -150 L60 -150 Q110 -100 160 -80 L200 -70 L205 -20 Z" fill="#E63946" stroke="#111" strokeWidth={6} strokeLinejoin="round" />
    <path d="M-100 -140 L-40 -140 L-40 -90 L-140 -90 Z" fill="#BFE3FF" stroke="#111" strokeWidth={4} />
    <path d="M-25 -140 L50 -140 L95 -90 L-25 -90 Z" fill="#BFE3FF" stroke="#111" strokeWidth={4} />
    <circle cx={-70} cy={-48} r={18} fill="#E8B48A" stroke="#111" strokeWidth={3} />
    {[-120, 120].map((wx) => <g key={wx} transform={`translate(${wx},-10) rotate(${f * spin})`}><circle r={40} fill="#1B1C1F" stroke="#111" strokeWidth={5} /><circle r={18} fill="#B9BDC2" /><rect x={-4} y={-18} width={8} height={36} fill="#777" /></g>)}
    <rect x={185} y={-72} width={20} height={24} rx={5} fill="#FFF3B0" />
    {brake > 0 && <rect x={-212} y={-76} width={18} height={22} rx={5} fill="#FF2020" opacity={brake} />}
    {brake > 0 && <circle cx={-205} cy={-65} r={30} fill="#FF2020" opacity={brake * 0.5} filter="url(#blur)" />}
    {drip > 0 && [0, 1, 2].map((i) => { const p = ((f + i * 9) % 27) / 27; return <ellipse key={i} cx={-20} cy={-10 + p * 40} rx={7} ry={10} fill="#2A1A08" opacity={drip * (1 - p * 0.3)} />; })}
  </g>
);
// sujeira na superfície da pista (corte lateral, superfície em y=1000)
const Dirt: React.FC<{amt: number; kinds?: string[]; paste?: number}> = ({amt, kinds = ['o', 'b', 'p'], paste = 0}) => (
  <g>
    {new Array(60).fill(0).map((_, i) => {
      const k = ['o', 'b', 'p'][i % 3];
      if (!kinds.includes(k) || random('dv' + i) > amt) return null;
      const x = -380 + random('dx' + i) * 1860;
      if (k === 'o') return <ellipse key={i} cx={x} cy={1000} rx={26 + random('dr' + i) * 20} ry={6} fill="#2A1A08" opacity={0.9} />;
      if (k === 'b') return <rect key={i} x={x} y={990} width={16} height={9} rx={3} fill="#0B0B0B" transform={`rotate(${random('dq' + i) * 40 - 20},${x},995)`} />;
      return <circle key={i} cx={x} cy={994} r={5 + random('dp' + i) * 4} fill="#C9B48A" />;
    })}
    {paste > 0 && <rect x={-400} y={1000 - 22 * paste} width={1900} height={22 * paste} fill="url(#film)" opacity={0.85} />}
  </g>
);
const FilmDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}><defs>
    <linearGradient id="film" x1="0" y1="0" x2="1" y2="0">
      {['#7A5A2A', '#B35CFF', '#3DC2FF', '#3DDC84', '#FFC20E', '#FF6B6B', '#7A5A2A', '#3DC2FF', '#B35CFF'].map((c, i) => <stop key={i} offset={`${i * 12.5}%`} stopColor={c} />)}
    </linearGradient>
  </defs></svg>
);
const Drops: React.FC<{f: number; n: number; a?: number}> = ({f, n, a = 1}) => (
  <g opacity={a}>{new Array(n).fill(0).map((_, i) => {
    const sp = 30 + random('pq' + i) * 14, p = ((random('pp' + i) * 700 + f * sp) % 700) / 700;
    const x = -300 + random('px' + i) * 1700, y = 300 + p * 700;
    return <g key={i}><line x1={x} y1={y - 30} x2={x - 6} y2={y} stroke="#9FD3F7" strokeWidth={5} strokeLinecap="round" />{p > 0.93 && <ellipse cx={x} cy={1000} rx={22} ry={6} fill="none" stroke="#9FD3F7" strokeWidth={3} />}</g>;
  })}</g>
);
const Sun: React.FC<{f: number; x: number; y: number; s?: number}> = ({f, x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${f * 2})`}>
    {new Array(12).fill(0).map((_, i) => <rect key={i} x={-10} y={-150} width={20} height={50} rx={8} fill={K.yellow} transform={`rotate(${i * 30})`} />)}
    <circle r={85} fill={K.yellow} stroke="#111" strokeWidth={6} />
  </g>
);
const Skrr: React.FC<{f: number; at: number; x: number; y: number; text?: string; size?: number; col?: string}> = ({f, at, x, y, text = 'SKRRR!', size = 120, col = K.red}) => {
  if (f < at) return null;
  return <div style={{position: 'absolute', left: x, top: y, fontFamily: 'InterD', fontWeight: 900, fontSize: size, color: col, letterSpacing: -2, scale: String(pop(f, at, 30, 8)), translate: shk(f, 12), textShadow: '0 8px 0 #111', whiteSpace: 'nowrap', rotate: '-4deg'}}>{text}</div>;
};
const Skid: React.FC<{x1: number; x2: number}> = ({x1, x2}) => x2 > x1 ? <rect x={x1} y={996} width={x2 - x1} height={8} rx={4} fill="#0B0B0B" opacity={0.8} /> : null;
const TopLane: React.FC<{scroll: number; wet?: number}> = ({scroll, wet = 0}) => (
  <g>
    <rect x={-400} y={-600} width={1880} height={3200} fill="#2C3A2A" />
    <rect x={160} y={-600} width={760} height={3200} fill={K.asph} />
    {wet > 0 && <rect x={160} y={-600} width={760} height={3200} fill="#4F8FC9" opacity={0.18 * wet} />}
    {new Array(80).fill(0).map((_, i) => <circle key={i} cx={170 + random('tx' + i) * 740} cy={((random('ty' + i) * 2600 + scroll) % 2600) - 500} r={2 + random('tr' + i) * 3} fill={K.asphS} />)}
    <rect x={180} y={-600} width={12} height={3200} fill="#F4F4F0" /><rect x={888} y={-600} width={12} height={3200} fill="#F4F4F0" />
    {new Array(16).fill(0).map((_, i) => <rect key={i} x={532} y={((i * 170 + scroll) % 2720) - 600} width={16} height={95} rx={4} fill={K.yellow} />)}
  </g>
);

// ---------- cenas ----------
const S0: React.FC = () => {
  const f = useCurrentFrame();
  const tE = wt(0, 'escorrega') - 3, tC = wt(0, 'chuva') - 3;
  const x = interpolate(f, [0, tE, tE + 30], [-150, 380, 700], {...clamp, easing: Easing.out(Easing.quad)});
  const rot = f >= tE ? Math.sin((f - tE) / 4) * 7 * Math.max(0, 1 - (f - tE) / 50) : 0;
  return (
    <SceneIn>
      <Bg />
      <Sfx at={0} src="car.wav" vol={0.5} />
      <Sfx at={0} src="rain.wav" vol={0.4} />
      <Sfx at={tE} src="whoosh.wav" vol={0.55} />
      <Sfx at={tE + 3} src="thud.wav" vol={0.4} />
      <Svg>
        <rect x={0} y={0} width={1080} height={1920} fill="#05080F" opacity={0.35} />
        <CamG s={1.2 + f * 0.002} x={0} y={-20} cx={540} cy={950}>
          <SideRoad f={f} water={0.25} />
          <Dirt amt={0.8} paste={0.8} />
          <Skid x1={Math.min(x, 380) - 120} x2={x - 120} />
          <Car2 x={x} y={1000} f={f} spin={f >= tE ? 0 : 14} rot={rot} brake={f >= tE ? 1 : 0} />
          <Drops f={f} n={40} />
        </CamG>
      </Svg>
      <Shade /><Header />
      <Big lines={['Por que', 'escorrega?']} f={f} at={0} size={122} />
      <Skrr f={f} at={tE} x={560} y={620} size={100} />
      <Pill text="1ª CHUVA" f={f} at={tC} x={150} y={1110} bg={K.blue} color="#fff" size={64} rot={-3} />
    </SceneIn>
  );
};
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const total = Math.round(DURS[1] * FPS);
  const tS = wt(1, 'sujeira') - 3;
  const day = Math.min(9, 1 + Math.floor(f / (total / 9)));
  const cam = useCam(1);
  return (
    <SceneIn>
      <Bg />
      <Sfx at={0} src="whoosh.wav" vol={0.4} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Sfx key={i} at={Math.round((i + 1) * total / 9)} src="tick.wav" vol={0.4} />)}
      <Sfx at={tS} src="pop.wav" vol={0.5} />
      <Stage cam={cam}>
        <TopLane scroll={f * 30} />
        {new Array(90).fill(0).map((_, i) => random('sv' + i) < 0.15 + f / total ? <ellipse key={i} cx={200 + random('sx2' + i) * 680} cy={((random('sy2' + i) * 2000 + f * 30) % 2000) - 300} rx={24 + random('sr' + i) * 30} ry={16 + random('sr2' + i) * 16} fill={i % 3 === 0 ? '#2A1A08' : i % 3 === 1 ? '#0B0B0B' : '#C9B48A'} opacity={0.85} /> : null)}
        <TopCar x={735} y={1300 - ((f * 16 + 400) % 1500)} f={f} />
        <TopCar x={345} y={-200 + ((f * 20 + 600) % 1700)} f={f} rot={180} color="#2F5DA8" />
      </Stage>
      <Svg><Sun f={f} x={850} y={420} s={0.8} /></Svg>
      <Header />
      <div style={{position: 'absolute', left: 130, top: 300, background: '#fff', borderRadius: 20, padding: '10px 30px', fontFamily: 'InterD', fontWeight: 900, fontSize: 64, color: '#111', boxShadow: '0 14px 30px rgba(0,0,0,0.35)', rotate: '-3deg'}}>DIA {day} ☀️ SEM CHUVA</div>
      <Pill text="SUJEIRA" f={f} at={tS} x={160} y={1080} bg="#7A5A2A" color="#fff" size={70} rot={3} />
    </SceneIn>
  );
};
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const tO = wt(2, 'oleo') - 3, tB = wt(2, 'borracha') - 3, tP = wt(2, 'poeira') - 3;
  const kinds = ['o', ...(f >= tB ? ['b'] : []), ...(f >= tP ? ['p'] : [])];
  const camX = interpolate(f, [0, tB, tB + 8, tP, tP + 8], [80, 80, -60, -60, 40], clamp);
  const camS = interpolate(f, [0, tB, tB + 8, tP, tP + 8], [1.2, 1.2, 1.35, 1.35, 1.15], clamp);
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tO} src="pop.wav" vol={0.5} />
      <Sfx at={tB} src="whoosh.wav" vol={0.45} />
      <Sfx at={tP} src="whoosh.wav" vol={0.45} />
      <Svg>
        <CamG s={camS} x={camX} y={0} cx={540} cy={950}>
          <SideRoad f={f} water={0} />
          <Dirt amt={0.4 + f / 200} kinds={kinds} />
          <Car2 x={560 + Math.sin(f / 20) * 30} y={1000} f={f} drip={f >= tO ? 1 : 0} />
          {f >= tB && new Array(10).fill(0).map((_, i) => { const p = ((f - tB + i * 4) % 24) / 24; return <rect key={i} x={540 - 120 - p * 260} y={990 - Math.sin(p * Math.PI) * 90 - i * 3} width={14} height={8} fill="#0B0B0B" />; })}
          {f >= tP && new Array(14).fill(0).map((_, i) => { const p = ((f - tP + i * 3) % 30) / 30; return <circle key={i} cx={1100 - p * 900} cy={860 + random('pw' + i) * 120 + p * 100} r={6 + random('pz' + i) * 6} fill="#C9B48A" opacity={1 - p * 0.5} />; })}
        </CamG>
      </Svg>
      <Header />
      <Pill text="ÓLEO" f={f} at={tO} x={140} y={320} bg="#2A1A08" color="#fff" size={72} rot={-3} />
      <Pill text="BORRACHA" f={f} at={tB} x={420} y={430} bg="#111" color="#fff" size={68} rot={2} />
      <Pill text="POEIRA" f={f} at={tP} x={200} y={540} bg="#C9B48A" color="#111" size={68} rot={-2} />
    </SceneIn>
  );
};
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const tP = wt(3, 'pingos') - 3, tPa = wt(3, 'pasta') - 3;
  const paste = interpolate(f, [tP + 6, tPa + 6], [0, 1.4], clamp);
  return (
    <SceneIn>
      <Bg />
      <Sfx at={0} src="rain.wav" vol={0.35} />
      <Sfx at={tP} src="pop.wav" vol={0.45} /><Sfx at={tP + 5} src="pop.wav" vol={0.4} /><Sfx at={tP + 10} src="pop.wav" vol={0.4} />
      <Sfx at={tPa} src="thud.wav" vol={0.5} />
      <Svg>
        <CamG s={1.7 + f * 0.003} x={0} y={-40} cx={540} cy={1000}>
          <SideRoad f={f} water={0} />
          <Dirt amt={1} paste={paste} />
          <Drops f={f} n={f >= tP - 6 ? 55 : 0} />
        </CamG>
      </Svg>
      <CutFlash cuts={[tPa]} />
      <Header />
      <Pill text="PRIMEIROS PINGOS 💧" f={f} at={tP} x={130} y={320} bg={K.blue} color="#fff" size={62} rot={-3} />
      <Pill text="SUJEIRA + ÁGUA = PASTA" f={f} at={tPa} x={100} y={1080} bg={K.yellow} size={58} rot={2} />
    </SceneIn>
  );
};
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const tL = wt(4, 'pelicula') - 3, tS = wt(4, 'sabao') - 3, tPn = wt(4, 'pneu') - 3;
  const z = interpolate(f, [0, tPn, tPn + 10], [1.6, 1.6, 2.4], {...clamp, easing: Easing.bezier(0.33, 1, 0.68, 1)});
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tL} src="whoosh.wav" vol={0.45} />
      <Sfx at={tS} src="pop.wav" vol={0.5} /><Sfx at={tS + 6} src="pop.wav" vol={0.4} />
      <Sfx at={tPn} src="tick.wav" vol={0.5} />
      <Svg>
        <CamG s={z} x={0} y={-120} cx={540 - 120} cy={990}>
          <SideRoad f={f} water={0} stripe={false} />
          <rect x={-400} y={984} width={1900} height={16} fill="url(#film)" opacity={0.9} />
          <Car2 x={540} y={984} f={f} spin={6} />
          {f >= tS && new Array(12).fill(0).map((_, i) => { const p = ((f - tS + i * 5) % 40) / 40; return <circle key={i} cx={260 + i * 55 + Math.sin(f / 5 + i) * 10} cy={980 - p * 160} r={8 + (i % 3) * 5} fill="none" stroke="#CFEAFF" strokeWidth={3} opacity={1 - p} />; })}
          {f >= tPn && <path d="M420 1010 L420 1050 M380 1030 L420 1050 L460 1030" stroke={K.yellow} strokeWidth={8} fill="none" strokeLinecap="round" />}
        </CamG>
      </Svg>
      <Header />
      <Pill text="PELÍCULA LISA" f={f} at={tL} x={140} y={320} bg="#fff" size={68} rot={-3} />
      <Pill text="IGUAL SABÃO 🧼" f={f} at={tS} x={330} y={440} bg={K.yellow} size={64} rot={2} />
    </SceneIn>
  );
};
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const tA = wt(5, 'aderencia') - 3, tD = wt(5, 'desliza') - 3, tF = wt(5, 'freada') - 3;
  const x = interpolate(f, [0, tD, tD + 40], [-100, 300, 760], {...clamp, easing: Easing.out(Easing.quad)});
  const rot = f >= tD ? Math.sin((f - tD) / 3) * 9 * Math.max(0, 1 - (f - tD) / 45) : 0;
  const on = f >= tD && f < tD + 24;
  return (
    <SceneIn>
      <AbsoluteFill style={{translate: on ? shk(f, 18) : '0px 0px'}}>
        <Bg />
        <Sfx at={tA} src="pop.wav" vol={0.45} />
        <Sfx at={tD} src="whoosh.wav" vol={0.6} />
        <Sfx at={tF} src="thud.wav" vol={0.6} />
        <Svg>
          <CamG s={1.45} x={-(x - 540) * 1.45 * 0.6} y={-30} cx={540} cy={950}>
            <SideRoad f={f} water={0.2} />
            <Dirt amt={0.9} paste={1} />
            <Skid x1={180} x2={x - 120} />
            <g opacity={f >= tF - 10 ? 1 : 0}><ConeIcon x={900} y={1000} s={0.9} /></g>
            <Car2 x={x} y={1000} f={f} spin={f >= tD ? 0 : 14} rot={rot} brake={f >= tD ? 1 : 0} />
          </CamG>
        </Svg>
        <Header />
        <Pill text="SEM ADERÊNCIA" f={f} at={tA} x={140} y={320} bg={K.red} color="#fff" size={66} rot={-3} />
        <Skrr f={f} at={tD} x={240} y={460} text="DESLIZA!" size={110} />
      </AbsoluteFill>
    </SceneIn>
  );
};
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tT = wt(6, 'tempo') - 3, tL = wt(6, 'lava') - 3, tE = wt(6, 'embora') - 3;
  const clean = interpolate(f, [tL, tE + 10], [0, 1], clamp);
  return (
    <SceneIn>
      <Bg />
      <Rain f={f} a={1} />
      <Sfx at={0} src="rain.wav" vol={0.55} />
      <Sfx at={tL} src="whoosh.wav" vol={0.5} />
      <Sfx at={tE} src="cash.wav" vol={0.35} />
      <Svg>
        <rect x={0} y={0} width={1080} height={1920} fill="#05080F" opacity={0.4} />
        <CamG s={1.5} x={0} y={-100} cx={540} cy={1000}>
          <SideRoad f={f} water={0.6} stripe={false} />
          <g transform={`translate(${clean * 1400},0)`} opacity={1 - clean * 0.8}><Dirt amt={1} paste={1 - clean} /></g>
          {f >= tL && new Array(8).fill(0).map((_, i) => <Arrow key={i} x={-200 + i * 220} y={940} dir={1} f={f} at={tL + i} col="#9FD3F7" />)}
          <Drops f={f} n={60} />
        </CamG>
      </Svg>
      <Rain f={f + 9} a={0.7} />
      <Header />
      <Pill text="CHUVA CONTINUA ⏱" f={f} at={Math.max(0, tT - 2)} x={130} y={320} bg={K.blue} color="#fff" size={62} rot={-3} />
      <Pill text="LAVA A PISTA" f={f} at={tL} x={300} y={440} bg="#fff" size={66} rot={2} />
      {f >= tE && <div style={{position: 'absolute', left: 150, top: 1080, display: 'flex', alignItems: 'center', gap: 20, scale: String(pop(f, tE, fps, 9))}}><Check ok size={100} /><span style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 70, color: K.green}}>LIMPA</span></div>}
    </SceneIn>
  );
};
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const tP = wt(7, 'tira') - 3, tD = wt(7, 'distancia') - 3, tA = wt(7, 'aumenta') - 3;
  const gap = interpolate(f, [tA, tD + 12], [330, 620], {...clamp, easing: Easing.out(Easing.quad)});
  const cam = useCam(7, 2);
  const front = 560, back = front + gap;
  return (
    <SceneIn>
      <Bg />
      <Sfx at={0} src="rain.wav" vol={0.3} />
      <Sfx at={tP} src="pop.wav" vol={0.5} />
      <Sfx at={tA} src="whoosh.wav" vol={0.5} />
      <Sfx at={tD} src="cash.wav" vol={0.3} />
      <Stage cam={{...cam, s: Math.min(cam.s, 1.1)}} s={0.85}>
        <TopLane scroll={f * (f >= tP ? 14 : 26)} wet={1} />
        <TopCar x={735} y={front} f={f} color="#2F5DA8" />
        <TopCar x={735} y={back} f={f} />
        {f >= tA && <g>
          <line x1={640} y1={front + 140} x2={640} y2={back - 140} stroke={K.yellow} strokeWidth={10} strokeDasharray="20 12" />
          <path d={`M620 ${front + 160} L640 ${front + 140} L660 ${front + 160} M620 ${back - 160} L640 ${back - 140} L660 ${back - 160}`} stroke={K.yellow} strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>}
      </Stage>
      <Rain f={f} a={0.6} />
      <Header />
      <Pill text="TIRA O PÉ 🦶" f={f} at={tP} x={130} y={320} bg="#fff" size={68} rot={-3} />
      <Pill text="+ DISTÂNCIA" f={f} at={tA} x={150} y={1080} bg={K.yellow} size={70} rot={2} />
    </SceneIn>
  );
};
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tQ = wt(8, 'ja') - 4, tSe = wt(8, 'segue'), tAte = wt(8, 'ate');
  const endStart = wt(8, 'comenta') - 4;
  const end = spring({frame: f - endStart, fps, config: {damping: 200}});
  const total = Math.round(DURS[8] * fps);
  const fadeOut = interpolate(f, [total - 18, total], [0, 1], clamp);
  const followed = f >= tSe + 16;
  const x = ((f * 14) % 1400) - 300;
  return (
    <SceneIn>
      <Sfx at={tQ} src="pop.wav" vol={0.45} />
      <Sfx at={tQ + 8} src="pop.wav" vol={0.45} />
      <Sfx at={endStart} src="whoosh.wav" vol={0.45} />
      <Sfx at={tSe + 16} src="pop.wav" vol={0.5} />
      <Sfx at={tAte} src="cash.wav" vol={0.3} />
      <AbsoluteFill style={{opacity: 1 - end}}>
        <Bg />
        <Svg><CamG s={1.1} x={0} y={0} cx={540} cy={950}><SideRoad f={f} water={0.3} /><Car2 x={x} y={1000} f={f} /><Drops f={f} n={30} /></CamG></Svg>
        {f < tQ && <><Shade /><Header /><Big lines={['Curte e', 'MANDA']} f={f} at={0} size={120} /></>}
        {f >= tQ && <>
          <AbsoluteFill style={{background: 'rgba(10,12,16,0.6)'}} />
          <div style={{position: 'absolute', top: 300, left: 60, right: 60, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 64, color: '#fff', letterSpacing: -2}}>Já sentiu o carro deslizar?</div>
          {[['A', 'SIM 😱', K.yellow, '#111', 0], ['B', 'NÃO', K.card, '#fff', 8]].map(([l, t, bg, c, d]) => {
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
      <FilmDefs />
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
      <Audio src={staticFile('voice_pavimentacao-17-primeira-chuva.wav')} />
    </AbsoluteFill>
  );
};

const CapaPave17: React.FC = () => (
  <AbsoluteFill style={{background: K.bg}}>
    <FilmDefs />
    <Bg />
    <Svg>
      <rect x={0} y={0} width={1080} height={1920} fill="#05080F" opacity={0.35} />
      <CamG s={1.3} x={0} y={120} cx={540} cy={950}>
        <SideRoad f={10} water={0.25} />
        <Dirt amt={0.8} paste={0.8} />
        <Skid x1={200} x2={520} />
        <Car2 x={640} y={1000} f={0} spin={0} rot={-6} brake={1} />
        <Drops f={12} n={40} />
      </CamG>
    </Svg>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,22,26,0.85) 0%, rgba(20,22,26,0.35) 45%, rgba(20,22,26,0) 60%)'}} />
    <div style={{position: 'absolute', top: 290, left: 130, right: 80, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <div style={{background: K.yellow, color: '#111', fontFamily: 'InterD', fontWeight: 800, fontSize: 32, letterSpacing: 5, padding: '12px 26px', borderRadius: 999}}>PAVIMENTAÇÃO</div>
      <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 40, color: K.yellow, letterSpacing: 2}}>#17</div>
    </div>
    <div style={{position: 'absolute', top: 385, left: 130, right: 60, fontFamily: 'InterD', fontWeight: 900, fontSize: 104, color: K.text, letterSpacing: -5, lineHeight: 0.98, textShadow: '0 8px 30px rgba(0,0,0,0.8)'}}>
      Por que a<br />1ª chuva<br />
      <span style={{display: 'inline-block', background: K.yellow, color: '#111', padding: '2px 26px 10px', borderRadius: 18, rotate: '-3deg', boxShadow: '0 14px 36px rgba(0,0,0,0.35)', letterSpacing: -3, margin: '10px 0', textShadow: 'none'}}>ESCORREGA?</span>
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
    <Composition id="PrimeiraChuva" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="CapaPave17" component={CapaPave17} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
