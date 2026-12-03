import React from 'react';
import {
  AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing, random,
} from 'remotion';
import {loadFont} from '@remotion/fonts';
import timing from './timing_pavimentacao-14-sonorizador.json';
import mouthData from './mouth_pavimentacao-14-sonorizador.json';
import {Raphael} from './Raphael';

loadFont({family: 'InterD', url: staticFile('InterDisplay-Black.otf'), weight: '900'});
loadFont({family: 'InterD', url: staticFile('InterDisplay-ExtraBold.otf'), weight: '800'});
loadFont({family: 'InterD', url: staticFile('Inter-SemiBold.otf'), weight: '600'});

const FPS = 30;
const DURS: number[] = timing.durs;
const STARTS = DURS.map((_, i) => DURS.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = Math.round(DURS.reduce((a, b) => a + b, 0) * FPS);
const HANDLE = '@eng.raphaelserra';
const SERIES = 'PAVIMENTAÇÃO · 14';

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
const LEVELS = [0.12, 0.25, 0.35, 0.5, 0.68, 0.95, 0.9, 1, 1];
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
      <div style={{fontFamily: 'InterD', fontWeight: 800, fontSize: 24, color: K.grey, letterSpacing: 4, whiteSpace: 'nowrap'}}>ATENÇÃO</div>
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

// ---------- cenas ----------
const GROUPS0 = [820, 420, 20, -380, -780];
const Shade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,22,26,0.92) 0%, rgba(20,22,26,0.75) 26%, rgba(20,22,26,0) 40%)'}} />;
const S0: React.FC = () => {
  const f = useCurrentFrame();
  const total = Math.round(DURS[0] * FPS);
  const scroll = f * 26, carY = 1060;
  const rat = range(0, total).filter((fr) => overStrip(fr * 26, GROUPS0, carY));
  const on = overStrip(scroll, GROUPS0, carY);
  return (
    <SceneIn>
      <AbsoluteFill style={{translate: on ? shk(f, 16) : '0px 0px'}}>
        <Bg />
        <Sfx at={0} src="car.wav" vol={0.5} />
        <Rattle frames={rat} />
        <Sfx at={wt(0, 'pedagio') - 2} src="whoosh.wav" vol={0.45} />
        <Stage cam={{s: 1.0 + f * 0.0015, x: 0, y: 0}}>
          <TopRoad f={f} scroll={scroll} groups={GROUPS0} toll={-1300}>
            <TopCar x={735} y={carY} f={f} shake={on ? 14 : 2} />
          </TopRoad>
        </Stage>
        <Shade /><Header />
        <Big lines={['Por que', 'faz TRRRR?']} f={f} at={0} size={118} />
      </AbsoluteFill>
    </SceneIn>
  );
};
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const cam = useCam(1, 1);
  const tF = wt(1, 'faixinhas') - 3, tS = wt(1, 'sonorizadores') - 3;
  const scroll = 300 + f * 5;
  const glow = f >= tF ? 0.5 + 0.5 * Math.sin(f / 3) : 0;
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tF} src="pop.wav" vol={0.5} />
      <Sfx at={tS} src="whoosh.wav" vol={0.5} />
      <Sfx at={tS + 6} src="pop.wav" vol={0.5} />
      <Stage cam={{s: cam.s * (1 + ease(f, tS - 10, tS + 10) * 0.2), x: cam.x, y: cam.y}}>
        <TopRoad f={f} scroll={scroll} groups={[300, 40]} glow={glow}>
          <TopCar x={735} y={1350 - f * 3} f={f} shake={2} />
        </TopRoad>
        {f >= tF && [0, 1, 2].map((i) => <Arrow key={i} x={60} y={640 + i * 70} dir={1} f={f} at={tF + i * 3} />)}
      </Stage>
      <CutFlash cuts={cam.cut} />
      <Header />
      <Pill text="FAIXINHAS" f={f} at={tF} x={140} y={320} bg="#fff" size={60} rot={-3} />
      <Pill text="SONORIZADORES" f={f} at={tS} x={120} y={440} bg={K.yellow} size={78} rot={2} />
    </SceneIn>
  );
};
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const tT = wt(2, 'tinta') - 3, tR = wt(2, 'relevo') - 3, tSu = wt(2, 'sulcos') - 3;
  const sulco = f >= tSu - 2;
  const off = f * 3;
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={tT} src="pop.wav" vol={0.5} />
      <Sfx at={tR} src="thud.wav" vol={0.5} />
      <Sfx at={tSu - 2} src="whoosh.wav" vol={0.5} />
      <Sfx at={tSu + 4} src="thud.wav" vol={0.5} />
      <Stage cam={sulco ? {s: 2.3 + (f - tSu) * 0.004, x: -40, y: -40} : {s: 2.1 + f * 0.004, x: 0, y: -40}}>
        {!sulco && <Profile off={off} kind="relevo" h={interpolate(f, [tT - 4, tR + 8], [0.05, 1], clamp)} />}
        {!sulco && f < tR && f > tT - 6 && new Array(4).fill(0).map((_, i) => { const p = ((f + i * 6) % 24) / 24; return <rect key={i} x={300 + i * 140} y={700 + p * 180} width={22} height={40} rx={10} fill="#F4F4F0" opacity={1 - p * 0.6} />; })}
        {sulco && <Profile off={off} kind="sulco" h={ease(f, tSu, tSu + 10)} />}
      </Stage>
      <CutFlash cuts={[tSu - 2]} />
      {!sulco && <Pill text="TINTA GROSSA" f={f} at={tT} x={130} y={330} bg="#fff" size={68} rot={-3} />}
      {!sulco && <Pill text="EM RELEVO ↑" f={f} at={tR} x={300} y={460} bg={K.yellow} size={70} rot={2} />}
      {sulco && <Pill text="OU SULCOS ↓" f={f} at={tSu} x={150} y={360} bg={K.yellow} size={78} rot={-2} />}
    </SceneIn>
  );
};
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const total = Math.round(DURS[3] * FPS);
  const tP = wt(3, 'pneu') - 3, tSo = wt(3, 'sobe') - 3, tD = wt(3, 'desce') - 3, tR = wt(3, 'rapidinho') - 3;
  const spd = f < tR ? 9 : 18;
  const off = f < tR ? f * 9 : tR * 9 + (f - tR) * 18;
  const ph = (((540 - 22 + off) % SP) + SP) % SP / SP;
  const lift = Math.max(0, Math.cos(ph * Math.PI * 2)) * 0.9;
  const rat = range(0, total, 3);
  return (
    <SceneIn>
      <Bg /><Header />
      <Rattle frames={rat} vol={0.35} />
      <Sfx at={tSo} src="pop.wav" vol={0.45} /><Sfx at={tD} src="pop.wav" vol={0.45} /><Sfx at={tR} src="whoosh.wav" vol={0.4} />
      <Stage cam={{s: 1.05 + ease(f, tR - 4, tR + 8) * 0.2 + spd * 0, x: 0, y: -160}}>
        <Profile off={off} kind="relevo" h={1} />
        <g transform={`translate(540,${880 - lift * 26})`}><g transform="scale(0.95)"><Tire f={f} lift={0} /></g></g>
        {f >= tSo && <g transform={`translate(860,${600 - lift * 60})`}><path d="M0 -70 L40 -10 L14 -10 L14 50 L-14 50 L-14 -10 L-40 -10 Z" fill={K.yellow} stroke="#111" strokeWidth={5} /></g>}
        {f >= tD && <g transform={`translate(220,${600 + lift * 60})`}><path d="M0 70 L40 10 L14 10 L14 -50 L-14 -50 L-14 10 L-40 10 Z" fill={K.yellow} stroke="#111" strokeWidth={5} /></g>}
      </Stage>
      <Pill text="PNEU" f={f} at={tP} x={150} y={330} bg="#fff" size={60} rot={-3} />
      <Pill text="SOBE ↑" f={f} at={tSo} x={140} y={830} bg={K.yellow} size={66} rot={3} />
      <Pill text="DESCE ↓" f={f} at={tD} x={560} y={830} bg={K.yellow} size={66} rot={-2} />
      <Pill text="RAPIDINHO!" f={f} at={tR} x={300} y={980} bg={K.red} color="#fff" size={64} rot={-3} />
    </SceneIn>
  );
};
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const total = Math.round(DURS[4] * FPS);
  const tT = wt(4, 'treme') - 3, tV = wt(4, 'volante') - 3, tB = wt(4, 'barulho') - 3;
  const sh = f >= tV ? 12 : 6;
  return (
    <SceneIn>
      <AbsoluteFill style={{translate: shk(f, f >= tT ? 18 : 6)}}>
        <Bg />
        <Rattle frames={range(0, total, 2)} vol={0.5} />
        <Sfx at={tB} src="whoosh.wav" vol={0.4} />
        <Stage cam={{s: f >= tV ? 1.25 : 1.0, x: 0, y: f >= tV ? -120 : 0}}>
          <Cabin f={f} shake={sh} speed={14} />
          {f >= tB && <><SoundWaves x={760} y={1080} f={f} /><g transform="scale(-1,1) translate(-1080,0)"><SoundWaves x={760} y={1080} f={f} /></g></>}
        </Stage>
        <CutFlash cuts={[tV]} />
        <Header />
        <Pill text="TREME" f={f} at={tT} x={140} y={330} bg={K.red} color="#fff" size={70} rot={-3} />
        <Pill text="VIBRA" f={f} at={tV} x={600} y={330} bg="#fff" size={70} rot={3} />
        <Trrr f={f} at={tB} x={260} y={470} size={150} />
      </AbsoluteFill>
    </SceneIn>
  );
};
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const tP = wt(5, 'proposito') - 3, tA = wt(5, 'acorda') - 3, tC = wt(5, 'cansado') - 3, tCel = wt(5, 'celular') - 3;
  const awake = f >= tA ? 1 : 0;
  const total = Math.round(DURS[5] * FPS);
  const cel = f >= tCel - 6;
  return (
    <SceneIn>
      <AbsoluteFill style={{translate: f >= tA && f < tA + 14 ? shk(f, 20) : '0px 0px'}}>
        <Bg />
        <Rattle frames={range(tA, tA + 16, 2)} vol={0.5} />
        <Sfx at={tP} src="pop.wav" vol={0.5} />
        <Sfx at={tA} src="thud.wav" vol={0.6} />
        <Sfx at={tCel - 6} src="whoosh.wav" vol={0.4} />
        <Rattle frames={range(tCel, total, 3)} vol={0.3} />
        <Stage cam={{s: cel ? 1.15 : 1.0, x: 0, y: cel ? 40 : 0}}>
          <rect x={-200} y={-200} width={1480} height={2400} fill="#141820" />
          <Driver f={f} awake={cel ? (f >= tCel + 8 ? 1 : 0) : awake} phone={cel ? 1 : 0} />
          {!cel && <Zzz f={f} o={f < tA ? 1 : 0} />}
          {f >= tA && !cel && f < tA + 30 && <text x={820} y={560} fontFamily="InterD" fontWeight={900} fontSize={170} fill={K.red}>!</text>}
          {cel && f >= tCel + 8 && <text x={820} y={560} fontFamily="InterD" fontWeight={900} fontSize={170} fill={K.red}>!</text>}
          <g transform="translate(0,-60)"><g transform={`translate(540,1110) rotate(${f >= tA ? (random('d' + f) - 0.5) * 10 : 0})`}><circle r={240} fill="none" stroke="#111" strokeWidth={62} /><circle r={240} fill="none" stroke="#3A3D42" strokeWidth={46} /></g></g>
        </Stage>
        <CutFlash cuts={[tCel - 6]} />
        <Header />
        <Pill text="DE PROPÓSITO" f={f} at={tP} x={130} y={320} bg={K.yellow} size={66} rot={-3} />
        {!cel && <Pill text="CANSADO" f={f} at={tC} x={560} y={440} bg="#fff" size={56} rot={3} />}
        {cel && <Pill text="NO CELULAR" f={f} at={tCel} x={560} y={440} bg={K.blue} color="#fff" size={56} rot={3} />}
        {!cel && <Pill text="ACORDA!" f={f} at={tA} x={150} y={450} bg={K.red} color="#fff" size={74} rot={-2} />}
      </AbsoluteFill>
    </SceneIn>
  );
};
const CurveRoad: React.FC<{f: number; carP: number}> = ({f, carP}) => {
  const path = 'M540 1700 L540 1000 Q540 640 1000 520 L1500 420';
  const cx = carP < 0.6 ? 540 : 540 + (carP - 0.6) * 600, cy = 1500 - carP * 700;
  return (
    <g>
      <rect x={-400} y={-600} width={1880} height={3200} fill="#2C3A2A" />
      <path d={path} stroke={K.asph} strokeWidth={360} fill="none" />
      <path d={path} stroke={K.yellow} strokeWidth={12} strokeDasharray="70 60" strokeDashoffset={-f * 4} fill="none" />
      {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={370} y={1180 + k * 34} width={340} height={18} rx={4} fill="#F4F4F0" stroke="#111" strokeWidth={2} />)}
      <g transform="translate(220,760)"><rect x={-8} y={0} width={16} height={180} fill="#888" /><rect x={-70} y={-70} width={140} height={140} transform="rotate(45)" fill={K.yellow} stroke="#111" strokeWidth={6} /><path d="M-20 40 L-20 -5 Q-20 -30 15 -30 L15 -45 L40 -22 L15 0 L15 -14 Q0 -14 0 -2 L0 40 Z" fill="#111" /></g>
      <TopCar x={cx} y={cy} f={f} rot={carP < 0.6 ? 0 : (carP - 0.6) * 120} shake={Math.abs(cy - 1280) < 140 ? 12 : 1} />
    </g>
  );
};
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const tPe = wt(6, 'pedagio') - 3, tCu = wt(6, 'curva') - 3, tAc = wt(6, 'acostamento') - 3;
  const total = Math.round(DURS[6] * FPS);
  const part = f < tCu ? 0 : f < tAc ? 1 : 2;
  const drift = part === 2 ? interpolate(f, [tAc, tAc + 14, tAc + 30], [735, 265, 735], {...clamp, easing: Easing.inOut(Easing.quad)}) : 735;
  const onEdge = part === 2 && drift < 330;
  return (
    <SceneIn>
      <Bg />
      <Sfx at={0} src="whoosh.wav" vol={0.4} />
      <Sfx at={tPe} src="pop.wav" vol={0.5} /><Sfx at={tCu} src="pop.wav" vol={0.5} /><Sfx at={tAc} src="pop.wav" vol={0.5} />
      <Rattle frames={range(tAc + 8, tAc + 22, 2)} vol={0.5} />
      <Rattle frames={range(tCu + 14, tCu + 26, 2)} vol={0.4} />
      {part === 0 && <Stage cam={{s: 0.9 + f * 0.004, x: 0, y: 120}}><TopRoad f={f} scroll={700 + f * 8} groups={[-300, -560]} toll={-900}><TopCar x={735} y={1350} f={f} shake={2} /></TopRoad></Stage>}
      {part === 1 && <Stage cam={{s: 1.0, x: 0, y: 0}}><CurveRoad f={f} carP={interpolate(f, [tCu, tAc], [0, 0.85], clamp)} /></Stage>}
      {part === 2 && <AbsoluteFill style={{translate: onEdge ? shk(f, 14) : '0px 0px'}}><Stage cam={{s: 1.0, x: 120, y: 0}}><TopRoad f={f} scroll={f * 20} edge><TopCar x={drift} y={1060} f={f} shake={onEdge ? 12 : 2} rot={(735 - drift) * -0.03} /></TopRoad></Stage></AbsoluteFill>}
      <CutFlash cuts={[tCu, tAc]} />
      <Header />
      {part === 0 && <Pill text="PEDÁGIO" f={f} at={tPe} x={150} y={330} bg={K.yellow} size={74} rot={-3} />}
      {part === 1 && <Pill text="CURVA" f={f} at={tCu} x={560} y={330} bg={K.yellow} size={74} rot={3} />}
      {part === 2 && <Pill text="ACOSTAMENTO" f={f} at={tAc} x={330} y={330} bg={K.yellow} size={70} rot={-2} />}
      {f > total + 100 && null}
    </SceneIn>
  );
};
const Speedo: React.FC<{v: number}> = ({v}) => {
  const a = -120 + (v / 140) * 240;
  return (
    <g transform="translate(800,720)">
      <circle r={150} fill="#141820" stroke={K.yellow} strokeWidth={10} />
      {new Array(8).fill(0).map((_, i) => <rect key={i} x={-4} y={-140} width={8} height={26} fill="#fff" transform={`rotate(${-120 + i * 34.3})`} />)}
      <rect x={-6} y={-120} width={12} height={120} rx={6} fill={K.red} transform={`rotate(${a})`} />
      <circle r={18} fill="#fff" />
      <text y={92} textAnchor="middle" fontFamily="InterD" fontWeight={900} fontSize={52} fill="#fff">{Math.round(v)}</text>
    </g>
  );
};
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const tO = wt(7, 'ouviu'), tT = wt(7, 'tira') - 3, tA = wt(7, 'presta') - 3;
  const v = interpolate(f, [tT, tT + 30], [110, 60], clamp);
  const sp = v / 110 * 26;
  const scroll = f < tT ? f * 26 : tT * 26 + (f - tT) * sp;
  const on = f < tT + 6;
  return (
    <SceneIn>
      <AbsoluteFill style={{translate: on ? shk(f, 14) : '0px 0px'}}>
        <Bg />
        <Rattle frames={range(0, tT + 6, 2)} vol={0.45} />
        <Sfx at={tT} src="whoosh.wav" vol={0.45} />
        <Sfx at={tA} src="cash.wav" vol={0.3} />
        <Stage cam={{s: 1.0, x: 0, y: 60}}>
          <TopRoad f={f} scroll={scroll - 200} groups={[200, -60, -320, -580]} toll={-1500}>
            <TopCar x={735} y={1100} f={f} shake={on ? 12 : 1} />
          </TopRoad>
          <Speedo v={v} />
        </Stage>
        <Shade /><Header />
        <Big lines={['OUVIU?', 'TIRA O PÉ']} f={f} at={Math.max(0, tO - 2)} size={116} />
        {f >= tA && <div style={{position: 'absolute', left: 140, top: 540, scale: String(pop(f, tA, 30, 9))}}><Check ok size={120} /></div>}
      </AbsoluteFill>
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
          <Stage cam={{s: 1.0, x: 0, y: 60}}><TopRoad f={f} scroll={f * 10} groups={[300, 40]} toll={-500}><TopCar x={735} y={1150} f={f} shake={1} /></TopRoad></Stage>
          <Shade /><Header />
          <Big lines={['Curte e', 'MANDA']} f={f} at={0} size={120} />
        </>}
        {f >= tQ && <>
          <Bg />
          <Stage cam={{s: 1.0, x: 0, y: 100}}><TopRoad f={f} scroll={f * 22} groups={[300, 40, -220, -480, -740, -1000]}><TopCar x={735} y={1100} f={f} shake={10} /></TopRoad></Stage>
          <AbsoluteFill style={{background: 'rgba(10,12,16,0.6)'}} />
          <div style={{position: 'absolute', top: 300, left: 60, right: 60, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 66, color: '#fff', letterSpacing: -2}}>Já levou susto com o TRRRR?</div>
          {[['A', 'SIM', K.yellow, '#111', 0], ['B', 'NÃO', K.card, '#fff', 8]].map(([l, t, bg, c, d]) => {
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
      <Audio src={staticFile('voice_pavimentacao-14-sonorizador.wav')} />
    </AbsoluteFill>
  );
};

const CapaPave14: React.FC = () => (
  <AbsoluteFill style={{background: K.bg}}>
    <Bg />
    <Svg><CamG s={1.0} x={0} y={120} cx={540} cy={850}>
      <TopRoad f={10} scroll={0} groups={[880, 620]}>
        <TopCar x={735} y={1150} f={3} shake={0} rot={-4} />
        <SoundWaves x={760} y={1150} f={4} /><g transform="translate(1470,0) scale(-1,1)"><SoundWaves x={760} y={1150} f={4} /></g>
      </TopRoad>
    </CamG></Svg>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,22,26,0.85) 0%, rgba(20,22,26,0.35) 45%, rgba(20,22,26,0) 60%)'}} />
    <div style={{position: 'absolute', top: 290, left: 130, right: 80, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <div style={{background: K.yellow, color: '#111', fontFamily: 'InterD', fontWeight: 800, fontSize: 32, letterSpacing: 5, padding: '12px 26px', borderRadius: 999}}>PAVIMENTAÇÃO</div>
      <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 40, color: K.yellow, letterSpacing: 2}}>#14</div>
    </div>
    <div style={{position: 'absolute', top: 385, left: 130, right: 60, fontFamily: 'InterD', fontWeight: 900, fontSize: 112, color: K.text, letterSpacing: -5, lineHeight: 0.98, textShadow: '0 8px 30px rgba(0,0,0,0.8)'}}>
      Por que<br />a pista faz<br />
      <span style={{display: 'inline-block', background: K.yellow, color: '#111', padding: '2px 26px 10px', borderRadius: 18, rotate: '-3deg', boxShadow: '0 14px 36px rgba(0,0,0,0.35)', letterSpacing: -3, margin: '10px 0', textShadow: 'none'}}>TRRRR?</span>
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
    <Composition id="Sonorizador" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="CapaPave14" component={CapaPave14} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
