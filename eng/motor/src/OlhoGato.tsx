import React from 'react';
import {
  AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing, random,
} from 'remotion';
import {loadFont} from '@remotion/fonts';
import timing from './timing_pavimentacao-16-olho-de-gato.json';
import mouthData from './mouth_pavimentacao-16-olho-de-gato.json';
import {Raphael} from './Raphael';

loadFont({family: 'InterD', url: staticFile('InterDisplay-Black.otf'), weight: '900'});
loadFont({family: 'InterD', url: staticFile('InterDisplay-ExtraBold.otf'), weight: '800'});
loadFont({family: 'InterD', url: staticFile('Inter-SemiBold.otf'), weight: '600'});

const FPS = 30;
const DURS: number[] = timing.durs;
const STARTS = DURS.map((_, i) => DURS.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = Math.round(DURS.reduce((a, b) => a + b, 0) * FPS);
const HANDLE = '@eng.raphaelserra';
const SERIES = 'PAVIMENTAÇÃO · 16';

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
const LEVELS = [0.3, 0.5, 0.62, 0.85, 0.15, 0.9, 0.95, 1, 1];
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
      <div style={{fontFamily: 'InterD', fontWeight: 800, fontSize: 24, color: K.grey, letterSpacing: 4, whiteSpace: 'nowrap'}}>VISIBILIDADE</div>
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

const Stage: React.FC<{cam: {s: number; x: number; y: number}; s?: number; children: React.ReactNode}> = ({cam, s = 1, children}) => (
  <Svg><CamG s={s * cam.s} x={cam.x} y={cam.y} cx={540} cy={850}>{children}</CamG></Svg>
);
// ---------- sonorizador: helpers ----------
const shk = (f: number, a: number) => `${(random('sx' + f) - 0.5) * a}px ${(random('sy' + f) - 0.5) * a}px`;
const Rattle: React.FC<{frames: number[]; vol?: number}> = ({frames, vol = 0.45}) => (
  <>{frames.map((fr) => <React.Fragment key={fr}><Sfx at={fr} src="tick.wav" vol={vol} />{fr % 6 === 0 && <Sfx at={fr} src="thud.wav" vol={vol * 0.5} />}</React.Fragment>)}</>
);
const range = (a: number, b: number, step = 2) => { const o: number[] = []; for (let i = Math.max(0, Math.round(a)); i < b; i += step) o.push(i); return o; };
const G_H = 6 * 34;
const overStrip = (scroll: number, groups: number[], carY: number) => groups.some((g) => { const sy = g + scroll; return carY + 110 > sy && carY - 110 < sy + G_H; });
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
const Strips: React.FC<{y: number; x1?: number; x2?: number; n?: number; glow?: number; grow?: number}> = ({y, x1 = 170, x2 = 910, n = 6, glow = 0, grow = 1}) => (
  <g>
    {new Array(n).fill(0).map((_, k) => (
      <g key={k}>
        <rect x={x1} y={y + k * 34 + 6} width={(x2 - x1) * grow} height={18} rx={4} fill="#000" opacity={0.45} />
        <rect x={x1} y={y + k * 34} width={(x2 - x1) * grow} height={18} rx={4} fill="#F4F4F0" stroke={glow > 0 ? K.yellow : '#111'} strokeWidth={glow > 0 ? 4 + glow * 6 : 2} />
      </g>
    ))}
  </g>
);
const Toll: React.FC<{y: number}> = ({y}) => (
  <g transform={`translate(0,${y})`}>
    {[200, 540, 880].map((x) => <rect key={x} x={x - 45} y={-20} width={90} height={110} rx={10} fill="#D2D2D2" stroke="#111" strokeWidth={5} />)}
    <rect x={60} y={-90} width={960} height={70} fill={K.yellow} stroke="#111" strokeWidth={6} />
    {new Array(16).fill(0).map((_, i) => <path key={i} d={`M${70 + i * 60} -24 L${100 + i * 60} -86 L${120 + i * 60} -86 L${90 + i * 60} -24 Z`} fill="#111" />)}
    <rect x={380} y={-150} width={320} height={60} rx={10} fill="#1B3A6B" stroke="#111" strokeWidth={5} />
    <text x={540} y={-108} textAnchor="middle" fontFamily="InterD" fontWeight={900} fontSize={40} fill="#fff">PEDÁGIO</text>
  </g>
);
type TRp = {f: number; scroll: number; groups?: number[]; toll?: number | null; edge?: boolean; glow?: number; children?: React.ReactNode};
const TopRoad: React.FC<TRp> = ({f, scroll, groups = [], toll = null, edge = false, glow = 0, children}) => (
  <g>
    <rect x={-400} y={-600} width={1880} height={3200} fill="#2C3A2A" />
    {new Array(60).fill(0).map((_, i) => <circle key={i} cx={-300 + random('gx' + i) * 1700} cy={((random('gy' + i) * 2600 + scroll) % 2600) - 500} r={6 + random('gr' + i) * 10} fill="#3B5136" />)}
    <rect x={120} y={-600} width={840} height={3200} fill={K.asph} />
    {new Array(90).fill(0).map((_, i) => <circle key={i} cx={130 + random('tx' + i) * 820} cy={((random('ty' + i) * 2600 + scroll) % 2600) - 500} r={2 + random('tr' + i) * 3} fill={K.asphS} />)}
    <rect x={146} y={-600} width={12} height={3200} fill="#F4F4F0" /><rect x={922} y={-600} width={12} height={3200} fill="#F4F4F0" />
    {new Array(16).fill(0).map((_, i) => <rect key={i} x={532} y={((i * 170 + scroll) % 2720) - 600} width={16} height={95} rx={4} fill={K.yellow} />)}
    {edge && new Array(70).fill(0).map((_, i) => <rect key={i} x={126} y={((i * 40 + scroll) % 2800) - 600} width={18} height={22} rx={3} fill="#F4F4F0" stroke="#111" strokeWidth={2} />)}
    {groups.map((g, i) => { const sy = g + scroll; return sy > -500 && sy < 2300 ? <Strips key={i} y={sy} glow={glow} /> : null; })}
    {toll !== null && <Toll y={toll + scroll} />}
    {children}
  </g>
);
// perfil: pista em corte com relevo ou sulco
const SP = 90;
const Profile: React.FC<{off: number; kind: 'relevo' | 'sulco'; h: number}> = ({off, kind, h}) => (
  <g>
    <rect x={-400} y={900} width={1900} height={90} fill={K.asph} stroke="#111" strokeWidth={5} />
    <rect x={-400} y={990} width={1900} height={130} fill={K.base} stroke="#111" strokeWidth={4} />
    {new Array(30).fill(0).map((_, i) => <circle key={i} cx={-380 + random('pb' + i) * 1860} cy={1010 + random('pc' + i) * 90} r={5 + random('pd' + i) * 7} fill="#8F8A80" />)}
    {new Array(24).fill(0).map((_, i) => {
      const x = -400 + ((i * SP - off) % (24 * SP) + 24 * SP) % (24 * SP);
      return kind === 'relevo'
        ? <rect key={i} x={x} y={900 - 34 * h} width={50} height={34 * h + 4} rx={10} fill="#F4F4F0" stroke="#111" strokeWidth={4} />
        : <rect key={i} x={x} y={898} width={40} height={30 * h} rx={4} fill="#121417" stroke="#111" strokeWidth={3} />;
    })}
  </g>
);
// cabine
const Cabin: React.FC<{f: number; shake: number; speed?: number; strips?: boolean}> = ({f, shake, speed = 12, strips = true}) => {
  const rot = (random('wr' + f) - 0.5) * shake * 1.6;
  return (
    <g>
      <rect x={-200} y={250} width={1480} height={700} fill="#0B0F18" />
      <polygon points="540,420 -200,960 1280,960" fill={K.asph} />
      <polygon points="536,420 544,420 580,960 500,960" fill={K.yellow} opacity={0.8} />
      {strips && new Array(6).fill(0).map((_, i) => {
        const p = ((f * speed / 400 + i / 6) % 1); const y = 420 + p * p * 540; const w = 20 + p * p * 1400;
        return <rect key={i} x={540 - w / 2} y={y} width={w} height={4 + p * p * 30} fill="#F4F4F0" opacity={0.9} />;
      })}
      <path d="M-200 250 L1280 250 L1280 330 Q540 290 -200 330 Z" fill="#1A1C20" />
      <rect x={-200} y={930} width={1480} height={420} fill="#22252A" stroke="#111" strokeWidth={6} />
      <g transform={`translate(540,1110) rotate(${rot})`}>
        <circle r={240} fill="none" stroke="#111" strokeWidth={62} />
        <circle r={240} fill="none" stroke="#3A3D42" strokeWidth={46} />
        <rect x={-210} y={-20} width={420} height={50} rx={20} fill="#3A3D42" stroke="#111" strokeWidth={5} />
        <circle r={60} fill="#2A2D31" stroke="#111" strokeWidth={6} />
      </g>
    </g>
  );
};
const Driver: React.FC<{f: number; awake: number; phone: number}> = ({f, awake, phone}) => {
  const open = awake > 0.5;
  return (
    <g transform={`translate(540,700) translate(${open ? 0 : Math.sin(f / 9) * 10},${open ? 0 : 12 + Math.sin(f / 9) * 6}) rotate(${open ? 0 : 8})`}>
      <rect x={-130} y={140} width={260} height={200} rx={70} fill="#2F5DA8" stroke="#111" strokeWidth={6} />
      <circle r={170} fill="#E8B48A" stroke="#111" strokeWidth={6} />
      <path d="M-172 -20 Q-170 -190 0 -186 Q170 -190 172 -20 Q120 -110 0 -110 Q-120 -110 -172 -20 Z" fill="#2B1D14" stroke="#111" strokeWidth={6} />
      {open ? <>
        {[-62, 62].map((x) => <g key={x}><circle cx={x} cy={-10} r={42 * (0.8 + 0.2 * awake)} fill="#fff" stroke="#111" strokeWidth={5} /><circle cx={x} cy={-6} r={16} fill="#111" /></g>)}
        <ellipse cx={0} cy={90} rx={30} ry={34} fill="#5A1E1E" stroke="#111" strokeWidth={5} />
      </> : <>
        {[-62, 62].map((x) => <path key={x} d={`M${x - 34} -6 Q${x} 18 ${x + 34} -6`} stroke="#111" strokeWidth={8} fill="none" strokeLinecap="round" />)}
        <path d="M-30 90 Q0 102 30 90" stroke="#111" strokeWidth={7} fill="none" strokeLinecap="round" />
      </>}
      {phone > 0 && <g transform={`translate(${190 + (1 - phone) * 200},${60}) rotate(-12)`} opacity={phone}>
        <rect x={-50} y={-90} width={100} height={180} rx={16} fill="#111" />
        <rect x={-40} y={-76} width={80} height={150} rx={8} fill="#5FA8D8" />
      </g>}
    </g>
  );
};
const Zzz: React.FC<{f: number; o: number}> = ({f, o}) => (
  <g opacity={o}>{[0, 1, 2].map((i) => { const p = ((f + i * 14) % 42) / 42; return <text key={i} x={700 + p * 80} y={480 - p * 160} fontFamily="InterD" fontWeight={900} fontSize={60 + i * 10} fill="#fff" opacity={1 - p}>Z</text>; })}</g>
);
const SoundWaves: React.FC<{x: number; y: number; f: number; o?: number}> = ({x, y, f, o = 1}) => (
  <g transform={`translate(${x},${y})`} opacity={o}>{[0, 1, 2].map((i) => { const p = ((f + i * 6) % 18) / 18; return <path key={i} d={`M${40 + p * 120} ${-60 - p * 60} Q${80 + p * 160} 0 ${40 + p * 120} ${60 + p * 60}`} stroke={K.yellow} strokeWidth={10} fill="none" strokeLinecap="round" opacity={1 - p} />; })}</g>
);
const Trrr: React.FC<{f: number; at: number; x: number; y: number; size?: number}> = ({f, at, x, y, size = 130}) => {
  if (f < at) return null;
  const s = pop(f, at, 30, 8);
  return <div style={{position: 'absolute', left: x, top: y, fontFamily: 'InterD', fontWeight: 900, fontSize: size, color: K.yellow, letterSpacing: -2, scale: String(s), translate: shk(f, 14), textShadow: '0 8px 0 #111, 0 0 30px rgba(255,194,14,0.5)', whiteSpace: 'nowrap'}}>TRRRR</div>;
};

// ---------- olho de gato: helpers ----------
const TCOL: Record<string, string> = {w: '#FFFFFF', y: K.yellow, r: '#FF3B3B'};
const TachaTop: React.FC<{x: number; y: number; glow: number; col?: string; s?: number}> = ({x, y, glow, col = K.yellow, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {glow > 0.3 && <circle r={46} fill={col} opacity={glow * 0.55} filter="url(#blur)" />}
    <rect x={-20} y={-14} width={40} height={28} rx={6} fill="#D9D9D4" stroke="#111" strokeWidth={3} />
    <rect x={-14} y={-14} width={28} height={9} rx={2} fill={col} opacity={0.35 + glow * 0.65} />
    <rect x={-14} y={5} width={28} height={9} rx={2} fill={col} opacity={0.35 + glow * 0.65} />
  </g>
);
type NRp = {f: number; scroll: number; carX?: number; carY?: number; beam?: number; dark?: number; shake?: number; rot?: number; col?: string; noCar?: boolean};
const NightRoad: React.FC<NRp> = ({f, scroll, carX = 735, carY = 1100, beam = 1, dark = 0.66, shake = 1, rot = 0, col = K.yellow, noCar = false}) => {
  const ty: number[] = [];
  for (let i = 0; i < 32; i++) ty.push(((i * 85 + 42 + scroll) % 2720) - 600);
  return (
    <g>
      <TopRoad f={f} scroll={scroll} />
      <rect x={-400} y={-600} width={1880} height={3200} fill="#04070F" opacity={dark} />
      {!noCar && beam > 0 && <polygon points={`${carX - 60},${carY - 130} ${carX - 260},${carY - 1000} ${carX + 260},${carY - 1000} ${carX + 60},${carY - 130}`} fill="url(#beam)" opacity={beam} />}
      {ty.map((y, i) => {
        const lit = !noCar && beam > 0 && y < carY - 120 && y > carY - 1000 && Math.abs(540 - carX) < 300 ? beam : 0.12;
        return <TachaTop key={i} x={540} y={y} glow={lit} col={col} />;
      })}
      {!noCar && <TopCar x={carX} y={carY} f={f} shake={shake} rot={rot} />}
    </g>
  );
};
const BeamDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}><defs>
    <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.55} /><stop offset="100%" stopColor="#FFF3B0" stopOpacity={0} /></linearGradient>
  </defs></svg>
);
const CatEyes: React.FC<{f: number; x: number; y: number; o: number; s?: number}> = ({f, x, y, o, s = 1}) => {
  const bl = (f % 50) < 4 ? 0.15 : 1;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <path d="M-230 40 L-200 -120 L-120 -40 L120 -40 L200 -120 L230 40 Q230 200 0 220 Q-230 200 -230 40 Z" fill="#111317" stroke="#2A2E35" strokeWidth={6} />
      {[-90, 90].map((ex) => <g key={ex} transform={`translate(${ex},40) scale(1,${bl})`}>
        <ellipse rx={62} ry={40} fill={K.yellow} opacity={0.5} filter="url(#blur)" />
        <ellipse rx={52} ry={34} fill="#FFE066" stroke="#111" strokeWidth={4} />
        <ellipse rx={10} ry={30} fill="#111" />
      </g>)}
    </g>
  );
};
// tacha grande de frente com prisma
const BigTacha: React.FC<{f: number; glow: number; sweep?: number; col?: string}> = ({f, glow, sweep = -1, col = K.yellow}) => {
  const tri: React.ReactNode[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) {
    const x = -250 + c * 50, y = -60 + r * 50, up = (r + c) % 2 === 0;
    const k = r * 10 + c;
    const sp = sweep >= 0 ? Math.max(0, 1 - Math.abs(((sweep * 30) % 30) - k) / 3) : 0;
    const tw = 0.55 + 0.25 * Math.sin(f / 4 + k) + sp * 0.6;
    tri.push(<path key={k} d={up ? `M${x} ${y + 50} L${x + 25} ${y} L${x + 50} ${y + 50} Z` : `M${x} ${y} L${x + 50} ${y} L${x + 25} ${y + 50} Z`} fill={lerpC('#8A6A00', col.startsWith('#FFF') ? '#FFFFFF' : col, tw * glow)} stroke="#5A4500" strokeWidth={2} />);
  }
  return (
    <g>
      {glow > 0.2 && <ellipse cx={0} cy={15} rx={340} ry={130} fill={col} opacity={glow * 0.35} filter="url(#blur2)" />}
      <path d="M-340 140 L-290 -110 Q-280 -140 -250 -140 L250 -140 Q280 -140 290 -110 L340 140 Z" fill="#DADAD4" stroke="#111" strokeWidth={8} strokeLinejoin="round" />
      <rect x={-262} y={-72} width={524} height={174} rx={10} fill="#3A2C00" stroke="#111" strokeWidth={6} />
      {tri}
    </g>
  );
};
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
const SideTacha: React.FC<{x: number; glow: number}> = ({x, glow}) => (
  <g transform={`translate(${x},1000)`}>
    {glow > 0.2 && <circle cx={-30} cy={-30} r={70} fill={K.yellow} opacity={glow * 0.6} filter="url(#blur)" />}
    <path d="M-60 0 L-30 -56 L40 -56 L70 0 Z" fill="#DADAD4" stroke="#111" strokeWidth={5} strokeLinejoin="round" />
    <path d="M-54 -4 L-32 -48 L-22 -48 L-44 -4 Z" fill={lerpC('#8A6A00', K.yellow, glow)} />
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

// ---------- cenas ----------
const S0: React.FC = () => {
  const f = useCurrentFrame();
  const tB = wt(0, 'bolinhas') - 3, tE = wt(0, 'escuro') - 3;
  const beam = interpolate(f, [2, 10], [0, 1], clamp);
  return (
    <SceneIn>
      <Bg />
      <Sfx at={0} src="car.wav" vol={0.5} />
      <Sfx at={tB} src="pop.wav" vol={0.5} />
      <Sfx at={tE} src="whoosh.wav" vol={0.45} />
      <Stage cam={{s: 1.0 + f * 0.002, x: 0, y: 80}}>
        <NightRoad f={f} scroll={f * 22} beam={beam} />
        {f >= tB && [0, 1, 2].map((i) => <Sparkle key={i} x={540} y={980 - 255 - i * 170 + ((f * 22) % 85)} s={0.5 + 0.2 * Math.sin(f / 3 + i)} f={f} />)}
      </Stage>
      <Shade /><Header />
      <Big lines={['Por que', 'brilham?']} f={f} at={0} size={124} />
    </SceneIn>
  );
};
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tT = wt(1, 'tacha') - 3, tO = wt(1, 'olho') - 4;
  const drop = spring({frame: f - tT, fps, config: {damping: 9, stiffness: 160}});
  const cat = f >= tO;
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tT + 4} src="thud.wav" vol={0.6} />
      <Sfx at={tO} src="whoosh.wav" vol={0.45} />
      <Sfx at={tO + 6} src="pop.wav" vol={0.5} />
      <Svg>
        <rect x={0} y={0} width={1080} height={1920} fill="#05080F" opacity={0.6} />
        <CamG s={cat ? 0.72 : 1} x={0} y={cat ? 180 : 0} cx={540} cy={850}>
          <g transform={`translate(540,${880 - (1 - drop) * 700}) rotate(${Math.sin(f / 9) * 3})`}><BigTacha f={f} glow={0.4 + 0.6 * drop} /></g>
        </CamG>
        {cat && <CatEyes f={f} x={540} y={640} o={ease(f, tO, tO + 8)} s={0.8} />}
      </Svg>
      <CutFlash cuts={[tO]} />
      <Header />
      <Pill text="TACHA" f={f} at={tT} x={150} y={300} bg={K.yellow} size={82} rot={-3} />
      {cat && <Pill text="OLHO DE GATO" f={f} at={tO + 2} x={330} y={410} bg="#fff" size={66} rot={2} />}
    </SceneIn>
  );
};
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const tD = wt(2, 'dentro') - 3, tP = wt(2, 'prisma') - 3, tC = wt(2, 'cantinhos') - 3;
  const z = interpolate(f, [0, tP, tC, tC + 12], [0.9, 1.15, 1.15, 1.9], {...clamp, easing: Easing.bezier(0.33, 1, 0.68, 1)});
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tD} src="whoosh.wav" vol={0.4} />
      <Sfx at={tP} src="pop.wav" vol={0.5} />
      <Sfx at={tC} src="tick.wav" vol={0.5} /><Sfx at={tC + 4} src="tick.wav" vol={0.5} /><Sfx at={tC + 8} src="tick.wav" vol={0.5} />
      <Svg>
        <CamG s={z} x={0} y={0} cx={540} cy={880}>
          <g transform="translate(540,880)"><BigTacha f={f} glow={1} sweep={f >= tP ? (f - tP) / 20 : -1} /></g>
        </CamG>
        {f >= tC && [0, 1, 2, 3].map((i) => <Sparkle key={i} x={260 + i * 190} y={760 + (i % 2) * 180} s={0.6 + 0.3 * Math.sin(f / 3 + i * 2)} f={f} />)}
      </Svg>
      <CutFlash cuts={[tC]} />
      <Header />
      <Pill text="PRISMA" f={f} at={tP} x={150} y={300} bg={K.yellow} size={80} rot={-3} />
      {f >= tC && <Pill text="CANTINHOS ESPELHADOS" f={f} at={tC} x={110} y={1120} bg="#fff" size={56} rot={2} />}
    </SceneIn>
  );
};
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const tL = wt(3, 'luz') - 3, tB = wt(3, 'bate') - 3, tV = wt(3, 'volta') - 3, tO = wt(3, 'olho') - 3;
  const head: P2 = [335, 938], hit: P2 = [858, 972], hit2: P2 = [870, 952], eye: P2 = [260, 902];
  const p1 = interpolate(f, [tL, tB + 4], [0, 1], clamp);
  const p2 = interpolate(f, [tV - 2, tO + 4], [0, 1], clamp);
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tL} src="whoosh.wav" vol={0.45} />
      <Sfx at={tB + 2} src="pop.wav" vol={0.55} />
      <Sfx at={tV} src="whoosh.wav" vol={0.45} />
      <Sfx at={tO + 4} src="cash.wav" vol={0.3} />
      <Svg>
        <rect x={0} y={0} width={1080} height={1920} fill="#05080F" opacity={0.55} />
        <CamG s={1.15} x={110} y={-40} cx={540} cy={950}>
          <SideRoad f={f} water={0} stripe={false} />
          <SideCar x={150} y={1000} f={f} />
          <SideTacha x={900} glow={p1 >= 1 ? 1 : 0.2} />
          <Ray pts={[head, hit]} p={p1} />
          {p1 >= 1 && <Ray pts={[hit, hit2, eye]} p={p2} col={K.yellow} w={10} />}
          {p2 >= 1 && <circle cx={eye[0]} cy={eye[1]} r={34 + Math.sin(f / 2) * 6} fill={K.yellow} opacity={0.5} filter="url(#blur)" />}
        </CamG>
      </Svg>
      <Header />
      <Pill text="FAROL →" f={f} at={tL} x={150} y={330} bg="#fff" size={66} rot={-3} />
      <Pill text="← VOLTA PRO SEU OLHO" f={f} at={tV} x={110} y={460} bg={K.yellow} size={60} rot={2} />
    </SceneIn>
  );
};
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const tC = wt(4, 'chuva') - 3, tA = wt(4, 'agua') - 3, tS = wt(4, 'some') - 3;
  const water = interpolate(f, [tA, tA + 20], [0, 1], clamp);
  const bounce = interpolate(f, [tS - 14, tS + 2], [0, 1], clamp);
  return (
    <SceneIn>
      <Bg />
      <Rain f={f} a={interpolate(f, [0, 8], [0.3, 1], clamp)} />
      <Sfx at={0} src="rain.wav" vol={0.5} />
      <Sfx at={tA} src="whoosh.wav" vol={0.4} />
      <Sfx at={tS} src="thud.wav" vol={0.5} />
      <Svg>
        <rect x={0} y={0} width={1080} height={1920} fill="#05080F" opacity={0.5} />
        <CamG s={1.25 + f * 0.002} x={130} y={-60} cx={540} cy={950}>
          <SideRoad f={f} water={water} />
          <SideCar x={100} y={1000 - water * 10} f={f} />
          <Ray pts={[[285, 938], [550, 958], [1100, 700]]} p={bounce} col="#FFF3B0" w={9} />
          <XMark f={f} at={tS} cx={550} cy={880} r={70} />
        </CamG>
      </Svg>
      <Rain f={f + 7} a={0.7} />
      <Header />
      <Pill text="CHUVA FORTE" f={f} at={tC} x={140} y={320} bg={K.blue} color="#fff" size={68} rot={-3} />
      <Pill text="A FAIXA SOME" f={f} at={tS} x={300} y={450} bg={K.red} color="#fff" size={70} rot={2} />
    </SceneIn>
  );
};
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const tA = wt(5, 'acima') - 3, tB = wt(5, 'brilhando') - 3;
  const p1 = interpolate(f, [4, tA + 4], [0, 1], clamp), p2 = interpolate(f, [tA + 4, tB + 2], [0, 1], clamp);
  return (
    <SceneIn>
      <Bg />
      <Rain f={f} a={0.8} />
      <Sfx at={0} src="rain.wav" vol={0.35} />
      <Sfx at={tA} src="pop.wav" vol={0.55} />
      <Sfx at={tB} src="cash.wav" vol={0.35} />
      <Svg>
        <rect x={0} y={0} width={1080} height={1920} fill="#05080F" opacity={0.5} />
        <CamG s={1.4 + f * 0.003} x={-120} y={-40} cx={700} cy={950}>
          <SideRoad f={f} water={1} />
          <SideCar x={100} y={990} f={f} />
          <SideTacha x={900} glow={p1 >= 1 ? 0.7 + 0.3 * Math.sin(f / 3) : 0.25} />
          <Ray pts={[[285, 928], [858, 970]]} p={p1} />
          {p1 >= 1 && <Ray pts={[[858, 970], [260, 892]]} p={p2} col={K.yellow} w={10} />}
          {f >= tA && <path d="M960 930 L960 1000" stroke={K.yellow} strokeWidth={6} strokeDasharray="10 8" />}
        </CamG>
      </Svg>
      <Header />
      <Pill text="ACIMA DA ÁGUA ↑" f={f} at={tA} x={140} y={320} bg="#fff" size={64} rot={-3} />
      {f >= tB && <div style={{position: 'absolute', left: 150, top: 460, display: 'flex', alignItems: 'center', gap: 20, scale: String(pop(f, tB, 30, 9))}}><Check ok size={100} /><span style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 70, color: K.yellow}}>BRILHA</span></div>}
    </SceneIn>
  );
};
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const total = Math.round(DURS[6] * FPS);
  const tP = wt(6, 'passou'), tT = wt(6, 'treme') - 3, tS = wt(6, 'saiu') - 3;
  const carX = interpolate(f, [0, tT - 4, tT + 8, tS + 16], [735, 600, 520, 735], {...clamp, easing: Easing.inOut(Easing.quad)});
  const on = Math.abs(carX - 540) < 95;
  const rat = range(0, total).filter((fr) => Math.abs(interpolate(fr, [0, tT - 4, tT + 8, tS + 16], [735, 600, 520, 735], {...clamp, easing: Easing.inOut(Easing.quad)}) - 540) < 95);
  return (
    <SceneIn>
      <AbsoluteFill style={{translate: on ? shk(f, 20) : '0px 0px'}}>
        <Bg />
        <Rattle frames={rat} vol={0.55} />
        <Sfx at={tP} src="whoosh.wav" vol={0.4} />
        <Sfx at={tS} src="pop.wav" vol={0.5} />
        <Stage cam={{s: 1.05, x: 0, y: 60}}>
          <NightRoad f={f} scroll={f * 24} carX={carX} carY={1080} shake={on ? 14 : 1} rot={(carX - 735) * 0.06} dark={0.5} />
        </Stage>
        <Header />
        <Pill text="PASSOU EM CIMA?" f={f} at={Math.max(0, tP - 2)} x={130} y={320} bg="#fff" size={62} rot={-3} />
        <Pill text="TREME!" f={f} at={tT} x={600} y={450} bg={K.red} color="#fff" size={74} rot={3} />
        <Pill text="SAIU DA FAIXA" f={f} at={tS} x={140} y={1080} bg={K.yellow} size={64} rot={-2} />
      </AbsoluteFill>
    </SceneIn>
  );
};
const MiniLane: React.FC<{x: number; kind: 'w' | 'y' | 'r'; f: number; s: number}> = ({x, kind, f, s}) => {
  const up = (dx: number, dir: number, col = '#fff') => {
    const y = 1040 + Math.sin(f / 6) * 0 + ((f * 3 * dir) % 60 + 60) % 60 - 30;
    return <g transform={`translate(${x + dx},${y}) scale(1,${-dir})`}><path d="M0 -40 L28 0 L10 0 L10 40 L-10 40 L-10 0 L-28 0 Z" fill={col} stroke="#111" strokeWidth={4} /></g>;
  };
  return (
    <g opacity={s} transform={`translate(0,${(1 - s) * 40})`}>
      <rect x={x - 130} y={930} width={260} height={220} rx={16} fill={K.asph} stroke="#111" strokeWidth={5} />
      <rect x={x - 4} y={940} width={8} height={200} fill={TCOL[kind]} opacity={0.8} />
      {kind === 'w' && <>{up(-62, 1)}{up(62, 1)}</>}
      {kind === 'y' && <>{up(-62, 1)}{up(62, -1)}</>}
      {kind === 'r' && <>{up(0, -1, K.red)}<XMarkSvg x={x} y={1040} /></>}
    </g>
  );
};
const XMarkSvg: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g stroke={K.red} strokeWidth={14} strokeLinecap="round"><line x1={x + 40} y1={y - 40} x2={x + 110} y2={y + 30} /><line x1={x + 110} y1={y - 40} x2={x + 40} y2={y + 30} /></g>
);
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ts = [wt(7, 'branca') - 3, wt(7, 'amarela') - 3, wt(7, 'vermelha') - 3];
  const tC = wt(7, 'contramao') - 3;
  const cols: ('w' | 'y' | 'r')[] = ['w', 'y', 'r'];
  const labels = ['BRANCA', 'AMARELA', 'VERMELHA'];
  return (
    <SceneIn>
      <AbsoluteFill style={{translate: f >= tC && f < tC + 12 ? shk(f, 16) : '0px 0px'}}>
        <Bg />
        {ts.map((t, i) => <Sfx key={i} at={t} src="pop.wav" vol={0.5} />)}
        <Sfx at={tC} src="thud.wav" vol={0.6} />
        <Svg>
          {ts.map((t, i) => {
            if (f < t) return null;
            const s = pop(f, t, fps, 9);
            const x = 200 + i * 340;
            const act = (i === 2 ? f >= t : f < (ts[i + 1] ?? 9999)) ? 1 : 0.55;
            return <g key={i}>
              <g transform={`translate(${x},${720 - (1 - s) * 200}) scale(${0.42 * s})`} opacity={act}><BigTacha f={f} glow={act} col={TCOL[cols[i]]} /></g>
              <MiniLane x={x} kind={cols[i]} f={f} s={s} />
            </g>;
          })}
        </Svg>
        <Header />
        {ts.map((t, i) => f >= t && <div key={i} style={{position: 'absolute', top: 520, left: 200 + i * 340 - 160, width: 320, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 50, color: TCOL[cols[i]], scale: String(pop(f, t, fps, 10))}}>{labels[i]}</div>)}
        {f >= ts[0] + 4 && f < ts[1] && <Pill text="MESMO SENTIDO" f={f} at={ts[0] + 4} x={140} y={320} bg="#fff" size={60} rot={-2} />}
        {f >= ts[1] + 4 && f < ts[2] && <Pill text="SENTIDO CONTRÁRIO" f={f} at={ts[1] + 4} x={120} y={320} bg={K.yellow} size={58} rot={2} />}
        {f >= tC && <Pill text="CONTRAMÃO!" f={f} at={tC} x={240} y={320} bg={K.red} color="#fff" size={78} rot={-3} />}
      </AbsoluteFill>
    </SceneIn>
  );
};
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tQ = wt(8, 'na') - 4, tSe = wt(8, 'segue'), tAte = wt(8, 'ate');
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
        <Bg />
        <Stage cam={{s: 1.0, x: 0, y: 100}}><NightRoad f={f} scroll={f * 20} /></Stage>
        {f < tQ && <><Shade /><Header /><Big lines={['Curte e', 'MANDA']} f={f} at={0} size={120} /></>}
        {f >= tQ && <>
          <AbsoluteFill style={{background: 'rgba(10,12,16,0.6)'}} />
          <div style={{position: 'absolute', top: 300, left: 60, right: 60, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 64, color: '#fff', letterSpacing: -2}}>Na sua estrada tem…</div>
          {[['A', 'OLHO DE GATO', K.yellow, '#111', 0], ['B', 'SÓ TINTA', K.card, '#fff', 8]].map(([l, t, bg, c, d]) => {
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
const Shade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,22,26,0.92) 0%, rgba(20,22,26,0.75) 26%, rgba(20,22,26,0) 40%)'}} />;

const SCENES = [S0, S1, S2, S3, S4, S5, S6, S7, S8];
const Main: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: K.bg}}>
      <BeamDefs />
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
      <Audio src={staticFile('voice_pavimentacao-16-olho-de-gato.wav')} />
    </AbsoluteFill>
  );
};

const CapaPave16: React.FC = () => (
  <AbsoluteFill style={{background: K.bg}}>
    <BeamDefs />
    <Bg />
    <Svg><CamG s={1.0} x={0} y={160} cx={540} cy={850}>
      <NightRoad f={10} scroll={0} carY={1180} />
      {[0, 1, 2].map((i) => <Sparkle key={i} x={540} y={1180 - 223 - i * 255} s={0.6} f={i * 7} />)}
    </CamG></Svg>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,22,26,0.85) 0%, rgba(20,22,26,0.35) 45%, rgba(20,22,26,0) 60%)'}} />
    <div style={{position: 'absolute', top: 290, left: 130, right: 80, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <div style={{background: K.yellow, color: '#111', fontFamily: 'InterD', fontWeight: 800, fontSize: 32, letterSpacing: 5, padding: '12px 26px', borderRadius: 999}}>PAVIMENTAÇÃO</div>
      <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 40, color: K.yellow, letterSpacing: 2}}>#16</div>
    </div>
    <div style={{position: 'absolute', top: 385, left: 130, right: 60, fontFamily: 'InterD', fontWeight: 900, fontSize: 104, color: K.text, letterSpacing: -5, lineHeight: 0.98, textShadow: '0 8px 30px rgba(0,0,0,0.8)'}}>
      Por que<br />essas bolinhas<br />
      <span style={{display: 'inline-block', background: K.yellow, color: '#111', padding: '2px 26px 10px', borderRadius: 18, rotate: '-3deg', boxShadow: '0 14px 36px rgba(0,0,0,0.35)', letterSpacing: -3, margin: '10px 0', textShadow: 'none'}}>BRILHAM?</span>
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
    <Composition id="OlhoGato" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="CapaPave16" component={CapaPave16} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
