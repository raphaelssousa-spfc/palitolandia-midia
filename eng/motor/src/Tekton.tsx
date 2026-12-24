import React from 'react';
import {
  AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing, random,
} from 'remotion';
import {loadFont} from '@remotion/fonts';
import timing from './timing_obra-03-jose-tekton.json';

loadFont({family: 'InterD', url: staticFile('InterDisplay-Black.otf'), weight: '900'});
loadFont({family: 'InterD', url: staticFile('InterDisplay-ExtraBold.otf'), weight: '800'});
loadFont({family: 'InterD', url: staticFile('Inter-SemiBold.otf'), weight: '600'});

const FPS = 30;
const DURS: number[] = timing.durs;
const STARTS = DURS.map((_, i) => DURS.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = Math.round(DURS.reduce((a, b) => a + b, 0) * FPS);
const HANDLE = '@eng.raphaelserra';

const C = {
  navy: '#1A1A1A', orange: '#D9480F', amber: '#E8890C', green: '#2F9E44', red: '#C92A2A', blue: '#1F6FD1',
  white: '#FFFFFF', cream: '#F6F3EE', grey: '#8A8278', light: '#A9A196',
  brick: '#C9A48A', brickD: '#A9826A', wall: '#FFFFFF', roof: '#2B2B2B', glass: '#9FD3F7',
  soil: '#8A6A4B', soilD: '#6E5238', grass: '#7FA35A', conc: '#B9B2A8', concD: '#8F877C', xray: '#DCE9F5',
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
const lerp = (f: number, a: number, b: number, v0: number, v1: number) => v0 + (v1 - v0) * ease(f, a, b);
const shake = (f: number, at: number, amp = 14, len = 14) => {
  const k = interpolate(f, [at, at + len], [1, 0], clamp);
  if (f < at || k <= 0) return [0, 0];
  return [Math.sin(f * 2.7) * amp * k, Math.cos(f * 3.3) * amp * k];
};

// ---------- UI ----------
const Bg: React.FC = () => <AbsoluteFill style={{background: C.cream}} />;
const Header: React.FC = () => (
  <>
    <div style={{position: 'absolute', top: 110, left: 80, fontFamily: 'InterD', fontWeight: 600, fontSize: 32, color: C.grey, letterSpacing: 6}}>NATAL</div>
    <div style={{position: 'absolute', top: 110, right: 80, fontFamily: 'InterD', fontWeight: 600, fontSize: 32, color: C.grey}}>{HANDLE}</div>
  </>
);
const Progress: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', top: 0, left: 0, height: 6, width: `${(f / TOTAL) * 100}%`, background: C.orange}} />;
};
const Sfx: React.FC<{at: number; src: string; vol?: number}> = ({at, src, vol = 0.35}) => (
  <Sequence from={Math.max(0, Math.round(at))} layout="none"><Audio src={staticFile(src)} volume={vol} /></Sequence>
);
const Title: React.FC<{text: React.ReactNode; f: number; at?: number; top?: number; size?: number}> = ({text, f, at = 0, top = 210, size = 100}) => {
  const {fps} = useVideoConfig();
  if (f < at) return null;
  const s = spring({frame: f - at, fps, config: {damping: 200}});
  return <div style={{position: 'absolute', top, left: 60, right: 70, opacity: s, translate: `0 ${(1 - s) * 30}px`}}><div style={{display: 'inline-block', background: 'rgba(246,243,238,0.92)', borderRadius: 26, padding: '8px 20px 14px', fontFamily: 'InterD', fontWeight: 900, fontSize: size, color: C.navy, letterSpacing: -4, lineHeight: 1}}>{text}</div></div>;
};
const Hi: React.FC<{c?: string; children: React.ReactNode}> = ({c, children}) => <span style={{color: c ?? C.orange}}>{children}</span>;
const Pill: React.FC<{text: string; f: number; at: number; top: number; bg?: string; size?: number; left?: number}> = ({text, f, at, top, bg = C.navy, size = 44, left}) => {
  const {fps} = useVideoConfig();
  if (f < at) return null;
  const s = pop(f, at, fps, 12);
  return (
    <div style={{position: 'absolute', top, left: left ?? 0, right: left === undefined ? 0 : undefined, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: bg, color: C.white, fontFamily: 'InterD', fontWeight: 800, fontSize: size, padding: '14px 32px', borderRadius: 999, letterSpacing: 2, scale: String(s), boxShadow: '0 16px 40px rgba(0,0,0,0.14)'}}>{text}</div>
    </div>
  );
};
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
const Cam: React.FC<{children: React.ReactNode; px?: number; py?: number; s?: number; dx?: number; dy?: number; cy?: number}> = ({children, px = 0, py = -240, s = 0.7, dx = 0, dy = 0, cy = 800}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(${540 - px * s + dx},${cy - py * s + dy}) scale(${s})`}>{children}</g></svg>
);

// ---------- captions ----------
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
  const s = pop(f, Math.round(g[0].s * fps) - 1, fps, 14);
  return (
    <div style={{position: 'absolute', top: 1255, left: 0, right: 0, display: 'flex', justifyContent: 'center', scale: String(0.85 + 0.15 * s)}}><div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 26px', maxWidth: 960, background: 'rgba(246,243,238,0.94)', borderRadius: 28, padding: '10px 30px 18px'}}>
      {g.map((w, i) => {
        const active = t >= w.s && t < w.e + 0.05;
        const ws = active ? spring({frame: f - Math.round(w.s * fps), fps, config: {damping: 10, stiffness: 220}}) : 0;
        return (
          <span key={i} style={{
            fontFamily: 'InterD', fontWeight: 800, fontSize: 80, lineHeight: 1.25, letterSpacing: -2,
            color: active ? C.navy : C.light, borderBottom: `10px solid ${active ? C.orange : 'transparent'}`,
            scale: String(1 + 0.04 * ws), display: 'inline-block',
          }}>{w.w.replace(/[,.:]$/, '').toLowerCase()}</span>
        );
      })}
    </div></div>
  );
};

// ---------- Natal: cenário ----------
const N = {sky: '#14213D', sky2: '#22335C', star: '#FFD43B', sand: '#E9D8B4', sandD: '#CDB88E', stone: '#CBBBA0', stoneD: '#A89878', stoneL: '#E2D6C0',
  wood: '#9C6B3F', woodD: '#744D2A', hay: '#E8C35A', robe: '#7A5A3A', robe2: '#3F6E8C', skin: '#C68B59', hair: '#3B2A1E'};
const Night: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: `linear-gradient(${N.sky}, ${N.sky2} 70%, #4A4F6E)`}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {new Array(60).fill(0).map((_, i) => (
        <circle key={i} cx={random('sx' + i) * 1080} cy={random('sy' + i) * 1100} r={1.5 + random('sr' + i) * 3}
          fill="#fff" opacity={0.35 + 0.5 * Math.abs(Math.sin(f / 9 + i))} />
      ))}
    </svg>
  </AbsoluteFill>
);
const Star: React.FC<{f: number; x: number; y: number; s?: number}> = ({f, x, y, s = 1}) => {
  const pulse = 1 + 0.08 * Math.sin(f / 5);
  return (
    <g transform={`translate(${x},${y}) scale(${s * pulse})`}>
      <circle r={120} fill={N.star} opacity={0.12} />
      <circle r={70} fill={N.star} opacity={0.2} />
      <g transform={`rotate(${f * 0.6})`}>
        {[0, 45, 90, 135].map((a) => <rect key={a} x={-4} y={-150} width={8} height={300} fill={N.star} opacity={0.35} transform={`rotate(${a})`} />)}
      </g>
      <path d="M0,-60 L14,-14 L60,0 L14,14 L0,60 L-14,14 L-60,0 L-14,-14 Z" fill="#FFF3BF" />
    </g>
  );
};
const Ground: React.FC = () => (
  <g>
    <path d="M-700,0 Q-300,-40 0,-10 Q300,20 700,-30 L700,900 L-700,900 Z" fill={N.sand} />
    <path d="M-700,60 Q-200,30 200,70 Q500,90 700,50 L700,900 L-700,900 Z" fill={N.sandD} opacity={0.5} />
  </g>
);
// estábulo de pedra (gruta/abrigo)
const Stable: React.FC<{op?: number}> = ({op = 1}) => (
  <g opacity={op}>
    <path d="M-330,0 L-330,-300 Q0,-460 330,-300 L330,0 Z" fill={N.stoneD} stroke={C.navy} strokeWidth={6} />
    <path d="M-250,0 L-250,-240 Q0,-360 250,-240 L250,0 Z" fill="#3A2E24" />
    {[-290, -180, -60, 60, 180, 290].map((x, i) => <rect key={i} x={x - 40} y={-300 + (i % 2) * 30} width={80} height={36} rx={6} fill={N.stone} stroke={C.navy} strokeWidth={3} opacity={0.0} />)}
  </g>
);
// cocho de pedra com palha
const Manger: React.FC<{glow?: number; s?: number}> = ({glow = 0, s = 1}) => (
  <g transform={`scale(${s})`}>
    {glow > 0 && <ellipse cx={0} cy={-90} rx={220} ry={120} fill={N.star} opacity={0.3 * glow} />}
    {new Array(9).fill(0).map((_, i) => <line key={i} x1={-120 + i * 30} y1={-70} x2={-140 + i * 34} y2={-120 - (i % 3) * 12} stroke={N.hay} strokeWidth={8} strokeLinecap="round" />)}
    <ellipse cx={0} cy={-88} rx={70} ry={30} fill="#F4EBDD" stroke={C.navy} strokeWidth={4} />
    <circle cx={-50} cy={-100} r={24} fill={N.skin} stroke={C.navy} strokeWidth={4} />
    <path d="M-160,-80 L160,-80 L130,0 L-130,0 Z" fill={N.stone} stroke={C.navy} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-120,-60 L120,-60" stroke={N.stoneD} strokeWidth={5} />
    {[-90, -20, 60, 100].map((x, i) => <circle key={i} cx={x} cy={-30 + (i % 2) * 14} r={5} fill={N.stoneD} />)}
  </g>
);
// José com martelo
const Jose: React.FC<{f: number; hit?: number; s?: number; belt?: number}> = ({f, hit = 0, s = 1, belt = 0}) => {
  const arm = hit > 0 ? -50 + 60 * Math.abs(Math.sin(f / 3)) : -20;
  return (
    <g transform={`scale(${s})`}>
      <path d="M-70,0 L-50,-230 Q0,-260 50,-230 L70,0 Z" fill={N.robe} stroke={C.navy} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-55,-200 Q0,-180 55,-200" stroke={N.sand} strokeWidth={10} fill="none" />
      {belt > 0 && <g opacity={belt}><rect x={-62} y={-130} width={124} height={22} fill={N.woodD} stroke={C.navy} strokeWidth={3} /><rect x={20} y={-112} width={14} height={50} fill="#888" stroke={C.navy} strokeWidth={3} /><rect x={-40} y={-112} width={30} height={36} fill={N.wood} stroke={C.navy} strokeWidth={3} /></g>}
      <circle cx={0} cy={-280} r={50} fill={N.skin} stroke={C.navy} strokeWidth={6} />
      <path d="M-52,-280 Q-50,-345 0,-340 Q50,-345 52,-280 Q40,-310 0,-312 Q-40,-310 -52,-280 Z" fill={N.hair} />
      <path d="M-42,-262 Q0,-200 42,-262 Q30,-232 0,-228 Q-30,-232 -42,-262 Z" fill={N.hair} />
      <circle cx={-18} cy={-285} r={5} fill={C.navy} /><circle cx={18} cy={-285} r={5} fill={C.navy} />
      <g transform={`translate(50,-190) rotate(${arm})`}>
        <rect x={0} y={-10} width={90} height={22} rx={10} fill={N.robe} stroke={C.navy} strokeWidth={5} />
        <rect x={84} y={-80} width={14} height={110} fill={N.wood} stroke={C.navy} strokeWidth={4} />
        <rect x={64} y={-104} width={56} height={34} rx={4} fill="#7D7D7D" stroke={C.navy} strokeWidth={4} />
      </g>
    </g>
  );
};
const Block: React.FC<{x: number; y: number; w?: number; h?: number}> = ({x, y, w = 120, h = 60}) => (
  <g><rect x={x} y={y} width={w} height={h} rx={6} fill={N.stone} stroke={C.navy} strokeWidth={4} /><line x1={x + 12} y1={y + h - 14} x2={x + w * 0.5} y2={y + h - 14} stroke={N.stoneL} strokeWidth={5} /></g>
);
const Check: React.FC<{f: number; at: number; x: number; y: number; ok?: boolean}> = ({f, at, x, y, ok = true}) => {
  const {fps} = useVideoConfig();
  if (f < at) return null;
  const s = pop(f, at, fps, 9);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle r={62} fill={ok ? C.green : C.red} stroke="#fff" strokeWidth={8} />
      {ok ? <path d="M-28,2 L-8,24 L30,-20" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        : <path d="M-22,-22 L22,22 M22,-22 L-22,22" stroke="#fff" strokeWidth={14} strokeLinecap="round" />}
    </g>
  );
};
const Svg: React.FC<{children: React.ReactNode; x?: number; y?: number; s?: number}> = ({children, x = 540, y = 1000, s = 1}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(${x},${y}) scale(${s})`}>{children}</g></svg>
);

// ---------- cenas ----------
const S0: React.FC = () => {
  const f = useCurrentFrame();
  const tCo = wt(0, 'construcao');
  const zoom = lerp(f, 0, 80, 1.0, 1.25);
  return (
    <SceneIn>
      <Night f={f} />
      <Sfx at={0} src="whoosh.wav" vol={0.4} />
      {[6, 14, 22, tCo, tCo + 8].map((t, i) => <Sfx key={i} at={t} src="thud.wav" vol={0.35} />)}
      <Svg x={540} y={1120} s={zoom}>
        <Star f={f} x={-300} y={-520} s={0.8} />
        <Ground />
        <Stable />
        <g transform="translate(-60,0)"><Manger glow={0.8} s={0.85} /></g>
        <g transform="translate(220,0)"><Jose f={f} hit={1} s={0.9} /></g>
      </Svg>
      <Header />
      <Title text={<>O homem do presépio<br />era da <Hi>CONSTRUÇÃO</Hi></>} f={f} top={220} size={92} />
    </SceneIn>
  );
};

const Greek: React.FC<{f: number; at: number}> = ({f, at}) => {
  const word = 'τέκτων';
  return (
    <div style={{position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', fontFamily: 'serif', fontSize: 230, color: N.star, textShadow: '0 0 40px rgba(255,212,59,0.6)'}}>
      {word.split('').map((ch, i) => {
        const s = spring({frame: f - at - i * 3, fps: 30, config: {damping: 12}});
        return <span key={i} style={{display: 'inline-block', opacity: s, translate: `0 ${(1 - s) * 60}px`}}>{ch}</span>;
      })}
    </div>
  );
};
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const tMt = wt(1, 'mateus'), tMa = wt(1, 'marcos');
  return (
    <SceneIn>
      <Night f={f} />
      <Sfx at={2} src="whoosh.wav" vol={0.4} />
      <Sfx at={tMt} src="pop.wav" vol={0.5} />
      <Sfx at={tMa} src="pop.wav" vol={0.5} />
      <Greek f={f} at={2} />
      <div style={{position: 'absolute', top: 860, left: 0, right: 0, textAlign: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: 120, color: '#fff', letterSpacing: 4, opacity: ease(f, 14, 24)}}>TÉKTON</div>
      <Pill text="MATEUS 13:55" f={f} at={tMt} top={1040} bg={C.orange} left={110} />
      <Pill text="MARCOS 6:3" f={f} at={tMa} top={1040} bg={C.blue} left={580} />
      <Header />
    </SceneIn>
  );
};

const S2: React.FC = () => {
  const f = useCurrentFrame();
  const tCa = wt(2, 'carpinteiro'), tAr = wt(2, 'artesao'), tMa = wt(2, 'madeira'), tPe = wt(2, 'pedra');
  return (
    <SceneIn>
      <Bg />
      <Sfx at={tMa} src="pop.wav" vol={0.5} />
      <Sfx at={tPe} src="thud.wav" vol={0.55} />
      <Svg x={540} y={880}>
        <g transform={`translate(${lerp(f, 0, 12, -700, -230)},0) rotate(${-8 + 3 * Math.sin(f / 8)})`}>
          <rect x={-150} y={-60} width={300} height={120} rx={10} fill={N.wood} stroke={C.navy} strokeWidth={6} />
          {[-20, 10, 40].map((y) => <path key={y} d={`M-130,${y - 20} Q0,${y - 40} 130,${y - 20}`} stroke={N.woodD} strokeWidth={5} fill="none" />)}
          <Check f={f} at={tMa} x={0} y={-150} />
        </g>
        <g transform={`translate(${lerp(f, tAr - 6, tAr + 6, 800, 230)},${-40 * (1 - ease(f, tPe - 4, tPe + 4))})`}>
          <rect x={-140} y={-80} width={280} height={160} rx={8} fill={N.stone} stroke={C.navy} strokeWidth={6} />
          <path d="M-100,-40 L-20,-50 M30,20 L110,10" stroke={N.stoneD} strokeWidth={6} />
          <Check f={f} at={tPe} x={0} y={-170} />
        </g>
      </Svg>
      <Header />
      {f < tAr - 2 && <Title text={<>“Carpinteiro”<Hi c={C.red}>?</Hi></>} f={f} />}
      {f >= tAr - 2 && <Title text={<>Artesão<br /><Hi>CONSTRUTOR</Hi></>} f={f} at={tAr - 2} size={110} />}
      {f >= tPe && <Pill text="MADEIRA + PEDRA" f={f} at={tPe} top={1080} bg={C.orange} />}
    </SceneIn>
  );
};

const S3: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tCa = wt(3, 'casas');
  const rows = [0, 1, 2, 3, 4];
  return (
    <SceneIn>
      <Bg />
      {rows.map((r) => <Sfx key={r} at={4 + r * 9} src="thud.wav" vol={0.3} />)}
      <Svg x={540} y={1060}>
        <rect x={-500} y={0} width={1000} height={30} fill={N.sandD} />
        {rows.map((r) => {
          const at = 4 + r * 9;
          const d = spring({frame: f - at, fps, config: {damping: 14}});
          if (f < at - 4) return null;
          return <g key={r} transform={`translate(0,${-(1 - d) * 500})`}>
            {[0, 1, 2, 3].map((c) => <Block key={c} x={-260 + c * 130 + (r % 2) * 40 - 20} y={-62 - r * 62} />)}
          </g>;
        })}
        {f >= 50 && <path d="M-330,-320 L0,-470 L330,-320 Z" fill={N.wood} stroke={C.navy} strokeWidth={6} opacity={ease(f, 50, 58)} />}
        {/* madeira cara */}
        <g transform={`translate(330,-560) scale(${f < tCa ? 1 : 1 - ease(f, tCa, tCa + 8)})`}>
          <rect x={-90} y={-30} width={180} height={60} rx={8} fill={N.wood} stroke={C.navy} strokeWidth={5} />
          <text x={0} y={-50} textAnchor="middle" fontFamily="InterD" fontWeight={900} fontSize={60} fill={C.red}>$$$</text>
        </g>
      </Svg>
      <Header />
      {f < tCa - 2 && <Title text={<>Madeira boa:<br /><Hi c={C.red}>pouca e cara</Hi></>} f={f} />}
      {f >= tCa - 2 && <Title text={<>Casa de<br /><Hi>PEDRA</Hi></>} f={f} at={tCa - 2} size={120} />}
    </SceneIn>
  );
};

const S4: React.FC = () => {
  const f = useCurrentFrame();
  const tCo = wt(4, 'cocho');
  return (
    <SceneIn>
      <Night f={f} />
      <Sfx at={tCo} src="thud.wav" vol={0.55} />
      <Svg x={540} y={1060} s={lerp(f, 0, 50, 1.3, 1.6)}>
        <Star f={f} x={0} y={-430} s={0.6} />
        <Manger glow={0.6 + 0.4 * Math.sin(f / 6)} />
      </Svg>
      <Header />
      <Title text={<>Manjedoura<br />de <Hi>PEDRA</Hi></>} f={f} size={110} />
    </SceneIn>
  );
};

const S5: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tSe = wt(5, 'seforis'), tMu = wt(5, 'muitos'), tJo = wt(5, 'jose');
  const line = ease(f, 6, 30);
  return (
    <SceneIn>
      <Bg />
      <Sfx at={6} src="whoosh.wav" vol={0.4} />
      <Sfx at={tSe} src="pop.wav" vol={0.55} />
      <Svg x={540} y={900}>
        <path d="M-480,-300 Q-200,-380 0,-320 Q260,-260 480,-340 L480,420 L-480,420 Z" fill="#E4DCC8" />
        <circle cx={-300} cy={200} r={26} fill={C.orange} stroke="#fff" strokeWidth={6} />
        <text x={-300} y={290} textAnchor="middle" fontFamily="InterD" fontWeight={900} fontSize={54} fill={C.navy}>Nazaré</text>
        <line x1={-300} y1={200} x2={-300 + 560 * line} y2={200 - 360 * line} stroke={C.navy} strokeWidth={8} strokeDasharray="22 14" />
        {line > 0.5 && <text x={-20} y={60} fontFamily="InterD" fontWeight={900} fontSize={64} fill={C.orange} opacity={ease(f, 16, 24)}>~6 km</text>}
        <g transform="translate(260,-160)">
          {[-120, -40, 40, 120].map((x, i) => {
            const at = tSe - 12 + i * 5;
            const h = 80 + (i % 2) * 70;
            const g = spring({frame: f - at, fps, config: {damping: 14}});
            return <g key={i}>
              <rect x={x - 32} y={-h * g} width={64} height={h * g} fill={N.stone} stroke={C.navy} strokeWidth={4} />
              {f >= at && <rect x={x - 38} y={-h * g - 12} width={76} height={12} fill={N.stoneL} stroke={C.navy} strokeWidth={3} />}
            </g>;
          })}
          {f >= tSe && <text x={0} y={-180} textAnchor="middle" fontFamily="InterD" fontWeight={900} fontSize={58} fill={C.navy}>Séforis</text>}
        </g>
        {f >= tJo - 4 && <g transform={`translate(${lerp(f, tJo - 4, tJo + 14, -300, 120)},${lerp(f, tJo - 4, tJo + 14, 200, -110)}) scale(0.6)`}><Jose f={f} hit={1} /></g>}
      </Svg>
      <Header />
      {f < tMu - 2 && <Title text={<>Uma cidade<br />inteira <Hi>subindo</Hi></>} f={f} />}
      {f >= tMu - 2 && <Title text={<>José pode ter<br /><Hi>trabalhado lá</Hi></>} f={f} at={tMu - 2} size={96} />}
    </SceneIn>
  );
};

const S6: React.FC = () => {
  const f = useCurrentFrame();
  const tCo = wt(6, 'colega');
  return (
    <SceneIn>
      <Night f={f} />
      <Sfx at={tCo} src="pop.wav" vol={0.6} />
      <Svg x={540} y={1120} s={lerp(f, 0, 50, 1.1, 0.95)}>
        <Star f={f} x={0} y={-620} s={0.9} />
        <Ground />
        <Stable />
        <g transform="translate(-60,0)"><Manger glow={0.8} s={0.85} /></g>
        <g transform="translate(220,0)"><Jose f={f} s={0.9} belt={ease(f, tCo - 4, tCo + 6)} /></g>
      </Svg>
      <Header />
      <Title text={<>No presépio tem um</>} f={f} size={84} />
      <Pill text="COLEGA DE OBRA 🔨" f={f} at={Math.min(tCo - 2, 20)} top={340} bg={C.orange} size={64} />
    </SceneIn>
  );
};

const S7: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tSi = wt(7, 'sim'), tNa = wt(7, 'nao'), tCo = wt(7, 'comenta'), tSe = wt(7, 'segue'), tFe = wt(7, 'feliz');
  const B = tCo - 4;
  const end = spring({frame: f - B, fps, config: {damping: 200}});
  const total = Math.round(DURS[7] * fps);
  const followed = f >= tSe + 14;
  const fly = ease(f, 4, 30);
  return (
    <SceneIn>
      <Night f={f} />
      <Sfx at={4} src="whoosh.wav" vol={0.45} />
      <Sfx at={tSi} src="tick.wav" vol={0.6} />
      <Sfx at={tNa} src="tick.wav" vol={0.6} />
      <Sfx at={B} src="whoosh.wav" vol={0.45} />
      <Sfx at={tSe + 14} src="pop.wav" vol={0.5} />
      {f < B && (
        <>
          <Svg x={540} y={1150} s={0.8}><Star f={f} x={0} y={-500} s={0.7} /><Ground /><Manger glow={0.7} /></Svg>
          {f < tSi - 10 && (
            <svg width={1080} height={1920} style={{position: 'absolute'}}>
              <g transform={`translate(${200 + 640 * fly},${560 - 200 * Math.sin(fly * Math.PI)}) rotate(${-15 + 30 * fly}) scale(${1 - 0.3 * fly})`}>
                <rect x={-80} y={-140} width={160} height={280} rx={28} fill="#2B2B2B" stroke="#fff" strokeWidth={7} />
                <rect x={-60} y={-104} width={120} height={80} rx={10} fill={C.orange} />
                <circle cx={0} cy={96} r={15} fill="#fff" />
              </g>
            </svg>
          )}
          {f < tSi - 10 && <Title text={<>Manda pro amigo<br /><Hi>da construção</Hi> 📩</>} f={f} size={86} />}
          {f >= tSi - 10 && <Title text={<>Você <Hi>sabia</Hi>?</>} f={f} at={tSi - 10} size={110} />}
          {f >= tSi - 2 && <div style={{position: 'absolute', top: 1060, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40}}>
            <div style={{background: C.green, color: C.white, fontFamily: 'InterD', fontWeight: 900, fontSize: 64, padding: '12px 56px', borderRadius: 999, scale: String(pop(f, tSi - 2, fps, 9))}}>SIM</div>
            {f >= tNa - 2 && <div style={{background: C.red, color: C.white, fontFamily: 'InterD', fontWeight: 900, fontSize: 64, padding: '12px 56px', borderRadius: 999, scale: String(pop(f, tNa - 2, fps, 9))}}>NÃO</div>}
          </div>}
        </>
      )}
      {f >= B && (
        <AbsoluteFill style={{opacity: end}}>
          <Svg x={540} y={1100} s={0.7}><g opacity={0.5}><Star f={f} x={0} y={0} s={1} /></g></Svg>
          <div style={{position: 'absolute', top: 470, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, translate: `0 ${(1 - end) * 60}px`}}>
            <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 90, color: N.star, letterSpacing: -2, opacity: f >= tFe - 4 ? 1 : 0}}>Feliz Natal! ⭐</div>
            <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 76, color: C.white, letterSpacing: -2}}>{HANDLE}</div>
            <div style={{fontFamily: 'InterD', fontWeight: 900, fontSize: 66, color: C.orange, letterSpacing: -2, textAlign: 'center', lineHeight: 1.05}}>Segue pra ver<br />o próximo</div>
            <div style={{marginTop: 20, background: followed ? C.white : C.orange, color: followed ? C.orange : C.white, border: `5px solid ${C.orange}`, fontFamily: 'InterD', fontWeight: 900, fontSize: 52, padding: '16px 80px', borderRadius: 999, scale: String(followed ? 0.94 + 0.06 * pop(f, tSe + 14, fps, 9) : 1)}}>{followed ? 'Seguindo ✓' : 'Seguir'}</div>
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#000', opacity: interpolate(f, [total - 18, total], [0, 1], clamp)}} />
    </SceneIn>
  );
};

const CapaTekton: React.FC = () => (
  <AbsoluteFill>
    <Night f={10} />
    <Svg x={540} y={1300} s={1.15}>
      <Star f={10} x={-300} y={-380} s={0.8} />
      <Ground />
      <Stable />
      <g transform="translate(-60,0)"><Manger glow={0.9} s={0.85} /></g>
      <g transform="translate(220,0)"><Jose f={5} hit={1} s={0.9} belt={1} /></g>
    </Svg>
    <div style={{position: 'absolute', top: 300, left: 70, right: 70}}><div style={{display: 'inline-block', background: 'rgba(246,243,238,0.94)', borderRadius: 26, padding: '6px 18px 14px', fontFamily: 'InterD', fontWeight: 900, fontSize: 110, color: C.navy, letterSpacing: -5, lineHeight: 0.98}}>
      O homem do presépio era da <span style={{color: C.orange}}>construção</span>
    </div></div>
  </AbsoluteFill>
);

const SCENES = [S0, S1, S2, S3, S4, S5, S6, S7];
const Main: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: N.sky}}>
      {SCENES.map((S, i) => (
        <Sequence key={i} from={Math.round(STARTS[i] * fps)} durationInFrames={Math.round(DURS[i] * fps)}>
          <S />
          {i > 0 && <Flash />}
        </Sequence>
      ))}
      <Captions />
      <Progress />
      <Audio src={staticFile('voice_obra-03-jose-tekton.wav')} />
    </AbsoluteFill>
  );
};
export const Root: React.FC = () => (
  <>
    <Composition id="Tekton" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="CapaTekton" component={CapaTekton} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
