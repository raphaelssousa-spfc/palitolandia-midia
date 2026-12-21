import React from 'react';
import {
  AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing, random,
} from 'remotion';
import {loadFont} from '@remotion/fonts';
import timing from './timing_pavimentacao-20-buraco-embaixo.json';

loadFont({family: 'InterD', url: staticFile('InterDisplay-Black.otf'), weight: '900'});
loadFont({family: 'InterD', url: staticFile('InterDisplay-ExtraBold.otf'), weight: '800'});
loadFont({family: 'InterD', url: staticFile('Inter-SemiBold.otf'), weight: '600'});

const FPS = 30;
const DURS: number[] = timing.durs;
const STARTS = DURS.map((_, i) => DURS.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = Math.round(DURS.reduce((a, b) => a + b, 0) * FPS);
const HANDLE = '@eng.raphaelserra';
const SERIES = 'ENGENHARIA DE ESTRADA';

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

// ---------- iso ----------
const CS = Math.cos(Math.PI / 6);
type P3 = [number, number, number];
type P2 = [number, number];
const iso = ([x, y, z]: P3): P2 => [(x - y) * CS, (x + y) * 0.5 - z];
const pts = (ps: P3[]) => ps.map((p) => iso(p).join(',')).join(' ');
const Poly: React.FC<{p: P3[]; fill: string; stroke?: string; sw?: number; op?: number}> = ({p, fill, stroke, sw, op}) => (
  <polygon points={pts(p)} fill={fill} stroke={stroke ?? K.stroke} strokeWidth={sw ?? 2} strokeLinejoin="round" opacity={op ?? 1} />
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
const partial = (ps: P2[], p: number): P2[] => {
  if (p <= 0) return [];
  const seg = ps.slice(1).map((q, i) => Math.hypot(q[0] - ps[i][0], q[1] - ps[i][1]));
  let L = seg.reduce((a, b) => a + b, 0) * Math.min(1, p);
  const out: P2[] = [ps[0]];
  for (let i = 0; i < seg.length; i++) {
    if (L >= seg[i]) { out.push(ps[i + 1]); L -= seg[i]; }
    else { const f = L / seg[i]; out.push([ps[i][0] + (ps[i + 1][0] - ps[i][0]) * f, ps[i][1] + (ps[i + 1][1] - ps[i][1]) * f]); break; }
  }
  return out;
};
const path = (ps: P2[], close = false) => 'M' + ps.map((a) => a.join(',')).join(' L') + (close ? ' Z' : '');

// ---------- road ----------
const X0 = -330, W = 660, Y0 = -150, D = 300;
const HC: [number, number] = [60, 10];
const HOLE: P3[] = new Array(14).fill(0).map((_, i) => {
  const a = (i / 14) * Math.PI * 2, r = 95 + random('hole' + i) * 30;
  return [HC[0] + Math.cos(a) * r, HC[1] + Math.sin(a) * r * 0.8, 0];
});
const holeAt = (s: number): P2[] => HOLE.map(([x, y]) => iso([HC[0] + (x - HC[0]) * s, HC[1] + (y - HC[1]) * s, 0.6]));
const CRACKS: P2[][] = new Array(16).fill(0).map((_, i) => {
  const a0 = (i / 16) * Math.PI * 2 + random('ca' + i) * 0.3;
  let x = HC[0] + Math.cos(a0) * 110, y = HC[1] + Math.sin(a0) * 90, a = a0;
  const out: P3[] = [[x, y, 0.6]];
  for (let k = 0; k < 5; k++) {
    a += (random(`c${i}-${k}`) - 0.5) * 1.4;
    x = Math.max(X0 + 10, Math.min(X0 + W - 10, x + Math.cos(a) * (28 + random(`cl${i}-${k}`) * 30)));
    y = Math.max(Y0 + 30, Math.min(Y0 + D - 30, y + Math.sin(a) * (24 + random(`cm${i}-${k}`) * 24)));
    out.push([x, y, 0.6]);
  }
  return out.map(iso);
});

type RoadState = {f: number; top?: string; hole?: number; cracks?: number; seep?: number; puddle?: number; holeWater?: boolean; asphT?: number; patch?: number; sinkX?: number | null; fresh?: boolean};
const Road: React.FC<RoadState> = ({f, top = K.asphS, hole = 0, cracks = 0, seep = 0, puddle = 0, holeWater = true, asphT = 32, patch = 0, sinkX = null}) => {
  const layers: [number, number, string][] = [[-170, -115, K.soil], [-115, -75, K.sub], [-75, -asphT, K.base], [-asphT, 0, K.asph]];
  return (
    <g>
      {layers.map(([z0, z1, col], i) => (
        <g key={i}>
          <Poly p={[[X0, Y0 + D, z0], [X0 + W, Y0 + D, z0], [X0 + W, Y0 + D, z1], [X0, Y0 + D, z1]]} fill={col} />
          <Poly p={[[X0 + W, Y0, z0], [X0 + W, Y0 + D, z0], [X0 + W, Y0 + D, z1], [X0 + W, Y0, z1]]} fill={col} op={0.85} />
        </g>
      ))}
      {new Array(44).fill(0).map((_, i) => {
        const q = iso([X0 + random('gx' + i) * W, Y0 + D, -72 + random('gz' + i) * (72 - asphT - 4)]);
        return <circle key={i} cx={q[0]} cy={q[1]} r={2 + random('gr' + i) * 4} fill="rgba(0,0,0,0.25)" />;
      })}
      {/* water seeping into base (front face) */}
      {seep > 0 && (
        <g opacity={0.6}>
          <Poly p={[[-40, Y0 + D, -asphT], [200, Y0 + D, -asphT], [200, Y0 + D, -asphT - (115 - asphT) * seep], [-40, Y0 + D, -asphT - (115 - asphT) * seep]]} fill={K.blue} sw={0} />
          {new Array(8).fill(0).map((_, i) => {
            const ph = ((f + i * 7) % 30) / 30;
            const q = iso([-20 + i * 28, Y0 + D, -asphT - ph * (115 - asphT) * seep]);
            return <circle key={i} cx={q[0]} cy={q[1]} r={5} fill="#BFE3FA" opacity={1 - ph} />;
          })}
        </g>
      )}
      <Poly p={[[X0, Y0, 0], [X0 + W, Y0, 0], [X0 + W, Y0 + D, 0], [X0, Y0 + D, 0]]} fill={top} />
      {new Array(5).fill(0).map((_, i) => <Poly key={i} p={[[X0 + 20 + i * 140, -6, 0.5], [X0 + 90 + i * 140, -6, 0.5], [X0 + 90 + i * 140, 6, 0.5], [X0 + 20 + i * 140, 6, 0.5]]} fill={K.yellow} sw={0} />)}
      <Poly p={[[X0, Y0 + 14, 0.5], [X0 + W, Y0 + 14, 0.5], [X0 + W, Y0 + 24, 0.5], [X0, Y0 + 24, 0.5]]} fill="#FFFFFF" sw={0} op={0.85} />
      <Poly p={[[X0, Y0 + D - 24, 0.5], [X0 + W, Y0 + D - 24, 0.5], [X0 + W, Y0 + D - 14, 0.5], [X0, Y0 + D - 14, 0.5]]} fill="#FFFFFF" sw={0} op={0.85} />
      {sinkX !== null && (() => { const c = iso([sinkX, -75, 0]); return <ellipse cx={c[0]} cy={c[1]} rx={150} ry={60} fill="rgba(0,0,0,0.35)" />; })()}
      {/* cracks */}
      {cracks > 0 && CRACKS.map((c, i) => {
        const q = partial(c, interpolate(cracks, [i / 32, Math.min(1, i / 32 + 0.6)], [0, 1], clamp));
        return q.length > 1 ? <path key={i} d={path(q)} stroke="#111" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null;
      })}
      {/* puddle */}
      {puddle > 0 && (() => { const c = iso([HC[0], HC[1], 0.6]); return <g><ellipse cx={c[0]} cy={c[1]} rx={210 * puddle} ry={110 * puddle} fill={K.blue} opacity={0.75} /><ellipse cx={c[0] - 40 * puddle} cy={c[1] - 20 * puddle} rx={60 * puddle} ry={10 * puddle} fill="white" opacity={0.45} /></g>; })()}
      {/* hole */}
      {hole > 0 && (
        <g>
          <path d={path(holeAt(hole), true)} fill={K.hole} stroke="#000" strokeWidth={3} />
          <path d={path(holeAt(hole * 0.8).map(([x, y]) => [x, y + 16 * hole] as P2), true)} fill={K.base} opacity={0.55} />
          {holeWater && <path d={path(holeAt(hole * 0.62).map(([x, y]) => [x, y + 16 * hole] as P2), true)} fill={K.blue} opacity={0.9} />}
          {new Array(9).fill(0).map((_, i) => { const q = holeAt(hole * 1.05)[(i * 3) % 14]; return <circle key={i} cx={q[0] + (random('pb' + i) - 0.5) * 50 * hole} cy={q[1] + (random('pc' + i) - 0.5) * 30 * hole} r={(5 + random('pd' + i) * 6) * hole} fill={K.base} stroke="#000" strokeWidth={2} />; })}
        </g>
      )}
      {/* patch */}
      {patch > 0 && <path d={path(holeAt(1.12 * patch), true)} fill="#2A2C30" stroke="#55595F" strokeWidth={5} />}
    </g>
  );
};

const Car: React.FC<{x: number; y?: number; color?: string}> = ({x, y = 70, color = '#E63946'}) => (
  <g>
    <Box x={x - 60} y={y - 34} z={6} w={120} d={68} h={30} top={color} left="#B02A33" right="#C8303A" />
    <Box x={x - 30} y={y - 30} z={36} w={60} d={60} h={24} top="#DDEFFC" left="#9FD3F7" right="#7FBCE8" />
  </g>
);
const Truck: React.FC<{x: number; y?: number}> = ({x, y = -75}) => (
  <g>
    <Box x={x - 150} y={y - 42} z={10} w={230} d={84} h={120} top="#F1F1F1" left="#D8D8D8" right="#C4C4C4" />
    <Box x={x + 86} y={y - 40} z={10} w={70} d={80} h={88} top={K.yellow} left="#E0A800" right="#C99700" />
    <Box x={x + 130} y={y - 34} z={60} w={26} d={68} h={30} top="#DDEFFC" left="#9FD3F7" right="#7FBCE8" />
  </g>
);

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
const LEVELS = [0.3, 0.8, 0.62, 0.45, 0.3, 0.08, 0.9, 1];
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
      <div style={{fontFamily: 'InterD', fontWeight: 800, fontSize: 24, color: K.grey, letterSpacing: 4, whiteSpace: 'nowrap'}}>CONDIÇÃO DA PISTA</div>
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
const Note: React.FC<{text: string}> = ({text}) => <div style={{position: 'absolute', top: 480, left: 124, fontFamily: 'InterD', fontWeight: 600, fontSize: 28, color: K.grey}}>{text}</div>;
const Check: React.FC<{ok: boolean; size?: number}> = ({ok, size = 64}) => (
  <div style={{width: size, height: size, borderRadius: size / 2, background: ok ? K.green : K.red, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: size * 0.62, color: ok ? '#0B3D25' : '#fff'}}>{ok ? '✓' : '✕'}</div>
);

// ---------- mistura asfáltica em close ----------
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const lerpC = (a: string, b: string, t: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t)))).join(',')})`; };
const binderCol = (age: number) => lerpC('#121316', '#5B5D62', age);
const STONES = new Array(46).fill(0).map((_, i) => {
  const cx = -350 + random('mx' + i) * 700, cy = -165 + random('my' + i) * 330, r = 24 + random('mr' + i) * 26;
  const n = 7;
  const p = new Array(n).fill(0).map((__, k) => { const a = (k / n) * Math.PI * 2 + random(`ma${i}`); const rr = r * (0.72 + random(`mq${i}-${k}`) * 0.4); return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr * 0.85).toFixed(1)}`; }).join(' ');
  return {cx, cy, r, p, col: ['#8E9399', '#A9ADB2', '#7A7F86', '#B8B2A6'][i % 4]};
});
type MixP = {f: number; stones?: number; binder?: number; film?: number; age?: number; oil?: number; cracks?: number; topWear?: number};
const Mix: React.FC<MixP> = ({f, stones = 1, binder = 1, film = 1, age = 0, oil = 0, cracks = 0, topWear = 0}) => {
  const bc = binderCol(age);
  return (
    <g>
      <defs><clipPath id="mixclip"><rect x={-380} y={-190} width={760} height={380} rx={26} /></clipPath></defs>
      <rect x={-380} y={-190} width={760} height={380} rx={26} fill="#2B2E33" stroke="#111" strokeWidth={6} />
      <g clipPath="url(#mixclip)">
        <rect x={-380} y={190 - 380 * binder} width={760} height={380 * binder} fill={bc} />
        {STONES.map((s, i) => {
          const sc = interpolate(stones, [i / 60, i / 60 + 0.25], [0, 1], clamp);
          if (sc <= 0) return null;
          const wear = s.cy < -90 ? topWear : 0;
          const fo = Math.max(0, film * binder * (1 - wear));
          return (
            <g key={i} transform={`translate(${s.cx},${s.cy}) scale(${sc}) translate(${-s.cx},${-s.cy})`}>
              <polygon points={s.p} fill={s.col} stroke={bc} strokeWidth={4 + 10 * fo} strokeLinejoin="round" />
              <polygon points={s.p} fill={bc} opacity={fo * 0.94} />
              <circle cx={s.cx - s.r * 0.3} cy={s.cy - s.r * 0.3} r={s.r * 0.18} fill="#fff" opacity={0.25 * (1 - fo)} />
            </g>
          );
        })}
        {oil > 0 && new Array(12).fill(0).map((_, i) => {
          const ph = ((f * 1.1 + i * 9) % 40) / 40;
          const x = -330 + random('ox' + i) * 660;
          return <ellipse key={i} cx={x + Math.sin(f / 8 + i) * 8} cy={150 - ph * 380} rx={11} ry={15} fill="#C99A2E" stroke="#5A3F0A" strokeWidth={3} opacity={oil * (1 - ph)} />;
        })}
        {cracks > 0 && [[-300, -190, -250, -60, -280, 40], [20, -190, 60, -80, 10, 30, 50, 120], [250, -190, 210, -40, 260, 60]].map((c, i) => {
          const ps: P2[] = []; for (let k = 0; k < c.length; k += 2) ps.push([c[k], c[k + 1]]);
          const q = partial(ps, interpolate(cracks, [i * 0.15, i * 0.15 + 0.6], [0, 1], clamp));
          return q.length > 1 ? <path key={i} d={path(q)} stroke="#0A0A0A" strokeWidth={9} fill="none" strokeLinecap="round" /> : null;
        })}
      </g>
    </g>
  );
};
// faixa de pista vista de cima
const DOTS = new Array(150).fill(0).map((_, i) => ({x: random('px' + i), y: random('py' + i), r: 4 + random('pr' + i) * 9, c: ['#8E9399', '#A9ADB2', '#7A7F86'][i % 3]}));
const Patch: React.FC<{x: number; y: number; w: number; h: number; film: number; age: number; label?: string; lc?: string}> = ({x, y, w, h, film, age, label, lc = K.yellow}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={22} fill={binderCol(age)} stroke="#111" strokeWidth={6} />
    {DOTS.map((d, i) => <circle key={i} cx={x + 14 + d.x * (w - 28)} cy={y + 14 + d.y * (h - 28)} r={d.r} fill={lerpC('#1A1B1E', d.c, 1 - film)} />)}
    {new Array(4).fill(0).map((_, i) => <rect key={i} x={x + 30 + i * (w / 4)} y={y + h / 2 - 8} width={w / 8} height={16} fill={K.yellow} opacity={0.35 + 0.6 * film} />)}
    {label && <text x={x + 26} y={y + 62} fontFamily="InterD" fontWeight={900} fontSize={48} fill={lc}>{label}</text>}
  </g>
);
const Sun: React.FC<{f: number; x: number; y: number; s?: number}> = ({f, x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <g transform={`rotate(${f * 2})`}>{new Array(12).fill(0).map((_, i) => <rect key={i} x={-8} y={-128} width={16} height={40} rx={8} fill={K.yellow} transform={`rotate(${i * 30})`} />)}</g>
    <circle r={78} fill={K.yellow} stroke="#111" strokeWidth={6} />
    <circle r={58} fill="#FFD84D" />
  </g>
);
const Barrel: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-70} y={-100} width={140} height={200} rx={18} fill="#1E2024" stroke="#111" strokeWidth={6} />
    {[-55, 0, 55].map((yy) => <rect key={yy} x={-74} y={yy - 7} width={148} height={14} rx={6} fill={K.yellow} stroke="#111" strokeWidth={4} />)}
    <path d="M0 -40 Q26 -6 0 18 Q-26 -6 0 -40 Z" fill="#000" stroke={K.yellow} strokeWidth={4} transform="translate(0,6)" />
  </g>
);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute'}}>{children}</svg>;
const shotOf = (f: number, ps: number[]) => ps.filter((p, i) => i > 0 && f >= p - 3).length;
const phr = (sc: number) => { const ps = phraseStarts(sc); return ps.map((p, i) => (i === 0 ? 0 : p - 3)); };

// ---------- trinca couro de jacaré (vista de cima) ----------
const GN = 10, GM = 6;
const GP: P2[][] = new Array(GM + 1).fill(0).map((_, j) => new Array(GN + 1).fill(0).map((__, i) => {
  const edge = i === 0 || i === GN || j === 0 || j === GM;
  return [i / GN + (edge ? 0 : (random(`gx${i}-${j}`) - 0.5) * 0.06), j / GM + (edge ? 0 : (random(`gy${i}-${j}`) - 0.5) * 0.1)] as P2;
}));
const Gator: React.FC<{x: number; y: number; w: number; h: number; p: number; skin?: boolean; label?: string; lc?: string; lift?: number}> = ({x, y, w, h, p, skin = false, label, lc = K.yellow, lift = 0}) => {
  const P = (q: P2): P2 => [x + q[0] * w, y + q[1] * h];
  const segs: [P2, P2, number][] = [];
  for (let j = 0; j <= GM; j++) for (let i = 0; i <= GN; i++) {
    const d = Math.hypot(i / GN - 0.5, (j / GM - 0.5) * 0.8);
    if (i < GN && j > 0 && j < GM) segs.push([GP[j][i], GP[j][i + 1], d]);
    if (j < GM && i > 0 && i < GN) segs.push([GP[j][i], GP[j + 1][i], d]);
  }
  const base = skin ? '#4F7A3A' : '#2B2D31';
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={22} fill={base} stroke="#111" strokeWidth={6} />
      {!skin && DOTS.map((d, i) => <circle key={i} cx={x + 14 + d.x * (w - 28)} cy={y + 14 + d.y * (h - 28)} r={d.r * 0.7} fill="#3E4147" />)}
      {skin && GP.slice(0, GM).map((row, j) => row.slice(0, GN).map((q, i) => {
        const c = P([(q[0] + GP[j + 1][i + 1][0]) / 2, (q[1] + GP[j + 1][i + 1][1]) / 2]);
        return <ellipse key={`${i}-${j}`} cx={c[0]} cy={c[1]} rx={w / GN * 0.34} ry={h / GM * 0.3} fill="#6A9A4C" />;
      }))}
      {segs.map(([a, b, d], k) => {
        const t = interpolate(p, [d * 1.3, d * 1.3 + 0.25], [0, 1], clamp);
        if (t <= 0) return null;
        const A = P(a), B = P(b);
        const mid: P2 = [(A[0] + B[0]) / 2 + (random('jm' + k) - 0.5) * 16, (A[1] + B[1]) / 2 + (random('jn' + k) - 0.5) * 16];
        const q = partial([A, mid, B], t);
        return <path key={k} d={path(q)} stroke={skin ? '#26401A' : '#0A0A0A'} strokeWidth={skin ? 7 : 6 + 4 * lift} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
      })}
      {label && <text x={x + 24} y={y + 60} fontFamily="InterD" fontWeight={900} fontSize={46} fill={lc} stroke="#111" strokeWidth={2}>{label}</text>}
    </g>
  );
};

// ---------- corte lateral da pista ----------
const SX = 430;
const xs = new Array(61).fill(0).map((_, i) => -SX + (i / 60) * 2 * SX);
const Section: React.FC<{d: (x: number) => number; water?: number; wl?: number}> = ({d, water = 0, wl = 0}) => {
  const band = (top: (x: number) => number, bot: (x: number) => number, col: string) => (
    <polygon points={[...xs.map((x) => `${x},${top(x)}`), ...xs.slice().reverse().map((x) => `${x},${bot(x)}`)].join(' ')} fill={col} stroke="#111" strokeWidth={4} strokeLinejoin="round" />
  );
  return (
    <g>
      {band((x) => 190 + d(x) * 0.3, () => 380, K.soil)}
      {band((x) => 70 + d(x) * 0.6, (x) => 190 + d(x) * 0.3, K.base)}
      {band((x) => d(x), (x) => 70 + d(x) * 0.6, K.asph)}
      {new Array(30).fill(0).map((_, i) => { const x = -SX + 20 + random('sx' + i) * (2 * SX - 40); return <circle key={i} cx={x} cy={100 + d(x) * 0.5 + random('sy' + i) * 70} r={4 + random('sr' + i) * 6} fill="rgba(0,0,0,0.22)" />; })}
      {water > 0 && <polygon points={[...xs.map((x) => `${x},${wl}`), ...xs.slice().reverse().map((x) => `${x},${Math.max(wl, d(x))}`)].join(' ')} fill={K.blue} opacity={0.9 * water} />}
    </g>
  );
};
const TruckSide: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-150} y={-150} width={200} height={110} rx={10} fill="#F1F1F1" stroke="#111" strokeWidth={5} />
    <path d="M55 -40 L55 -125 L105 -125 L140 -80 L140 -40 Z" fill={K.yellow} stroke="#111" strokeWidth={5} strokeLinejoin="round" />
    <path d="M70 -112 L100 -112 L124 -82 L70 -82 Z" fill="#9FD3F7" stroke="#111" strokeWidth={4} />
    {[-110, -60, 100].map((wx) => <g key={wx} transform={`translate(${wx},-28) rotate(${f * 12})`}><circle r={26} fill="#1B1C1F" stroke="#111" strokeWidth={4} /><rect x={-4} y={-18} width={8} height={36} fill="#777" /></g>)}
  </g>
);
const CarSide: React.FC<{x: number; y: number; s?: number; rot?: number; f: number}> = ({x, y, s = 1, rot = 0, f}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-130 -30 L-130 -70 Q-120 -82 -80 -84 L-50 -125 Q-40 -132 40 -132 Q60 -130 80 -90 L120 -84 Q138 -78 138 -60 L138 -30 Z" fill="#E63946" stroke="#111" strokeWidth={5} strokeLinejoin="round" />
    <path d="M-38 -118 L-60 -88 L0 -88 L0 -118 Z M12 -118 L12 -88 L68 -88 L50 -118 Z" fill="#9FD3F7" stroke="#111" strokeWidth={4} />
    {[-80, 85].map((wx) => <g key={wx} transform={`translate(${wx},-26) rotate(${f * 18})`}><circle r={28} fill="#1B1C1F" stroke="#111" strokeWidth={4} /><circle r={12} fill="#B9BDC2" /><rect x={-3} y={-12} width={6} height={24} fill="#555" /></g>)}
  </g>
);
const Battery: React.FC<{x: number; y: number; lvl: number; s?: number}> = ({x, y, lvl, s = 1}) => {
  const col = lvl > 0.6 ? K.green : lvl > 0.3 ? K.amber : K.red;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-170} y={-80} width={320} height={160} rx={26} fill={K.card} stroke="#fff" strokeWidth={10} />
      <rect x={156} y={-34} width={30} height={68} rx={8} fill="#fff" />
      <rect x={-150} y={-60} width={280 * lvl} height={120} rx={14} fill={col} />
    </g>
  );
};
const Warn: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M0 -150 L140 100 L-140 100 Z" fill={K.yellow} stroke="#111" strokeWidth={12} strokeLinejoin="round" />
    <rect x={-14} y={-70} width={28} height={110} rx={12} fill="#111" />
    <circle cx={0} cy={70} r={16} fill="#111" />
  </g>
);

// ---------- corte da pista com trinca, água, lama e vazio ----------
const gauss = (x: number, c: number, w: number) => Math.exp(-((x - c) ** 2) / (2 * w * w));
const MUD = '#7A5236';
type SB = {f: number; crack?: number; drops?: number; soak?: number; mud?: number; pump?: number; voidR?: number; sink?: number; broken?: number; seal?: number; patch?: number; labels?: number};
const SectionB: React.FC<SB> = ({f, crack = 0, drops = 0, soak = 0, mud = 0, pump = 0, voidR = 0, sink = 0, broken = 0, seal = 0, patch = 0}) => {
  const d = (x: number) => sink * 46 * gauss(x, 0, 120) + broken * 40 * gauss(x, 0, 70);
  const band = (top: (x: number) => number, bot: (x: number) => number, col: string, sw = 4) => (
    <polygon points={[...xs.map((x) => `${x},${top(x)}`), ...xs.slice().reverse().map((x) => `${x},${bot(x)}`)].join(' ')} fill={col} stroke="#111" strokeWidth={sw} strokeLinejoin="round" />
  );
  const aBot = (x: number) => 70 + d(x) * 0.6;
  const bBot = (x: number) => 190 + d(x) * 0.15;
  const baseCol = lerpC(K.base, MUD, mud);
  const cw = 3 + 9 * crack;
  return (
    <g>
      {band(bBot, () => 380, K.soil)}
      {band(aBot, bBot, baseCol)}
      {/* pedrinhas da base */}
      {new Array(34).fill(0).map((_, i) => { const x = -SX + 20 + random('bx' + i) * (2 * SX - 40); const y = 92 + random('by' + i) * 80 + d(x) * 0.4; const r = 6 + random('br' + i) * 8; return <circle key={i} cx={x + (mud > 0.5 ? Math.sin(f / 6 + i) * 2 * mud : 0)} cy={y} r={r} fill={lerpC('#C9C4BA', '#5E3E28', mud)} stroke="rgba(0,0,0,0.35)" strokeWidth={2} />; })}
      {new Array(20).fill(0).map((_, i) => { const x = -SX + 20 + random('sox' + i) * (2 * SX - 40); return <circle key={i} cx={x} cy={220 + random('soy' + i) * 140} r={3 + random('sor' + i) * 5} fill="rgba(0,0,0,0.22)" />; })}
      {/* mancha de água na base */}
      {soak > 0 && <ellipse cx={0} cy={125} rx={300 * soak} ry={58 * Math.min(1, soak * 1.4)} fill={K.blue} opacity={0.5} />}
      {/* vazio */}
      {voidR > 0 && <path d={`M${-190 * voidR},${aBot(0) + 4} Q0,${aBot(0) + 4 + 90 * voidR} ${190 * voidR},${aBot(0) + 4} Z`} fill="#141518" stroke="#000" strokeWidth={4} />}
      {/* asfalto */}
      {broken < 0.5 ? band((x) => d(x), aBot, K.asph) : (
        <g>
          {band((x) => d(x), aBot, K.asph)}
          <polygon points={`-95,${d(-95) - 2} 95,${d(95) - 2} 70,${aBot(70) + 6} -70,${aBot(-70) + 6}`} fill="#0E0F11" stroke="#000" strokeWidth={4} />
          {[[-60, 20, 25], [10, 34, -30], [55, 18, 40], [-20, 48, 10]].map(([x, y, r], i) => <rect key={i} x={x - 22} y={d(0) + y * broken} width={44} height={22} rx={4} fill={K.asphS} stroke="#000" strokeWidth={3} transform={`rotate(${r * broken},${x},${d(0) + y})`} />)}
        </g>
      )}
      {/* trincas do asfalto quebrando */}
      {sink > 0.3 && broken < 0.5 && [-110, -40, 50, 120].map((x, i) => <path key={i} d={`M${x},${d(x)} L${x + (i % 2 ? 10 : -10)},${(d(x) + aBot(x)) / 2} L${x},${aBot(x)}`} stroke="#0A0A0A" strokeWidth={5} fill="none" opacity={interpolate(sink, [0.3 + i * 0.1, 0.5 + i * 0.1], [0, 1], clamp)} />)}
      {/* trinca fininha */}
      {crack > 0 && broken < 0.5 && <polygon points={`${-cw},${d(-cw) - 1} ${cw},${d(cw) - 1} 1,${d(0) + (aBot(0) - d(0)) * Math.min(1, crack * 1.5)} -1,${d(0) + (aBot(0) - d(0)) * Math.min(1, crack * 1.5)}`} fill="#050505" />}
      {/* selante */}
      {seal > 0 && <g><polygon points={`${-cw},${d(-cw) - 1} ${cw},${d(cw) - 1} 1,${d(0) + (aBot(0) - d(0)) * seal} -1,${d(0) + (aBot(0) - d(0)) * seal}`} fill={K.yellow} /><ellipse cx={0} cy={-3} rx={30 * seal} ry={7} fill={K.yellow} stroke="#111" strokeWidth={3} /></g>}
      {/* remendo por cima */}
      {patch > 0 && <rect x={-150} y={d(0) - 26 * patch} width={300} height={28 * patch} rx={8} fill="#1A1B1E" stroke={K.yellow} strokeWidth={5} />}
      {/* gotas descendo pela trinca */}
      {drops > 0 && new Array(7).fill(0).map((_, i) => {
        const ph = ((f + i * 6) % 42) / 42;
        const y = -120 + ph * 250;
        const x = y < 0 ? (random('dx' + i) - 0.5) * 90 * (1 - (y + 120) / 120) : (random('dz' + i) - 0.5) * 6 + (y > 75 ? (random('dw' + i) - 0.5) * 140 * ((y - 75) / 55) : 0);
        return <path key={i} d={`M${x},${y - 14} Q${x + 9},${y + 4} ${x},${y + 9} Q${x - 9},${y + 4} ${x},${y - 14} Z`} fill="#BFE3FA" stroke="#2E6E99" strokeWidth={2} opacity={drops * (ph < 0.9 ? 1 : (1 - ph) * 10)} />;
      })}
      {/* esguicho de água e lama */}
      {pump > 0 && <path d={`M-10,0 Q0,${-140 * Math.sin(pump * Math.PI)} 10,0 Z`} fill={MUD} stroke="#2A1A10" strokeWidth={3} opacity={Math.min(1, pump * 4)} />}
      {pump > 0 && new Array(24).fill(0).map((_, i) => {
        const ph = (pump * 1.6 + i / 24) % 1;
        const dir = (random('pj' + i) - 0.5) * 2;
        const x = dir * 200 * ph, y = -420 * ph * (1 - ph) * (1.3 + random('ph' + i)) * 1.4;
        return <circle key={i} cx={x} cy={y} r={(12 + random('pr' + i) * 14) * (1 - ph * 0.4)} fill={i % 3 === 0 ? '#BFE3FA' : MUD} stroke="#2A1A10" strokeWidth={2} opacity={Math.min(1, pump * 4) * (1 - ph)} />;
      })}
    </g>
  );
};
const Arrow: React.FC<{x: number; y1: number; y2: number; col?: string; p: number; w?: number}> = ({x, y1, y2, col = K.red, p, w = 16}) => {
  if (p <= 0) return null;
  const y = y1 + (y2 - y1) * p;
  const dir = y2 > y1 ? 1 : -1;
  return <g><line x1={x} y1={y1} x2={x} y2={y - dir * 20} stroke={col} strokeWidth={w} strokeLinecap="round" /><polygon points={`${x - w * 2},${y - dir * 30} ${x + w * 2},${y - dir * 30} ${x},${y + dir * 14}`} fill={col} /></g>;
};
const Stage: React.FC<{children: React.ReactNode; cam: {s: number; x: number; y: number}; y?: number}> = ({children, cam, y = 800}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(${540 + cam.x},${y + cam.y}) scale(${cam.s * 1.15})`}>{children}</g></svg>
);
const CAM2 = [{s: 1, x: 0, y: 0}, {s: 1.18, x: 0, y: -30}, {s: 1.08, x: 30, y: 10}, {s: 1.3, x: -20, y: -50}];
const useCam2 = (scene: number, order: number[]) => {
  const f = useCurrentFrame();
  const ps = phraseStarts(scene);
  let k = 0;
  ps.forEach((p, i) => { if (f >= p - 3) k = i; });
  const a = CAM2[order[Math.min(k, order.length - 1)]], b = CAM2[order[Math.min(Math.max(0, k - 1), order.length - 1)]];
  const t = k === 0 ? 1 : interpolate(f, [ps[k] - 3, ps[k] + 7], [0, 1], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const drift = Math.sin(f / 35) * 5;
  return {s: b.s + (a.s - b.s) * t + 0.03 * Math.sin(f / 50), x: b.x + (a.x - b.x) * t + drift, y: b.y + (a.y - b.y) * t, cut: ps.slice(1)};
};

// ---------- cenas ----------
const S0: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const [, c1] = phr(0);
  const shot = f >= c1 ? 1 : 0;
  const total = Math.round(DURS[0] * FPS);
  const cam = useCam2(0, [0, 1]);
  const tx = interpolate(f, [0, total], [-560, 560]);
  const v = ease(f, 0, 40);
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={0} src="whoosh.wav" vol={0.5} />
      <Sfx at={0} src="car.wav" vol={0.35} />
      <Sfx at={14} src="thud.wav" vol={0.7} />
      <Sfx at={c1} src="pop.wav" vol={0.55} />
      <Stage cam={cam}>
        <SectionB f={f} crack={1} soak={0.6} mud={0.6} voidR={0.4 + 0.6 * v} sink={0.5 * v} />
        <g transform={`translate(${tx},${-8}) scale(0.9)`}><CarSide x={0} y={0} f={f} /></g>
        <Arrow x={0} y1={-240} y2={60} p={ease(f, 6, 22)} col={K.red} />
        {shot === 1 && <XMark f={f} at={c1 + 2} cx={300} cy={-110} r={50} w={16} />}
      </Stage>
      <Big lines={['O buraco começou', 'EMBAIXO']} accent={K.red} f={f} at={0} size={100} />
      {shot === 1 && <Pill text="NÃO EM CIMA" f={f} at={c1} x={560} y={600} bg={K.card} color="#fff" size={46} rot={-4} />}
      <CutFlash cuts={[c1]} />
    </SceneIn>
  );
};

const S1: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const [, c1] = phr(1);
  const shot = f >= c1 ? 1 : 0;
  const total = Math.round(DURS[1] * FPS);
  const cx = interpolate(f, [c1, total], [-520, 520], clamp);
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={2} src="pop.wav" vol={0.5} />
      {[0, 5, 10].map((d) => <Sfx key={d} at={8 + d} src="tick.wav" vol={0.35} />)}
      <Sfx at={c1} src="car.wav" vol={0.45} />
      <RoadStage y={900} s={shot ? 1.05 : 1.3 + 0.08 * ease(f, 0, c1)}>
        <Road f={f} top="#55585E" cracks={0.15 + 0.3 * ease(f, 4, c1 + 10)} />
        {shot === 1 && <Car x={cx} y={60} />}
      </RoadStage>
      {shot === 0 && <Svg><g transform={`translate(560,880) scale(${pop(f, 4, fps, 9)})`}><circle r={170} fill="none" stroke={K.yellow} strokeWidth={16} /><line x1={120} y1={120} x2={240} y2={240} stroke={K.yellow} strokeWidth={26} strokeLinecap="round" /></g></Svg>}
      {shot === 0 && <Big lines={['Uma trinca', 'FININHA']} accent={K.yellow} f={f} at={0} />}
      {shot === 1 && <Big lines={['Ninguém', 'REPARA']} accent={K.yellow} f={f} at={c1} />}
      {shot === 1 && <Pill text="QUASE INVISÍVEL" f={f} at={c1 + 10} x={300} y={1100} size={44} />}
      <CutFlash cuts={[c1]} />
    </SceneIn>
  );
};

const S2: React.FC = () => {
  const f = useCurrentFrame();
  const [, c1] = phr(2);
  const shot = f >= c1 ? 1 : 0;
  const cam = useCam2(2, [2, 3]);
  const total = Math.round(DURS[2] * FPS);
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={0} src="rain.wav" vol={0.4} dur={total} />
      <Sfx at={c1} src="whoosh.wav" vol={0.4} />
      <Stage cam={cam}>
        <SectionB f={f} crack={1} drops={1} soak={shot ? 0.15 + 0.5 * ease(f, c1, total) : 0.12 * ease(f, 10, c1)} />
        {shot === 1 && <Arrow x={-300} y1={-40} y2={110} p={ease(f, c1, c1 + 10)} col={K.blue} w={14} />}
      </Stage>
      <Rain f={f} a={0.75} />
      {shot === 0 && <Big lines={['Chove...', 'a ÁGUA DESCE']} accent={K.blue} f={f} at={0} />}
      {shot === 1 && <Big lines={['Até a', 'BASE']} accent={K.blue} f={f} at={c1} size={130} />}
      {shot === 1 && <Pill text="EMBAIXO DO ASFALTO" f={f} at={c1 + 8} x={220} y={1110} bg={K.blue} color="#111" size={42} />}
      <CutFlash cuts={[c1]} />
    </SceneIn>
  );
};

const S3: React.FC = () => {
  const f = useCurrentFrame();
  const [, c1] = phr(3);
  const shot = f >= c1 ? 1 : 0;
  const cam = useCam2(3, [3, 1]);
  const total = Math.round(DURS[3] * FPS);
  const mud = shot ? ease(f, c1, total - 6) : 0;
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={2} src="pop.wav" vol={0.5} />
      <Sfx at={10} src="pop.wav" vol={0.45} />
      <Sfx at={c1} src="whoosh.wav" vol={0.45} />
      <Sfx at={c1 + 8} src="rain.wav" vol={0.3} dur={total - c1 - 8} />
      <Stage cam={cam} y={800}>
        <SectionB f={f} crack={1} soak={0.6 + 0.4 * mud} mud={mud} drops={0.4} />
      </Stage>
      {shot === 0 && <Pill text="BRITA" f={f} at={4} x={170} y={1060} bg="#C9C4BA" size={48} rot={-3} />}
      {shot === 0 && <Pill text="+ TERRA" f={f} at={14} x={520} y={1060} bg={K.soil} color="#fff" size={48} rot={3} />}
      {shot === 0 && <Big lines={['A base é', 'BRITA E TERRA']} accent={K.yellow} f={f} at={0} size={100} />}
      {shot === 1 && <Big lines={['Encharcada,', 'VIRA BARRO']} accent={K.amber} f={f} at={c1} />}
      <CutFlash cuts={[c1]} />
    </SceneIn>
  );
};

const S4: React.FC = () => {
  const f = useCurrentFrame();
  const [, c1] = phr(4);
  const shot = f >= c1 ? 1 : 0;
  const total = Math.round(DURS[4] * FPS);
  const cam = useCam2(4, [0, 2]);
  // duas passadas de pneu
  const pass = f < c1 ? 0 : 1;
  const p0 = pass === 0 ? interpolate(f, [0, c1], [0, 1], clamp) : interpolate(f, [c1, total], [0, 1], clamp);
  const tx = -520 + p0 * 1040;
  const near = gauss(tx, 0, 90);
  const press = near;
  const pumpT = pass === 0 ? interpolate(f, [c1 * 0.45, c1 * 0.95], [0, 1], clamp) : interpolate(f, [c1 + (total - c1) * 0.45, total - 2], [0, 1], clamp);
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={0} src="truck.wav" vol={0.4} dur={total} />
      <Sfx at={Math.round(c1 * 0.48)} src="thud.wav" vol={0.7} />
      <Sfx at={Math.round(c1 + (total - c1) * 0.48)} src="thud.wav" vol={0.8} />
      <Sfx at={c1} src="whoosh.wav" vol={0.4} />
      <Stage cam={cam} y={880}>
        <SectionB f={f} crack={1} soak={0.9} mud={1} pump={pumpT > 0 && pumpT < 1 ? pumpT : 0} voidR={0.15 + 0.25 * ease(f, 0, total)} sink={0.08 * press} />
        <g transform={`translate(${tx},${10 * press}) scale(0.6)`}><Tire f={f} lift={0} /></g>
        {press > 0.3 && [-1, 1].map((s) => <Arrow key={s} x={s * 60} y1={90} y2={20} p={press} col={K.blue} w={10} />)}
      </Stage>
      {shot === 0 && <Big lines={['O pneu', 'APERTA a água']} accent={K.blue} f={f} at={0} />}
      {shot === 1 && <Big lines={['Esguicha', 'LEVANDO A LAMA']} accent={K.amber} f={f} at={c1} size={96} />}
      {shot === 1 && <Pill text="BOMBEAMENTO" f={f} at={c1 + 10} x={600} y={480} bg={K.amber} size={42} rot={-4} />}
      <CutFlash cuts={[c1]} />
    </SceneIn>
  );
};

const S5: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ps = phraseStarts(5);
  const [, c1, c2] = phr(5);
  const shot = shotOf(f, ps);
  const total = Math.round(DURS[5] * FPS);
  const cam = useCam2(5, [1, 0, 3]);
  const voidR = shot === 0 ? 0.4 + 0.6 * ease(f, 0, c1) : 1;
  const sink = shot >= 1 ? ease(f, c1, c2 - 4) : 0;
  const broken = shot >= 2 ? pop(f, c2, fps, 12) : 0;
  const shake = shot === 2 ? Math.sin(f * 2.2) * 8 * interpolate(f, [c2, c2 + 14], [1, 0], clamp) : 0;
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={2} src="whoosh.wav" vol={0.45} />
      <Sfx at={c1} src="truck.wav" vol={0.35} dur={c2 - c1} />
      <Sfx at={c2} src="thud.wav" vol={0.95} />
      <Sfx at={c2 + 4} src="thud.wav" vol={0.5} />
      <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0`}}>
        <Stage cam={cam}>
          <SectionB f={f} soak={0.5} mud={1} voidR={voidR} sink={sink} broken={broken} crack={1} />
          {shot === 0 && <Arrow x={0} y1={-150} y2={60} p={ease(f, 4, 16)} col={K.yellow} w={12} />}
        </Stage>
      </div>
      {shot === 0 && <Big lines={['Fica um', 'VAZIO']} accent={K.yellow} f={f} at={0} size={120} />}
      {shot === 1 && <Big lines={['O asfalto', 'AFUNDA...']} accent={K.amber} f={f} at={c1} />}
      {shot === 2 && <Big lines={['BURACO!']} accent={K.red} f={f} at={c2} size={160} />}
      <CutFlash cuts={[c1, c2]} />
    </SceneIn>
  );
};

const S6: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const [, c1] = phr(6);
  const shot = f >= c1 ? 1 : 0;
  const total = Math.round(DURS[6] * FPS);
  const cam = useCam2(6, [0, 1]);
  const tSe = wt(6, 'selar');
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={4} src="pop.wav" vol={0.5} />
      <Sfx at={20} src="thud.wav" vol={0.5} />
      <Sfx at={c1} src="whoosh.wav" vol={0.45} />
      <Sfx at={tSe} src="pop.wav" vol={0.5} />
      <Sfx at={total - 10} src="cash.wav" vol={0.3} />
      <Stage cam={cam}>
        {shot === 0 ? (
          <g><SectionB f={f} soak={0.6} mud={1} voidR={0.9} patch={pop(f, 4, fps, 10)} crack={0} />
          <ellipse cx={0} cy={110} rx={200} ry={50} fill="none" stroke={K.yellow} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, 16, 26)} /></g>
        ) : (
          <g>
            <SectionB f={f} crack={1} seal={ease(f, tSe - 2, tSe + 22)} />
            <g transform={`translate(${30},${-150 + 6 * Math.sin(f / 4)}) rotate(-25)`}>
              <rect x={-24} y={-150} width={48} height={130} rx={12} fill={K.yellow} stroke="#111" strokeWidth={5} />
              <path d="M-12 -20 L12 -20 L4 30 L-4 30 Z" fill="#333" stroke="#111" strokeWidth={4} />
            </g>
          </g>
        )}
        {shot === 0 && f > 20 && [0, 1].map((k) => <Arrow key={k} x={-200 + k * 400} y1={160} y2={90} p={ease(f, 20 + k * 4, 34 + k * 4)} col={K.red} w={10} />)}
      </Stage>
      {shot === 0 && <XMark f={f} at={22} cx={880} cy={600} r={60} w={18} />}
      {shot === 0 && <Pill text="O VAZIO CONTINUA" f={f} at={26} x={240} y={1110} bg={K.red} color="#fff" size={44} />}
      {shot === 0 && <Big lines={['Tapar por cima', 'NÃO RESOLVE']} accent={K.red} f={f} at={0} size={100} />}
      {shot === 1 && <Big lines={['Selar a trinca', 'CEDO']} accent={K.green} f={f} at={c1} size={104} />}
      {shot === 1 && <Pill text="ÁGUA NÃO ENTRA ✓" f={f} at={tSe + 16} x={250} y={1100} bg={K.green} color="#0B3D25" size={44} />}
      <CutFlash cuts={[c1]} />
    </SceneIn>
  );
};

const S7: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ps = phraseStarts(7);
  const [, c1] = phr(7);
  const tCo = wt(7, 'comenta');
  const shot = f >= tCo - 4 ? 2 : f >= c1 ? 1 : 0;
  const end = spring({frame: f - (tCo - 4), fps, config: {damping: 200}});
  const total = Math.round(DURS[7] * fps);
  const fadeOut = interpolate(f, [total - 18, total], [0, 1], clamp);
  const tSe = wt(7, 'segue');
  const followed = f >= tSe + 12;
  const fly = ease(f, 6, 30);
  return (
    <SceneIn>
      <Bg /><Header />
      <Sfx at={4} src="whoosh.wav" vol={0.45} />
      <Sfx at={30} src="pop.wav" vol={0.5} />
      <Sfx at={c1} src="pop.wav" vol={0.5} />
      <Sfx at={c1 + 14} src="pop.wav" vol={0.5} />
      <Sfx at={tCo - 4} src="whoosh.wav" vol={0.45} />
      <Sfx at={tSe + 12} src="pop.wav" vol={0.5} />
      {shot === 0 && (
        <>
          <Svg>
            <g transform={`translate(${260 + 520 * fly},${900 - 260 * Math.sin(fly * Math.PI) }) rotate(${-15 + 30 * fly}) scale(${1 - 0.3 * fly})`}>
              <rect x={-90} y={-160} width={180} height={320} rx={30} fill="#1C1E22" stroke="#fff" strokeWidth={8} />
              <rect x={-70} y={-120} width={140} height={90} rx={12} fill={K.yellow} />
              <path d="M-50 -100 L50 -100 M-50 -75 L20 -75" stroke="#111" strokeWidth={10} strokeLinecap="round" />
              <circle cx={0} cy={110} r={18} fill="#fff" />
            </g>
          </Svg>
          <Big lines={['Manda pro', 'VEREADOR']} accent={K.yellow} f={f} at={0} size={120} />
          <Pill text="da sua cidade 📩" f={f} at={22} x={300} y={1080} size={46} />
        </>
      )}
      {shot === 1 && (
        <>
          <Big lines={['Na sua rua:']} accent={K.text} f={f} at={c1} size={100} />
          <Svg>
            <g transform={`translate(300,820) scale(${pop(f, c1, fps, 10)})`}><Gator x={-200} y={-150} w={400} h={300} p={0.35} label="TRINCA" /></g>
            <g transform={`translate(790,820) scale(${pop(f, c1 + 14, fps, 10)})`}><rect x={-200} y={-150} width={400} height={300} rx={22} fill="#2B2D31" stroke="#111" strokeWidth={6} /><ellipse cx={0} cy={30} rx={130} ry={75} fill={K.hole} stroke="#000" strokeWidth={5} /><ellipse cx={0} cy={45} rx={80} ry={35} fill={K.blue} opacity={0.85} /><text x={-176} y={-90} fontFamily="InterD" fontWeight={900} fontSize={46} fill={K.red}>BURACO</text></g>
          </Svg>
          <div style={{position: 'absolute', top: 790, left: 0, right: 0, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 64, color: K.yellow}}>ou</div>
        </>
      )}
      {shot === 2 && (
        <AbsoluteFill style={{opacity: end}}>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            <ConeIcon x={160} y={1020} s={1.1} />
            <ConeIcon x={920} y={1020} s={1.1} />
          </svg>
          <div style={{position: 'absolute', top: 470, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, translate: `0 ${(1 - end) * 60}px`}}>
            <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 76, color: K.text, letterSpacing: -2}}>{HANDLE}</div>
            <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 66, color: K.yellow, letterSpacing: -2, textAlign: 'center', lineHeight: 1.05}}>Segue pra ver<br />o próximo</div>
            <div style={{marginTop: 20, background: followed ? K.card : K.yellow, color: followed ? K.yellow : '#111', border: `5px solid ${K.yellow}`, fontFamily: 'InterD', fontWeight: 900, fontSize: 52, padding: '16px 80px', borderRadius: 999, scale: String(followed ? 0.94 + 0.06 * pop(f, tSe + 12, fps, 9) : 1)}}>{followed ? 'Seguindo ✓' : 'Seguir'}</div>
          </div>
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
      <Progress />
      <Audio src={staticFile('voice_pavimentacao-20-buraco-embaixo.wav')} />
    </AbsoluteFill>
  );
};

const Capa: React.FC = () => (
  <AbsoluteFill style={{background: K.bg}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {new Array(320).fill(0).map((_, i) => <circle key={i} cx={random('ax' + i) * 1080} cy={random('ay' + i) * 1920} r={1 + random('ar' + i) * 3} fill={random('ac' + i) > 0.5 ? K.grain : K.bg2} />)}
      {new Array(13).fill(0).map((_, i) => <rect key={i} x={60} y={i * 170 - 40} width={20} height={100} rx={4} fill={K.yellow} opacity={0.9} />)}
      <g transform="translate(560,1130) scale(1.1)">
        <SectionB f={12} soak={0.6} mud={1} voidR={1} sink={0.9} crack={1} pump={0.3} />
        <g transform="translate(-260,-6) scale(0.85)"><CarSide x={0} y={0} f={0} /></g>
        <Arrow x={110} y1={-230} y2={60} p={1} col={K.red} />
      </g>
    </svg>
    <div style={{position: 'absolute', top: 380, left: 130, right: 60, fontFamily: 'InterD', fontWeight: 900, fontSize: 118, color: K.text, letterSpacing: -5, lineHeight: 0.98}}>
      O buraco<br />começa<br />
      <span style={{display: 'inline-block', background: K.red, color: '#fff', padding: '2px 26px 10px', borderRadius: 18, rotate: '-3deg', boxShadow: '0 14px 36px rgba(0,0,0,0.35)', letterSpacing: -3, margin: '10px 0'}}>embaixo</span>
    </div>
    <div style={{position: 'absolute', top: 1560, left: 0, right: 0, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 46, color: K.text}}>{HANDLE}</div>
  </AbsoluteFill>
);
export const Root: React.FC = () => (
  <>
    <Composition id="Buraco" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="CapaBuraco" component={Capa} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
