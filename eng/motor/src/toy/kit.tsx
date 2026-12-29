// KIT DE BRINQUEDO 3D (@eng.raphaelserra) — peças, câmera, legenda de 1 palavra e etiqueta com pino.
// Tudo é função do quadro (sem useFrame): o Remotion renderiza fora de ordem.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile} from 'remotion';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const FPS = 30, W = 1080, H = 1920;
export type V3 = [number, number, number];
export const C = {
  yellow: '#FFC20E', orange: '#FF6B1A', red: '#F0352B', blue: '#1F8FFF', water: '#3DB8FF', green: '#38B549', grass: '#6CC644',
  white: '#FFFFFF', cream: '#FFF1D6', dark: '#24272D', steel: '#C3CBD6', tire: '#1D1F24', skin: '#E8A877', wood: '#A9662F',
  hot: '#33363D', asphOld: '#7C828C', base: '#C9A36A', walk: '#D9D4C8', curb: '#F2EEE4', sky: '#8FD6FF', jeans: '#2B5FB8',
};
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** 0→1 suave entre os quadros a e b */
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
export const pop = (f: number, at: number, damping = 10) => (f < at ? 0 : spring({frame: f - at, fps: FPS, config: {damping, stiffness: 170, mass: 0.8}}));
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- curva suave (nunca para nos pontos: usada na câmera e nas máquinas) ----------
export const curve = (keys: [number, ...number[]][], t: number): number[] => {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0].slice(1);
  if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
  let i = 0; while (t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], h = b[0] - a[0], u = (t - a[0]) / h;
  const tan = (k: number, d: number) => {
    const p = keys[Math.max(0, k - 1)], q = keys[Math.min(n - 1, k + 1)];
    return (q[d] - p[d]) / (q[0] - p[0]);
  };
  const u2 = u * u, u3 = u2 * u;
  return a.slice(1).map((_, j) => {
    const d = j + 1;
    return (2 * u3 - 3 * u2 + 1) * a[d] + (u3 - 2 * u2 + u) * h * tan(i, d) + (-2 * u3 + 3 * u2) * b[d] + (u3 - u2) * h * tan(i + 1, d);
  });
};

// ---------- câmera ----------
export type Cam = {pos: V3; look: V3; fov?: number};
export const Rig: React.FC<{cam: Cam}> = ({cam}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => { aim(camera, cam); });
  aim(camera, cam);
  return null;
};
const aim = (c: THREE.PerspectiveCamera, cam: Cam) => {
  c.position.set(...cam.pos); c.fov = cam.fov ?? 38; c.near = 0.3; c.far = 140; c.aspect = W / H;
  c.up.set(0, 1, 0); c.lookAt(...cam.look); c.updateProjectionMatrix(); c.updateMatrixWorld();
};
/** posição na tela (px) de um ponto do mundo */
export const project = (cam: Cam, p: V3): [number, number] => {
  const c = new THREE.PerspectiveCamera(); aim(c, cam);
  const v = new THREE.Vector3(...p).project(c);
  return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H];
};

/** luz FIXA (não segue a câmera): x0..x1 = trecho da rua usado no vídeo */
export const Lights: React.FC<{x0: number; x1: number}> = ({x0, x1}) => {
  const ref = useRef<THREE.DirectionalLight>(null), cx = (x0 + x1) / 2, r = (x1 - x0) / 2 + 3;
  useLayoutEffect(() => { const l = ref.current!; l.target.position.set(cx, 0, 0); l.target.updateMatrixWorld(); }, [cx]);
  return (
    <>
      <color attach="background" args={[C.sky]} />
      <fog attach="fog" args={[C.sky, 38, 95]} />
      <hemisphereLight args={['#EAF6FF', '#B9A88A', 1.75]} />
      <directionalLight ref={ref} position={[cx + 7, 17, 11]} intensity={2.5} color="#FFF3DC" castShadow
        shadow-mapSize-width={4096} shadow-mapSize-height={2048} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-radius={5}
        shadow-camera-left={-r} shadow-camera-right={r} shadow-camera-top={13} shadow-camera-bottom={-10} shadow-camera-near={1} shadow-camera-far={50} />
      <directionalLight position={[cx - 14, 8, 6]} intensity={0.55} color="#CFE6FF" />
    </>
  );
};

// ---------- formas básicas ----------
const geoCache = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, mk: () => THREE.BufferGeometry) => { if (!geoCache.has(k)) geoCache.set(k, mk()); return geoCache.get(k)!; };
type M = {c: string; o?: number; rough?: number; metal?: number; glow?: string};
export const Mat: React.FC<M> = ({c, o, rough = 0.62, metal = 0, glow}) => (
  <meshStandardMaterial color={c} roughness={rough} metalness={metal} transparent={o !== undefined} opacity={o ?? 1} depthWrite={o === undefined} emissive={glow ?? '#000'} emissiveIntensity={glow ? 0.35 : 0} />
);
type P = {p?: V3; r?: V3; s?: number | V3; shadow?: boolean} & M;
export const Box: React.FC<P & {d: V3; b?: number}> = ({p, r, s, d, b = 0.05, shadow = true, ...m}) => (
  <mesh position={p} rotation={r} scale={s} castShadow={shadow} receiveShadow geometry={geo(`b${d}|${b}`, () => new RoundedBoxGeometry(d[0], d[1], d[2], 3, Math.min(b, d[0] / 2.01, d[1] / 2.01, d[2] / 2.01)))}><Mat {...m} /></mesh>
);
/** cilindro; ax = eixo */
export const Cyl: React.FC<P & {rad: number; h: number; rt?: number; ax?: 'x' | 'y' | 'z'; seg?: number}> = ({p, r, s, rad, rt, h, ax = 'y', seg = 32, shadow = true, ...m}) => (
  <mesh position={p} rotation={r ?? (ax === 'z' ? [Math.PI / 2, 0, 0] : ax === 'x' ? [0, 0, Math.PI / 2] : [0, 0, 0])} scale={s} castShadow={shadow} receiveShadow geometry={geo(`c${rad}|${rt}|${h}|${seg}`, () => new THREE.CylinderGeometry(rt ?? rad, rad, h, seg))}><Mat {...m} /></mesh>
);
export const Ball: React.FC<P & {rad: number; seg?: number}> = ({p, r, s, rad, seg = 20, shadow = true, ...m}) => (
  <mesh position={p} rotation={r} scale={s} castShadow={shadow} receiveShadow geometry={geo(`s${rad}|${seg}`, () => new THREE.SphereGeometry(rad, seg, Math.round(seg * 0.7)))}><Mat {...m} /></mesh>
);
/** muitas peças iguais (gotas, pedrinhas). items: [x,y,z,escala] */
export const Many: React.FC<{items: [number, number, number, number][]; max: number; kind?: 'ball' | 'rock'} & M> = ({items, max, kind = 'ball', ...m}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new THREE.Object3D(), me = ref.current!;
    for (let i = 0; i < max; i++) {
      const it = items[i]; o.position.set(it ? it[0] : 0, it ? it[1] : -50, it ? it[2] : 0); o.rotation.set(i * 1.3, i * 2.1, 0); o.scale.setScalar(it ? Math.max(0.0001, it[3]) : 0.0001);
      o.updateMatrix(); me.setMatrixAt(i, o.matrix);
    }
    me.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, max]} castShadow frustumCulled={false} geometry={geo('i' + kind, () => (kind === 'ball' ? new THREE.SphereGeometry(1, 10, 8) : new THREE.DodecahedronGeometry(1, 0)))}><Mat {...m} /></instancedMesh>
  );
};

// ---------- boneco de blocos ----------
/** braE/braD: ângulo dos braços (0 = pra baixo, -1.6 = pra frente, -3 = pra cima). passo: fase da caminhada */
export const Boneco: React.FC<{p?: V3; ry?: number; s?: number; capacete?: string; colete?: string; braE?: number; braD?: number; passo?: number; sentado?: boolean; dorme?: number; inclina?: number; mao?: React.ReactNode}> = ({p = [0, 0, 0], ry = 0, s = 1, capacete = C.white, colete = C.orange, braE = 0, braD = 0, passo, sentado, dorme = 0, inclina = 0, mao}) => {
  const w = passo === undefined ? 0 : Math.sin(passo) * 0.65, leg = sentado ? -1.5 : 0;
  const Perna = (z: number, a: number) => (
    <group position={[0, 0.62, z]} rotation={[0, 0, -(leg + a)]}><Box d={[0.24, 0.6, 0.23]} p={[0, -0.28, 0]} c={C.jeans} /><Box d={[0.36, 0.16, 0.25]} p={[0.06, -0.55, 0]} c={C.dark} /></group>
  );
  const Braco = (z: number, a: number, item?: React.ReactNode) => (
    <group position={[0, 1.22, z]} rotation={[0, 0, -a]}><Box d={[0.2, 0.52, 0.19]} p={[0, -0.22, 0]} c={C.yellow} /><Ball rad={0.12} p={[0, -0.53, 0]} c={C.skin} /><group position={[0, -0.58, 0]} rotation={[0, 0, a]}>{item}</group></group>
  );
  return (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      {Perna(-0.15, w)}{Perna(0.15, -w)}
      <group position={[0, 0.6, 0]} rotation={[0, 0, -inclina]}><group position={[0, -0.6, 0]}>
        <Box d={[0.38, 0.72, 0.62]} b={0.09} p={[0, 0.98, 0]} c={colete} />
        <Box d={[0.4, 0.09, 0.64]} b={0.03} p={[0, 0.92, 0]} c="#F6FF6B" glow="#F6FF6B" />
        {[-0.18, 0.18].map((z) => <Box key={z} d={[0.4, 0.5, 0.08]} b={0.03} p={[0, 1.12, z]} c="#F6FF6B" glow="#F6FF6B" />)}
        {Braco(-0.42, braE)}{Braco(0.42, braD, mao)}
        <group position={[0, 1.36, 0]} rotation={[0, 0, -dorme * 0.45]}>
          <Box d={[0.46, 0.44, 0.48]} b={0.13} p={[0, 0.23, 0]} c={C.skin} />
          {[-0.11, 0.11].map((z) => <Box key={z} d={[0.03, dorme > 0.5 ? 0.025 : 0.1, 0.075]} b={0.012} p={[0.235, 0.26, z]} c="#1A1A1A" />)}
          <Box d={[0.03, 0.03, 0.15]} b={0.012} p={[0.235, 0.12, 0]} c="#8C3B2A" />
          <mesh position={[0, 0.38, 0]} castShadow geometry={geo('cap', () => new THREE.SphereGeometry(0.33, 26, 14, 0, Math.PI * 2, 0, Math.PI / 2))}><Mat c={capacete} rough={0.35} /></mesh>
          <Cyl rad={0.37} h={0.045} p={[0.05, 0.39, 0]} c={capacete} rough={0.35} />
          <Box d={[0.6, 0.06, 0.09]} b={0.03} p={[0, 0.69, 0]} s={[0.55, 1, 1]} c={capacete} />
        </group>
      </group></group>
    </group>
  );
};

// ---------- máquinas e cenário ----------
export const DRUM = {r: 0.8, w: 2.4, dx: 1.55};
/** Rolo tandem. giro = rad dos tambores; barra/raspador 0..1 (aparecem); molhado 0..1; children = coisas presas no rolo */
export const Rolo: React.FC<{x: number; y?: number; giro: number; barra?: number; raspador?: number; molhado?: number; filme?: number; entupido?: number; tilt?: number; piloto?: React.ReactNode; tambor?: (i: number) => React.ReactNode; children?: React.ReactNode}> = ({x, y = 0, giro, barra = 0, raspador = 0, molhado = 0, filme = 0, entupido = 0, tilt = 0, piloto, tambor, children}) => (
  <group position={[x, y, 0]} rotation={[0, 0, tilt]}>
    {[1, -1].map((s, i) => (
      <group key={s} position={[s * DRUM.dx, DRUM.r, 0]}>
        <group rotation={[0, 0, -giro]}>
          <Cyl rad={DRUM.r} h={DRUM.w} ax="z" seg={48} c={C.steel} rough={0.38 - 0.15 * molhado} metal={0.15} />
          {[1, -1].map((z) => <group key={z}><Cyl rad={0.5} h={0.05} ax="z" p={[0, 0, z * (DRUM.w / 2 + 0.01)]} c={C.yellow} />{[0, 1, 2, 3].map((k) => <Cyl key={k} rad={0.09} h={0.06} ax="z" p={[Math.cos(k * 1.571) * 0.32, Math.sin(k * 1.571) * 0.32, z * (DRUM.w / 2 + 0.03)]} c={C.dark} />)}</group>)}
          {tambor?.(i)}
        </group>
        {molhado > 0.02 && <Cyl rad={DRUM.r + 0.025} h={DRUM.w - 0.04} ax="z" s={[1 + filme, 1, 1 + filme]} seg={48} shadow={false} c={C.water} o={(0.4 + (filme > 0 ? Math.min(0.45, filme * 5) : 0)) * molhado} rough={0.1} />}
        {[1, -1].map((z) => <Box key={z} d={[0.26, 0.95, 0.12]} p={[0, 0.38, z * (DRUM.w / 2 + 0.14)]} c={C.yellow} />)}
        <Box d={[1.0, 0.16, DRUM.w + 0.4]} p={[-s * 0.25, 0.98, 0]} c={C.yellow} b={0.07} />
        {barra > 0.01 && (
          <group position={[s * 0.62, 0.9, 0]} scale={barra}>
            <Cyl rad={0.07} h={DRUM.w} ax="z" c={C.blue} />
            {NOZ.map((z, k) => <Cyl key={k} rad={0.05} rt={0.09} h={0.17} p={[-0.02, -0.12, z]} c={k === NOZBAD && entupido > 0.5 ? C.red : C.yellow} glow={k === NOZBAD && entupido > 0.5 ? C.red : undefined} s={k === NOZBAD ? 1 + entupido * 0.5 : 1} />)}
          </group>
        )}
        {raspador > 0.01 && (
          <group position={[s * 1.02, -0.02, 0]} scale={[raspador, raspador, 1]}>
            <Box d={[0.34, 0.09, DRUM.w]} b={0.03} p={[-0.06, 0, 0]} r={[0, 0, s * 0.3]} c={C.red} />
            {[1, -1].map((z) => <Box key={z} d={[0.09, 0.95, 0.09]} b={0.03} p={[0.06, 0.44, z * (DRUM.w / 2 - 0.1)]} c={C.dark} />)}
          </group>
        )}
      </group>
    ))}
    <Box d={[2.0, 0.75, 1.5]} b={0.14} p={[0, 1.35, 0]} c={C.yellow} />
    <Box d={[1.7, 0.4, 1.1]} b={0.08} p={[0, 0.85, 0]} c={C.dark} />
    <Box d={[0.7, 0.42, 1.3]} b={0.1} p={[-0.95, 1.9, 0]} c={C.yellow} />
    <Box d={[0.06, 0.2, 0.9]} b={0.02} p={[-1.31, 1.92, 0]} c={C.dark} />
    <Box d={[0.5, 0.14, 0.62]} p={[-0.15, 1.8, 0]} c={C.dark} />
    <Box d={[0.13, 0.62, 0.62]} p={[-0.42, 2.08, 0]} c={C.dark} />
    <Box d={[0.1, 0.62, 0.1]} p={[0.72, 1.98, 0]} r={[0, 0, 0.35]} c={C.dark} />
    <mesh position={[0.6, 2.28, 0]} rotation={[0, Math.PI / 2 - 0.0, 0]} castShadow geometry={geo('vol', () => new THREE.TorusGeometry(0.2, 0.035, 10, 24))}><Mat c={C.dark} /></mesh>
    {[[0.92, 0.68], [0.92, -0.68], [-0.85, 0.68], [-0.85, -0.68]].map(([a, b], k) => <Box key={k} d={[0.08, 1.9, 0.08]} b={0.03} p={[a, 2.65, b]} c={C.dark} />)}
    <Box d={[2.2, 0.13, 1.75]} b={0.06} p={[0.03, 3.62, 0]} c={C.orange} />
    <Cyl rad={0.1} h={0.18} p={[-0.6, 3.77, 0.5]} c={C.red} glow={C.red} />
    {piloto}
    {children}
  </group>
);
export const NOZ = [-1.0, -0.5, 0, 0.5, 1.0], NOZBAD = 3;

export const Balde: React.FC<{p?: V3; r?: V3; s?: number; cheio?: boolean}> = ({p, r, s = 1, cheio}) => (
  <group position={p} rotation={r} scale={s}><Cyl rad={0.17} rt={0.24} h={0.36} c={C.blue} />{cheio && <Cyl rad={0.21} h={0.03} p={[0, 0.18, 0]} c={C.water} />}</group>
);
export const Cone: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}><Box d={[0.5, 0.07, 0.5]} p={[0, 0.04, 0]} c={C.orange} /><Cyl rad={0.19} rt={0.04} h={0.68} p={[0, 0.4, 0]} c={C.orange} /><Cyl rad={0.145} rt={0.105} h={0.17} p={[0, 0.42, 0]} s={1.04} c={C.white} /></group>
);
export const Arvore: React.FC<{p: V3; s?: number; c?: string}> = ({p, s = 1, c = C.green}) => (
  <group position={p} scale={s}><Cyl rad={0.17} h={1.3} p={[0, 0.65, 0]} c={C.wood} /><Ball rad={0.9} p={[0, 1.95, 0]} c={c} /><Ball rad={0.62} p={[0.5, 1.6, 0.2]} c={c} /><Ball rad={0.6} p={[-0.5, 1.65, 0.1]} c={c} /></group>
);
export const Casa: React.FC<{p: V3; cor: string; telha?: string; w?: number; porta?: string}> = ({p, cor, telha = '#D9532C', w = 4, porta = C.wood}) => (
  <group position={p}>
    <Box d={[w, 2.7, 3]} b={0.06} p={[0, 1.35, 0]} c={cor} />
    <Box d={[w + 0.05, 0.35, 3.05]} b={0.04} p={[0, 0.17, 0]} c="#8D8579" />
    <mesh position={[0, 2.7, 0]} castShadow receiveShadow geometry={geo('tel' + w, () => { const s = new THREE.Shape(); s.moveTo(-1.85, 0); s.lineTo(1.85, 0); s.lineTo(0, 1.25); s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth: w + 0.6, bevelEnabled: false}); g.translate(0, 0, -(w + 0.6) / 2); g.rotateY(Math.PI / 2); return g; })}><Mat c={telha} /></mesh>
    <Box d={[0.85, 1.75, 0.1]} p={[-w * 0.2, 0.95, 1.52]} c={porta} /><Ball rad={0.05} p={[-w * 0.2 + 0.28, 0.95, 1.6]} c={C.yellow} />
    <Box d={[1.15, 0.95, 0.08]} p={[w * 0.24, 1.55, 1.51]} c={C.white} /><Box d={[0.95, 0.75, 0.1]} b={0.02} p={[w * 0.24, 1.55, 1.52]} c="#7CC9F2" rough={0.2} /><Box d={[0.06, 0.8, 0.12]} b={0.02} p={[w * 0.24, 1.55, 1.53]} c={C.white} />
  </group>
);
export const Poste: React.FC<{p: V3}> = ({p}) => (
  <group position={p}><Cyl rad={0.1} h={5.2} p={[0, 2.6, 0]} c="#A8ADB5" /><Box d={[0.1, 0.1, 1.3]} p={[0, 5.1, 0.6]} c="#A8ADB5" /><Box d={[0.26, 0.12, 0.5]} p={[0, 5.03, 1.2]} c={C.cream} /></group>
);
export const Carro: React.FC<{p: V3; cor: string; ry?: number}> = ({p, cor, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box d={[2.5, 0.55, 1.2]} b={0.16} p={[0, 0.58, 0]} c={cor} rough={0.35} /><Box d={[1.35, 0.52, 1.05]} b={0.17} p={[-0.1, 1.05, 0]} c="#BFE6FA" rough={0.2} /><Box d={[1.15, 0.08, 1.0]} b={0.03} p={[-0.1, 1.32, 0]} c={cor} rough={0.35} />
    {[[0.78, 0.55], [0.78, -0.55], [-0.78, 0.55], [-0.78, -0.55]].map(([a, b], i) => <group key={i}><Cyl rad={0.29} h={0.22} ax="z" p={[a, 0.29, b]} c={C.tire} /><Cyl rad={0.14} h={0.24} ax="z" p={[a, 0.29, b]} c={C.steel} /></group>)}
    {[0.36, -0.36].map((z) => <Ball key={z} rad={0.09} p={[1.24, 0.62, z]} c="#FFF7C2" glow="#FFF7C2" />)}
  </group>
);
/** termômetro de brinquedo; t 0..1 (1 = quente) */
export const Termometro: React.FC<{p: V3; s?: number; t: number}> = ({p, s = 1, t}) => {
  const c = '#' + new THREE.Color(C.blue).lerp(new THREE.Color(C.red), t).getHexString();
  return (
    <group position={p} scale={Math.max(0.001, s)}><Box d={[0.62, 2.5, 0.2]} b={0.3} p={[0, 1.5, 0]} c={C.white} /><Ball rad={0.42} p={[0, 0.42, 0.02]} c={C.white} /><Ball rad={0.3} p={[0, 0.42, 0.18]} c={c} glow={c} /><Box d={[0.2, 1.8, 0.1]} b={0.09} p={[0, 1.6, 0.09]} c="#D5DAE2" /><Box d={[0.2, 0.3 + 1.6 * t, 0.12]} b={0.05} p={[0, 0.6 + (0.3 + 1.6 * t) / 2, 0.11]} c={c} glow={c} /></group>
  );
};

/** rua de bairro: asfalto velho no fundo, calçada, casas. A faixa da obra é z -1.45..1.45 */
export const Rua: React.FC<{x0: number; x1: number}> = ({x0, x1}) => {
  const L = x1 - x0 + 90, cx = (x0 + x1) / 2, cols = ['#FF8C6B', '#FFD766', '#7FD1C7', '#B79BF2', '#FF9EBB', '#8CC8FF'];
  const n = Math.ceil((x1 - x0 + 40) / 5.6);
  return (
    <group>
      <Box shadow={false} d={[L, 0.4, 120]} b={0.01} p={[cx, -0.32, 0]} c={C.grass} />
      <Box shadow={false} d={[L, 0.2, 6.6]} b={0.01} p={[cx, -0.03, -1.6]} c={C.asphOld} />
      <Box shadow={false} d={[L, 0.02, 2.96]} b={0.005} p={[cx, 0.08, 0]} c={C.base} />
      {new Array(Math.ceil(L / 3)).fill(0).map((_, i) => <Box key={i} shadow={false} d={[1.5, 0.02, 0.14]} b={0.005} p={[cx - L / 2 + i * 3, 0.08, -1.75]} c={C.yellow} />)}
      {[-5.05, 1.72].map((z) => <Box key={z} d={[L, 0.34, 0.3]} b={0.05} p={[cx, 0.05, z]} c={C.curb} />)}
      <Box shadow={false} d={[L, 0.24, 1.9]} b={0.02} p={[cx, 0.05, -6.15]} c={C.walk} />
      <Box shadow={false} d={[L, 0.24, 1.7]} b={0.02} p={[cx, 0.05, 2.72]} c={C.walk} />
      {new Array(n).fill(0).map((_, i) => { const x = x0 - 20 + i * 5.6; return (
        <group key={i}><Casa p={[x, 0, -9.6]} cor={cols[i % 6]} telha={i % 2 ? '#C8472B' : '#E0713A'} w={3.7 + rnd(i) * 0.7} porta={i % 3 ? C.wood : '#2E7D6B'} />
          {i % 2 === 0 && <Arvore p={[x + 2.8, 0.1, -7.2]} s={0.95 + rnd(i + 9) * 0.35} c={i % 4 ? '#2FA84F' : '#58BE3F'} />}{i % 4 === 1 && <Poste p={[x + 2.8, 0.1, -5.7]} />}</group>); })}
      {[0, 1, 2].map((i) => <Carro key={i} p={[x0 + 3 + i * 14, 0.07, -4.1]} cor={[C.red, C.blue, C.white][i]} ry={i % 2 ? Math.PI : 0} />)}
    </group>
  );
};

/** manta de asfalto deformável. fn(x,z) → [altura, corHex]; janela que anda com cx, malha presa ao mundo (não "nada") */
export const Manta: React.FC<{cx: number; fn: (x: number, z: number) => [number, THREE.Color]; half?: number; step?: number}> = ({cx, fn, half = 13, step = 0.075}) => {
  const nx = Math.round((half * 2) / step), nz = Math.round(2.9 / step);
  const g = useMemo(() => { const b = new THREE.PlaneGeometry(1, 1, nx, nz); b.setAttribute('color', new THREE.BufferAttribute(new Float32Array((nx + 1) * (nz + 1) * 3), 3)); return b; }, [nx, nz]);
  const c0 = Math.round(cx / step) * step, pos = g.attributes.position as THREE.BufferAttribute, col = g.attributes.color as THREE.BufferAttribute;
  let k = 0;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) {
    const x = c0 - half + i * step, edge = j === 0 || j === nz, z = -1.45 + (j / nz) * 2.9, [h, c] = fn(x, z);
    pos.setXYZ(k, x, edge ? 0.02 : h, z); col.setXYZ(k, c.r, c.g, c.b);
  }
  pos.needsUpdate = true; col.needsUpdate = true; g.computeVertexNormals();
  return <mesh geometry={g} receiveShadow castShadow frustumCulled={false}><meshStandardMaterial vertexColors roughness={0.72} side={THREE.DoubleSide} /></mesh>;
};

/** fio esticado entre dois pontos (massa grudenta, corda, cabo) */
export const Fio: React.FC<{a: V3; b: V3; rad?: number; c: string}> = ({a, b, rad = 0.05, c}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), m = A.add(B).multiplyScalar(0.5);
  return <group position={m} quaternion={q}><mesh scale={[1, L, 1]} castShadow geometry={geo('fio' + rad, () => { const g = new THREE.CylinderGeometry(rad, rad, 1, 12, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.4 + 2.4 * Math.pow(Math.abs(p.getY(i)), 1.6) * 1.6; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; })}><Mat c={c} /></mesh></group>;
};

// ---------- texto na tela ----------
/** faixa fixa "PROBLEMA 1 / GRUDA" (vermelha) ou "CONSERTO 1 / MOLHAR" (verde), embaixo da legenda: ajuda a acompanhar */
export const Passo: React.FC<{f: number; from: number; to: number; n: number; ok?: boolean; txt: string}> = ({f, from, to, n, ok, txt}) => {
  if (f < from || f >= to) return null;
  const s = pop(f, from, 12) * (1 - ramp(f, to - 5, to)), cor = ok ? '#18A34A' : '#E5261F'; if (s < 0.05) return null;
  return (
    <div style={{position: 'absolute', top: 425, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${s})`, fontFamily: 'InterD', fontWeight: 900, fontSize: 46, letterSpacing: -0.5}}>
      <div style={{display: 'flex', borderRadius: 20, overflow: 'hidden', border: '6px solid #111', boxShadow: '0 9px 0 rgba(0,0,0,0.3)'}}><div style={{background: cor, color: '#fff', padding: '10px 24px 13px'}}>{ok ? '✓ CONSERTO' : 'PROBLEMA'} {n}</div><div style={{background: '#fff', color: '#111', padding: '10px 24px 13px'}}>{txt}</div></div>
    </div>
  );
};
export type Word = {w: string; s: number; e: number; scene: number};
const nw = (w: string) => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
/** legenda: 1 palavra por vez, grande, no alto e no centro; palavras-chave em amarelo */
export const Legenda1: React.FC<{f: number; words: Word[]; keys: string[]; amarela?: (w: Word) => boolean | undefined; top?: number; size?: number}> = ({f, words, keys, amarela, top = 300, size = 158}) => {
  const t = f / FPS; let i = -1;
  words.forEach((w, k) => { if (w.s - 0.04 <= t) i = k; });
  const w = words[i];
  if (!w || t > w.e + 0.45) return null;
  const txt = w.w.replace(/[.,:!]+$/g, '').toUpperCase(), key = amarela?.(w) ?? keys.map(nw).includes(nw(w.w));
  const z = interpolate(f - w.s * FPS, [-1, 3], [0.84, 1], cl), sz = Math.min(size, 900 / (txt.length * 0.66));
  return (
    <div style={{position: 'absolute', top: top - 110, height: 220, left: 0, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'InterD', fontWeight: 900, fontSize: sz * (key ? 1.06 : 1), letterSpacing: -2, color: key ? '#FFD400' : '#fff', WebkitTextStroke: `${Math.round(sz * 0.17)}px #000`, paintOrder: 'stroke fill', transform: `scale(${z})`, filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.35))'}}>{txt}</div>
  );
};
/** etiqueta com pino apontando a peça (alvo no mundo). dx/dy = onde fica a placa em relação ao alvo, em px */
export const Etiqueta: React.FC<{f: number; from: number; to: number; cam: Cam; alvo: V3; txt: string; ok?: boolean; corFundo?: string; dx?: number; dy?: number}> = ({f, from, to, cam, alvo, txt, ok, corFundo, dx = 0, dy = -260}) => {
  if (f < from || f > to) return null;
  const [x, y] = project(cam, alvo), s = pop(f, from, 11) * (1 - ramp(f, to - 6, to)), cor = corFundo ?? (ok ? '#18A34A' : '#E5261F');
  if (s < 0.05) return null;
  const half = txt.length * 19 + 48, lx = Math.max(half + 30, Math.min(W - half - 30, x + dx)), ly = Math.max(600, Math.min(1420, y + dy));
  const px = x + (lx - x) * s, py = y + (ly - y) * s;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}><line x1={x} y1={y} x2={px} y2={py} stroke="#000" strokeWidth={15} strokeLinecap="round" /><line x1={x} y1={y} x2={px} y2={py} stroke="#fff" strokeWidth={8} strokeLinecap="round" /><circle cx={x} cy={y} r={21 * s} fill={cor} stroke="#fff" strokeWidth={7} /></svg>
      <div style={{position: 'absolute', left: px, top: py, transform: `translate(-50%,-50%) scale(${s})`, background: cor, color: '#fff', border: '7px solid #fff', borderRadius: 22, padding: '10px 30px 13px', fontFamily: 'InterD', fontWeight: 900, fontSize: 56, letterSpacing: -1, whiteSpace: 'nowrap', boxShadow: '0 12px 26px rgba(0,0,0,0.4)'}}>{txt}</div>
    </AbsoluteFill>
  );
};
export const Som: React.FC<{at: number; src: string; vol?: number; dur?: number}> = ({at, src, vol = 0.35, dur}) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={dur ? Math.round(dur) : undefined} layout="none"><Audio src={staticFile(src)} volume={vol} /></Sequence>
);
/** tela final: @ + "Segue pra ver o próximo" e fade */
export const TelaFinal: React.FC<{f: number; from: number; total: number}> = ({f, from, total}) => {
  if (f < from) return null;
  const s = pop(f, from, 12), foi = f > from + 34;
  return (
    <>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,22,40,0.82), rgba(8,22,40,0.45))', opacity: ramp(f, from, from + 9)}} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 620, gap: 34, fontFamily: 'InterD', fontWeight: 900, textAlign: 'center', transform: `translateY(${(1 - s) * 70}px)`, opacity: ramp(f, from, from + 7)}}>
        <div style={{fontSize: 84, color: '#fff', letterSpacing: -2}}>@eng.raphaelserra</div>
        <div style={{fontSize: 74, color: C.yellow, lineHeight: 1.05, letterSpacing: -2}}>Segue pra ver<br />o próximo</div>
        <div style={{fontSize: 56, padding: '18px 84px', borderRadius: 999, border: `6px solid ${C.yellow}`, background: foi ? '#1C2430' : C.yellow, color: foi ? C.yellow : '#111'}}>{foi ? 'Seguindo ✓' : 'Seguir'}</div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#000', opacity: ramp(f, total - 14, total - 1)}} />
    </>
  );
};

// ---------- peças de casa em obra (vieram de QuemManda.tsx, obra-05) ----------
/** viga/laje/prateleira que faz barriga: sag(x) = quanto desce em cada x (metros) */
export const Flex: React.FC<{p?: V3; d: V3; sag: (x: number) => number} & M> = ({p, d, sag, ...m}) => {
  const base = useMemo(() => new THREE.BoxGeometry(d[0], d[1], d[2], 48, 1, 1), [d[0], d[1], d[2]]);
  const g = useMemo(() => base.clone(), [base]);
  const a = base.attributes.position as THREE.BufferAttribute, b = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < a.count; i++) b.setY(i, a.getY(i) - sag(a.getX(i)));
  b.needsUpdate = true; g.computeVertexNormals();
  return <mesh position={p} geometry={g} castShadow receiveShadow frustumCulled={false}><Mat {...m} /></mesh>;
};
export const TIJ = {w: 0.43, h: 0.213, d: 0.2};
/** parede de tijolos (de pé no plano x-y). n = tijolos já assentados (pode ser quebrado); mexe(fila, x) → [dx, dy, dz, giro z] entorta */
export const Tijolos: React.FC<{p: V3; cols: number; rows: number; n: number; mexe?: (r: number, x: number) => [number, number, number, number]; cor?: string}> = ({p, cols, rows, n, mexe, cor = '#D96B35'}) => {
  const ref = useRef<THREE.InstancedMesh>(null), W0 = cols * TIJ.w;
  const list = useMemo(() => { const o: [number, number, number, number][] = []; for (let r = 0; r < rows; r++) { const odd = r % 2; if (odd) o.push([r, TIJ.w / 4, 0.5, o.length]); for (let c = 0; c < cols - odd; c++) o.push([r, (c + 0.5 + odd * 0.5) * TIJ.w, 1, o.length]); if (odd) o.push([r, W0 - TIJ.w / 4, 0.5, o.length]); } return o; }, [cols, rows, W0]);
  useLayoutEffect(() => {
    const o = new THREE.Object3D(), me = ref.current!, col = new THREE.Color();
    list.forEach(([r, x, k], i) => {
      const u = Math.max(0, Math.min(1, (n - i) / 3)), [a, b, c, t] = mexe ? mexe(r, x - W0 / 2) : [0, 0, 0, 0];
      o.position.set(x + a, (r + 0.5) * TIJ.h + b + (1 - u) * 0.5, c); o.rotation.set(0, 0, t); o.scale.set(k === 1 ? 1 : 0.475, 1, 1).multiplyScalar(u <= 0 ? 0.0001 : Math.min(1, u * 3)); o.updateMatrix(); me.setMatrixAt(i, o.matrix);
      me.setColorAt(i, col.set(cor).multiplyScalar(0.86 + rnd(i * 3.7) * 0.28));
    });
    me.instanceMatrix.needsUpdate = true; if (me.instanceColor) me.instanceColor.needsUpdate = true;
  });
  return <group position={p}><instancedMesh ref={ref} args={[undefined, undefined, list.length]} castShadow receiveShadow frustumCulled={false} geometry={geo('tij', () => new RoundedBoxGeometry(TIJ.w - 0.025, TIJ.h - 0.025, TIJ.d, 2, 0.02))}><meshStandardMaterial roughness={0.75} /></instancedMesh></group>;
};
export const nTijolos = (cols: number, rows: number) => cols * rows + Math.floor(rows / 2);
/** seta 3D; dir -1 = pra baixo, 1 = pra cima. p = ponta */
export const Seta: React.FC<{p: V3; c: string; s?: number; dir?: 1 | -1; h?: number}> = ({p, c, s = 1, dir = -1, h = 0.7}) => (
  <group position={p} rotation={[dir === -1 ? 0 : Math.PI, 0, 0]} scale={Math.max(0.001, s)}><Cyl rad={0.02} rt={0.3} h={0.42} p={[0, 0.21, 0]} c={c} glow={c} /><Cyl rad={0.12} h={h} p={[0, 0.42 + h / 2, 0]} c={c} glow={c} /></group>
);
export const CaixaDagua: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}><Cyl rad={0.62} rt={0.78} h={0.95} p={[0, 0.48, 0]} c="#2C7BE5" /><Cyl rad={0.83} h={0.1} p={[0, 0.98, 0]} c="#1B5FC0" /><Cyl rad={0.3} rt={0.2} h={0.12} p={[0, 1.08, 0]} c="#1B5FC0" />{[0.3, 0.62].map((y) => <Cyl key={y} rad={0.72 + y * 0.06} h={0.05} p={[0, y, 0]} c="#1B5FC0" />)}</group>
);
/** planta azul do engenheiro (desenho virado pra +z) */
export const Planta: React.FC<{p?: V3; r?: V3; s?: number}> = ({p, r, s = 1}) => (
  <group position={p} rotation={r} scale={s}><Box d={[1.2, 0.85, 0.04]} b={0.015} c="#1C57B8" />{([[0, 0.3, 0.95, 0.05], [-0.45, 0, 0.05, 0.6], [0.45, 0, 0.05, 0.6], [0, 0, 0.05, 0.6], [0, -0.32, 1.0, 0.035]] as const).map(([x, y, w, h], i) => <Box key={i} d={[w, h, 0.02]} b={0.005} p={[x, y, 0.026]} c="#fff" glow="#fff" />)}</group>
);
export const Relogio: React.FC<{p: V3; s?: number; hora: number; tremor?: number}> = ({p, s = 1, hora, tremor = 0}) => (
  <group position={p} rotation={[0, 0, tremor]} scale={Math.max(0.001, s)}>
    <Cyl rad={0.72} h={0.22} ax="z" c={C.red} /><Cyl rad={0.6} h={0.24} ax="z" c="#fff" />
    {new Array(12).fill(0).map((_, i) => <Box key={i} d={[0.05, 0.12, 0.03]} b={0.01} p={[Math.sin(i * 0.5236) * 0.49, Math.cos(i * 0.5236) * 0.49, 0.13]} r={[0, 0, -i * 0.5236]} c={C.dark} />)}
    {([[hora / 12, 0.3, 0.09], [hora % 1, 0.44, 0.06]] as const).map(([t, l, w], i) => <group key={i} rotation={[0, 0, -t * Math.PI * 2]}><Box d={[w, l, 0.04]} b={0.015} p={[0, l / 2, 0.15 + i * 0.03]} c={C.dark} /></group>)}
    {[1, -1].map((k) => <group key={k}><Ball rad={0.24} p={[k * 0.48, 0.72, 0]} c={C.yellow} /><Box d={[0.1, 0.3, 0.1]} p={[k * 0.42, -0.72, 0]} r={[0, 0, k * 0.4]} c={C.dark} /></group>)}
  </group>
);
