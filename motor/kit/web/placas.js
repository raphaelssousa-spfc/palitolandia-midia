// PLACAS E EFEITOS 2D da Palitolândia (cartões FX desenhados no canvas do card 600x1000; centro do card = (300,500)).
// Uso no story.js:  import * as PL from './placas.js';  ...  FX('key', p => PL.plate(p, ['1843'], '#2f6fb2', '#fff', [120]), pos, s)
// pop(f, a) = escala de entrada com "pulo" (use como multiplicador do s).
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (f, a, b) => cl((f - a) / (b - a));
const backE = (u) => { u = cl(u); const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
export const pop = (f, a, d = 12) => Math.max(backE(ramp(f, a, a + d)), 0.001);
export const K = '#1a1030';

export const plate = (p, lines, bg, fg, sizes, rot = -0.05) => {
  const g = p.g; g.save(); g.translate(300, 500); g.rotate(rot);
  const lh = sizes.map((z) => z * 1.25), h = lh.reduce((x, y) => x + y, 0) + 60;
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(-272, -h / 2 + 14, 560, h, 40); g.fill();
  g.fillStyle = bg; g.strokeStyle = '#1a1030'; g.lineWidth = 12; g.beginPath(); g.roundRect(-284, -h / 2, 560, h, 40); g.fill(); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let y = -h / 2 + 30; lines.forEach((t, i) => { const [txt, col] = Array.isArray(t) ? t : [t, fg]; g.fillStyle = col; g.font = `bold ${sizes[i]}px DejaVu Sans, sans-serif`; g.fillText(txt, -4, y + lh[i] / 2); y += lh[i]; }); g.restore();
};
export const phone = (p) => { const g = p.g; g.save(); g.lineWidth = 12; g.strokeStyle = K;
  g.fillStyle = '#8a5a34'; g.beginPath(); g.roundRect(170, 330, 260, 380, 24); g.fill(); g.stroke();
  g.fillStyle = '#d1a63c'; for (const x of [235, 365]) { g.beginPath(); g.arc(x, 395, 46, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#2a1d16'; g.beginPath(); g.moveTo(255, 520); g.lineTo(345, 520); g.lineTo(380, 600); g.lineTo(220, 600); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#5a371f'; g.beginPath(); g.roundRect(440, 450, 40, 150, 14); g.fill(); g.stroke(); g.restore(); };
export const IMG = (x, y) => { const dx = x - 0.5, dy = y - 0.5; const face = dx * dx + dy * dy < 0.16; const eye = ((x - 0.36) ** 2 + (y - 0.38) ** 2 < 0.004) || ((x - 0.64) ** 2 + (y - 0.38) ** 2 < 0.004);
  const smile = Math.abs(Math.hypot(dx, dy - 0.02) - 0.22) < 0.035 && y > 0.55; return face && !eye && !smile; };
export const diagram = (p, t, sw) => { const g = p.g; g.save();
  g.fillStyle = '#fbf5e6'; g.strokeStyle = K; g.lineWidth = 12; g.beginPath(); g.roundRect(14, 120, 572, 760, 40); g.fill(); g.stroke();
  g.fillStyle = K; g.font = 'bold 46px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.fillText('PARIS', 160, 190); g.fillText('LYON', 440, 190);
  const N = 14, rows = Math.floor(t * N);
  for (const [cx, src] of [[160, true], [440, false]]) {
    // pêndulo
    const ang = sw, px = cx, py = 240; g.lineWidth = 8; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.sin(ang) * 120, py + Math.cos(ang) * 120); g.stroke();
    g.fillStyle = '#d1a63c'; g.beginPath(); g.arc(px + Math.sin(ang) * 120, py + Math.cos(ang) * 120, 20, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
    // folha
    const fx = cx - 100, fy = 420, sz = 200; g.fillStyle = '#ffffff'; g.lineWidth = 8; g.fillRect(fx, fy, sz, sz); g.strokeRect(fx, fy, sz, sz);
    const cs = sz / N; g.fillStyle = '#2a2a36';
    for (let r = 0; r < N; r++) { if (!src && r >= rows) break; for (let c = 0; c < N; c++) if (IMG((c + 0.5) / N, (r + 0.5) / N)) g.fillRect(fx + c * cs, fy + r * cs, cs + 0.5, cs + 0.5); }
    if (rows < N) { g.strokeStyle = '#e0453a'; g.lineWidth = 6; const ly = fy + (rows + 0.5) * cs; g.beginPath(); g.moveTo(fx - 10, ly); g.lineTo(fx + sz + 10, ly); g.stroke(); g.strokeStyle = K; }
  }
  // fio + pulsos
  g.lineWidth = 8; g.strokeStyle = K; g.beginPath(); g.moveTo(260, 520); g.lineTo(340, 520); g.stroke();
  g.beginPath(); g.moveTo(160, 660); g.bezierCurveTo(160, 760, 440, 760, 440, 660); g.stroke();
  g.fillStyle = '#ffd23f'; for (let k = 0; k < 4; k++) { const u = (t * 9 + k / 4) % 1; const x = 160 + 280 * u, y = 660 + 75 * Math.sin(Math.PI * u); g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); }
  g.fillStyle = K; g.font = 'bold 40px DejaVu Sans, sans-serif'; g.fillText('LINHA POR LINHA', 300, 840); g.restore(); };
export const doodle = (p) => { const g = p.g; g.save(); g.translate(300, 520); g.rotate(0.08);
  g.fillStyle = '#fbf5e6'; g.strokeStyle = K; g.lineWidth = 12; g.fillRect(-200, -230, 400, 460); g.strokeRect(-200, -230, 400, 460);
  g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 110, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(-90, -60); g.lineTo(-70, -160); g.lineTo(-20, -105); g.moveTo(90, -60); g.lineTo(70, -160); g.lineTo(20, -105); g.stroke();
  g.fillStyle = K; g.beginPath(); g.arc(-40, -20, 12, 0, 7); g.arc(40, -20, 12, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-80, 40); g.quadraticCurveTo(0, 0, 80, 40); g.stroke(); g.restore(); };
export const FR = [[300, 150], [380, 190], [470, 230], [500, 300], [470, 380], [500, 460], [470, 560], [400, 640], [330, 660], [260, 630], [170, 650], [120, 580], [140, 480], [100, 400], [80, 320], [150, 280], [210, 230], [250, 170]];
export const map = (p, t) => { const g = p.g; g.save();
  g.fillStyle = '#fbf5e6'; g.strokeStyle = K; g.lineWidth = 12; g.beginPath(); g.roundRect(14, 120, 572, 640, 40); g.fill(); g.stroke();
  g.fillStyle = '#9fd17a'; g.lineWidth = 9; g.beginPath(); FR.forEach(([x, y], i) => (i ? g.lineTo(x, y + 20) : g.moveTo(x, y + 20))); g.closePath(); g.fill(); g.stroke();
  const P0 = [290, 300], P1 = [400, 500];
  g.setLineDash([22, 16]); g.strokeStyle = '#e0453a'; g.lineWidth = 10; g.beginPath(); g.moveTo(...P0); g.lineTo(P0[0] + (P1[0] - P0[0]) * t, P0[1] + (P1[1] - P0[1]) * t); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#2f6fb2'; g.strokeStyle = K; g.lineWidth = 6; for (const [x, y] of [P0, P1]) { g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = K; g.font = 'bold 44px DejaVu Sans, sans-serif'; g.textAlign = 'left'; g.fillText('PARIS', 320, 290); g.fillText('LYON', 300, 560); g.restore(); };
export const zzz = (p, t) => { const g = p.g; g.save(); g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#1a1030'; g.fillStyle = '#ffffff';
  for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1, x = 300 + 60 * Math.sin(k * 6 + i) + i * 30, y = 820 - k * 620, sz = 70 + k * 90; g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.font = `bold ${sz}px DejaVu Sans, sans-serif`; g.strokeText('Z', x, y); g.fillText('Z', x, y); } g.restore(); };
export const sunCard = (p, mood, note) => {
  const cx = 300, cy = 500, Rr = 190;
  for (let i = 0; i < 14; i++) { const an = i * Math.PI * 2 / 14; p.stroke([[cx + Math.cos(an) * Rr * 1.12, cy + Math.sin(an) * Rr * 1.12], [cx + Math.cos(an) * Rr * 1.5, cy + Math.sin(an) * Rr * 1.5]], 28, '#ffae00'); }
  p.ell(cx, cy, Rr, Rr, '#ffd23f', 12);
  p.ell(cx - 110, cy + 50, 34, 22, '#ff9a7a', 0); p.ell(cx + 110, cy + 50, 34, 22, '#ff9a7a', 0);
  if (mood === 'cool') {
    p.poly([[cx - 130, cy - 55], [cx - 20, cy - 55], [cx - 32, cy + 20], [cx - 118, cy + 20]], '#1b1b24', 9);
    p.poly([[cx + 20, cy - 55], [cx + 130, cy - 55], [cx + 118, cy + 20], [cx + 32, cy + 20]], '#1b1b24', 9);
    p.stroke([[cx - 20, cy - 42], [cx + 20, cy - 42]], 10);
  } else {
    const arc = (x) => { const pts = []; for (let k = 0; k <= 12; k++) { const an = Math.PI + k * Math.PI / 12; pts.push([x + Math.cos(an) * 34, cy - 20 + Math.sin(an) * 30]); } return pts; };
    p.stroke(arc(cx - 70), 12); p.dot(cx + 70, cy - 22, 15);
  }
  const sm = []; for (let k = 0; k <= 16; k++) { const an = 0.15 * Math.PI + k * 0.7 * Math.PI / 16; sm.push([cx + Math.cos(an) * 85, cy + 40 + Math.sin(an) * 62]); }
  p.stroke(sm, 12);
  if (note) { const g = p.g; g.save(); g.translate(cx + 20, cy + 235); g.rotate(-0.12); g.fillStyle = '#fff6a0'; g.strokeStyle = '#241726'; g.lineWidth = 9;
    g.fillRect(-170, -95, 340, 190); g.strokeRect(-170, -95, 340, 190); g.fillStyle = '#241726'; g.font = 'bold 84px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('8 MIN', 0, -34); g.fillText('ATRÁS', 0, 46); g.restore(); }
};
export const watchCard = (p, deg) => {
  const cx = 300, cy = 500;
  p.stroke([[cx, cy - 150], [cx, cy - 205]], 24, '#3a3a46'); p.ell(cx, cy, 160, 160, '#f6f2e6', 11);
  if (deg > 2) { const pts = [[cx, cy]]; for (let k = 0; k <= Math.max(2, Math.round(deg / 6)); k++) { const an = -Math.PI / 2 + Math.min(deg, 360) * (k / Math.max(2, Math.round(deg / 6))) * Math.PI / 180; pts.push([cx + Math.cos(an) * 138, cy + Math.sin(an) * 138]); } p.poly(pts, '#ff6a5a', 0); }
  for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; p.stroke([[cx + Math.cos(an) * 142, cy + Math.sin(an) * 142], [cx + Math.cos(an) * 122, cy + Math.sin(an) * 122]], 7); }
  const ha = -Math.PI / 2 + Math.min(deg, 360) * Math.PI / 180; p.stroke([[cx, cy], [cx + Math.cos(ha) * 118, cy + Math.sin(ha) * 118]], 12); p.dot(cx, cy, 14);
};
export const qm = (p, n) => { const g = p.g; g.save(); g.font = 'bold 300px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 22; g.strokeStyle = '#1a1030'; g.fillStyle = '#ffd23f'; g.translate(300, 520); g.rotate(n % 2 ? 0.15 : -0.15); g.strokeText('?', 0, 0); g.fillText('?', 0, 0); g.restore(); };
export const thermo = (p, lv) => {
  const cx = 300; p.ell(cx, 780, 80, 80, '#e23b3b', 11);
  p.poly([[cx - 40, 250], [cx + 40, 250], [cx + 40, 760], [cx - 40, 760]], '#fff6f6', 11);
  p.ell(cx, 250, 40, 30, '#fff6f6', 11);
  const top = 760 - lv * 480; p.poly([[cx - 22, top], [cx + 22, top], [cx + 22, 790], [cx - 22, 790]], '#e23b3b', 0);
  for (let i = 0; i < 6; i++) p.stroke([[cx + 40, 300 + i * 80], [cx + 78, 300 + i * 80]], 8);
};
export const gapCard = (p, ph) => {
  p.poly([[40, 470], [250, 470], [250, 560], [40, 560]], '#5b8fd9', 11); p.poly([[350 + ph, 470], [560, 470], [560, 560], [350 + ph, 560]], '#5b8fd9', 11);
  p.stroke([[262, 640], [338 + ph, 640]], 12); p.stroke([[262, 640], [290, 618]], 12); p.stroke([[262, 640], [290, 662]], 12); p.stroke([[338 + ph, 640], [310 + ph, 618]], 12); p.stroke([[338 + ph, 640], [310 + ph, 662]], 12);
  const g = p.g; g.save(); g.fillStyle = '#ffd23f'; g.strokeStyle = '#1a1030'; g.lineWidth = 10; g.beginPath(); g.roundRect(120, 330, 360, 110, 30); g.fill(); g.stroke();
  g.fillStyle = '#1a1030'; g.font = 'bold 84px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FOLGA', 300, 388); g.restore();
};
export const snowCard = (p, f) => {
  const n = 70; for (let i = 0; i < n; i++) { const sx = (i * 97.3) % 600, sy = ((i * 61.7) + f * (4 + (i % 4))) % 1000, r = 3 + (i % 3) * 2; p.ell(sx + 20 * Math.sin(f * 0.05 + i), sy, r, r, '#ffffff', 0); }
};

// tubarão de desenho (de lado, sorrindo); t = balanço do rabo
export const shark = (p, t = 0) => { const g = p.g; g.save(); g.translate(300, 520); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = K;
  // rabo
  g.save(); g.translate(-230, 0); g.rotate(0.25 * Math.sin(t)); g.fillStyle = '#6f8fa8'; g.beginPath(); g.moveTo(10, 0); g.lineTo(-90, -110); g.lineTo(-60, 0); g.lineTo(-90, 100); g.closePath(); g.fill(); g.stroke(); g.restore();
  // barbatana de cima
  g.fillStyle = '#6f8fa8'; g.beginPath(); g.moveTo(-60, -80); g.quadraticCurveTo(-10, -220, 40, -230); g.quadraticCurveTo(20, -150, 50, -85); g.closePath(); g.fill(); g.stroke();
  // corpo
  g.fillStyle = '#7f9fb8'; g.beginPath(); g.moveTo(-240, 0); g.bezierCurveTo(-150, -110, 120, -120, 230, -20); g.quadraticCurveTo(260, 10, 230, 40); g.bezierCurveTo(120, 110, -150, 90, -240, 0); g.closePath(); g.fill(); g.stroke();
  // barriga
  g.fillStyle = '#f2f4f6'; g.lineWidth = 0; g.beginPath(); g.moveTo(-180, 35); g.bezierCurveTo(-60, 85, 120, 85, 215, 38); g.bezierCurveTo(120, 60, -60, 55, -180, 35); g.fill();
  g.lineWidth = 12; g.beginPath(); g.moveTo(-240, 0); g.bezierCurveTo(-150, 90, 120, 110, 230, 40); g.stroke();
  // nadadeira
  g.fillStyle = '#6f8fa8'; g.beginPath(); g.moveTo(10, 50); g.lineTo(-40, 150); g.lineTo(70, 70); g.closePath(); g.fill(); g.stroke();
  // guelras
  g.lineWidth = 7; for (const x of [95, 115, 135]) { g.beginPath(); g.moveTo(x, -25); g.quadraticCurveTo(x - 10, 5, x, 30); g.stroke(); }
  // olho
  g.fillStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(170, -30, 26, 0, 7); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(176, -28, 12, 0, 7); g.fill();
  // sorriso com dentes
  g.fillStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.moveTo(140, 22); g.quadraticCurveTo(190, 55, 236, 22); g.closePath(); g.fill(); g.stroke();
  for (let k = 0; k < 4; k++) { const x = 150 + k * 22; g.beginPath(); g.moveTo(x, 25); g.lineTo(x + 8, 38); g.lineTo(x + 16, 26); g.stroke(); }
  g.restore(); };

// árvore de desenho
export const treeC = (p) => { const g = p.g; g.save(); g.lineWidth = 12; g.strokeStyle = K; g.fillStyle = '#8a5a34'; g.beginPath(); g.roundRect(255, 520, 90, 330, 20); g.fill(); g.stroke();
  g.fillStyle = '#4f9a3c'; for (const [x, y, r] of [[300, 400, 170], [190, 470, 110], [410, 470, 110]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); } g.restore(); };

// mamute de desenho (de lado, virado para a direita); scarf = cachecol; ice = bloco de gelo embaixo
export const mammoth = (p, t = 0, scarf = false, ice = true) => { const g = p.g; g.save(); g.translate(300, 560); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 12;
  if (ice) { g.fillStyle = '#e8f6ff'; g.beginPath(); g.ellipse(0, 250, 290, 60, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#bfe3f7'; g.beginPath(); g.ellipse(-60, 245, 120, 18, 0, 0, 7); g.fill(); }
  const B = '#8a5a3a', B2 = '#6e4528';
  // pernas
  g.fillStyle = B2; for (const x of [-150, -70, 60, 130]) { g.beginPath(); g.roundRect(x - 34, 60, 68, 170, 22); g.fill(); g.stroke(); }
  // corpo
  g.fillStyle = B; g.beginPath(); g.ellipse(-30, 20, 210, 150, 0, 0, 7); g.fill(); g.stroke();
  // pelos
  g.lineWidth = 7; for (let k = 0; k < 9; k++) { const x = -200 + k * 42; g.beginPath(); g.moveTo(x, 120 + (k % 2) * 10); g.lineTo(x + 8, 160); g.stroke(); }
  g.lineWidth = 12;
  // cabeça
  g.fillStyle = B; g.beginPath(); g.ellipse(160, -40, 100, 110, 0, 0, 7); g.fill(); g.stroke();
  // tromba (balança)
  const sw = 18 * Math.sin(t); g.lineWidth = 46; g.strokeStyle = K; g.beginPath(); g.moveTo(230, 0); g.quadraticCurveTo(280 + sw, 120, 240 + sw, 200); g.quadraticCurveTo(225 + sw, 225, 200 + sw, 205); g.stroke();
  g.lineWidth = 26; g.strokeStyle = B; g.stroke(); g.strokeStyle = K; g.lineWidth = 12;
  // presas
  g.strokeStyle = K; g.lineWidth = 26; g.beginPath(); g.moveTo(210, 40); g.quadraticCurveTo(250, 150, 330, 110); g.stroke(); g.strokeStyle = '#fff8e8'; g.lineWidth = 14; g.stroke(); g.strokeStyle = K; g.lineWidth = 12;
  // orelha
  g.fillStyle = B2; g.beginPath(); g.ellipse(100, -30, 40, 55, 0.2, 0, 7); g.fill(); g.stroke();
  // olho + sorriso
  g.fillStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(195, -70, 22, 0, 7); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(200, -68, 10, 0, 7); g.fill();
  g.beginPath(); g.moveTo(170, 20); g.quadraticCurveTo(190, 38, 212, 22); g.stroke();
  // topete
  g.lineWidth = 9; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(130 + k * 20, -145); g.quadraticCurveTo(135 + k * 22, -185, 150 + k * 20, -190); g.stroke(); }
  if (scarf) { g.lineWidth = 10; g.fillStyle = '#e0453a'; g.beginPath(); g.roundRect(60, -20, 70, 150, 24); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(90, 110); g.lineTo(60 + 6 * Math.sin(t * 2), 230); g.lineTo(110 + 6 * Math.sin(t * 2), 230); g.lineTo(120, 110); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; for (const y of [10, 60]) g.fillRect(64, y, 62, 14); }
  g.restore(); };

export const pyrIcon = (p) => { const g = p.g; g.save(); g.lineWidth = 12; g.strokeStyle = K; g.fillStyle = '#d9b77a'; g.beginPath(); g.moveTo(300, 330); g.lineTo(520, 720); g.lineTo(80, 720); g.closePath(); g.fill(); g.stroke();
  g.lineWidth = 6; for (const y of [460, 590]) { const w = (y - 330) / 390 * 220; g.beginPath(); g.moveTo(300 - w, y); g.lineTo(300 + w, y); g.stroke(); } g.restore(); };
// tiranossauro de desenho (de lado, virado para a direita); t = balanço (bracinhos/boca); glasses = óculos de leitura
export const trex = (p, t = 0, glasses = false) => { const g = p.g; g.save(); g.translate(285, 580); g.scale(0.88, 0.88); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 12;
  const B = '#5aa848', B2 = '#3f8f3c', bob = 6 * Math.sin(t);
  // cauda
  g.fillStyle = B; g.beginPath(); g.moveTo(-60, -60); g.quadraticCurveTo(-200, -40, -285, 40 + bob); g.quadraticCurveTo(-190, 40, -60, 70); g.closePath(); g.fill(); g.stroke();
  // perna de trás (escura)
  g.fillStyle = B2; g.beginPath(); g.roundRect(-70, 40, 64, 190, 26); g.fill(); g.stroke(); g.beginPath(); g.ellipse(-20, 232, 56, 20, 0, 0, 7); g.fill(); g.stroke();
  // corpo
  g.fillStyle = B; g.beginPath(); g.ellipse(-10, 0, 150, 115, -0.35, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#c7e89a'; g.beginPath(); g.ellipse(40, 30, 70, 70, -0.35, 0, 7); g.fill();
  // perna da frente
  g.fillStyle = B; g.beginPath(); g.roundRect(0, 50, 70, 180, 26); g.fill(); g.stroke(); g.beginPath(); g.ellipse(55, 232, 60, 20, 0, 0, 7); g.fill(); g.stroke();
  // pescoço + cabeça
  g.fillStyle = B; g.beginPath(); g.moveTo(60, -90); g.lineTo(150, -190); g.lineTo(170, -80); g.lineTo(100, -10); g.closePath(); g.fill();
  g.save(); g.translate(170, -200 + bob * 0.5);
  g.beginPath(); g.roundRect(-70, -70, 210, 110, 44); g.fill(); g.stroke();
  // mandíbula
  g.beginPath(); g.roundRect(-40, 30, 160, 46, 20); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.lineWidth = 5; for (let k = 0; k < 5; k++) { const x = -20 + k * 30; g.beginPath(); g.moveTo(x, 36); g.lineTo(x + 10, 54); g.lineTo(x + 20, 36); g.closePath(); g.fill(); g.stroke(); }
  g.lineWidth = 8; g.fillStyle = '#fff'; g.beginPath(); g.arc(30, -20, 22, 0, 7); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(36, -18, 10, 0, 7); g.fill();
  g.beginPath(); g.moveTo(5, -52); g.lineTo(55, -46); g.stroke(); // sobrancelha
  g.fillStyle = K; g.beginPath(); g.arc(120, -40, 6, 0, 7); g.fill(); // narina
  if (glasses) { g.lineWidth = 7; g.fillStyle = 'rgba(200,230,255,0.5)'; g.beginPath(); g.arc(30, -20, 32, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-2, -24); g.lineTo(-40, -36); g.stroke(); }
  g.restore();
  // bracinhos (balançam)
  g.strokeStyle = K; g.lineWidth = 26; const a = 0.4 * Math.sin(t * 2);
  for (const dx of [0, 24]) { g.beginPath(); g.moveTo(95 + dx, -20); g.lineTo(140 + dx + 20 * Math.cos(a), 10 + 20 * Math.sin(a)); g.stroke(); }
  g.strokeStyle = B; g.lineWidth = 12; for (const dx of [0, 24]) { g.beginPath(); g.moveTo(95 + dx, -20); g.lineTo(140 + dx + 20 * Math.cos(a), 10 + 20 * Math.sin(a)); g.stroke(); }
  g.restore(); };
// estegossauro de desenho (de lado, virado para a direita); fossil = esqueleto cor de osso em pedestal de museu
export const stego = (p, t = 0, fossil = false) => { const g = p.g; g.save(); g.translate(300, 600); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 12;
  const B = fossil ? '#efe6cf' : '#7fb0d8', B2 = fossil ? '#d8cba8' : '#5b8fbf', PLc = fossil ? '#e2d6b6' : '#f08a3c';
  if (fossil) { g.fillStyle = '#b89a72'; g.beginPath(); g.roundRect(-280, 200, 560, 70, 16); g.fill(); g.stroke(); }
  const bob = 4 * Math.sin(t);
  // placas nas costas
  g.fillStyle = PLc; const pts = [[-170, -40], [-110, -95], [-40, -120], [30, -115], [95, -85]];
  for (const [x, y] of pts) { g.beginPath(); g.moveTo(x - 34, y + 40); g.lineTo(x, y - 60); g.lineTo(x + 34, y + 40); g.closePath(); g.fill(); g.stroke(); }
  // cauda com espinhos
  g.fillStyle = B; g.beginPath(); g.moveTo(-150, -20); g.quadraticCurveTo(-240, -10, -290, -60 + bob); g.quadraticCurveTo(-230, 40, -150, 60); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fff8e8'; for (const [x, y, r] of [[-270, -60, -0.9], [-250, -50, -0.4]]) { g.save(); g.translate(x, y + bob); g.rotate(r); g.beginPath(); g.moveTo(-10, 0); g.lineTo(0, -60); g.lineTo(10, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  // pernas
  g.fillStyle = B2; for (const x of [-130, 70]) { g.beginPath(); g.roundRect(x - 30, 40, 60, 160, 22); g.fill(); g.stroke(); }
  // corpo
  g.fillStyle = B; g.beginPath(); g.ellipse(-30, 10, 175, 105, 0, 0, 7); g.fill(); g.stroke();
  if (fossil) { g.lineWidth = 7; for (let k = 0; k < 6; k++) { const x = -150 + k * 50; g.beginPath(); g.moveTo(x, -50); g.quadraticCurveTo(x + 18, 20, x, 80); g.stroke(); } g.lineWidth = 12; }
  g.fillStyle = B2; for (const x of [-90, 120]) { g.beginPath(); g.roundRect(x - 30, 50, 60, 150, 22); g.fill(); g.stroke(); }
  // cabeça pequena, baixa
  g.fillStyle = B; g.beginPath(); g.moveTo(120, -10); g.quadraticCurveTo(190, 0, 210, 50); g.lineTo(150, 60); g.closePath(); g.fill();
  g.beginPath(); g.ellipse(225, 55 + bob, 62, 40, 0.15, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 8;
  if (fossil) { g.fillStyle = K; g.beginPath(); g.arc(230, 42 + bob, 14, 0, 7); g.fill(); }
  else { g.fillStyle = '#fff'; g.beginPath(); g.arc(232, 40 + bob, 15, 0, 7); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(236, 41 + bob, 7, 0, 7); g.fill();
    g.beginPath(); g.moveTo(240, 70 + bob); g.quadraticCurveTo(260, 80, 278, 66 + bob); g.stroke(); }
  g.restore(); };

// cartas de baralho japonês (hanafuda) em leque — t = balanço; projeto motor/nintendo
export const hanafuda = (p, t = 0) => { const g = p.g; g.save(); g.translate(300, 640); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 10;
  const card = (rot, kind) => { g.save(); g.rotate(rot + 0.03 * Math.sin(t + rot * 3)); g.translate(0, -230);
    g.fillStyle = '#fbf5e6'; g.beginPath(); g.roundRect(-85, -130, 170, 260, 18); g.fill(); g.stroke();
    if (kind === 0) { // lua cheia sobre morro
      g.fillStyle = '#e0453a'; g.beginPath(); g.roundRect(-70, -115, 140, 120, 8); g.fill();
      g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(0, -55, 40, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
      g.fillStyle = '#1a1030'; g.beginPath(); g.moveTo(-70, 115); g.quadraticCurveTo(0, -10, 70, 115); g.closePath(); g.fill(); }
    else if (kind === 1) { // flor de cerejeira
      g.fillStyle = '#e0453a'; for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.beginPath(); g.arc(30 * Math.cos(a), -20 + 30 * Math.sin(a), 24, 0, 7); g.fill(); }
      g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, -20, 14, 0, 7); g.fill();
      g.strokeStyle = '#1a1030'; g.lineWidth = 9; g.beginPath(); g.moveTo(-60, 110); g.quadraticCurveTo(-20, 40, 0, 10); g.stroke(); }
    else { // grou vermelho/sol
      g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(25, -60, 42, 0, 7); g.fill();
      g.fillStyle = '#e0453a'; g.beginPath(); g.ellipse(-10, 30, 50, 26, -0.4, 0, 7); g.fill();
      g.fillStyle = '#1a1030'; g.beginPath(); g.moveTo(10, 15); g.lineTo(50, -25); g.lineTo(58, -18); g.lineTo(22, 22); g.closePath(); g.fill(); g.fillRect(-30, 50, 8, 60); g.fillRect(-12, 50, 8, 60); }
    g.restore(); };
  card(-0.42, 0); card(0, 1); card(0.42, 2);
  g.restore(); };

// avião antigo de 1903 (biplano de madeira e pano, de lado) — t = giro da hélice
export const biplane = (p, t = 0) => { const g = p.g; g.save(); g.translate(300, 500); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 10;
  const W = '#f3e6c4', Wd = '#d9c48f';
  // asas (de lado: duas tábuas compridas)
  g.fillStyle = Wd; g.beginPath(); g.roundRect(-250, 40, 500, 44, 16); g.fill(); g.stroke();
  g.fillStyle = W; g.beginPath(); g.roundRect(-250, -120, 500, 44, 16); g.fill(); g.stroke();
  // montantes
  g.lineWidth = 8; for (const x of [-220, -120, -20, 80, 180]) { g.beginPath(); g.moveTo(x, -76); g.lineTo(x, 40); g.stroke(); }
  g.lineWidth = 3; for (const x of [-220, -120, -20, 80]) { g.beginPath(); g.moveTo(x, -76); g.lineTo(x + 100, 40); g.stroke(); }
  // leme da frente e cauda
  g.lineWidth = 8; g.beginPath(); g.moveTo(-250, -20); g.lineTo(-330, -20); g.stroke(); g.beginPath(); g.moveTo(250, -20); g.lineTo(330, -20); g.stroke();
  g.fillStyle = W; g.lineWidth = 8; g.beginPath(); g.roundRect(-380, -36, 60, 30, 8); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(320, -90, 26, 120, 8); g.fill(); g.stroke();
  // piloto deitado na asa de baixo (palitinho)
  g.fillStyle = '#1a1030'; g.beginPath(); g.arc(-40, 22, 16, 0, 7); g.fill(); g.lineWidth = 9; g.beginPath(); g.moveTo(-25, 30); g.lineTo(60, 32); g.stroke();
  g.fillStyle = '#6b4a2b'; g.beginPath(); g.ellipse(-44, 12, 18, 9, 0, 0, 7); g.fill();
  // trilho de lançamento + rodinhas
  g.fillStyle = '#8a5a34'; g.lineWidth = 8; for (const x of [-120, 120]) { g.beginPath(); g.moveTo(x, 84); g.lineTo(x, 120); g.stroke(); g.beginPath(); g.arc(x, 130, 16, 0, 7); g.fill(); g.stroke(); }
  // hélice girando (atrás das asas)
  const s = Math.cos(t * 3); g.fillStyle = '#8a5a34'; g.lineWidth = 6; g.beginPath(); g.ellipse(270, -20, 14, 70 * Math.abs(s) + 6, 0, 0, 7); g.fill(); g.stroke();
  g.restore(); };

// maçã vermelha de desenho (com folhinha) — projeto motor/harvard
export const apple = (p) => { const g = p.g; g.save(); g.translate(300, 520); g.lineWidth = 14; g.strokeStyle = K;
  g.fillStyle = '#e0453a'; g.beginPath(); g.moveTo(0, -120); g.bezierCurveTo(120, -200, 230, -60, 140, 110); g.bezierCurveTo(90, 200, 20, 170, 0, 150); g.bezierCurveTo(-20, 170, -90, 200, -140, 110); g.bezierCurveTo(-230, -60, -120, -200, 0, -120); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(-70, -50, 22, 45, 0.4, 0, 7); g.fill();
  g.lineWidth = 12; g.beginPath(); g.moveTo(0, -120); g.lineTo(10, -190); g.stroke();
  g.fillStyle = '#5aa848'; g.lineWidth = 10; g.beginPath(); g.ellipse(55, -175, 50, 22, -0.4, 0, 7); g.fill(); g.stroke(); g.restore(); };
// livro aberto de desenho (para flutuar) — projeto motor/harvard
export const book = (p) => { const g = p.g; g.save(); g.translate(300, 500); g.lineWidth = 12; g.strokeStyle = K; g.lineJoin = 'round';
  g.fillStyle = '#2f6fb2'; g.beginPath(); g.moveTo(-200, -90); g.lineTo(0, -60); g.lineTo(200, -90); g.lineTo(200, 110); g.lineTo(0, 140); g.lineTo(-200, 110); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fbf5e6'; g.beginPath(); g.moveTo(-180, -100); g.lineTo(0, -72); g.lineTo(180, -100); g.lineTo(180, 90); g.lineTo(0, 120); g.lineTo(-180, 90); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(0, -72); g.lineTo(0, 120); g.stroke();
  g.lineWidth = 6; for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(sd * 30, -30 + k * 35); g.lineTo(sd * 150, -45 + k * 35); g.stroke(); }
  g.restore(); };
// ---- Série B "Verdade ou mito?" (18/11) — projeto motor/tunel ----
const txt = (g, s, x, y, sz, col = K, al = 'center') => { g.fillStyle = col; g.font = `bold ${sz}px DejaVu Sans, sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
// corte do chão: loja (esq.) — túnel tracejado — banco com cofre (dir.). t = 0..1 avanço do túnel; dig = balanço da pá.
export const tunnel = (p, t = 1, dig = 0, cash = true) => { const g = p.g; g.save(); g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = K;
  g.fillStyle = '#bfe6ff'; g.beginPath(); g.roundRect(10, 150, 580, 300, [40, 40, 0, 0]); g.fill();
  g.fillStyle = '#9a6a3c'; g.beginPath(); g.roundRect(10, 440, 580, 380, [0, 0, 40, 40]); g.fill();
  g.fillStyle = '#7d532c'; for (let i = 0; i < 26; i++) { const x = 30 + (i * 97) % 540, y = 480 + (i * 53) % 320; g.beginPath(); g.ellipse(x, y, 10, 6, 0, 0, 7); g.fill(); }
  g.fillStyle = '#5fae46'; g.fillRect(10, 432, 580, 18);
  g.beginPath(); g.roundRect(10, 150, 580, 670, 40); g.stroke();
  // loja de grama
  g.fillStyle = '#7fc35a'; g.fillRect(50, 330, 150, 105); g.strokeRect(50, 330, 150, 105); g.fillStyle = '#e0453a'; g.fillRect(40, 300, 170, 36); g.strokeRect(40, 300, 170, 36);
  txt(g, 'GRAMA', 125, 318, 26, '#fff'); g.fillStyle = '#5a3a24'; g.fillRect(105, 375, 40, 60); g.strokeRect(105, 375, 40, 60);
  // banco
  g.fillStyle = '#d9dde4'; g.fillRect(370, 250, 200, 185); g.strokeRect(370, 250, 200, 185); g.fillStyle = '#9aa3b0'; g.beginPath(); g.moveTo(360, 252); g.lineTo(470, 195); g.lineTo(580, 252); g.closePath(); g.fill(); g.stroke();
  for (const x of [395, 435, 505, 545]) { g.fillStyle = '#fff'; g.fillRect(x - 9, 300, 18, 120); g.strokeRect(x - 9, 300, 18, 120); }
  txt(g, 'BANCO', 470, 233, 28);
  // cofre
  g.fillStyle = '#6f7884'; g.fillRect(390, 600, 170, 150); g.strokeRect(390, 600, 170, 150); g.fillStyle = '#c9ced6'; g.beginPath(); g.arc(475, 675, 48, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 7; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + dig * 0.3; g.beginPath(); g.moveTo(475, 675); g.lineTo(475 + Math.cos(a) * 40, 675 + Math.sin(a) * 40); g.stroke(); } g.lineWidth = 10;
  if (cash) { g.fillStyle = '#5fbf5a'; for (let k = 0; k < 3; k++) { g.fillRect(404 + k * 50, 760 - 10, 40, 22); g.strokeRect(404 + k * 50, 760 - 10, 40, 22); } }
  // poço + túnel
  g.fillStyle = '#3a2614'; g.fillRect(110, 440, 40, 230); const x1 = 150 + (390 - 150) * t;
  g.beginPath(); g.moveTo(110, 640); g.lineTo(x1, 640); g.lineTo(x1, 700); g.lineTo(110, 700); g.closePath(); g.fill();
  g.setLineDash([18, 12]); g.strokeStyle = '#ffd23f'; g.lineWidth = 7; g.beginPath(); g.moveTo(130, 670); g.lineTo(x1 - 4, 670); g.stroke(); g.setLineDash([]); g.strokeStyle = K; g.lineWidth = 10;
  // escavador (boneco de palito com capacete e pá)
  const hx = Math.min(x1 - 30, 360), hy = 668; g.lineWidth = 8;
  g.beginPath(); g.arc(hx, hy - 20, 13, 0, 7); g.fillStyle = '#f5c9a0'; g.fill(); g.stroke(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(hx, hy - 24, 14, Math.PI, 0); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(hx, hy - 7); g.lineTo(hx - 6, hy + 18); g.moveTo(hx - 3, hy + 2); g.lineTo(hx + 18 + 6 * Math.sin(dig), hy - 4); g.stroke();
  g.strokeStyle = '#8a5a34'; g.beginPath(); g.moveTo(hx + 6, hy + 4); g.lineTo(hx + 30 + 8 * Math.sin(dig), hy - 10); g.stroke(); g.fillStyle = '#9aa3b0'; g.strokeStyle = K; g.lineWidth = 5;
  g.beginPath(); g.ellipse(hx + 34 + 8 * Math.sin(dig), hy - 12, 9, 6, -0.5, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#c4935a'; for (let k = 0; k < 4; k++) { const u = ((dig * 0.4 + k * 0.25) % 1); g.beginPath(); g.arc(hx + 20 - u * 40, hy - 30 - 30 * Math.sin(u * Math.PI), 6, 0, 7); g.fill(); }
  g.restore(); };
// fachada de loja "GRAMA SINTÉTICA" com rolo de grama; t = balanço da placa
export const shop = (p, t = 0) => { const g = p.g; g.save(); g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = K;
  g.fillStyle = '#f3e3c2'; g.fillRect(60, 300, 480, 470); g.strokeRect(60, 300, 480, 470);
  g.save(); g.translate(300, 250); g.rotate(0.05 * Math.sin(t)); g.fillStyle = '#2f9a58'; g.beginPath(); g.roundRect(-250, -70, 500, 140, 24); g.fill(); g.stroke();
  txt(g, 'GRAMA', 0, -26, 56, '#fff'); txt(g, 'SINTÉTICA', 0, 34, 50, '#ffd23f'); g.restore();
  for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#e0453a' : '#fff'; g.beginPath(); g.moveTo(60 + k * 80, 330); g.lineTo(140 + k * 80, 330); g.lineTo(140 + k * 80, 380); g.quadraticCurveTo(100 + k * 80, 410, 60 + k * 80, 380); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#bfe6ff'; g.fillRect(100, 430, 200, 190); g.strokeRect(100, 430, 200, 190); g.fillStyle = '#5a3a24'; g.fillRect(370, 450, 120, 320); g.strokeRect(370, 450, 120, 320);
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(470, 610, 10, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#5fae46'; g.beginPath(); g.ellipse(200, 600, 80, 34, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#4c9a38'; g.beginPath(); g.ellipse(270, 600, 26, 34, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.save(); g.translate(200, 520); g.rotate(-0.1); g.fillRect(-80, -30, 160, 54); g.strokeRect(-80, -30, 160, 54); txt(g, 'FECHADO', 0, -2, 30, '#e0453a'); g.restore();
  g.restore(); };
// carimbo final: ok = true → VERDADE (verde, ✓) / false → MITO (vermelho, ✗)
export const stamp = (p, ok = true) => { const g = p.g; g.save(); g.translate(300, 500); g.rotate(-0.08); const col = ok ? '#1f9d55' : '#d8322f';
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(-242, -122, 500, 260, 36); g.fill();
  g.fillStyle = '#fff'; g.strokeStyle = col; g.lineWidth = 22; g.beginPath(); g.roundRect(-250, -136, 500, 260, 36); g.fill(); g.stroke();
  txt(g, ok ? 'VERDADE' : 'MITO', 62, -6, ok ? 64 : 100, col);
  g.lineCap = 'round'; g.lineWidth = 26; g.strokeStyle = col; g.beginPath();
  if (ok) { g.moveTo(-220, 0); g.lineTo(-194, 36); g.lineTo(-150, -36); } else { g.moveTo(-216, -36); g.lineTo(-150, 34); g.moveTo(-150, -36); g.lineTo(-216, 34); }
  g.stroke(); g.restore(); };
// pilha de dinheiro (notas verdes) caindo; t = 0..1
export const money = (p, t = 1) => { const g = p.g; g.save(); g.lineWidth = 8; g.strokeStyle = K; g.lineJoin = 'round';
  const n = Math.round(14 * t); for (let k = 0; k < n; k++) { const x = 140 + (k % 4) * 95 + (k % 2) * 20, y = 780 - Math.floor(k / 4) * 60;
    g.fillStyle = '#6cc25a'; g.fillRect(x - 60, y - 22, 120, 44); g.strokeRect(x - 60, y - 22, 120, 44); g.fillStyle = '#4a9a3c'; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.stroke(); }
  for (let k = 0; k < 4; k++) { const u = (t * 3 + k * 0.27) % 1, x = 150 + k * 100 + 30 * Math.sin(u * 9 + k), y = 160 + u * 420;
    g.save(); g.translate(x, y); g.rotate(Math.sin(u * 10 + k) * 0.6); g.fillStyle = '#7fd06a'; g.fillRect(-50, -18, 100, 36); g.strokeRect(-50, -18, 100, 36); g.restore(); }
  g.restore(); };
// praia: buraco na areia com bandeira do Japão no fundo; t = balanço
export const beach = (p, t = 0) => { const g = p.g; g.save(); g.lineWidth = 10; g.strokeStyle = K; g.lineJoin = 'round';
  g.fillStyle = '#e9cf8f'; g.beginPath(); g.roundRect(20, 360, 560, 440, 40); g.fill(); g.stroke(); g.fillStyle = '#4fa6c8'; g.beginPath(); g.roundRect(20, 300, 560, 90, [40, 40, 0, 0]); g.fill(); g.stroke();
  g.fillStyle = '#5a3a1c'; g.beginPath(); g.ellipse(300, 560, 150, 60, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.fillRect(250, 520, 100, 64); g.strokeRect(250, 520, 100, 64); g.fillStyle = '#d8322f'; g.beginPath(); g.arc(300, 552, 20, 0, 7); g.fill();
  g.strokeStyle = '#8a5a34'; g.lineWidth = 12; g.beginPath(); g.moveTo(470, 640 + 10 * Math.sin(t)); g.lineTo(400, 470); g.stroke(); g.fillStyle = '#e0453a'; g.strokeStyle = K; g.lineWidth = 8;
  g.beginPath(); g.ellipse(478, 662 + 10 * Math.sin(t), 26, 36, -0.4, 0, 7); g.fill(); g.stroke();
  txt(g, 'JAPÃO →', 300, 470, 40, K);
  g.restore(); };
// amigo sumido espiando de um buraco no chão; t = 0..6.28 (sobe/desce)
export const peek = (p, t = 0) => { const g = p.g; g.save(); g.lineWidth = 10; g.strokeStyle = K; g.lineJoin = 'round';
  g.fillStyle = '#bfe6ff'; g.beginPath(); g.roundRect(20, 200, 560, 380, [40, 40, 0, 0]); g.fill();
  g.fillStyle = '#9a6a3c'; g.beginPath(); g.roundRect(20, 570, 560, 230, [0, 0, 40, 40]); g.fill(); g.fillStyle = '#5fae46'; g.fillRect(20, 560, 560, 22);
  g.beginPath(); g.roundRect(20, 200, 560, 600, 40); g.stroke();
  const hy = 520 - Math.max(0, Math.sin(t)) * 70;
  g.save(); g.beginPath(); g.rect(0, 0, 600, 580); g.clip();
  g.fillStyle = '#f5c9a0'; g.beginPath(); g.arc(300, hy, 62, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#3b2a20'; g.beginPath(); g.arc(300, hy - 20, 64, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = K; g.beginPath(); g.arc(278, hy, 8, 0, 7); g.arc(322, hy, 8, 0, 7); g.fill();
  g.lineWidth = 7; g.beginPath(); g.arc(300, hy + 22, 16, 0.2, Math.PI - 0.2); g.stroke(); g.restore();
  g.lineWidth = 10; g.fillStyle = '#3a2614'; g.beginPath(); g.ellipse(300, 586, 120, 30, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(330, 250, 220, 100, 30); g.fill(); g.stroke(); g.beginPath(); g.moveTo(370, 345); g.lineTo(350, 395); g.lineTo(410, 348); g.fill();
  txt(g, 'OI, SUMI!', 440, 300, 38, K);
  g.restore(); };
// ---- Parece Mentira #14 (videogame x Lua) — projeto motor/videogame ----
// osciloscópio de 1958 com o "Tennis for Two": tela verde redonda, chão + rede, bolinha quicando (t = 0..1 trajeto), botões
export const scope = (p, t = 0) => { const g = p.g; g.save(); g.translate(300, 500); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = K;
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(-232, -172, 476, 372, 30); g.fill();
  g.fillStyle = '#8a8f96'; g.beginPath(); g.roundRect(-240, -186, 476, 372, 30); g.fill(); g.stroke();
  g.fillStyle = '#0d2a14'; g.beginPath(); g.arc(-50, 0, 140, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#6dff8a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-160, 60); g.lineTo(60, 60); g.moveTo(-50, 60); g.lineTo(-50, 22); g.stroke();
  const u = t % 1, side = Math.floor(t) % 2 ? -1 : 1, x = -50 + side * (-90 + 180 * u), y = 50 - 120 * 4 * u * (1 - u);
  g.fillStyle = 'rgba(109,255,138,0.35)'; for (let k = 1; k < 4; k++) { const v = Math.max(0, u - k * 0.06), xx = -50 + side * (-90 + 180 * v), yy = 50 - 480 * v * (1 - v); g.beginPath(); g.arc(xx, yy, 10 - k * 2, 0, 7); g.fill(); }
  g.fillStyle = '#c8ffd2'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill();
  g.strokeStyle = K; g.lineWidth = 8; for (const [bx, by, c] of [[160, -90, '#e0453a'], [160, 0, '#ffd23f'], [160, 90, '#2f6fb2']]) { g.fillStyle = c; g.beginPath(); g.arc(bx, by, 26, 0, 7); g.fill(); g.stroke(); }
  g.restore(); };
// TV antiga em preto e branco mostrando astronauta e bandeira
export const tvBW = (p, t = 0) => { const g = p.g; g.save(); g.translate(300, 520); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = K;
  g.beginPath(); g.moveTo(-60, -200); g.lineTo(-120, -290); g.moveTo(60, -200); g.lineTo(120, -290); g.stroke();
  g.fillStyle = '#7a5434'; g.beginPath(); g.roundRect(-250, -200, 500, 380, 34); g.fill(); g.stroke();
  g.fillStyle = '#9a9a9a'; g.beginPath(); g.roundRect(-215, -165, 330, 300, 40); g.fill(); g.stroke();
  g.fillStyle = '#5a5a5a'; g.beginPath(); g.ellipse(-50, 135, 200, 60, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#eee'; g.beginPath(); g.arc(-60, -20, 34, 0, 7); g.fill(); g.lineWidth = 8; g.stroke(); g.fillStyle = '#ddd'; g.beginPath(); g.roundRect(-92, 10, 64, 80, 16); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(40, 90); g.lineTo(40, -60); g.stroke(); g.fillStyle = '#ccc'; g.fillRect(40, -60, 60, 38); g.strokeRect(40, -60, 60, 38);
  g.globalAlpha = 0.25; g.fillStyle = '#fff'; for (let k = 0; k < 6; k++) g.fillRect(-215, -165 + ((k * 53 + t * 300) % 300), 330, 5); g.globalAlpha = 1;
  g.lineWidth = 8; for (const by of [-90, 10]) { g.fillStyle = '#d9a845'; g.beginPath(); g.arc(180, by, 26, 0, 7); g.fill(); g.stroke(); }
  g.restore(); };
// controle moderno (gamepad) de desenho
export const pad = (p) => { const g = p.g; g.save(); g.translate(300, 520); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = K;
  g.fillStyle = '#2b2d3a'; g.beginPath(); g.moveTo(-200, -90); g.bezierCurveTo(-80, -120, 80, -120, 200, -90); g.bezierCurveTo(270, -60, 290, 150, 220, 160); g.bezierCurveTo(160, 170, 120, 70, 60, 60);
  g.lineTo(-60, 60); g.bezierCurveTo(-120, 70, -160, 170, -220, 160); g.bezierCurveTo(-290, 150, -270, -60, -200, -90); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d9dbe3'; g.fillRect(-170, -25, 90, 26); g.fillRect(-138, -57, 26, 90);
  g.lineWidth = 6; for (const [bx, by, c] of [[140, -45, '#ffd23f'], [180, -5, '#e0453a'], [100, -5, '#2f6fb2'], [140, 35, '#2f9a58']]) { g.fillStyle = c; g.beginPath(); g.arc(bx, by, 20, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#555a6e'; for (const sx of [-55, 55]) { g.beginPath(); g.arc(sx, 30, 30, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#7b3fe4'; g.beginPath(); g.roundRect(-30, -70, 60, 26, 10); g.fill(); g.restore(); };
// ---- Verdade ou Mito #2 (Muralha da China vista do espaço) — projeto motor/muralha ----
// Terra vista do espaço + astronauta flutuando com binóculo; t = balanço (0..6.28); line = risco amarelo exagerado na Terra ("dizem que dá pra ver")
export const orbit = (p, t = 0, line = false) => { const g = p.g; g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 12;
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(28, 134, 560, 700, 40); g.fill();
  g.fillStyle = '#16153a'; g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.roundRect(22, 126, 548, 688, 36); g.clip();
  g.fillStyle = '#fff'; for (let k = 0; k < 26; k++) { const x = 40 + (k * 211) % 520, y = 150 + (k * 137) % 640, r = 3 + (k % 3) * 2 * (0.6 + 0.4 * Math.sin(t * 2 + k)); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = '#2f7fd0'; g.beginPath(); g.arc(300, 930, 400, 0, 7); g.fill(); g.lineWidth = 12; g.stroke();
  g.fillStyle = '#6cbf55'; g.lineWidth = 8;
  for (const [x, y, rx, ry, a] of [[170, 620, 110, 50, -0.3], [420, 640, 140, 60, 0.2], [300, 740, 90, 40, 0.1]]) { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#d9b77a'; g.beginPath(); g.ellipse(440, 630, 70, 26, 0.2, 0, 7); g.fill();
  if (line) { g.beginPath(); g.moveTo(300, 650); for (let k = 1; k <= 8; k++) g.lineTo(300 + k * 30, 650 + (k % 2 ? -22 : 10)); g.strokeStyle = K; g.lineWidth = 30; g.stroke(); g.strokeStyle = '#ffd23f'; g.lineWidth = 18; g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(300, 930, 410, Math.PI * 1.1, Math.PI * 1.9); g.lineWidth = 18; g.strokeStyle = 'rgba(160,210,255,0.5)'; g.stroke();
  // astronauta
  const by = 320 + 18 * Math.sin(t), rot = 0.15 * Math.sin(t * 0.7); g.translate(300, by); g.rotate(rot); g.strokeStyle = K; g.lineWidth = 10;
  g.fillStyle = '#d9dde4'; g.beginPath(); g.roundRect(-70, -10, 140, 150, 40); g.fill(); g.stroke();
  g.fillStyle = '#f1f3f6'; g.beginPath(); g.roundRect(-120, 20, 60, 30, 14); g.fill(); g.stroke(); g.beginPath(); g.roundRect(60, 20, 60, 30, 14); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(-60, 130, 45, 70, 16); g.fill(); g.stroke(); g.beginPath(); g.roundRect(15, 130, 45, 70, 16); g.fill(); g.stroke();
  g.fillStyle = '#f1f3f6'; g.beginPath(); g.arc(0, -70, 82, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#f2bf96'; g.beginPath(); g.arc(0, -66, 58, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
  // binóculo (de frente, sobre os olhos)
  g.lineWidth = 8; g.fillStyle = '#2a2a36'; for (const x of [-26, 26]) { g.beginPath(); g.roundRect(x - 22, -96, 44, 52, 12); g.fill(); g.stroke(); }
  g.fillStyle = '#7fd0ff'; for (const x of [-26, 26]) { g.beginPath(); g.arc(x, -70, 13, 0, 7); g.fill(); }
  g.fillStyle = '#2a2a36'; g.fillRect(-6, -80, 12, 16);
  g.strokeStyle = K; g.lineWidth = 7; g.beginPath(); g.arc(0, -30, 16, 0.2, Math.PI - 0.2); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(-44, -112, 16, 26, -0.6, 0, 7); g.fill();
  g.restore(); g.restore(); };
// Muralha serpenteando nos morros verdes; t = quanto já foi desenhado (0..1); car = carrinho andando em cima (largura de rua)
export const wall = (p, t = 1, car = -1) => { const g = p.g; g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 12;
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(28, 134, 560, 700, 40); g.fill();
  g.fillStyle = '#bfe6ff'; g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.roundRect(22, 126, 548, 688, 36); g.clip();
  g.fillStyle = '#7fbf5a'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 520); g.quadraticCurveTo(120, 360, 240, 470); g.quadraticCurveTo(380, 340, 600, 450); g.lineTo(600, 900); g.lineTo(0, 900); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#5fa646'; g.beginPath(); g.moveTo(0, 680); g.quadraticCurveTo(200, 560, 340, 650); g.quadraticCurveTo(470, 580, 600, 640); g.lineTo(600, 900); g.lineTo(0, 900); g.closePath(); g.fill(); g.stroke();
  const P = []; for (let k = 0; k <= 60; k++) { const u = k / 60; P.push([10 + 590 * u, 760 - 230 * u + 70 * Math.sin(u * 9)]); }
  const n = Math.max(2, Math.round(P.length * t)), S = P.slice(0, n);
  g.lineWidth = 46; g.strokeStyle = K; g.beginPath(); S.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  g.lineWidth = 32; g.strokeStyle = '#c9a874'; g.stroke();
  g.lineWidth = 8; g.strokeStyle = '#8a6a44'; g.stroke();
  g.lineWidth = 8; g.strokeStyle = K; g.fillStyle = '#d9b884';
  for (let k = 10; k < n; k += 15) { const [x, y] = P[k]; g.beginPath(); g.roundRect(x - 24, y - 52, 48, 52, 6); g.fill(); g.stroke(); g.fillStyle = '#a8323a'; g.beginPath(); g.moveTo(x - 30, y - 50); g.lineTo(x, y - 78); g.lineTo(x + 30, y - 50); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d9b884'; }
  if (car >= 0) { const i = Math.min(n - 1, Math.floor(car * (n - 1))), [x, y] = P[i], [x2, y2] = P[Math.min(P.length - 1, i + 1)], a = Math.atan2(y2 - y, x2 - x);
    g.save(); g.translate(x, y - 26); g.rotate(a); g.scale(1.5, 1.5); g.fillStyle = '#e0453a'; g.lineWidth = 6; g.beginPath(); g.roundRect(-30, -18, 60, 24, 8); g.fill(); g.stroke();
    g.fillStyle = '#bfe6ff'; g.beginPath(); g.roundRect(-16, -32, 30, 16, 6); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(-16, 8, 9, 0, 7); g.arc(16, 8, 9, 0, 7); g.fill(); g.restore(); }
  g.restore(); g.restore(); };
// lupa procurando a muralha fininha da cor do chão; t = 0..1 (lupa passeia)
export const lens = (p, t = 0) => { const g = p.g; g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 12;
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(28, 134, 560, 700, 40); g.fill();
  g.fillStyle = '#c9a874'; g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.roundRect(22, 126, 548, 688, 36); g.clip();
  g.fillStyle = '#b8966a'; for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(60 + (k * 173) % 520, 180 + (k * 251) % 600, 70, 26, 0.3, 0, 7); g.fill(); }
  g.strokeStyle = '#bf9f6e'; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 40; k++) { const u = k / 40, x = 30 + 540 * u, y = 520 + 90 * Math.sin(u * 7); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  const cx = 160 + 280 * t, cy = 470 + 60 * Math.sin(t * 6);
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.strokeStyle = K; g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, 95, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 26; g.strokeStyle = '#8a5a34'; g.beginPath(); g.moveTo(cx + 70, cy + 70); g.lineTo(cx + 170, cy + 170); g.stroke();
  g.restore();
  g.fillStyle = '#fff'; g.strokeStyle = K; g.lineWidth = 10; g.beginPath(); g.roundRect(340, 680, 210, 100, 30); g.fill(); g.stroke(); txt(g, 'CADÊ?', 445, 730, 50, K);
  g.restore(); };
// amigo procurando os óculos com os óculos na testa; t = 0..6.28 (cabeça vira)
export const specs = (p, t = 0) => { const g = p.g; g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 12;
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(28, 134, 560, 700, 40); g.fill();
  g.fillStyle = '#ffe9c2'; g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.fill(); g.stroke();
  const sx = 40 * Math.sin(t); g.translate(300 + sx * 0.3, 560);
  g.fillStyle = '#2f6fb2'; g.lineWidth = 10; g.beginPath(); g.roundRect(-130, 120, 260, 200, [80, 80, 20, 20]); g.fill(); g.stroke();
  g.fillStyle = '#f5c9a0'; g.beginPath(); g.arc(0, 0, 130, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#3b2a20'; g.beginPath(); g.arc(0, -40, 132, Math.PI * 1.08, Math.PI * 1.92); g.fill();
  // óculos na testa
  g.lineWidth = 9; g.fillStyle = 'rgba(160,220,255,0.6)'; for (const x of [-46, 46]) { g.beginPath(); g.arc(x + sx * 0.5, -100, 32, 0, 7); g.fill(); g.stroke(); }
  g.beginPath(); g.moveTo(-14 + sx * 0.5, -100); g.lineTo(14 + sx * 0.5, -100); g.stroke();
  g.fillStyle = K; for (const x of [-40, 40]) { g.beginPath(); g.arc(x + sx, 6, 16, 0, 7); g.fill(); }
  g.lineWidth = 8; g.beginPath(); g.arc(sx * 0.6, 70, 22, Math.PI + 0.3, -0.3); g.stroke();
  g.restore(); g.save();
  g.fillStyle = '#fff'; g.strokeStyle = K; g.lineWidth = 10; g.beginPath(); g.roundRect(40, 170, 520, 110, 30); g.fill(); g.stroke(); txt(g, 'CADÊ MEUS ÓCULOS?', 300, 226, 36, K);
  g.font = 'bold 110px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffd23f'; g.lineWidth = 8;
  for (const [x, y, k] of [[110, 420, 0], [500, 400, 1]]) { const yy = y + 12 * Math.sin(t * 2 + k * 2); g.strokeText('?', x, yy); g.fillText('?', x, yy); }
  g.restore(); };
// ---- Parece Mentira #15 (Coca-Cola x Torre Eiffel) — projeto motor/coca ----
export const cardBg = (g, top = '#8fd0f5', bot = '#e8f6ff') => { g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(28, 134, 560, 700, 40); g.fill();
  const gr = g.createLinearGradient(0, 120, 0, 820); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.fill(); g.stroke(); };
// Torre Eiffel de desenho (base em y=bx, altura h); face = carinha; sz = escala
export const eiffelT = (g, x, y, s = 1, face = true, mood = 0) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 10;
  g.fillStyle = '#8a6a4a'; g.beginPath(); g.moveTo(-150, 0); g.quadraticCurveTo(-60, -170, -30, -400); g.lineTo(-14, -520); g.lineTo(14, -520); g.lineTo(30, -400); g.quadraticCurveTo(60, -170, 150, 0);
  g.lineTo(90, 0); g.quadraticCurveTo(0, -120, -90, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#a5805a'; g.fillRect(-100, -200, 200, 26); g.strokeRect(-100, -200, 200, 26); g.fillRect(-48, -390, 96, 20); g.strokeRect(-48, -390, 96, 20);
  g.beginPath(); g.moveTo(0, -520); g.lineTo(0, -570); g.stroke();
  g.lineWidth = 4; g.strokeStyle = 'rgba(26,16,48,0.55)'; for (let k = 0; k < 7; k++) { const yy = -30 - k * 50, w = 120 - k * 14; g.beginPath(); g.moveTo(-w, yy); g.lineTo(w * 0.6, yy - 45); g.moveTo(w, yy); g.lineTo(-w * 0.6, yy - 45); g.stroke(); }
  if (face) { g.fillStyle = '#fff'; g.strokeStyle = K; g.lineWidth = 6; for (const ex of [-22, 22]) { g.beginPath(); g.arc(ex, -300, 15, 0, 7); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(ex + 3, -298, 6, 0, 7); g.fill(); g.fillStyle = '#fff'; }
    g.lineWidth = 6; g.beginPath(); if (mood === 1) g.arc(0, -262, 14, 0, 7); else g.arc(0, -270, 16, 0.2, Math.PI - 0.2); g.stroke(); }
  g.restore(); };
// garrafa de refri genérica (sem marca); vovo = óculos, coque e bengala
export const sodaB = (g, x, y, s = 1, vovo = false, face = true) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 10;
  g.fillStyle = '#4a2416'; g.beginPath(); g.moveTo(-22, -330); g.lineTo(22, -330); g.lineTo(26, -250); g.quadraticCurveTo(80, -200, 80, -120); g.lineTo(80, -10); g.quadraticCurveTo(80, 10, 60, 10); g.lineTo(-60, 10); g.quadraticCurveTo(-80, 10, -80, -10); g.lineTo(-80, -120); g.quadraticCurveTo(-80, -200, -26, -250); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d8322f'; g.fillRect(-80, -150, 160, 80); g.strokeRect(-80, -150, 160, 80); txt(g, 'REFRI', 0, -110, 40, '#fff');
  g.fillStyle = '#c9c9d2'; g.fillRect(-28, -352, 56, 26); g.strokeRect(-28, -352, 56, 26);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-60, -60, 14, 50);
  if (face) { g.fillStyle = '#fff'; g.lineWidth = 6; for (const ex of [-26, 26]) { g.beginPath(); g.arc(ex, -205, 14, 0, 7); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(ex + 2, -203, 6, 0, 7); g.fill(); g.fillStyle = '#fff'; }
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(0, -180, 16, 0.2, Math.PI - 0.2); g.stroke(); g.strokeStyle = K; }
  if (vovo) { g.fillStyle = '#eef0f4'; g.lineWidth = 8; g.beginPath(); g.arc(0, -372, 34, 0, 7); g.fill(); g.stroke();
    g.lineWidth = 6; g.strokeStyle = '#ffd23f'; for (const ex of [-26, 26]) { g.beginPath(); g.arc(ex, -205, 22, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(-4, -205); g.lineTo(4, -205); g.stroke();
    g.strokeStyle = K; g.lineWidth = 12; g.beginPath(); g.moveTo(80, -90); g.lineTo(130, -60); g.lineTo(130, 10); g.stroke(); g.strokeStyle = '#8a5a34'; g.lineWidth = 9; g.beginPath(); g.moveTo(130, 10); g.lineTo(130, -110); g.arc(112, -110, 18, 0, Math.PI, true); g.stroke(); }
  g.restore(); };
// gancho: torre tomando refri de canudinho; t = balanço; sip = 0..1 (bolhas subindo)
export const sip = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g);
  g.fillStyle = '#7fbf5a'; g.fillRect(22, 740, 548, 74); g.save(); g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.clip(); g.fillStyle = '#7fbf5a'; g.fillRect(16, 740, 560, 80); g.restore();
  const w = 0.03 * Math.sin(t); eiffelT(g, 200, 760, 1.05, true, 1);
  g.save(); g.translate(430, 760); g.rotate(w); sodaB(g, 0, 0, 1.05, false, false); g.restore();
  g.strokeStyle = K; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(430, 430); g.lineTo(430, 330); g.quadraticCurveTo(420, 250, 300, 270); g.lineTo(218, 278); g.stroke();
  g.strokeStyle = '#ff5a8a'; g.lineWidth = 12; g.stroke();
  for (let k = 0; k < 3; k++) { const u = ((t * 0.25 + k / 3) % 1); g.fillStyle = '#4a2416'; g.beginPath(); g.arc(430 - (u > 0.5 ? (u - 0.5) * 400 : 0), 420 - Math.min(u, 0.5) * 300, 7, 0, 7); g.fill(); }
  g.restore(); };
// TV com propaganda de Natal (garrafa de gorro); t = neve
export const tvXmas = (p, t = 0) => { const g = p.g; g.save(); g.translate(300, 470); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 12;
  g.fillStyle = '#3a3f52'; g.beginPath(); g.roundRect(-250, -230, 500, 400, 36); g.fill(); g.stroke();
  g.fillStyle = '#2b5fa8'; g.beginPath(); g.roundRect(-210, -195, 420, 320, 24); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.roundRect(-210, -195, 420, 320, 24); g.clip(); g.fillStyle = '#fff'; for (let k = 0; k < 22; k++) { const x = -200 + (k * 97) % 400, y = -190 + ((k * 61 + t * 60) % 310); g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
  g.fillStyle = '#f4f6fa'; g.fillRect(-210, 80, 420, 50); sodaB(g, 0, 95, 0.75, false, true);
  g.fillStyle = '#d8322f'; g.beginPath(); g.moveTo(-40, -170); g.lineTo(40, -170); g.lineTo(60, -230); g.closePath(); g.lineWidth = 8; g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(60, -228, 14, 0, 7); g.fill(); g.stroke(); g.fillRect(-48, -182, 96, 20); g.strokeRect(-48, -182, 96, 20);
  g.restore(); g.lineWidth = 12; g.beginPath(); g.moveTo(-80, 170); g.lineTo(-120, 230); g.moveTo(80, 170); g.lineTo(120, 230); g.stroke(); g.restore(); };
// a vovó Coca com a torre "netinha" (de chupeta); t = balanço
export const vovo = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffd9a8', '#fff3e0');
  g.save(); g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.clip(); g.fillStyle = '#7fbf5a'; g.fillRect(16, 740, 560, 80); g.restore();
  g.save(); g.translate(210, 760); g.rotate(0.04 * Math.sin(t)); sodaB(g, 0, 0, 1.15, true, true); g.restore();
  eiffelT(g, 440, 760, 0.6, true, 0); g.fillStyle = '#ff8ab0'; g.lineWidth = 6; g.beginPath(); g.arc(440, 760 - 158, 12, 0, 7); g.fill(); g.stroke();
  txt(g, 'NETINHA', 440, 385, 34, '#d8322f'); txt(g, 'VOVÓ', 210, 200, 48, '#7b3fe4'); g.restore(); };
// copo de refri vs xícara de café (café da manhã); t = vapor
export const breakfast = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffe6a6', '#fff8e8');
  g.fillStyle = '#b07a4a'; g.fillRect(22, 640, 548, 170); g.strokeRect(22, 640, 548, 170);
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(170, 640, 120, 30, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e9b24a'; g.beginPath(); g.ellipse(150, 625, 50, 22, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff6c8'; g.beginPath(); g.ellipse(196, 630, 36, 18, 0, 0, 7); g.fill(); g.stroke();
  sodaB(g, 410, 650, 0.95, false, true); txt(g, 'BOM DIA!', 300, 220, 54, '#d8322f');
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 8; for (let k = 0; k < 4; k++) { const u = (t * 0.3 + k / 4) % 1; g.beginPath(); g.arc(380 + k * 20, 560 - u * 160, 8, 0, 7); g.stroke(); }
  g.restore(); };
// ---- Verdade ou Mito #3 (GTA 6 x Avatar) — projeto motor/gta ----
// balança: controle (esq.) x rolo de filme (dir.); tilt > 0 = lado do controle desce
export const scaleGF = (p, tilt = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; g.lineJoin = 'round'; g.lineCap = 'round'; cardBg(g, '#2a1f5a', '#7b3fe4');
  g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(240, 780); g.lineTo(360, 780); g.lineTo(320, 740); g.lineTo(280, 740); g.closePath(); g.fill(); g.stroke(); g.fillRect(288, 330, 24, 410); g.strokeRect(288, 330, 24, 410);
  g.save(); g.translate(300, 340); g.rotate(-tilt); g.fillStyle = '#ffd23f'; g.fillRect(-230, -12, 460, 24); g.strokeRect(-230, -12, 460, 24);
  for (const sx of [-200, 200]) { g.save(); g.translate(sx, 0); g.rotate(tilt); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(-70, 200); g.moveTo(0, 0); g.lineTo(70, 200); g.stroke(); g.lineWidth = 12; g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(0, 205, 95, 22, 0, 0, 7); g.fill(); g.stroke();
    if (sx < 0) { g.save(); g.translate(0, 150); g.scale(0.32, 0.32); g.translate(-300, -520); pad(p); g.restore(); }
    else { g.fillStyle = '#3a3f52'; g.beginPath(); g.arc(0, 130, 62, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c9c9d2'; for (let k = 0; k < 6; k++) { const a = k * 1.047; g.beginPath(); g.arc(Math.cos(a) * 34, 130 + Math.sin(a) * 34, 13, 0, 7); g.fill(); } g.fillStyle = K; g.beginPath(); g.arc(0, 130, 10, 0, 7); g.fill(); }
    g.restore(); }
  g.restore(); txt(g, 'JOGO', 110, 760, 42, '#fff'); txt(g, 'FILME', 490, 760, 42, '#fff'); g.restore(); };
// caixa de jogo "GTA 6" (genérica: pôr do sol + palmeira) com troféu de recorde; t = brilho
export const gameBox = (p, t = 0, trophy = true) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; g.lineJoin = 'round';
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(140, 214, 340, 470, 26); g.fill();
  const gr = g.createLinearGradient(0, 200, 0, 670); gr.addColorStop(0, '#ff4fa3'); gr.addColorStop(0.6, '#ffb347'); gr.addColorStop(1, '#2bc6d8');
  g.fillStyle = gr; g.beginPath(); g.roundRect(128, 200, 340, 470, 26); g.fill(); g.stroke();
  g.fillStyle = '#ffe14f'; g.beginPath(); g.arc(298, 470, 80, Math.PI, 0); g.fill();
  g.fillStyle = '#1a1030'; g.fillRect(380, 430, 14, 200); for (let k = 0; k < 5; k++) { g.save(); g.translate(387, 430); g.rotate(-1.9 + k * 0.6); g.beginPath(); g.ellipse(50, 0, 55, 14, 0, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = '#fff'; g.font = 'bold 92px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeText('GTA 6', 298, 290); g.fillText('GTA 6', 298, 290);
  if (trophy) { g.save(); g.translate(470, 640); g.rotate(0.15 * Math.sin(t)); g.lineWidth = 10; g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-60, -110); g.lineTo(60, -110); g.quadraticCurveTo(60, -20, 0, -10); g.quadraticCurveTo(-60, -20, -60, -110); g.fill(); g.stroke(); g.fillRect(-12, -12, 24, 40); g.strokeRect(-12, -12, 24, 40); g.fillRect(-45, 26, 90, 26); g.strokeRect(-45, 26, 90, 26);
    txt(g, '1º', 0, -70, 40, K); g.restore();
    for (let k = 0; k < 5; k++) { const a = t + k * 1.26; g.fillStyle = '#fff'; g.beginPath(); g.arc(300 + Math.cos(a) * 230, 450 + Math.sin(a) * 280, 8 + 4 * Math.sin(a * 2), 0, 7); g.fill(); } }
  g.restore(); };
// cinema: tela azul, letreiro, pipoca, calendário de meses passando; t = 0..1
export const cinema = (p, t = 0, sad = false) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; g.lineJoin = 'round'; cardBg(g, '#3a1020', '#6a1a30');
  g.fillStyle = '#ffd23f'; g.beginPath(); g.roundRect(70, 160, 460, 90, 20); g.fill(); g.stroke(); txt(g, 'AVATAR', 300, 205, 62, '#d8322f');
  for (let k = 0; k < 10; k++) { g.fillStyle = (Math.floor(t * 12) + k) % 2 ? '#fff6b0' : '#ff9a3a'; g.beginPath(); g.arc(90 + k * 47, 265, 8, 0, 7); g.fill(); }
  g.fillStyle = '#4fb8ff'; g.beginPath(); g.roundRect(70, 300, 460, 250, 16); g.fill(); g.stroke(); g.fillStyle = '#2f8fd8'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(140 + k * 110, 520, 50, 70, 0, Math.PI, 0); g.fill(); }
  g.fillStyle = '#fff'; g.save(); g.translate(170, 700); g.fillStyle = '#d8322f'; g.beginPath(); g.moveTo(-60, -90); g.lineTo(60, -90); g.lineTo(45, 60); g.lineTo(-45, 60); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.fillRect(-20, -88, 22, 146); g.fillStyle = '#fff8d0'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(-50 + k * 20, -100 - (k % 2) * 16, 22, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); } g.restore();
  g.save(); g.translate(420, 700); g.fillStyle = '#fff'; g.lineWidth = 10; g.beginPath(); g.roundRect(-90, -90, 180, 160, 16); g.fill(); g.stroke(); g.fillStyle = '#d8322f'; g.beginPath(); g.roundRect(-90, -90, 180, 46, [16, 16, 0, 0]); g.fill(); g.stroke();
  const mm = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET']; txt(g, mm[Math.min(8, Math.floor(t * 9))], 0, 0, 56, K); g.restore();
  if (sad) { g.fillStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(150, 650, 10, 0, 7); g.arc(190, 650, 10, 0, 7); g.fill(); g.beginPath(); g.arc(170, 690, 14, Math.PI + 0.3, -0.3); g.stroke(); }
  g.restore(); };
// calendário "FOLGA" + controle; t = balanço
export const folga = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; g.lineJoin = 'round';
  g.save(); g.translate(300, 400); g.rotate(-0.05); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-195, -175, 400, 360); g.fillStyle = '#fff'; g.fillRect(-205, -185, 400, 360); g.strokeRect(-205, -185, 400, 360);
  g.fillStyle = '#2f6fb2'; g.fillRect(-205, -185, 400, 80); g.strokeRect(-205, -185, 400, 80); txt(g, 'SEGUNDA', -5, -145, 52, '#fff');
  txt(g, 'TRABALHO', -5, -40, 50, '#888'); g.strokeStyle = '#d8322f'; g.lineWidth = 14; g.beginPath(); g.moveTo(-160, -40); g.lineTo(150, -40); g.stroke();
  g.save(); g.translate(-5, 80); g.rotate(-0.12 + 0.05 * Math.sin(t)); txt(g, 'FOLGA!', 0, 0, 96, '#1f9d55'); g.restore(); g.restore();
  g.save(); g.translate(300, 700); g.rotate(0.1 * Math.sin(t * 1.3)); g.scale(0.7, 0.7); g.translate(-300, -520); pad(p); g.restore(); g.restore(); };
// ---- Parece Mentira #16 (leite condensado x lâmpada) — projeto motor/leite ----
// lata genérica de leite condensado (sem marca); face = carinha; open = aberta com colher; specs = óculos escuros
export const milkCan = (g, x, y, s = 1, face = true, open = false, specs = false) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 10;
  g.fillStyle = '#d7dbe3'; g.beginPath(); g.moveTo(-95, -230); g.lineTo(-95, 0); g.ellipse(0, 0, 95, 24, 0, Math.PI, 0, true); g.lineTo(95, -230); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#2f6fb2'; g.fillRect(-95, -200, 190, 170); g.strokeRect(-95, -200, 190, 170);
  g.fillStyle = '#fff'; g.font = 'bold 30px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LEITE', 0, -170); g.font = 'bold 22px DejaVu Sans, sans-serif'; g.fillText('CONDENSADO', 0, -142);
  g.fillStyle = open ? '#fff3cf' : '#c9ced8'; g.beginPath(); g.ellipse(0, -230, 95, 24, 0, 0, 7); g.fill(); g.stroke();
  if (open) { g.fillStyle = '#f6e3a8'; g.beginPath(); g.ellipse(0, -228, 70, 14, 0, 0, 7); g.fill(); }
  if (face) { g.fillStyle = '#fff'; g.lineWidth = 6; for (const ex of [-32, 32]) { g.beginPath(); g.arc(ex, -80, 15, 0, 7); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(ex + 2, -78, 6, 0, 7); g.fill(); g.fillStyle = '#fff'; }
    g.beginPath(); g.arc(0, -58, 18, 0.2, Math.PI - 0.2); g.stroke();
    if (specs) { g.fillStyle = K; for (const ex of [-32, 32]) { g.beginPath(); g.roundRect(ex - 26, -96, 52, 32, 10); g.fill(); } g.fillRect(-8, -86, 16, 8); } }
  g.restore(); };
// lâmpada de desenho; on = acesa com raios; face; mood 1 = boca aberta
export const bulb = (g, x, y, s = 1, on = true, face = true, mood = 0) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 10;
  if (on) { g.strokeStyle = '#ffd23f'; g.lineWidth = 12; g.lineCap = 'round'; for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.2; g.beginPath(); g.moveTo(Math.cos(a) * 125, -10 + Math.sin(a) * 125); g.lineTo(Math.cos(a) * 165, -10 + Math.sin(a) * 165); g.stroke(); } g.strokeStyle = K; g.lineWidth = 10; }
  g.fillStyle = on ? '#fff59a' : '#e8eef2'; g.beginPath(); g.arc(0, -10, 100, Math.PI * 0.75, Math.PI * 0.25); g.lineTo(40, 110); g.lineTo(-40, 110); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#9aa0ab'; for (let k = 0; k < 3; k++) { g.beginPath(); g.roundRect(-44, 110 + k * 22, 88, 22, 8); g.fill(); g.stroke(); } g.fillStyle = K; g.beginPath(); g.roundRect(-20, 176, 40, 20, 6); g.fill();
  g.lineWidth = 5; g.strokeStyle = on ? '#ff9a3a' : '#888'; g.beginPath(); g.moveTo(-20, 105); g.lineTo(-20, 40); g.lineTo(-8, 25); g.lineTo(4, 40); g.lineTo(16, 25); g.lineTo(20, 40); g.lineTo(20, 105); g.stroke(); g.strokeStyle = K;
  if (face) { g.fillStyle = '#fff'; g.lineWidth = 6; for (const ex of [-32, 32]) { g.beginPath(); g.arc(ex, -40, 15, 0, 7); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(ex + 2, -38, 6, 0, 7); g.fill(); g.fillStyle = '#fff'; }
    g.beginPath(); if (mood === 1) { g.fillStyle = '#7a2a3a'; g.ellipse(0, -2, 18, 22, 0, 0, 7); g.fill(); g.stroke(); } else g.arc(0, -15, 18, 0.2, Math.PI - 0.2); g.stroke(); }
  g.restore(); };
// gancho: lata espremendo leite condensado na boca da lâmpada pendurada; t = balanço
export const milkBulb = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffe9b8', '#fff8e8');
  const w = 0.12 * Math.sin(t * 0.8), bx = 400 + Math.sin(w) * 230, by = 120 + Math.cos(w) * 230, mx = bx, my = by + 150;
  g.lineWidth = 8; g.beginPath(); g.moveTo(400, 120); g.lineTo(bx, by + 50); g.stroke();
  g.save(); g.translate(bx, by + 160); g.rotate(-w); g.translate(-bx, -(by + 160)); bulb(g, bx, by + 160, 0.95, true, true, 1); g.restore();
  g.save(); g.translate(170, 760); g.rotate(0.6); milkCan(g, 0, 0, 1.0, true, true); g.restore();
  const sx = 170 + Math.sin(0.6) * 235, sy = 760 - Math.cos(0.6) * 235;
  g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo((sx + mx) / 2 - 40, Math.min(sy, my) - 140, mx, my);
  g.strokeStyle = K; g.lineWidth = 30; g.stroke(); g.strokeStyle = '#f2d58a'; g.lineWidth = 18; g.stroke();
  for (let k = 0; k < 3; k++) { const u = (t * 0.2 + k / 3) % 1, cx = (sx + mx) / 2 - 40, cy = Math.min(sy, my) - 140;
    const x = (1 - u) ** 2 * sx + 2 * (1 - u) * u * cx + u * u * mx, y = (1 - u) ** 2 * sy + 2 * (1 - u) * u * cy + u * u * my;
    g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
  g.restore(); };
// "vovô lâmpada": de cartola, bigode e bengala (pista enganosa: parece antiga)
export const oldBulb = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#d8c3a0', '#f5ead6');
  g.save(); g.translate(300, 560); g.rotate(0.04 * Math.sin(t)); bulb(g, 0, 0, 1.15, true, true, 0);
  g.fillStyle = K; g.beginPath(); g.roundRect(-70, -260, 140, 120, 8); g.fill(); g.fillRect(-110, -150, 220, 22); g.fillStyle = '#d8322f'; g.fillRect(-70, -175, 140, 22);
  g.fillStyle = '#eef0f4'; g.lineWidth = 6; g.beginPath(); g.ellipse(-28, -2, 34, 14, 0.3, 0, 7); g.ellipse(28, -2, 34, 14, -0.3, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#8a5a34'; g.lineWidth = 12; g.beginPath(); g.moveTo(170, 260); g.lineTo(170, 20); g.arc(148, 20, 22, 0, Math.PI, true); g.stroke(); g.restore();
  g.restore(); };
// mesa de festa com brigadeiros e lata de óculos escuros (pista enganosa: parece moderna)
export const party = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ff8ab0', '#ffe0ec');
  for (let k = 0; k < 9; k++) { const a = t + k * 0.7; g.fillStyle = ['#ffd23f', '#4fb8ff', '#7fe08a'][k % 3]; g.fillRect(60 + (k * 61) % 480, 160 + ((k * 97 + t * 40) % 300), 16, 26); }
  g.fillStyle = '#b07a4a'; g.fillRect(22, 680, 548, 130); g.strokeRect(22, 680, 548, 130);
  g.save(); g.translate(300, 690); g.rotate(0.05 * Math.sin(t * 2)); milkCan(g, 0, 0, 1.25, true, false, true); g.restore();
  for (let k = 0; k < 4; k++) { for (const sx of [-1, 1]) { const x = 300 + sx * (190 + (k % 2) * 50), y = 660 - Math.floor(k / 2) * 56; g.fillStyle = '#4a2416'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#ffd23f'; for (let j = 0; j < 4; j++) g.fillRect(x - 12 + j * 7, y - 14 + (j % 2) * 10, 4, 4); } }
  g.restore(); };
// brigadeiro à luz de vela: panela, colher mexendo, vela tremendo, lâmpada apagada; t = tempo
export const candle = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#1c1640', '#3a2a5a');
  const fl = 1 + 0.15 * Math.sin(t * 7) + 0.08 * Math.sin(t * 13);
  const gl = g.createRadialGradient(170, 470, 10, 170, 470, 260); gl.addColorStop(0, 'rgba(255,200,90,0.55)'); gl.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gl; g.fillRect(16, 120, 560, 700);
  bulb(g, 430, 300, 0.6, false, true, 0); txt(g, 'Zzz', 520, 200, 40, '#c9c9ff');
  g.fillStyle = '#f5ead6'; g.beginPath(); g.roundRect(140, 500, 60, 200, 10); g.fill(); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(170, 500); g.lineTo(170, 475); g.stroke();
  g.fillStyle = '#ffb020'; g.beginPath(); g.ellipse(170, 450, 18 * fl, 34 * fl, 0.1 * Math.sin(t * 5), 0, 7); g.fill(); g.fillStyle = '#fff3a0'; g.beginPath(); g.ellipse(170, 458, 8, 16 * fl, 0, 0, 7); g.fill();
  g.fillStyle = '#6a6f7a'; g.lineWidth = 12; g.beginPath(); g.moveTo(270, 600); g.lineTo(530, 600); g.lineTo(510, 720); g.lineTo(290, 720); g.closePath(); g.fill(); g.stroke(); g.fillRect(530, 610, 50, 16);
  g.fillStyle = '#4a2416'; g.beginPath(); g.ellipse(400, 600, 125, 22, 0, 0, 7); g.fill(); g.stroke();
  const a = t * 3; g.strokeStyle = '#8a5a34'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(400 + Math.cos(a) * 60, 600 + Math.sin(a) * 10); g.lineTo(430 + Math.cos(a) * 30, 450); g.stroke();
  g.restore(); };
// amigo comendo direto da lata: lata aberta e colher subindo e descendo; t = tempo
export const spoonCan = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#a8e0ff', '#eef8ff');
  milkCan(g, 300, 760, 1.4, false, true);
  const u = (Math.sin(t * 2) + 1) / 2, sy = 380 - u * 180;
  g.save(); g.translate(300, sy); g.rotate(-0.25); g.strokeStyle = K; g.lineWidth = 10; g.fillStyle = '#c9ced8'; g.beginPath(); g.roundRect(-14, -10, 28, 260, 12); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, 250, 44, 30, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f6e3a8'; g.beginPath(); g.ellipse(0, 250, 34, 20, 0, 0, 7); g.fill(); g.restore();
  for (let k = 0; k < 2; k++) { const v = (t * 0.4 + k / 2) % 1; g.fillStyle = '#f6e3a8'; g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.ellipse(250 + k * 90, 470 + v * 120, 10, 14, 0, 0, 7); g.fill(); g.stroke(); }
  g.restore(); };
// ---- Verdade ou Mito #4 (formiga que planta a comida) — projeto motor/formiga ----
// formiga de lado (olhando p/ direita): t = passo das pernas; o = { hat: chapéu de palha, leaf: folha nas costas, bib: guardanapo }
export const ant = (g, x, y, s = 1, t = 0, o = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = K;
  g.lineWidth = 7; for (let k = 0; k < 3; k++) { const ph = Math.sin(t * 6 + k * 2.1) * 14, bx = -20 + k * 22; g.beginPath(); g.moveTo(bx, -40); g.lineTo(bx - 18 + ph, -12); g.lineTo(bx - 26 + ph * 1.4, 18); g.stroke(); g.beginPath(); g.moveTo(bx, -40); g.lineTo(bx + 16 - ph, -12); g.lineTo(bx + 24 - ph * 1.2, 18); g.stroke(); }
  g.lineWidth = 8; g.fillStyle = '#b0402a';
  g.beginPath(); g.ellipse(-80, -58, 52, 38, -0.25, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, -52, 32, 22, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.arc(60, -76, 32, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.moveTo(66, -104); g.quadraticCurveTo(80, -150, 112, -150); g.moveTo(76, -100); g.quadraticCurveTo(100, -140, 128, -126); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(70, -82, 12, 0, 7); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(74, -81, 5, 0, 7); g.fill();
  g.beginPath(); g.lineWidth = 5; g.arc(76, -62, 10, 0.1, Math.PI - 0.6); g.stroke();
  if (o.bib) { g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(40, -50); g.lineTo(80, -50); g.lineTo(60, -10); g.closePath(); g.fill(); g.stroke(); }
  if (o.leaf) { g.save(); g.translate(20, -110); g.rotate(-0.4 + 0.05 * Math.sin(t * 3)); g.fillStyle = '#3fae4a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-70, 0); g.quadraticCurveTo(0, -70, 80, 0); g.quadraticCurveTo(0, 50, -70, 0); g.fill(); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(-60, 0); g.lineTo(70, 0); g.stroke(); g.restore();
    g.lineWidth = 6; g.beginPath(); g.moveTo(80, -60); g.lineTo(30, -105); g.stroke(); }
  if (o.hat) { g.fillStyle = '#f2cf6a'; g.lineWidth = 6; g.beginPath(); g.ellipse(60, -104, 52, 12, -0.1, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(58, -116, 28, 18, -0.1, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = '#d8322f'; g.fillRect(32, -112, 52, 7); }
  g.restore(); };
// gancho: formiga de chapéu e guardanapo na mesa, garfo na mão, prato com folha; t = tempo
export const antDinner = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffd9a8', '#fff3e0');
  g.fillStyle = '#e0453a'; g.fillRect(22, 540, 548, 40); for (let k = 0; k < 7; k++) { g.fillStyle = '#fff'; g.fillRect(22 + k * 80, 540, 40, 40); } g.strokeRect(22, 540, 548, 40);
  g.fillStyle = '#b07a4a'; g.fillRect(22, 580, 548, 230); g.strokeRect(22, 580, 548, 230); g.fillStyle = '#8a5a34'; for (let k = 0; k < 3; k++) g.fillRect(22, 640 + k * 55, 548, 8);
  ant(g, 250, 540, 1.5, t * 0.3, { hat: true, bib: true });
  g.save(); g.translate(355, 380); g.rotate(-0.6 + 0.25 * Math.sin(t * 2)); g.fillStyle = '#c9ced8'; g.lineWidth = 7; g.beginPath(); g.roundRect(-6, -10, 12, 110, 5); g.fill(); g.stroke(); for (const dx of [-12, 0, 12]) { g.beginPath(); g.moveTo(dx, -10); g.lineTo(dx, -45); g.stroke(); } g.restore();
  g.fillStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.ellipse(450, 540, 100, 26, 0, 0, 7); g.fill(); g.stroke();
  g.save(); g.translate(450, 520); g.rotate(0.1 * Math.sin(t)); g.fillStyle = '#3fae4a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-70, 0); g.quadraticCurveTo(0, -50, 70, 0); g.quadraticCurveTo(0, 30, -70, 0); g.fill(); g.stroke(); g.restore();
  for (let k = 0; k < 3; k++) { const u = (t * 0.3 + k / 3) % 1; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 7; g.beginPath(); g.arc(420 + k * 30, 480 - u * 160, 7, 0, 7); g.stroke(); }
  g.restore(); };
// fila de formigas levando folhas para o formigueiro; t = andar
export const antTrail = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#8fd0f5', '#e8f6ff');
  g.save(); g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.clip(); g.fillStyle = '#7fbf5a'; g.fillRect(16, 520, 560, 300); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(120, 240, 50, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#a5704a'; g.lineWidth = 10; g.beginPath(); g.moveTo(330, 580); g.quadraticCurveTo(460, 380, 590, 580); g.closePath(); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.ellipse(455, 510, 32, 20, 0, 0, 7); g.fill();
  for (let k = 0; k < 4; k++) { const u = ((t * 0.05 + k / 4) % 1); ant(g, 40 + u * 330, 720 - (k % 2) * 60 - u * 120, 0.6, t + k, { leaf: true }); }
  g.restore(); };
// sem enxada, sem trator, sem regador: 3 ícones riscados + formiga confusa; t = tempo
export const noTools = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 10; g.lineJoin = 'round'; g.lineCap = 'round'; cardBg(g, '#fff0b0', '#fffaf0');
  const X = (x, y) => { g.save(); g.strokeStyle = '#d8322f'; g.lineWidth = 16; g.beginPath(); g.moveTo(x - 60, y - 60); g.lineTo(x + 60, y + 60); g.moveTo(x + 60, y - 60); g.lineTo(x - 60, y + 60); g.stroke(); g.restore(); };
  const n = Math.min(3, Math.floor(t * 0.12) + 1);
  // enxada
  g.save(); g.translate(130, 290); g.strokeStyle = '#8a5a34'; g.lineWidth = 14; g.beginPath(); g.moveTo(-40, 60); g.lineTo(40, -50); g.stroke(); g.fillStyle = '#9aa0ab'; g.strokeStyle = K; g.lineWidth = 8; g.beginPath(); g.moveTo(30, -60); g.lineTo(70, -40); g.lineTo(60, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); if (n >= 1) X(130, 290);
  // trator
  g.save(); g.translate(300, 300); g.fillStyle = '#1f9d55'; g.lineWidth = 8; g.beginPath(); g.roundRect(-70, -40, 100, 50, 8); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-10, -90, 50, 60, 6); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(20, 20, 38, 0, 7); g.fill(); g.beginPath(); g.arc(-50, 30, 24, 0, 7); g.fill(); g.restore(); if (n >= 2) X(300, 290);
  // regador
  g.save(); g.translate(470, 300); g.fillStyle = '#4fb8ff'; g.lineWidth = 8; g.beginPath(); g.roundRect(-45, -40, 80, 80, 10); g.fill(); g.stroke(); g.beginPath(); g.moveTo(35, -10); g.lineTo(75, -50); g.stroke(); g.beginPath(); g.arc(-5, -50, 26, Math.PI, 0); g.stroke(); g.restore(); if (n >= 3) X(470, 290);
  ant(g, 300, 720, 1.5, 0, {}); g.fillStyle = '#7b3fe4'; g.font = 'bold 110px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.fillText('?', 420 + 8 * Math.sin(t), 560);
  g.restore(); };
// horta de fungo debaixo da terra (corte do formigueiro); t = crescimento 0..1; hat = formiga agricultora; leafIn = folha entrando
export const fungus = (p, t = 1, hat = false, w = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; g.lineJoin = 'round'; cardBg(g, '#8fd0f5', '#8fd0f5');
  g.save(); g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.clip(); g.fillStyle = '#7fbf5a'; g.fillRect(16, 200, 560, 60); g.fillStyle = '#8a5a34'; g.fillRect(16, 260, 560, 560);
  g.fillStyle = '#6a4226'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(40 + (k * 83) % 520, 300 + (k * 137) % 480, 8, 0, 7); g.fill(); }
  g.fillStyle = '#3a2414'; g.lineWidth = 10; g.beginPath(); g.moveTo(290, 260); g.lineTo(330, 260); g.lineTo(330, 420); g.lineTo(290, 420); g.fill();
  g.beginPath(); g.ellipse(300, 580, 240, 170, 0, 0, 7); g.fill(); g.stroke(); g.restore();
  g.save(); g.beginPath(); g.ellipse(300, 580, 234, 164, 0, 0, 7); g.clip();
  const n = 9; for (let k = 0; k < n; k++) { const sz = Math.max(0, Math.min(1, t * n - k * 0.6)) * (34 + (k % 3) * 8); if (sz <= 0) continue; const x = 140 + (k * 47) % 320, y = 700 - (k % 3) * 36;
    g.fillStyle = '#f4f1e8'; g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.arc(x, y, sz, 0, 7); g.arc(x + sz * 0.8, y + 6, sz * 0.7, 0, 7); g.fill(); g.stroke(); }
  for (let k = 0; k < 4; k++) { g.fillStyle = '#3fae4a'; g.strokeStyle = K; g.lineWidth = 4; g.save(); g.translate(150 + k * 90, 735); g.rotate(k * 0.7); g.beginPath(); g.ellipse(0, 0, 22, 10, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
  ant(g, 360 + 10 * Math.sin(w), 600, 0.9, w, { leaf: !hat, hat });
  g.restore();
  if (hat) { g.save(); g.translate(150, 230); g.rotate(-0.06); g.fillStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.roundRect(-90, -40, 180, 70, 10); g.fill(); g.stroke(); g.strokeStyle = '#8a5a34'; g.lineWidth = 12; g.beginPath(); g.moveTo(0, 30); g.lineTo(0, 70); g.stroke(); txt(g, 'HORTA', 0, -5, 44, '#1f9d55'); g.restore(); }
  g.restore(); };
// cacto murcho e tristinho no vaso; t = tempo
export const sadCactus = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; g.lineJoin = 'round'; g.lineCap = 'round'; cardBg(g, '#c9d6e0', '#eef2f5');
  g.fillStyle = '#c8683a'; g.beginPath(); g.moveTo(190, 600); g.lineTo(410, 600); g.lineTo(380, 790); g.lineTo(220, 790); g.closePath(); g.fill(); g.stroke(); g.fillRect(170, 570, 260, 40); g.strokeRect(170, 570, 260, 40);
  const d = 0.55 + 0.05 * Math.sin(t);
  g.save(); g.translate(300, 570); g.fillStyle = '#8aa05a'; g.lineWidth = 10; g.beginPath(); g.moveTo(-45, 0); g.quadraticCurveTo(-50, -200, 60 + 120 * d, -230 + 140 * d); g.lineTo(100 + 100 * d, -150 + 150 * d); g.quadraticCurveTo(40, -150, 45, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.lineWidth = 6; for (const ex of [-14, 14]) { g.beginPath(); g.moveTo(ex - 10, -100); g.lineTo(ex + 10, -100); g.stroke(); }
  g.beginPath(); g.arc(0, -60, 16, Math.PI + 0.3, -0.3); g.stroke(); g.restore();
  g.fillStyle = '#4fb8ff'; g.beginPath(); g.ellipse(275, 525, 7, 11, 0, 0, 7); g.fill();
  for (let k = 0; k < 2; k++) { const a = t * 2 + k * 3; g.fillStyle = K; g.beginPath(); g.arc(300 + Math.cos(a) * 140, 300 + Math.sin(a * 1.3) * 50, 7, 0, 7); g.fill(); g.strokeStyle = '#888'; g.lineWidth = 3; g.beginPath(); g.ellipse(300 + Math.cos(a) * 140, 292 + Math.sin(a * 1.3) * 50, 9, 5, 0, 0, 7); g.stroke(); }
  g.restore(); };
// ---- Parece Mentira #17 (bondinho do Pão de Açúcar x Cristo Redentor) — projeto motor/bondinho ----
export const sugarloaf = (g, x, y, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = K; g.lineWidth = 10; g.lineJoin = 'round';
  g.fillStyle = '#8c8f86'; g.beginPath(); g.moveTo(-95, 0); g.bezierCurveTo(-90, -150, -60, -235, 0, -240); g.bezierCurveTo(55, -235, 85, -150, 95, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#5c9a48'; g.beginPath(); g.moveTo(-95, 0); g.bezierCurveTo(-94, -40, -80, -70, -60, -60); g.lineTo(-20, -40); g.lineTo(30, -55); g.bezierCurveTo(70, -70, 92, -40, 95, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); };
export const hillC = (g, peak = 300, top = 600, col = '#4f9a4a') => { g.save(); g.strokeStyle = K; g.lineWidth = 10; g.lineJoin = 'round'; g.fillStyle = col;
  g.beginPath(); g.moveTo(16, 820); g.lineTo(16, 760); g.quadraticCurveTo(peak - 120, top + 40, peak - 30, top); g.lineTo(peak + 30, top); g.quadraticCurveTo(peak + 140, top + 50, 576, 740); g.lineTo(576, 820); g.closePath(); g.fill(); g.stroke(); g.restore(); };
// estátua de braços abertos (genérica, desenho); mood: 0 sorriso, 1 susto "O", 2 dormindo
export const cristo = (g, x, y, s = 1, mood = 0, o = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = K; g.lineWidth = 9; g.lineJoin = 'round'; const st = '#ece7da';
  g.fillStyle = '#cfc8b6'; g.beginPath(); g.roundRect(-36, -4, 72, 46, 6); g.fill(); g.stroke();
  g.fillStyle = st; g.beginPath(); g.moveTo(-30, 0); g.lineTo(-24, -150); g.lineTo(24, -150); g.lineTo(30, 0); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(-118, -172, 236, 26, 12); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(0, -150); g.lineTo(0, -40); g.lineWidth = 4; g.stroke(); g.lineWidth = 9;
  g.beginPath(); g.arc(0, -196, 26, 0, 7); g.fill(); g.stroke();
  g.fillStyle = K; if (mood === 2) { g.lineWidth = 5; for (const ex of [-10, 10]) { g.beginPath(); g.arc(ex, -198, 6, 0.2, Math.PI - 0.2); g.stroke(); } }
  else for (const ex of [-10, 10]) { g.beginPath(); g.arc(ex, -200, mood === 1 ? 5 : 4, 0, 7); g.fill(); }
  g.lineWidth = 5; g.beginPath(); if (mood === 1) { g.ellipse(0, -182, 6, 8, 0, 0, 7); g.fill(); } else { g.arc(0, -190, 9, 0.3, Math.PI - 0.3); g.stroke(); }
  if (o.cob) { g.strokeStyle = '#ffffff'; g.lineWidth = 3; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 110, -148); g.lineTo(sx * 26, -60); g.moveTo(sx * 70, -148); g.lineTo(sx * 27, -90); g.moveTo(sx * 92, -148); g.quadraticCurveTo(sx * 60, -110, sx * 26, -78); g.moveTo(sx * 50, -148); g.quadraticCurveTo(sx * 40, -120, sx * 27, -110); g.stroke(); } g.strokeStyle = K; }
  if (o.nest !== undefined) { g.fillStyle = '#8a5a34'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, -224, 34, 12, 0, 0, 7); g.fill(); g.stroke();
    const b = Math.abs(Math.sin(o.nest * 3)) * 8; g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(6, -244 - b, 13, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ff9a3a'; g.beginPath(); g.moveTo(18, -246 - b); g.lineTo(30, -242 - b); g.lineTo(18, -238 - b); g.fill(); g.fillStyle = K; g.beginPath(); g.arc(10, -248 - b, 2.5, 0, 7); g.fill(); }
  g.restore(); };
const mini = (g, x, y, col = '#f2c9a0', o = {}) => { g.save(); g.strokeStyle = K; g.lineWidth = 6; g.fillStyle = col; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); g.stroke();
  if (o.shades) { g.fillStyle = K; g.beginPath(); g.roundRect(x - 18, y - 9, 16, 10, 3); g.roundRect(x + 2, y - 9, 16, 10, 3); g.fill(); }
  else if (o.shut) { g.lineWidth = 4; for (const ex of [-8, 8]) { g.beginPath(); g.moveTo(ex - 5, y - 4); g.lineTo(ex + 5, y - 2); g.stroke(); } }
  else { g.fillStyle = K; for (const ex of [-7, 7]) { g.beginPath(); g.arc(x + ex, y - 4, 3.5, 0, 7); g.fill(); } }
  g.lineWidth = 4; g.beginPath(); if (o.scared) { g.moveTo(x - 9, y + 10); for (let k = 0; k < 4; k++) g.lineTo(x - 6 + k * 5, y + (k % 2 ? 8 : 12)); g.stroke(); } else { g.arc(x, y + 4, 8, 0.3, Math.PI - 0.3); g.stroke(); }
  if (o.boater) { g.fillStyle = '#f0d890'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y - 18, 30, 7, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.roundRect(x - 16, y - 34, 32, 16, 3); g.fill(); g.stroke(); g.fillStyle = '#a8323a'; g.fillRect(x - 15, y - 24, 30, 5); }
  g.restore(); };
// cabine do bondinho (x,y = ponto no cabo); vintage = cabine de madeira antiga
export const cabin = (g, x, y, s = 1, vintage = false, ppl = [], rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.strokeStyle = K; g.lineWidth = 8; g.lineJoin = 'round';
  g.fillStyle = '#5c5a57'; g.beginPath(); g.roundRect(-26, -10, 52, 20, 8); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(0, 10); g.lineTo(0, 60); g.stroke();
  g.fillStyle = vintage ? '#a8743a' : '#e0453a'; g.beginPath(); g.roundRect(-80, 60, 160, 120, vintage ? 10 : 34); g.fill(); g.stroke();
  g.fillStyle = vintage ? '#f5ead6' : '#bfe6ff'; g.beginPath(); g.roundRect(-64, 76, 128, 56, vintage ? 4 : 20); g.fill(); g.stroke();
  ppl.forEach((pp, i) => mini(g, ppl.length > 1 ? -32 + i * 64 : 0, 112, pp.col, pp));
  g.fillStyle = vintage ? '#a8743a' : '#e0453a'; g.beginPath(); g.rect(-72, 126, 144, 12); g.fill();
  if (vintage) { g.lineWidth = 4; for (const yy of [148, 164]) { g.beginPath(); g.moveTo(-76, yy); g.lineTo(76, yy); g.stroke(); } }
  g.restore(); };
const sky = (g) => cardBg(g, '#4f9fe6', '#d4ecfb');
const sep = (g) => cardBg(g, '#c9ab7a', '#f3e6cc');
// gancho: o bondinho pendurado no braço da estátua, balançando
export const ride = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; sky(g);
  g.save(); g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.clip();
  sugarloaf(g, 100, 800, 0.8); hillC(g, 290, 700);
  cristo(g, 290, 700, 1.65, 1);
  const hx = 290 + 112 * 1.65, hy = 700 - 160 * 1.65, a = 0.32 * Math.sin(t * 1.4);
  g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.moveTo(hx, hy); g.lineTo(600, hy - 70); g.stroke();
  cabin(g, hx - 8, hy + 6, 0.95, false, [{ col: '#f2c9a0', shades: true }, { col: '#8a5a3a' }], a);
  g.restore(); g.lineWidth = 12; g.strokeStyle = K; g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.stroke(); g.restore(); };
// pista enganosa 1: estátua "desde sempre" (teia, ninho, dormindo)
export const oldCristo = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; sep(g);
  g.save(); g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.clip(); hillC(g, 300, 660, '#7a8a4a');
  cristo(g, 300, 660, 1.45, 2, { cob: true, nest: t });
  g.fillStyle = '#ffffff'; g.font = 'bold 44px DejaVu Sans, sans-serif'; g.textAlign = 'center'; const z = (t * 0.6) % 1;
  g.globalAlpha = 1 - z; g.fillText('Zzz', 400, 300 - z * 60); g.globalAlpha = 1;
  g.restore(); g.lineWidth = 12; g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.stroke(); g.restore(); };
// pista enganosa 2: bondinho moderno com turistas de selfie
export const selfie = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; sky(g);
  g.save(); g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.clip();
  g.fillStyle = '#3f8fd0'; g.fillRect(16, 740, 560, 80); sugarloaf(g, 450, 760, 1.5);
  g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 250); g.lineTo(600, 520); g.stroke();
  const u = 0.35 + 0.05 * Math.sin(t * 0.5), cx = u * 600, cy = 250 + u * 270;
  cabin(g, cx, cy, 1.15, false, [{ col: '#f2c9a0', shades: true }, { col: '#8a5a3a', shades: true }], 0.02 * Math.sin(t));
  g.strokeStyle = K; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - 40, cy + 150); g.lineTo(cx - 150, cy + 30); g.stroke();
  g.save(); g.translate(cx - 160, cy + 20); g.rotate(-0.5); g.fillStyle = '#2b2430'; g.beginPath(); g.roundRect(-22, -38, 44, 76, 8); g.fill(); g.stroke(); g.restore();
  if (Math.sin(t * 2.2) > 0.6) { g.fillStyle = '#fff59a'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? 22 : 55; g.lineTo(cx - 175 + Math.cos(a) * r, cy - 10 + Math.sin(a) * r); } g.closePath(); g.fill(); }
  g.restore(); g.lineWidth = 12; g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.stroke(); g.restore(); };
// piada: turistas de 1912 olham o morro... sem estátua ("EM BREVE")
export const cade = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; sep(g);
  g.save(); g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.clip();
  hillC(g, 420, 560, '#7a8a4a');
  g.strokeStyle = K; g.lineWidth = 7; g.beginPath(); g.moveTo(420, 560); g.lineTo(420, 470); g.stroke();
  g.fillStyle = '#fff3d0'; g.beginPath(); g.roundRect(318, 420, 204, 56, 8); g.fill(); g.stroke();
  g.fillStyle = K; g.font = 'bold 30px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EM BREVE', 420, 449);
  const b = 10 * Math.sin(t * 2); g.font = 'bold 110px DejaVu Sans, sans-serif'; g.fillStyle = '#ffd23f'; g.lineWidth = 8; g.strokeText('?', 420, 330 + b); g.fillText('?', 420, 330 + b);
  g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 360); g.lineTo(290, 450); g.stroke();
  cabin(g, 150, 405, 1.25, true, [{ col: '#f2c9a0', boater: true }, { col: '#d9a77a', boater: true }]);
  g.restore(); g.lineWidth = 12; g.strokeStyle = K; g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.stroke(); g.restore(); };
// manda: amigo com medo de altura agarrado na cabine tremendo
export const medo = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; sky(g);
  g.save(); g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.clip();
  g.fillStyle = '#3f8fd0'; g.fillRect(16, 760, 560, 60); sugarloaf(g, 120, 780, 0.9);
  g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 285); g.lineTo(600, 315); g.stroke();
  const sh = 5 * Math.sin(t * 9);
  cabin(g, 300 + sh, 300, 1.9, false, [{ col: '#f2c9a0', shut: true, scared: true }]);
  g.fillStyle = '#7fd0ff'; g.strokeStyle = K; g.lineWidth = 4; for (const [dx, dy, k] of [[-80, 470, 0], [80, 460, 1.3]]) { const yy = dy + ((t * 0.8 + k) % 1) * 30; g.beginPath(); g.moveTo(300 + dx, yy - 16); g.quadraticCurveTo(300 + dx + 12, yy + 4, 300 + dx, yy + 8); g.quadraticCurveTo(300 + dx - 12, yy + 4, 300 + dx, yy - 16); g.fill(); g.stroke(); }
  g.lineWidth = 6; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(300 + sh + sx * 170, 480); g.lineTo(300 + sh + sx * 190, 455); g.moveTo(300 + sh + sx * 170, 540); g.lineTo(300 + sh + sx * 195, 540); g.stroke(); }
  g.restore(); g.lineWidth = 12; g.strokeStyle = K; g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.stroke(); g.restore(); };
// ---- Verdade ou Mito #5 (meme 67 x Copa, buscas do Google 2026) — projeto motor/meme67 ----
// palito fazendo o gesto do "6 7" (mãos de palma pra cima, sobe e desce); kind: 'vovo' | 'kid' | 'man'; ph = fase; nums = mostra 6 e 7
export const fig67 = (g, x, y, s = 1, ph = 0, kind = 'man', nums = true) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 12;
  const col = kind === 'vovo' ? '#b57be0' : kind === 'kid' ? '#2f6fb2' : '#1f9d55';
  g.beginPath(); g.moveTo(-34, 0); g.lineTo(-14, -120); g.moveTo(34, 0); g.lineTo(14, -120); g.stroke();
  g.fillStyle = col; g.beginPath(); if (kind === 'vovo') { g.moveTo(-62, -70); g.lineTo(62, -70); g.lineTo(34, -235); g.lineTo(-34, -235); } else g.roundRect(-40, -240, 80, 135, 24); g.closePath(); g.fill(); g.stroke();
  if (kind === 'man') { g.fillStyle = '#d8322f'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -232); g.lineTo(12, -200); g.lineTo(0, -150); g.lineTo(-12, -200); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 12; }
  const sn = Math.sin(ph), yl = -200 - 48 * sn, yr = -200 + 48 * sn;
  for (const [sx, yh] of [[-1, yl], [1, yr]]) { g.beginPath(); g.moveTo(sx * 34, -222); g.lineTo(sx * 92, -170 + (yh + 200) * 0.4); g.lineTo(sx * 128, yh); g.stroke();
    g.fillStyle = '#ffe0c0'; g.beginPath(); g.ellipse(sx * 132, yh - 4, 26, 11, 0, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#ffe0c0'; g.beginPath(); g.arc(0, -300, 56, 0, 7); g.fill(); g.stroke();
  if (kind === 'vovo') { g.fillStyle = '#e8e8f0'; g.beginPath(); g.arc(0, -372, 26, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -305, 58, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = 16; g.strokeStyle = '#e8e8f0'; g.stroke(); g.strokeStyle = K; g.lineWidth = 12; }
  if (kind === 'kid') { g.fillStyle = '#d8322f'; g.beginPath(); g.arc(0, -318, 56, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(40, -322); g.lineTo(100, -318); g.stroke(); }
  g.fillStyle = K; for (const ex of [-20, 20]) { g.beginPath(); g.arc(ex, -305, 7, 0, 7); g.fill(); }
  if (kind === 'vovo') { g.lineWidth = 5; for (const ex of [-20, 20]) { g.beginPath(); g.arc(ex, -305, 16, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(-4, -305); g.lineTo(4, -305); g.stroke(); g.lineWidth = 12; }
  g.fillStyle = '#c0304a'; g.beginPath(); g.arc(0, -282, 18, 0, Math.PI); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke();
  if (nums) { g.font = 'bold 84px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10;
    for (const [sx, yh, n] of [[-1, yl, '6'], [1, yr, '7']]) { g.strokeStyle = K; g.strokeText(n, sx * 132, yh - 70); g.fillStyle = '#ffd23f'; g.fillText(n, sx * 132, yh - 70); } }
  g.restore(); };
// gancho: vovó fazendo o 6 7 no ônibus; t = tempo
export const vovo67 = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffe08a', '#fff6d0');
  g.save(); g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.clip();
  g.fillStyle = '#8fd0f5'; for (let k = 0; k < 3; k++) { g.beginPath(); g.roundRect(46 + k * 180, 170, 150, 120, 16); g.fill(); g.stroke(); }
  g.fillStyle = '#7fbf5a'; for (let k = 0; k < 3; k++) { const x = 46 + k * 180 + ((t * 40) % 150); g.beginPath(); g.arc(x, 270, 26, 0, 7); g.fill(); }
  g.fillStyle = '#9aa0b0'; g.fillRect(16, 740, 560, 80); g.strokeRect(16, 740, 560, 80);
  g.fillStyle = '#2f6fb2'; for (const sx of [80, 520]) { g.beginPath(); g.roundRect(sx - 50, 520, 100, 220, 18); g.fill(); g.stroke(); }
  g.strokeStyle = '#c9c9d2'; g.lineWidth = 14; g.beginPath(); g.moveTo(190, 120); g.lineTo(190, 740); g.stroke(); g.strokeStyle = K; g.lineWidth = 12;
  g.restore(); fig67(g, 320, 760 + 4 * Math.sin(t * 2), 1.05, t * 3, 'vovo');
  g.restore(); };
// "todo mundo": criança, moço e vovó fazendo o 6 7 juntos
export const crowd67 = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#8fd0f5', '#e8f6ff');
  g.save(); g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.clip(); g.fillStyle = '#7fbf5a'; g.fillRect(16, 740, 560, 80); g.restore();
  fig67(g, 112, 760, 0.6, t * 3 + 1, 'kid', false); fig67(g, 300, 740, 0.78, t * 3 + 2, 'man'); fig67(g, 482, 760, 0.6, t * 3, 'vovo', false);
  g.restore(); };
// TV com jogo da Copa (bola indo pro gol) + bandeirinhas verde-amarelas; t = tempo
export const copaTV = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; g.lineJoin = 'round'; cardBg(g, '#ffd23f', '#fff3b0');
  g.lineWidth = 4; g.beginPath(); g.moveTo(16, 160); g.quadraticCurveTo(300, 230, 576, 160); g.stroke(); g.lineWidth = 6;
  for (let k = 0; k < 9; k++) { const x = 40 + k * 64, y = 160 + 70 * Math.sin(Math.PI * (x - 16) / 560) * 0.95; g.fillStyle = k % 2 ? '#1f9d55' : '#ffd23f'; g.beginPath(); g.moveTo(x - 22, y - 4); g.lineTo(x + 22, y - 4); g.lineTo(x, y + 44); g.closePath(); g.fill(); g.stroke(); }
  g.lineWidth = 12; g.save(); g.translate(300, 500);
  g.fillStyle = '#3a3f52'; g.beginPath(); g.roundRect(-250, -190, 500, 360, 36); g.fill(); g.stroke();
  g.fillStyle = '#3fae4a'; g.beginPath(); g.roundRect(-212, -155, 424, 290, 22); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.roundRect(-212, -155, 424, 290, 22); g.clip();
  g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -155); g.lineTo(0, 135); g.stroke(); g.beginPath(); g.arc(0, -10, 50, 0, 7); g.stroke();
  g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(140, -80, 70, 140); g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(150 + k * 12, -80); g.lineTo(150 + k * 12, 60); g.stroke(); }
  const u = (t * 0.25) % 1, bx = -150 + u * 330, by = 60 - Math.sin(u * Math.PI) * 120;
  g.fillStyle = '#fff'; g.strokeStyle = K; g.lineWidth = 6; g.beginPath(); g.arc(bx, by, 20, 0, 7); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(bx, by, 7, 0, 7); g.fill();
  g.restore(); g.strokeStyle = K; g.lineWidth = 12; g.beginPath(); g.moveTo(-80, 170); g.lineTo(-120, 230); g.moveTo(80, 170); g.lineTo(120, 230); g.stroke(); g.restore();
  if (Math.floor(t * 2) % 2 === 0) { g.save(); g.translate(300, 760); g.rotate(-0.06); txt(g, 'GOOOL!', 0, 0, 84, '#1f9d55'); g.restore(); }
  g.restore(); };
// ranking das buscas do ano: 1º Copa, 2º-6º borrados, 7º "67"; hi = linha em destaque (1 ou 7); t = pulso
export const rank67 = (p, hi = 1, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 10; g.lineJoin = 'round'; cardBg(g, '#2a1f5a', '#4a2f8a');
  txt(g, 'BUSCAS DO ANO', 296, 180, 46, '#ffd23f');
  for (let k = 1; k <= 7; k++) { const y = 250 + (k - 1) * 78, on = k === hi, pl = on ? 1 + 0.04 * Math.sin(t * 4) : 1;
    g.save(); g.translate(296, y); g.scale(pl, pl); g.fillStyle = on ? '#ffd23f' : (k === 1 || k === 7 ? '#fff' : '#6a5aa0'); g.beginPath(); g.roundRect(-250, -30, 500, 62, 20); g.fill(); g.stroke();
    txt(g, k + 'º', -200, 2, 38, K);
    if (k === 1) { txt(g, 'COPA DO MUNDO', 40, 2, 36, K, 'center'); }
    else if (k === 7) { txt(g, '67', 40, 2, 44, '#7b3fe4'); }
    else { g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.roundRect(-110, -10, 300, 22, 11); g.fill(); }
    g.restore(); }
  g.restore(); };
// o 67 de coroa e medalha "MEME Nº 1"; t = brilho
export const meme1 = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; g.lineJoin = 'round'; cardBg(g, '#ff8ab0', '#ffe0ec');
  for (let k = 0; k < 12; k++) { const a = k * 0.5236 + t * 0.3; g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 18; g.beginPath(); g.moveTo(296 + Math.cos(a) * 120, 450 + Math.sin(a) * 120); g.lineTo(296 + Math.cos(a) * 260, 450 + Math.sin(a) * 260); g.stroke(); }
  g.strokeStyle = K; g.lineWidth = 12; g.font = 'bold 230px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('67', 296, 470); g.fillStyle = '#7b3fe4'; g.fillText('67', 296, 470);
  g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(186, 330); g.lineTo(186, 230); g.lineTo(241, 285); g.lineTo(296, 215); g.lineTo(351, 285); g.lineTo(406, 230); g.lineTo(406, 330); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d8322f'; g.beginPath(); g.moveTo(250, 600); g.lineTo(230, 700); g.lineTo(296, 670); g.lineTo(362, 700); g.lineTo(342, 600); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(296, 640, 62, 0, 7); g.fill(); g.stroke(); txt(g, 'Nº1', 296, 642, 44, K);
  txt(g, 'MEME DO ANO', 296, 770, 46, '#7b3fe4'); g.restore(); };
// conversa no celular: o amigo responde tudo com "6 7"; n = quantas mensagens aparecem (0..6)
export const chat67 = (p, n = 6) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; g.lineJoin = 'round';
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(134, 144, 350, 690, 50); g.fill();
  g.fillStyle = '#1a1030'; g.beginPath(); g.roundRect(120, 130, 350, 690, 50); g.fill(); g.stroke();
  g.fillStyle = '#eef2f5'; g.beginPath(); g.roundRect(140, 190, 310, 590, 24); g.fill();
  const M = [['Que horas são?', 0], ['6 7', 1], ['Bora almoçar?', 0], ['6 7', 1], ['Me empresta 10?', 0], ['6... 7', 1]];
  g.lineWidth = 5; M.slice(0, n).forEach(([s, me], i) => { const y = 230 + i * 88, w = me ? 120 : 260, x = me ? 430 - w : 160;
    g.fillStyle = me ? '#7fe08a' : '#fff'; g.beginPath(); g.roundRect(x, y, w, 64, 18); g.fill(); g.stroke(); txt(g, s, x + w / 2, y + 33, me ? 38 : 28, K); });
  g.restore(); };
// ---- Parece Mentira #18 (Pokémon x Google) e Verdade ou Mito #6 (peixinho dourado) — projetos motor/pokemon e motor/peixe ----
const clipCard = (g) => { g.save(); g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.clip(); };
const endCard = (g) => { g.restore(); g.lineWidth = 12; g.strokeStyle = K; g.beginPath(); g.roundRect(16, 120, 560, 700, 40); g.stroke(); };
const bubble = (g, x, y, w, h, s, sz = 40, tail = -1) => { g.save(); g.lineWidth = 8; g.strokeStyle = K; g.fillStyle = '#fff';
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 26); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x + tail * 30, y + h / 2 - 4); g.lineTo(x + tail * 70, y + h / 2 + 40); g.lineTo(x + tail * 0, y + h / 2 - 4); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.fillRect(x + tail * 34 - (tail > 0 ? 34 : 0) + 4, y + h / 2 - 12, 26, 12);
  String(s).split('\n').forEach((l, i, a) => txt(g, l, x, y + (i - (a.length - 1) / 2) * sz * 1.15, sz, K)); g.restore(); };
// boneco palito simples: o = {shirt, skin, hat:'cap'|'bow'|'veil'|null, stache, arms:[angL, angR] (rad, 0 = pra baixo), mood:'happy'|'sad'|'shock'|'angry'|'whistle', specs}
export const guy = (g, x, y, s = 1, o = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 12;
  const sk = o.skin || '#ffe0c0', [aL, aR] = o.arms || [0.3, -0.3];
  g.beginPath(); g.moveTo(-30, 0); g.lineTo(-14, -110); g.moveTo(30, 0); g.lineTo(14, -110); g.stroke();
  g.fillStyle = o.shirt || '#2f6fb2'; g.beginPath(); if (o.hat === 'veil') { g.moveTo(-70, -60); g.lineTo(70, -60); g.lineTo(36, -235); g.lineTo(-36, -235); g.closePath(); } else g.roundRect(-40, -235, 80, 135, 24); g.fill(); g.stroke();
  for (const [sx, a] of [[-1, aL], [1, aR]]) { const hx = sx * 34 + Math.sin(a) * 110 * sx, hy = -215 + Math.cos(a) * 110; g.beginPath(); g.moveTo(sx * 34, -215); g.lineTo(hx, hy); g.stroke();
    g.fillStyle = sk; g.beginPath(); g.arc(hx, hy, 15, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.lineWidth = 12; }
  if (o.hat === 'bow') { g.fillStyle = K; g.beginPath(); g.moveTo(0, -228); g.lineTo(-24, -244); g.lineTo(-24, -212); g.closePath(); g.moveTo(0, -228); g.lineTo(24, -244); g.lineTo(24, -212); g.closePath(); g.fill(); }
  g.fillStyle = sk; g.beginPath(); g.arc(0, -295, 55, 0, 7); g.fill(); g.stroke();
  if (o.hat === 'cap') { g.fillStyle = o.capCol || '#d8322f'; g.beginPath(); g.arc(0, -310, 55, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(40, -314); g.lineTo(104, -310); g.stroke(); }
  if (o.hat === 'veil') { g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.moveTo(-50, -330); g.quadraticCurveTo(0, -370, 50, -330); g.lineTo(80, -150); g.lineTo(-80, -150); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke(); g.lineWidth = 12;
    g.fillStyle = sk; g.beginPath(); g.arc(0, -295, 49, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.lineWidth = 12; g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, -350, 14, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.lineWidth = 12; }
  const m = o.mood || 'happy'; g.fillStyle = K;
  if (m === 'angry') { g.lineWidth = 7; g.beginPath(); g.moveTo(-34, -322); g.lineTo(-8, -310); g.moveTo(34, -322); g.lineTo(8, -310); g.stroke(); }
  for (const ex of [-20, 20]) { g.beginPath(); g.arc(ex, -300, m === 'shock' ? 10 : 7, 0, 7); g.fill(); }
  if (o.specs) { g.lineWidth = 5; for (const ex of [-20, 20]) { g.beginPath(); g.arc(ex, -300, 16, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(-4, -300); g.lineTo(4, -300); g.stroke(); }
  if (o.stache) { g.fillStyle = '#5a371f'; g.beginPath(); g.ellipse(-14, -276, 18, 8, 0.2, 0, 7); g.ellipse(14, -276, 18, 8, -0.2, 0, 7); g.fill(); }
  g.lineWidth = 6; g.strokeStyle = K;
  if (m === 'happy') { g.fillStyle = '#c0304a'; g.beginPath(); g.arc(0, -272, 18, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); }
  else if (m === 'sad') { g.beginPath(); g.arc(0, -255, 16, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  else if (m === 'shock') { g.fillStyle = '#c0304a'; g.beginPath(); g.ellipse(0, -266, 12, 16, 0, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'angry') { g.beginPath(); g.moveTo(-16, -262); g.lineTo(16, -262); g.stroke(); }
  else if (m === 'whistle') { g.beginPath(); g.arc(8, -266, 8, 0, 7); g.stroke(); }
  g.restore(); };
// monstrinho ORIGINAL (bolinha azul-piscina com broto na cabeça, olhão); t = balanço
export const mon = (g, x, y, s = 1, t = 0, mood = 0) => { g.save(); g.translate(x, y + Math.abs(Math.sin(t * 3)) * -14 * s); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 9;
  g.fillStyle = '#3fc1b0'; g.beginPath(); g.ellipse(-30, 0, 22, 12, 0, 0, 7); g.ellipse(30, 0, 22, 12, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, -60, 70, 62, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#e8fff8'; g.beginPath(); g.ellipse(0, -44, 40, 32, 0, 0, 7); g.fill();
  g.strokeStyle = K; g.beginPath(); g.moveTo(0, -122); g.quadraticCurveTo(-6, -150, 6, -162); g.stroke();
  g.fillStyle = '#6fcf4a'; g.beginPath(); g.ellipse(26, -162, 24, 12, -0.5 + 0.2 * Math.sin(t * 4), 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fff'; for (const ex of [-24, 24]) { g.beginPath(); g.arc(ex, -76, 19, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); }
  g.fillStyle = K; for (const ex of [-20, 28]) { g.beginPath(); g.arc(ex, -74, 9, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; for (const ex of [-17, 31]) { g.beginPath(); g.arc(ex, -78, 3.5, 0, 7); g.fill(); }
  g.fillStyle = '#ff8ab0'; for (const ex of [-44, 44]) { g.beginPath(); g.ellipse(ex, -54, 10, 6, 0, 0, 7); g.fill(); }
  g.strokeStyle = K; g.lineWidth = 6; g.beginPath(); if (mood < 0) g.arc(0, -36, 10, Math.PI * 1.15, Math.PI * 1.85); else g.arc(0, -50, 12, 0.2, Math.PI - 0.2); g.stroke();
  g.restore(); };
// videogame portátil genérico (cinza) com o monstrinho na tela; t = tempo
export const handheld = (g, x, y, s = 1, t = 0, withMon = true) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 10;
  g.fillStyle = '#c9c6c0'; g.beginPath(); g.roundRect(-110, -170, 220, 340, [22, 22, 60, 22]); g.fill(); g.stroke();
  g.fillStyle = '#5a5a6a'; g.beginPath(); g.roundRect(-90, -150, 180, 140, 14); g.fill(); g.stroke();
  g.fillStyle = '#a7c46a'; g.beginPath(); g.roundRect(-70, -135, 140, 110, 6); g.fill();
  if (withMon) { g.save(); g.beginPath(); g.roundRect(-70, -135, 140, 110, 6); g.clip(); mon(g, 0, -32, 0.55, t); g.restore(); }
  g.fillStyle = K; g.beginPath(); g.roundRect(-80, 40, 60, 20, 4); g.roundRect(-60, 20, 20, 60, 4); g.fill();
  g.fillStyle = '#a8323a'; for (const [bx, by] of [[40, 60], [76, 36]]) { g.beginPath(); g.arc(bx, by, 17, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); }
  txt(g, 'GAME', 0, 120, 30, '#5a5a6a'); g.restore(); };
// barra de busca genérica (sem logotipo): texto digitado até n letras, cursor piscando
export const searchBar = (g, x, y, w, s, n = 99, t = 0) => { g.save(); g.lineWidth = 8; g.strokeStyle = K; g.fillStyle = '#fff';
  g.beginPath(); g.roundRect(x - w / 2, y - 38, w, 76, 38); g.fill(); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.arc(x - w / 2 + 44, y - 6, 15, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x - w / 2 + 55, y + 5); g.lineTo(x - w / 2 + 68, y + 18); g.stroke();
  const vis = s.slice(0, n); txt(g, vis, x - w / 2 + 84, y + 2, 30, '#333', 'left');
  if (Math.floor(t * 2) % 2 === 0) { g.font = 'bold 30px DejaVu Sans, sans-serif'; const cw = g.measureText(vis).width; g.fillStyle = '#2f6fb2'; g.fillRect(x - w / 2 + 88 + cw, y - 20, 5, 40); }
  g.restore(); };
// GANCHO PM #18: o monstrinho pulou do videogame e está "pesquisando" numa barra de busca com lupa gigante
export const monSearch = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffd36a', '#fff5d8'); clipCard(g);
  for (let k = 0; k < 10; k++) { const a = k * 0.628 + t * 0.2; g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 22; g.beginPath(); g.moveTo(296 + Math.cos(a) * 90, 640 + Math.sin(a) * 90); g.lineTo(296 + Math.cos(a) * 420, 640 + Math.sin(a) * 420); g.stroke(); }
  handheld(g, 170, 640, 0.95, t, false);
  g.fillStyle = '#a7c46a'; g.strokeStyle = K; g.lineWidth = 6;
  searchBar(g, 300, 450, 500, 'como passar de fase?', Math.floor((t * 6) % 30), t);
  mon(g, 400, 780, 1.15, t);
  g.save(); g.translate(470, 640 + 8 * Math.sin(t * 2)); g.rotate(-0.5); g.strokeStyle = K; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 110); g.stroke();
  g.fillStyle = 'rgba(190,230,255,0.55)'; g.beginPath(); g.arc(0, -50, 52, 0, 7); g.fill(); g.lineWidth = 12; g.stroke(); g.restore();
  endCard(g); g.restore(); };
// pista 1: criança travada no jogo, sem internet ("SEM SINAL") e suando
export const stuckKid = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#8fd0f5', '#e8f6ff'); clipCard(g);
  g.fillStyle = '#c99a6a'; g.fillRect(16, 760, 560, 60); g.strokeRect(16, 760, 560, 60);
  guy(g, 210, 770, 1.05, { shirt: '#e0453a', hat: 'cap', capCol: '#2f6fb2', arms: [2.3, -2.3], mood: 'sad' });
  handheld(g, 215, 655, 0.42, t);
  g.fillStyle = '#7fd0ff'; g.lineWidth = 4; for (const [dx, k] of [[-90, 0], [80, 0.5]]) { const yy = 420 + ((t * 0.8 + k) % 1) * 40; g.beginPath(); g.moveTo(210 + dx, yy - 16); g.quadraticCurveTo(210 + dx + 12, yy + 4, 210 + dx, yy + 8); g.quadraticCurveTo(210 + dx - 12, yy + 4, 210 + dx, yy - 16); g.fill(); g.stroke(); }
  g.save(); g.translate(440, 560); g.lineWidth = 9; g.fillStyle = '#5a5a6a'; g.beginPath(); g.roundRect(-70, -110, 140, 120, 12); g.fill(); g.stroke(); g.fillStyle = '#d9e4ee'; g.beginPath(); g.roundRect(-58, -98, 116, 84, 6); g.fill();
  g.fillStyle = '#5a5a6a'; g.fillRect(-90, 10, 180, 20); g.strokeRect(-90, 10, 180, 20); g.lineWidth = 6; g.strokeStyle = '#a8323a'; g.beginPath(); g.moveTo(-24, -80); g.lineTo(24, -32); g.moveTo(24, -80); g.lineTo(-24, -32); g.stroke(); g.restore();
  txt(g, 'SEM SINAL', 440, 620, 34, '#a8323a');
  endCard(g); g.restore(); };
// pista 2: criança de hoje caçando o monstrinho com o celular na rua
export const modernKid = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#7fc7ff', '#dff2ff'); clipCard(g);
  g.fillStyle = '#9aa0b0'; g.fillRect(16, 740, 560, 80); g.strokeRect(16, 740, 560, 80); g.fillStyle = '#ffd23f'; for (let k = 0; k < 5; k++) g.fillRect(30 + k * 120, 776, 60, 10);
  guy(g, 180, 760, 1.0, { shirt: '#7b3fe4', hat: 'cap', capCol: '#1f9d55', arms: [0.4, -2.0], mood: 'happy' });
  g.save(); g.translate(290, 470); g.rotate(0.15); g.fillStyle = K; g.beginPath(); g.roundRect(-40, -70, 80, 140, 14); g.fill(); g.fillStyle = '#a8e0ff'; g.beginPath(); g.roundRect(-32, -58, 64, 112, 8); g.fill(); mon(g, 0, 40, 0.32, t); g.restore();
  mon(g, 440, 700, 0.9, t + 1);
  for (let k = 0; k < 6; k++) { const a = k * 1.05 + t * 2, r = 110 + 10 * Math.sin(t * 5 + k); g.fillStyle = '#ffd23f'; g.save(); g.translate(440 + Math.cos(a) * r, 620 + Math.sin(a) * r * 0.6); g.rotate(a); g.fillRect(-8, -8, 16, 16); g.strokeStyle = K; g.lineWidth = 4; g.strokeRect(-8, -8, 16, 16); g.restore(); }
  endCard(g); g.restore(); };
// piada PM #18: criança de 1996 ligando pro primo no telefone de fio pra pedir dica
export const primo = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffb3c7', '#fff0f4'); clipCard(g);
  g.fillStyle = '#c99a6a'; g.fillRect(16, 760, 560, 60); g.strokeRect(16, 760, 560, 60);
  g.fillStyle = '#8a5a34'; g.fillRect(380, 620, 170, 140); g.strokeRect(380, 620, 170, 140);
  g.save(); g.translate(465, 590); g.fillStyle = '#d8322f'; g.beginPath(); g.roundRect(-60, -30, 120, 60, 14); g.fill(); g.lineWidth = 8; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 20, 0, 7); g.fill(); g.stroke(); g.restore();
  g.lineWidth = 5; g.beginPath(); g.moveTo(420, 600); for (let k = 0; k <= 10; k++) g.lineTo(420 - k * 14, 560 - k * 10 + (k % 2 ? 10 : -10)); g.stroke();
  guy(g, 220, 770, 1.05, { shirt: '#2f6fb2', hat: 'cap', capCol: '#ffd23f', arms: [0.9, -2.6], mood: 'happy' });
  g.save(); g.translate(290, 430); g.rotate(-0.4); g.fillStyle = '#d8322f'; g.lineWidth = 8; g.beginPath(); g.roundRect(-18, -50, 36, 100, 14); g.fill(); g.stroke(); g.restore();
  handheld(g, 120, 640, 0.42, t);
  bubble(g, 296, 225, 500, 130, 'ALÔ, PRIMO?\nCOMO PASSA DE FASE?', 32, -1);
  endCard(g); g.restore(); };
// manda PM #18: noivo jogando no celular no altar, noiva brava, monstrinho no bolo
export const wedding = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#f5e6ff', '#fffaff'); clipCard(g);
  g.lineWidth = 10; g.strokeStyle = '#ffb3c7'; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(60 + k * 80, 150, 40, 0, Math.PI); g.stroke(); } g.strokeStyle = K;
  g.fillStyle = '#e8d6c0'; g.fillRect(16, 770, 560, 50); g.strokeRect(16, 770, 560, 50);
  guy(g, 170, 780, 1.0, { shirt: '#ffffff', skin: '#ffe0c0', hat: 'veil', arms: [1.4, -1.4], mood: 'angry' });
  guy(g, 400, 780, 1.0, { shirt: '#2a2a3a', hat: 'bow', arms: [0.3, -2.4], mood: 'happy' });
  g.save(); g.translate(470, 470); g.fillStyle = K; g.beginPath(); g.roundRect(-34, -60, 68, 120, 12); g.fill(); g.fillStyle = '#a8e0ff'; g.beginPath(); g.roundRect(-27, -50, 54, 96, 6); g.fill(); mon(g, 0, 34, 0.26, t); g.restore();
  mon(g, 300, 300 + 10 * Math.sin(t * 2), 0.6, t);
  if (Math.floor(t * 2) % 2 === 0) { g.save(); g.translate(170, 370); g.rotate(-0.1); txt(g, 'SÉRIO?!', 0, 0, 50, '#d8322f'); g.restore(); }
  endCard(g); g.restore(); };
// ---- peixinho dourado (VoM #6) ----
export const fish = (g, x, y, s = 1, t = 0, o = {}) => { g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 9;
  const w = Math.sin(t * 8) * 0.35;
  g.fillStyle = '#ff8a1f'; g.save(); g.translate(-70, 0); g.rotate(w); g.beginPath(); g.moveTo(10, 0); g.lineTo(-60, -50); g.quadraticCurveTo(-40, 0, -60, 50); g.closePath(); g.fill(); g.stroke(); g.restore();
  g.beginPath(); g.moveTo(-10, -50); g.quadraticCurveTo(10, -95, 40, -52); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, 0, 85, 56, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffc46a'; g.beginPath(); g.ellipse(10, 18, 50, 22, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(42, -14, 20, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(48, -12, 9, 0, 7); g.fill();
  if (o.specs) { g.lineWidth = 5; g.beginPath(); g.arc(42, -14, 26, 0, 7); g.stroke(); }
  g.lineWidth = 6; g.beginPath(); if (o.mood === 'o') { g.arc(76, 12, 8, 0, 7); } else g.arc(68, 8, 12, 0.3, Math.PI - 0.6); g.stroke();
  g.restore(); };
const bowl = (g, cx, cy, r) => { g.save(); g.lineWidth = 12; g.strokeStyle = K; g.fillStyle = 'rgba(160,220,255,0.55)'; g.beginPath(); g.arc(cx, cy, r, -Math.PI * 0.32, Math.PI * 1.32); g.fill(); g.stroke();
  g.fillStyle = '#6fcf4a'; for (const dx of [-r * 0.5, -r * 0.3]) { g.beginPath(); g.moveTo(cx + dx, cy + r * 0.9); g.quadraticCurveTo(cx + dx - 30, cy + r * 0.4, cx + dx + 10, cy + r * 0.1); g.quadraticCurveTo(cx + dx + 10, cy + r * 0.5, cx + dx + 20, cy + r * 0.9); g.fill(); g.lineWidth = 6; g.stroke(); }
  g.restore(); };
const postit = (g, x, y, rot, s, col = '#fff07a') => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; g.strokeStyle = K; g.lineWidth = 6; g.fillRect(-70, -50, 140, 100); g.strokeRect(-70, -50, 140, 100);
  s.split('\n').forEach((l, i, a) => txt(g, l, 0, (i - (a.length - 1) / 2) * 30, 24, K)); g.restore(); };
// GANCHO VoM #6: aquário cheio de post-its de lembrete, peixe dando voltas
export const bowlHook = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffe6a6', '#fff8e8'); clipCard(g);
  g.fillStyle = '#b07a4a'; g.fillRect(16, 770, 560, 50); g.strokeRect(16, 770, 560, 50);
  bowl(g, 296, 590, 185);
  const a = t * 1.2, fx = 296 + Math.cos(a) * 95, fy = 600 + Math.sin(a) * 45; fish(g, fx, fy, 0.75, t, { dir: Math.sin(a) > 0 ? -1 : 1 });
  for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; g.strokeStyle = K; g.lineWidth = 4; g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(250 + k * 50, 700 - u * 260, 8 + k * 2, 0, 7); g.fill(); g.stroke(); }
  postit(g, 120, 470, -0.2, 'VOCÊ É\nUM PEIXE');
  postit(g, 470, 500, 0.18, 'NOME:\nDOURADO', '#a8f0c0');
  postit(g, 430, 690, -0.1, 'NÃO\nESQUECE!', '#ffb3c7');
  endCard(g); g.restore(); };
// pista 1: dá a volta e diz "OI! PRAZER!" de novo
export const lap = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#8fd0f5', '#e8f6ff'); clipCard(g);
  g.fillStyle = '#b07a4a'; g.fillRect(16, 770, 560, 50); g.strokeRect(16, 770, 560, 50);
  bowl(g, 296, 590, 185);
  const a = t * 1.6, fx = 296 + Math.cos(a) * 100, fy = 600 + Math.sin(a) * 50; fish(g, fx, fy, 0.75, t, { dir: Math.sin(a) > 0 ? -1 : 1 });
  fish(g, 380, 640, 0.45, t + 2, { dir: -1, mood: 'o' });
  if (Math.cos(a) < -0.3) bubble(g, 220, 300, 300, 100, 'OI! PRAZER!', 40, 1);
  txt(g, 'VOLTA Nº ' + (1 + Math.floor(a / 6.283 + 0.5)), 296, 800, 30, '#fff');
  endCard(g); g.restore(); };
// pista 2: hora da ração — mão joga ração e o peixe vem correndo
export const racao = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#8fd0f5', '#e8f6ff'); clipCard(g);
  g.fillStyle = 'rgba(80,170,230,0.5)'; g.fillRect(16, 430, 560, 390); g.lineWidth = 8; g.beginPath(); for (let x = 16; x <= 576; x += 20) g.lineTo(x, 430 + 6 * Math.sin(x * 0.05 + t * 4)); g.stroke();
  g.save(); g.translate(330, 230); g.rotate(0.3); g.fillStyle = '#ffe0c0'; g.lineWidth = 10; g.beginPath(); g.roundRect(-40, -140, 80, 160, 30); g.fill(); g.stroke(); g.restore();
  g.fillStyle = '#a0522d'; g.lineWidth = 4; for (let k = 0; k < 7; k++) { const u = (t * 0.7 + k / 7) % 1; g.beginPath(); g.arc(300 + (k % 3) * 18 - 18, 300 + u * 160, 8, 0, 7); g.fill(); g.stroke(); }
  const u = (t * 0.6) % 1, fx = 520 - u * 260; fish(g, fx, 520 - u * 50, 0.85, t * 2, { dir: -1, mood: 'o' });
  g.strokeStyle = '#fff'; g.lineWidth = 8; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(fx + 110, 490 - u * 50 + k * 30); g.lineTo(fx + 180, 490 - u * 50 + k * 30); g.stroke(); }
  txt(g, 'HORA DA RAÇÃO!', 296, 760, 42, '#1a1030');
  endCard(g); g.restore(); };
// virada: peixe aperta a alavanca e cai comida; calendário passando meses (m = 0..3)
export const lever = (p, t = 0, m = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#c9f0d8', '#f0fff5'); clipCard(g);
  g.fillStyle = 'rgba(80,170,230,0.45)'; g.fillRect(16, 470, 560, 350);
  const push = Math.max(0, Math.sin(t * 3)), lx = 300;
  g.fillStyle = '#9aa0b0'; g.lineWidth = 10; g.fillRect(lx - 30, 470, 60, 40); g.strokeRect(lx - 30, 470, 60, 40);
  g.save(); g.translate(lx, 510); g.rotate(-0.3 + push * 0.5); g.lineWidth = 12; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 120); g.stroke(); g.fillStyle = '#d8322f'; g.beginPath(); g.arc(0, 130, 20, 0, 7); g.fill(); g.lineWidth = 8; g.stroke(); g.restore();
  fish(g, lx - 170 + push * 60, 650, 0.85, t * 2, { dir: 1 });
  if (push > 0.6) { g.fillStyle = '#a0522d'; g.lineWidth = 4; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(lx + 50 + k * 16, 520 + (push - 0.6) * 300 + k * 10, 8, 0, 7); g.fill(); g.stroke(); } }
  g.save(); g.translate(470, 290); g.rotate(0.06); g.fillStyle = '#fff'; g.lineWidth = 8; g.fillRect(-80, -90, 160, 170); g.strokeRect(-80, -90, 160, 170); g.fillStyle = '#d8322f'; g.fillRect(-80, -90, 160, 42); g.strokeRect(-80, -90, 160, 42);
  txt(g, m <= 1 ? 'MÊS' : 'MESES', 0, -68, 26, '#fff'); txt(g, String(Math.max(1, m)), 0, 10, 80, K); g.restore();
  txt(g, 'AINDA LEMBRA!', 215, 300, 36, '#1f9d55');
  endCard(g); g.restore(); };
// piada VoM #6: o tio que deve dinheiro "esqueceu"; o peixe de óculos com a anotação
export const tio = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffd9a8', '#fff3e0'); clipCard(g);
  g.fillStyle = '#b07a4a'; g.fillRect(16, 770, 560, 50); g.strokeRect(16, 770, 560, 50);
  guy(g, 190, 780, 1.05, { shirt: '#1f9d55', stache: true, arms: [0.9 + 0.1 * Math.sin(t * 3), -0.9], mood: 'whistle' });
  g.fillStyle = '#fff'; g.lineWidth = 6; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(190 + sx * 40, 650); g.lineTo(190 + sx * 62, 690); g.lineTo(190 + sx * 30, 690); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = K; for (let k = 0; k < 2; k++) { const u = (t * 0.6 + k / 2) % 1; g.globalAlpha = 1 - u; txt(g, '♪', 270 + u * 50, 410 - u * 80, 40, K); } g.globalAlpha = 1;
  bubble(g, 250, 250, 380, 100, 'QUE DINHEIRO?', 36, 1);
  g.save(); g.lineWidth = 10; g.fillStyle = 'rgba(160,220,255,0.55)'; g.beginPath(); g.arc(450, 680, 95, 0, 7); g.fill(); g.stroke(); g.restore();
  fish(g, 440, 690, 0.55, t, { dir: -1, specs: true });
  postit(g, 455, 500, 0.12, 'TIO:\nR$ 50', '#fff07a');
  endCard(g); g.restore(); };
// manda VoM #6: amigo na cozinha, geladeira aberta, "O QUE EU VIM FAZER AQUI?"
export const cozinha = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#e6f2f8', '#ffffff'); clipCard(g);
  g.fillStyle = '#d9e4ee'; g.fillRect(16, 760, 560, 60); g.lineWidth = 4; for (let x = 16; x < 576; x += 70) { g.beginPath(); g.moveTo(x, 760); g.lineTo(x, 820); g.stroke(); } g.lineWidth = 12;
  g.fillStyle = '#f5f8fb'; g.fillRect(360, 320, 190, 440); g.strokeRect(360, 320, 190, 440); g.fillStyle = '#fff8c0'; g.fillRect(372, 332, 166, 416);
  g.lineWidth = 6; for (const y of [470, 600]) { g.beginPath(); g.moveTo(372, y); g.lineTo(538, y); g.stroke(); }
  g.fillStyle = '#d8322f'; g.beginPath(); g.roundRect(390, 420, 40, 50, 6); g.fill(); g.stroke(); g.fillStyle = '#6fcf4a'; g.beginPath(); g.arc(480, 575, 22, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 12; g.fillStyle = '#e8eef3'; g.beginPath(); g.moveTo(550, 320); g.lineTo(590, 350); g.lineTo(590, 740); g.lineTo(550, 760); g.closePath(); g.fill(); g.stroke();
  guy(g, 200, 780, 1.05, { shirt: '#e0453a', arms: [0.3, -2.4 + 0.15 * Math.sin(t * 3)], mood: 'shock' });
  bubble(g, 230, 260, 400, 130, 'O QUE EU VIM\nFAZER AQUI?', 38, 1);
  endCard(g); g.restore(); };
// ---- PM #19 Capitão América x EUA na guerra (motor/capitao) — herói ORIGINAL, nunca desenhar personagem de marca ----
// estouro de quadrinho "POW!" (t = pulsar)
export const pow = (g, x, y, s = 1, t = 0, word = 'POW!') => { g.save(); g.translate(x, y); const k = 1 + 0.06 * Math.sin(t * 9); g.scale(s * k, s * k); g.rotate(-0.08); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 10;
  g.fillStyle = '#ffd23f'; g.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? 95 : 150; g.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ff6a3a'; g.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12 + 0.13, r = i % 2 ? 60 : 92; g.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r); } g.closePath(); g.fill();
  txt(g, word, 0, 8, 64, '#fff'); g.restore(); };
// herói ORIGINAL de palito: macacão verde, capa laranja, máscara, raio no peito (o = {mood, arms})
export const hero = (g, x, y, s = 1, t = 0, o = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 12;
  const fl = Math.sin(t * 6) * 14; g.fillStyle = '#ff8a1f'; g.beginPath(); g.moveTo(-38, -225); g.lineTo(38, -225); g.lineTo(70 + fl, -40); g.lineTo(-90 + fl, -50); g.closePath(); g.fill(); g.stroke(); g.restore();
  guy(g, x, y, s, { shirt: '#1f9d55', arms: o.arms || [2.6, -0.4], mood: o.mood || 'happy' });
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = K;
  g.fillStyle = '#ffd23f'; g.lineWidth = 5; g.beginPath(); g.moveTo(6, -215); g.lineTo(-14, -170); g.lineTo(2, -170); g.lineTo(-8, -130); g.lineTo(16, -180); g.lineTo(0, -180); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#1f9d55'; g.lineWidth = 6; g.beginPath(); g.roundRect(-52, -316, 104, 34, 14); g.fill(); g.stroke();
  for (const ex of [-20, 20]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, -300, 11, 0, 7); g.fill(); g.fillStyle = K; g.beginPath(); g.arc(ex + 2, -300, 6, 0, 7); g.fill(); }
  g.restore(); };
// gibi genérico (capa com POW! e herói original), sem nome de marca
export const comic = (g, x, y, s = 1, t = 0, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.strokeStyle = K; g.lineWidth = 9;
  g.fillStyle = '#fff4d6'; g.beginPath(); g.roundRect(-110, -150, 220, 300, 10); g.fill(); g.stroke();
  g.fillStyle = '#d8322f'; g.fillRect(-110, -150, 220, 56); g.strokeRect(-110, -150, 220, 56); txt(g, 'GIBI', 0, -120, 40, '#fff');
  pow(g, 30, 10, 0.45, t); hero(g, -40, 140, 0.32, t, { arms: [2.8, -1.6] }); g.restore(); };
// GANCHO: plateia no cinema (pipoca, óculos 3D) vendo o herói dar um POW! na tela
export const capHook = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#2a1f4a', '#46356e'); clipCard(g);
  g.fillStyle = '#9fd6ff'; g.beginPath(); g.roundRect(56, 160, 480, 330, 18); g.fill(); g.stroke();
  for (let k = 0; k < 8; k++) { const a = k * 0.785 + t * 0.6; g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 18; g.beginPath(); g.moveTo(330 + Math.cos(a) * 60, 320 + Math.sin(a) * 50); g.lineTo(330 + Math.cos(a) * 260, 320 + Math.sin(a) * 200); g.stroke(); }
  g.save(); g.beginPath(); g.roundRect(56, 160, 480, 330, 18); g.clip(); hero(g, 170, 480, 0.85, t, { arms: [2.9, -1.57 - 0.25 * Math.sin(t * 9)] }); pow(g, 390, 300, 0.8, t); g.restore();
  g.strokeStyle = K; g.lineWidth = 12; g.beginPath(); g.roundRect(56, 160, 480, 330, 18); g.stroke();
  const seat = (sx, sy, sh, jump) => { const yy = sy - Math.abs(Math.sin(t * 7 + sx)) * jump; g.fillStyle = sh; g.lineWidth = 10; g.beginPath(); g.roundRect(sx - 46, yy - 20, 92, 140, 28); g.fill(); g.stroke();
    g.fillStyle = '#ffe0c0'; g.beginPath(); g.arc(sx, yy - 60, 46, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#d8322f'; g.beginPath(); g.rect(sx - 40, yy - 74, 36, 24); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = '#2f9be8'; g.beginPath(); g.rect(sx + 4, yy - 74, 36, 24); g.fill(); g.stroke();
    g.lineWidth = 6; g.fillStyle = '#c0304a'; g.beginPath(); g.ellipse(sx, yy - 32, 14, 10, 0, 0, 7); g.fill(); g.stroke(); };
  seat(140, 640, '#e0453a', 20); seat(300, 650, '#2f6fb2', 30); seat(460, 640, '#ffd23f', 20);
  g.save(); g.translate(330, 760); g.fillStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.moveTo(-50, -60); g.lineTo(50, -60); g.lineTo(36, 60); g.lineTo(-36, 60); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d8322f'; for (const xx of [-34, -4, 26]) g.fillRect(xx, -56, 12, 112);
  g.fillStyle = '#fff6c0'; g.lineWidth = 5; for (let k = 0; k < 7; k++) { const px = -46 + k * 15, py = -66 - (k % 2) * 12 - Math.abs(Math.sin(t * 5 + k)) * 30 * (k % 3 === 0); g.beginPath(); g.arc(px, py, 13, 0, 7); g.fill(); g.stroke(); } g.restore();
  endCard(g); g.restore(); };
// pista 1: soldado batendo continência, e o herói "chegando depois" (seta 1º GUERRA → 2º HERÓI)
export const capSoldier = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#c9d9a0', '#f1f6dc'); clipCard(g);
  g.fillStyle = '#9a8a5a'; g.fillRect(16, 760, 560, 60); g.strokeRect(16, 760, 560, 60);
  g.fillStyle = '#6f7d3a'; g.lineWidth = 10; g.beginPath(); g.moveTo(40, 760); g.lineTo(130, 600); g.lineTo(220, 760); g.closePath(); g.fill(); g.stroke();
  guy(g, 200, 770, 1.0, { shirt: '#5f7d3a', arms: [0.2, -2.7], mood: 'happy' });
  g.fillStyle = '#5f7d3a'; g.lineWidth = 9; g.beginPath(); g.arc(200, -315 + 770, 62, Math.PI, 0); g.lineTo(272, 770 - 312); g.lineTo(128, 770 - 312); g.closePath(); g.fill(); g.stroke();
  const hx = 640 - ((t * 60) % 1) * 0 - Math.min(t * 40, 200); hero(g, Math.max(430, 640 - t * 60), 770, 0.9, t, { arms: [2.6, -0.5] });
  g.save(); g.fillStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.roundRect(60, 170, 470, 150, 24); g.fill(); g.stroke();
  txt(g, '1º A GUERRA', 295, 215, 44, '#5f7d3a'); txt(g, '2º O HERÓI?', 295, 280, 44, '#1f9d55'); g.restore();
  endCard(g); g.restore(); };
// pista 2: desenhista suando na prancheta com um "POW!" desenhado; balão "PODE ISSO?"
export const capDesk = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffe0a0', '#fff8e6'); clipCard(g);
  g.fillStyle = '#c99a6a'; g.fillRect(16, 760, 560, 60); g.strokeRect(16, 760, 560, 60);
  g.save(); g.translate(400, 560); g.rotate(-0.12); g.fillStyle = '#8a5a34'; g.lineWidth = 10; g.fillRect(-150, -110, 300, 220); g.strokeRect(-150, -110, 300, 220);
  g.fillStyle = '#fff'; g.fillRect(-130, -92, 260, 184); g.strokeRect(-130, -92, 260, 184); pow(g, 0, 0, 0.62, t); g.restore();
  g.strokeStyle = K; g.lineWidth = 10; g.beginPath(); g.moveTo(320, 670); g.lineTo(300, 760); g.moveTo(480, 650); g.lineTo(500, 760); g.stroke();
  guy(g, 170, 770, 1.0, { shirt: '#7b3fe4', arms: [0.3, -1.9 + 0.15 * Math.sin(t * 12)], mood: 'shock', specs: true });
  g.save(); g.translate(300, 470 + 6 * Math.sin(t * 12)); g.rotate(0.6); g.fillStyle = '#ffd23f'; g.lineWidth = 6; g.fillRect(-8, -50, 16, 90); g.strokeRect(-8, -50, 16, 90); g.restore();
  g.fillStyle = '#7fd0ff'; g.lineWidth = 4; for (const [dx, k] of [[-80, 0], [70, 0.5]]) { const yy = 410 + ((t * 0.8 + k) % 1) * 40; g.beginPath(); g.moveTo(170 + dx, yy - 16); g.quadraticCurveTo(170 + dx + 12, yy + 4, 170 + dx, yy + 8); g.quadraticCurveTo(170 + dx - 12, yy + 4, 170 + dx, yy - 16); g.fill(); g.stroke(); }
  bubble(g, 300, 225, 420, 110, 'PODE ISSO?', 44, -1);
  endCard(g); g.restore(); };
// piada: herói sozinho no campo vazio, grilo e "CHEGUEI CEDO?"
export const capEarly = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#8fd0f5', '#eaf7ff'); clipCard(g);
  g.fillStyle = '#7fb85a'; g.fillRect(16, 700, 560, 120); g.strokeRect(16, 700, 560, 120);
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 6; for (let k = 0; k < 3; k++) { const xx = 380 + ((t * 80 + k * 200) % 600) - 100; g.beginPath(); g.arc(xx, 640, 30, 0, 7); g.stroke(); }
  g.strokeStyle = K; hero(g, 220, 760, 1.05, t, { arms: [0.6, -0.6], mood: 'sad' });
  g.save(); g.translate(470, 730); g.fillStyle = '#3f8a2a'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 26, 12, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(10, -6); g.lineTo(40, -40); g.lineTo(46, 4); g.stroke(); g.restore();
  if (Math.floor(t * 3) % 2 === 0) txt(g, 'cri cri', 470, 670, 34, '#2a5a1a');
  bubble(g, 300, 225, 470, 120, 'CHEGUEI CEDO?', 48, -1);
  endCard(g); g.restore(); };
// manda: amigo de chapéu de festa sozinho com bolo e balões "CADÊ O ANIVERSARIANTE?"
export const capParty = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffd0e4', '#fff4f9'); clipCard(g);
  g.fillStyle = '#e8d6c0'; g.fillRect(16, 770, 560, 50); g.strokeRect(16, 770, 560, 50);
  for (const [bx, c, k] of [[90, '#e0453a', 0], [160, '#ffd23f', 1], [500, '#2f9be8', 2]]) { const by = 330 + 12 * Math.sin(t * 2 + k); g.lineWidth = 4; g.beginPath(); g.moveTo(bx, by + 50); g.lineTo(bx + 6, by + 200); g.stroke(); g.fillStyle = c; g.lineWidth = 8; g.beginPath(); g.ellipse(bx, by, 38, 48, 0, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#8a5a34'; g.lineWidth = 10; g.fillRect(330, 650, 220, 120); g.strokeRect(330, 650, 220, 120);
  g.fillStyle = '#ffb3c7'; g.beginPath(); g.roundRect(370, 580, 140, 70, 10); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(372, 582, 136, 18);
  g.lineWidth = 6; g.fillStyle = '#ffd23f'; g.fillRect(434, 540, 12, 40); g.strokeRect(434, 540, 12, 40); g.fillStyle = '#ff8a1f'; g.beginPath(); g.ellipse(440, 528 + Math.sin(t * 10) * 2, 9, 14, 0, 0, 7); g.fill();
  guy(g, 210, 780, 1.0, { shirt: '#2f6fb2', arms: [1.2, -1.2], mood: 'shock' });
  g.fillStyle = '#7b3fe4'; g.lineWidth = 7; g.beginPath(); g.moveTo(170, 780 - 340); g.lineTo(210, 780 - 440); g.lineTo(250, 780 - 340); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(210, 780 - 440, 12, 0, 7); g.fill(); g.stroke();
  g.save(); g.translate(500, 440); g.fillStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 48, 0, 7); g.fill(); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -32); g.moveTo(0, 0); g.lineTo(26 * Math.cos(t), 26 * Math.sin(t)); g.stroke(); g.restore();
  bubble(g, 296, 225, 520, 130, 'CADÊ O\nANIVERSARIANTE?', 40, -1);
  endCard(g); g.restore(); };
// ===== Rainha x Marilyn (21/12) — bonecos genéricos, sem foto nem marca =====
const curls = (g, col, r = 19, n = 9, R = 54, from = Math.PI * 1.05, to = Math.PI * 1.95, cy = -295) => { g.save(); g.fillStyle = col; g.strokeStyle = K; g.lineWidth = 5;
  for (let i = 0; i < n; i++) { const a = from + (to - from) * i / (n - 1); g.beginPath(); g.arc(Math.cos(a) * R, cy + Math.sin(a) * R, r, 0, 7); g.fill(); g.stroke(); } g.restore(); };
const skirt = (g, col, w = 95, flare = 0, top = -150, bot = -25) => { g.save(); g.fillStyle = col; g.strokeStyle = K; g.lineWidth = 9; g.beginPath(); g.moveTo(-38, top);
  g.lineTo(-w - flare, bot - flare * 1.3); for (let k = 0; k <= 6; k++) { const xx = -w - flare + (2 * (w + flare)) * k / 6; g.lineTo(xx, bot - flare * 1.3 + (k % 2 ? 14 : -4) * (flare > 0 ? 1 : 0.3)); } g.lineTo(38, top); g.closePath(); g.fill(); g.stroke(); g.restore(); };
const crownD = (g, y = -350, s = 1, col = '#ffd23f') => { g.save(); g.translate(0, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = K; g.lineWidth = 6; g.beginPath();
  g.moveTo(-40, 14); g.lineTo(-44, -26); g.lineTo(-22, -6); g.lineTo(0, -34); g.lineTo(22, -6); g.lineTo(44, -26); g.lineTo(40, 14); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e0453a'; g.beginPath(); g.arc(0, 2, 7, 0, 7); g.fill(); g.stroke(); g.restore(); };
// rainha: o.old = velhinha (cabelo branco, casaco azul, bolsa); senão jovem (cabelo castanho, vestido de baile)
export const queenF = (g, x, y, s = 1, t = 0, o = {}) => { const old = o.old !== false;
  g.save(); g.translate(x, y); g.scale(s, s); if (!old) skirt(g, '#f3a6c8', 105, 0, -160, -8); g.restore();
  guy(g, x, y, s, { shirt: old ? '#6fa8dc' : '#f3a6c8', arms: o.arms || [0.5, -0.5], mood: o.mood || 'happy' });
  g.save(); g.translate(x, y); g.scale(s, s);
  curls(g, old ? '#f2f2f2' : '#6a3f22', 19, 9); crownD(g, -352, old ? 0.9 : 0.7, old ? '#ffd23f' : '#e8e8f0');
  g.fillStyle = '#fff'; g.strokeStyle = K; g.lineWidth = 3; for (let k = -3; k <= 3; k++) { g.beginPath(); g.arc(k * 11, -228 + Math.abs(k) * -2, 6, 0, 7); g.fill(); g.stroke(); }
  if (old) { g.lineWidth = 3; g.strokeStyle = 'rgba(26,16,48,0.5)'; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 38, -306); g.lineTo(sx * 46, -300); g.moveTo(sx * 38, -296); g.lineTo(sx * 46, -294); g.stroke(); } }
  g.restore(); };
// estrela loira de cinema (genérica): cachos loiros, vestido branco, batom; o.flare = vestido voando
export const divaF = (g, x, y, s = 1, t = 0, o = {}) => { const fl = o.flare || 0;
  guy(g, x, y, s, { shirt: o.col || '#ffffff', arms: o.arms || [0.9, -0.9], mood: o.mood || 'happy' });
  g.save(); g.translate(x, y); g.scale(s, s); skirt(g, o.col || '#ffffff', 85, fl, -150, -35);
  curls(g, '#ffe066', 22, 9, 54); curls(g, '#ffe066', 18, 2, 60, Math.PI * 0.95, Math.PI * 0.05 + Math.PI * 2, -268);
  g.fillStyle = K; g.beginPath(); g.arc(22, -280, 3.5, 0, 7); g.fill(); g.restore(); };
const sparkle = (g, x, y, r, t) => { const k = 0.6 + 0.4 * Math.sin(t * 8 + x); g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#fff6a0'; g.strokeStyle = K; g.lineWidth = 4; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.35 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke(); g.restore(); };
const teacup = (g, x, y, s = 1, t = 0) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = K; g.lineWidth = 7; g.fillStyle = '#fff';
  g.beginPath(); g.ellipse(0, 26, 48, 10, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-32, -20); g.lineTo(32, -20); g.lineTo(24, 20); g.lineTo(-24, 20); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.arc(38, -2, 12, -1.3, 1.3); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 6;
  for (const dx of [-12, 10]) { g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(dx + 8 * Math.sin(t * 4 + k + dx), -30 - k * 12); g.stroke(); } g.restore(); };
// GANCHO: rainha velhinha com chá (esq.) e estrela loira com microfone e flashes (dir.), "?" pulando no meio
export const qmHook = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#c9b8f0', '#f3eeff'); clipCard(g);
  g.fillStyle = '#7b3fe4'; g.fillRect(296, 120, 280, 700); g.fillStyle = '#e0453a'; g.fillRect(16, 760, 560, 60); g.strokeRect(16, 760, 560, 60);
  for (let k = 0; k < 4; k++) sparkle(g, 340 + (k * 67) % 220, 300 + (k * 131) % 300, 26, t + k);
  queenF(g, 160, 770, 0.95, t, { old: true, arms: [0.4, -1.9 + 0.1 * Math.sin(t * 5)] }); teacup(g, 245, 520 + 6 * Math.sin(t * 5), 0.8, t);
  divaF(g, 430, 770, 0.95, t, { arms: [0.9, -2.6 + 0.15 * Math.sin(t * 6)], flare: 8 + 8 * Math.sin(t * 6) });
  g.save(); g.translate(480, 395 + 4 * Math.sin(t * 6)); g.fillStyle = '#333'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.stroke(); g.fillRect(-6, 16, 12, 50); g.strokeRect(-6, 16, 12, 50); g.restore();
  const j = Math.abs(Math.sin(t * 5)) * 30; txt(g, '?', 296, 330 - j, 130, '#ffd23f'); g.lineWidth = 6; g.strokeStyle = K; g.font = 'bold 130px DejaVu Sans, sans-serif'; g.strokeText('?', 296, 330 - j);
  endCard(g); g.restore(); };
// pista 1: rainha velhinha tomando chá, relógio e cachorrinho abanando o rabo
export const qmTea = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffe0b0', '#fff8ec'); clipCard(g);
  g.fillStyle = '#b07a4a'; g.fillRect(16, 760, 560, 60); g.strokeRect(16, 760, 560, 60);
  g.save(); g.translate(470, 330); g.fillStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 60, 0, 7); g.fill(); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -40); g.moveTo(0, 0); g.lineTo(34, 0); g.stroke(); txt(g, '5', 0, 42, 26); g.restore();
  g.fillStyle = '#8a5a34'; g.lineWidth = 10; g.fillRect(330, 610, 200, 24); g.strokeRect(330, 610, 200, 24); g.beginPath(); g.moveTo(350, 634); g.lineTo(350, 760); g.moveTo(510, 634); g.lineTo(510, 760); g.stroke();
  g.fillStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.ellipse(470, 580, 40, 30, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(510, 570); g.lineTo(545, 545); g.stroke();
  queenF(g, 200, 770, 1.05, t, { old: true, arms: [0.3, -1.5 + 0.35 * Math.sin(t * 3)] });
  teacup(g, 200 + 34 + Math.sin(-1.5 + 0.35 * Math.sin(t * 3)) * 115, 770 - 225 * 1.05 + Math.cos(-1.5 + 0.35 * Math.sin(t * 3)) * 115 - 30, 0.75, t);
  g.save(); g.translate(395, 735); g.fillStyle = '#e8a35a'; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, 48, 24, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.arc(-50, -18, 22, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-60, -36); g.lineTo(-66, -58); g.lineTo(-48, -40); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = K; g.beginPath(); g.arc(-56, -20, 4, 0, 7); g.fill(); const w = Math.sin(t * 14) * 0.6; g.lineWidth = 8; g.beginPath(); g.moveTo(46, -6); g.lineTo(46 + 30 * Math.cos(-0.8 + w), -6 + 30 * Math.sin(-0.8 + w)); g.stroke(); g.restore();
  bubble(g, 300, 225, 400, 110, 'CHÁ DAS 5!', 46, -1);
  endCard(g); g.restore(); };
// pista 2: estrela loira em cima da grade, vestido voando, flashes de fotógrafo
export const qmWind = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#2a2440', '#5a4a80'); clipCard(g);
  g.fillStyle = '#8a8a96'; g.fillRect(16, 760, 560, 60); g.strokeRect(16, 760, 560, 60);
  g.fillStyle = '#444'; g.lineWidth = 6; g.fillRect(200, 765, 200, 30); g.strokeRect(200, 765, 200, 30); for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(215 + k * 28, 765); g.lineTo(215 + k * 28, 795); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 5; for (let k = 0; k < 5; k++) { const yy = 760 - ((t * 300 + k * 80) % 400); g.beginPath(); g.moveTo(230 + k * 35, yy); g.quadraticCurveTo(240 + k * 35, yy - 20, 230 + k * 35, yy - 40); g.stroke(); }
  g.strokeStyle = K; divaF(g, 300, 770, 1.05, t, { arms: [2.2 + 0.1 * Math.sin(t * 7), -2.2 - 0.1 * Math.sin(t * 7)], flare: 26 + 14 * Math.sin(t * 9), mood: 'shock' });
  for (const [cx, cy, k] of [[80, 470, 0], [520, 520, 1], [95, 640, 2]]) { const on = Math.floor(t * 4 + k * 1.3) % 3 === 0;
    g.fillStyle = '#333'; g.lineWidth = 6; g.beginPath(); g.roundRect(cx - 34, cy - 22, 68, 44, 8); g.fill(); g.stroke(); g.fillStyle = '#9fd6ff'; g.beginPath(); g.arc(cx, cy, 13, 0, 7); g.fill(); g.stroke();
    if (on) { sparkle(g, cx, cy - 40, 50, 0); txt(g, 'FLASH!', cx + (cx < 300 ? 40 : -40), cy - 95, 30, '#fff'); } }
  bubble(g, 300, 225, 400, 110, 'QUE VENTO!', 46, -1);
  endCard(g); g.restore(); };
// virada 2: as duas jovens se conhecendo no tapete vermelho em Londres (1956)
export const qmMeet = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#4a3a7a', '#a08ad0'); clipCard(g);
  g.fillStyle = '#c8282b'; g.beginPath(); g.moveTo(200, 820); g.lineTo(260, 640); g.lineTo(340, 640); g.lineTo(400, 820); g.closePath(); g.fill(); g.stroke();
  g.save(); g.translate(470, 330); g.lineWidth = 8; g.fillStyle = '#d8d0c0'; g.fillRect(-14, -10, 28, 190); g.strokeRect(-14, -10, 28, 190); g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(0, -40, 46, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(0, -40); g.lineTo(0, -70); g.moveTo(0, -40); g.lineTo(22, -40); g.stroke(); g.restore();
  for (let k = 0; k < 5; k++) sparkle(g, 60 + k * 120, 300 + (k % 2) * 60, 22, t + k);
  const hs = Math.sin(t * 10) * 0.12;
  queenF(g, 190, 780, 0.98, t, { old: false, arms: [0.4, -1.45 + hs] });
  divaF(g, 410, 780, 0.98, t, { col: '#ffd86a', arms: [1.45 - hs, -0.5] });
  endCard(g); g.restore(); };
// manda: amiga diante de um bolo cheio de velas, mostrando placa "25" e escondendo o RG
export const qmAge = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffd0e4', '#fff4f9'); clipCard(g);
  g.fillStyle = '#e8d6c0'; g.fillRect(16, 770, 560, 50); g.strokeRect(16, 770, 560, 50);
  g.fillStyle = '#8a5a34'; g.lineWidth = 10; g.fillRect(320, 660, 240, 110); g.strokeRect(320, 660, 240, 110);
  g.fillStyle = '#ffb3c7'; g.beginPath(); g.roundRect(345, 590, 190, 70, 10); g.fill(); g.stroke();
  for (let k = 0; k < 11; k++) { const cx = 355 + k * 17, cy = 560 - (k % 3) * 8; g.fillStyle = ['#2f9be8', '#ffd23f', '#7fe08a'][k % 3]; g.lineWidth = 4; g.fillRect(cx - 4, cy, 9, 32); g.strokeRect(cx - 4, cy, 9, 32);
    g.fillStyle = '#ff8a1f'; g.beginPath(); g.ellipse(cx, cy - 10 + Math.sin(t * 12 + k) * 2, 6, 10, 0, 0, 7); g.fill(); }
  guy(g, 190, 780, 1.0, { shirt: '#e0453a', arms: [0.4, -2.5 + 0.1 * Math.sin(t * 6)], mood: 'whistle' });
  g.save(); g.translate(190, 780); curls(g, '#6a3f22', 18, 9); g.restore();
  g.save(); g.translate(190 + Math.sin(-2.5) * -110 + 34, 780 - 215 + Math.cos(-2.5) * 110 - 70); g.rotate(0.1 * Math.sin(t * 6)); g.fillStyle = '#fff'; g.lineWidth = 7; g.fillRect(-70, -50, 140, 100); g.strokeRect(-70, -50, 140, 100); txt(g, '25', 0, 4, 70, '#e0453a'); g.restore();
  bubble(g, 300, 225, 460, 110, '25 ANINHOS!', 46, -1);
  endCard(g); g.restore(); };

// ===== PM pão x Mickey (25/12): pão de forma e cinema antigo — SEM desenhar o personagem =====
export const loaf = (g, x, y, s = 1, o = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 10;
  g.fillStyle = '#c98a3e'; g.beginPath(); g.moveTo(-120, 0); g.lineTo(-120, -90); g.quadraticCurveTo(-120, -150, -60, -150); g.lineTo(60, -150); g.quadraticCurveTo(120, -150, 120, -90); g.lineTo(120, 0); g.closePath(); g.fill(); g.stroke();
  if (o.sliced) { g.lineWidth = 6; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 40, -148); g.lineTo(k * 40, 0); g.stroke(); } g.lineWidth = 10; }
  if (o.face !== false) { g.fillStyle = K; const sh = o.mood === 'shock'; for (const ex of [-34, 34]) { g.beginPath(); g.arc(ex, -90, sh ? 11 : 8, 0, 7); g.fill(); }
    g.lineWidth = 6; if (sh) { g.fillStyle = '#c0304a'; g.beginPath(); g.ellipse(0, -55, 13, 17, 0, 0, 7); g.fill(); g.stroke(); } else { g.fillStyle = '#c0304a'; g.beginPath(); g.arc(0, -62, 18, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#ff9a8a'; for (const ex of [-62, 62]) { g.beginPath(); g.ellipse(ex, -70, 12, 7, 0, 0, 7); g.fill(); } }
  g.restore(); };
const slice = (g, x, y, s = 1, w = 1, rot = 0, wedge = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 8;
  g.fillStyle = '#c98a3e'; g.beginPath(); g.moveTo(-60 * w, 50); g.lineTo(-60 * w - wedge, -30); g.quadraticCurveTo(-60 * w - wedge, -70, -25, -70); g.lineTo(25, -70); g.quadraticCurveTo(60 * w, -70, 60 * w, -30); g.lineTo(60 * w, 50); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fbe6b8'; g.beginPath(); g.moveTo(-46 * w, 38); g.lineTo(-46 * w - wedge * 0.8, -28); g.quadraticCurveTo(-46 * w - wedge * 0.8, -56, -20, -56); g.lineTo(20, -56); g.quadraticCurveTo(46 * w, -56, 46 * w, -28); g.lineTo(46 * w, 38); g.closePath(); g.fill();
  g.restore(); };
const thinSlab = (g, x, y, h, wd, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = K; g.lineWidth = 7; g.fillStyle = '#fbe6b8'; g.beginPath(); g.roundRect(-wd / 2, -h / 2, wd, h, 8); g.fill(); g.stroke();
  g.fillStyle = '#c98a3e'; g.fillRect(-wd / 2, -h / 2, wd, 10); g.restore(); };
// telão de cinema antigo com cortina; notas musicais e barquinho a vapor GENÉRICO (sem personagem)
export const screen1928 = (g, x, y, s = 1, t = 0, q = false) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 10;
  g.fillStyle = '#f4f0e6'; g.beginPath(); g.rect(-150, -110, 300, 200); g.fill(); g.stroke();
  if (q) { txt(g, '?', 0, -10 - Math.abs(Math.sin(t * 5)) * 20, 150, '#7b3fe4'); }
  else { g.save(); g.beginPath(); g.rect(-150, -110, 300, 200); g.clip(); g.strokeStyle = '#555'; g.lineWidth = 5; g.beginPath(); for (let k = 0; k < 7; k++) { const xx = -150 + k * 50; g.moveTo(xx, 60); g.quadraticCurveTo(xx + 12, 50 + 6 * Math.sin(t * 4 + k), xx + 25, 60); g.quadraticCurveTo(xx + 37, 70, xx + 50, 60); } g.stroke();
    const bx = -60 + ((t * 18) % 200) - 40; g.fillStyle = '#666'; g.strokeStyle = K; g.lineWidth = 6; g.beginPath(); g.moveTo(bx - 50, 30); g.lineTo(bx + 50, 30); g.lineTo(bx + 35, 55); g.lineTo(bx - 35, 55); g.closePath(); g.fill(); g.stroke();
    g.fillRect(bx - 10, -10, 20, 40); g.strokeRect(bx - 10, -10, 20, 40); g.fillStyle = '#aaa'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(bx + 6 + k * 14, -24 - k * 16 - (t * 8 % 10), 9 + k * 3, 0, 7); g.fill(); } g.restore(); }
  g.fillStyle = '#c8282b'; g.lineWidth = 8; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 175, -130); g.lineTo(sx * 125, -130); g.quadraticCurveTo(sx * 150, -20, sx * 135, 110); g.lineTo(sx * 175, 110); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#a01e22'; g.fillRect(-180, -150, 360, 30); g.strokeRect(-180, -150, 360, 30);
  if (!q) for (let k = 0; k < 3; k++) { const yy = -40 - ((t * 25 + k * 40) % 120); txt(g, '♪', -100 + k * 100, yy, 44, '#1a1030'); }
  g.restore(); };
export const pmHook = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#2a1f5a', '#7b5fd0'); clipCard(g);
  g.fillStyle = '#e8c890'; g.fillRect(16, 740, 560, 80); g.strokeRect(16, 740, 560, 80);
  screen1928(g, 380, 420, 0.95, t, false);
  loaf(g, 170, 750, 0.95, { sliced: true, mood: 'shock' });
  for (let k = 0; k < 3; k++) { const j = Math.abs(Math.sin(t * 4 + k * 1.2)); slice(g, 90 + k * 70, 620 - j * 70, 0.5, 1, (k - 1) * 0.3 + Math.sin(t * 3 + k) * 0.2); }
  for (let k = 0; k < 4; k++) sparkle(g, 60 + k * 150, 220 + (k % 2) * 40, 22, t + k);
  const j = Math.abs(Math.sin(t * 5)) * 24; txt(g, '?', 300, 600 - j, 120, '#ffd23f'); g.lineWidth = 6; g.strokeStyle = K; g.font = 'bold 120px DejaVu Sans, sans-serif'; g.strokeText('?', 300, 600 - j);
  endCard(g); g.restore(); };
// pista 1: café da manhã do vovô com torradeira soltando fatias
export const pmBreak = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffe0b0', '#fff8ec'); clipCard(g);
  g.fillStyle = '#8a5a34'; g.lineWidth = 10; g.fillRect(250, 600, 320, 26); g.strokeRect(250, 600, 320, 26); g.beginPath(); g.moveTo(280, 626); g.lineTo(280, 820); g.moveTo(540, 626); g.lineTo(540, 820); g.stroke();
  g.fillStyle = '#c9ccd2'; g.beginPath(); g.roundRect(330, 490, 170, 110, 26); g.fill(); g.stroke(); g.fillStyle = K; g.fillRect(360, 488, 40, 10); g.fillRect(430, 488, 40, 10);
  const j = Math.max(0, Math.sin(t * 2.2)); slice(g, 380, 470 - j * 130, 0.45, 1, -0.2 * j); slice(g, 450, 470 - j * 150, 0.45, 1, 0.25 * j);
  guy(g, 160, 790, 1.0, { shirt: '#6a8a5a', stache: true, specs: true, arms: [0.4, -1.3 + 0.3 * Math.sin(t * 3)], mood: 'happy' });
  bubble(g, 300, 220, 470, 110, 'DESDE SEMPRE!', 42, -1);
  endCard(g); g.restore(); };
// pista 2: criança vidrada no tablet com desenho colorido
export const pmModern = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#8fd0f5', '#e8f6ff'); clipCard(g);
  g.fillStyle = '#7fb85a'; g.fillRect(16, 760, 560, 60); g.strokeRect(16, 760, 560, 60);
  g.fillStyle = '#e0453a'; g.lineWidth = 10; g.beginPath(); g.roundRect(60, 640, 300, 110, 30); g.fill(); g.stroke();
  guy(g, 200, 700, 0.95, { shirt: '#ffd23f', hat: 'cap', capCol: '#2f6fb2', arms: [-1.1, 1.1], mood: 'shock' });
  g.save(); g.translate(210, 470); g.rotate(-0.08); g.fillStyle = '#222'; g.lineWidth = 8; g.beginPath(); g.roundRect(-95, -65, 190, 130, 16); g.fill(); g.stroke();
  const cs = ['#ff5fa0', '#3fc1b0', '#ffd23f', '#7b3fe4']; for (let k = 0; k < 4; k++) { g.fillStyle = cs[k]; g.beginPath(); g.arc(-50 + k * 33, Math.sin(t * 6 + k) * 22, 16, 0, 7); g.fill(); } g.restore();
  for (let k = 0; k < 3; k++) { const yy = 400 - ((t * 30 + k * 50) % 150); sparkle(g, 330 + k * 40, yy, 20, t + k); }
  g.save(); g.translate(470, 520); g.fillStyle = '#ffd23f'; g.lineWidth = 8; for (let k = 0; k < 2; k++) { g.beginPath(); g.ellipse(0, 0, 70 - k * 30, 70 - k * 30, 0, 0, 7); if (!k) { g.fill(); g.stroke(); } }
  txt(g, 'HD', 0, 0, 52, K); g.restore();
  bubble(g, 300, 220, 420, 110, 'NOVIDADE!', 50, -1);
  endCard(g); g.restore(); };
// virada: calendário de 1928, julho (fatia) -> novembro (telão)
export const pmCal = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#fff0b0', '#fffaf0'); clipCard(g);
  g.fillStyle = '#e0453a'; g.fillRect(16, 120, 560, 130); g.lineWidth = 10; g.strokeRect(16, 120, 560, 130); txt(g, '1928', 296, 188, 96, '#fff');
  for (const [cx, lab, k] of [[160, 'JUL', 0], [432, 'NOV', 1]]) { const on = t > k * 7.8; g.fillStyle = on ? '#fff' : '#eee'; g.lineWidth = 10; g.beginPath(); g.roundRect(cx - 115, 300, 230, 330, 24); g.fill(); g.stroke();
    txt(g, lab, cx, 350, 56, K); if (on) { const sc = Math.min(1, (t - k * 7.8) / 1.2); if (!k) slice(g, cx, 500, 0.9 * sc, 1, Math.sin(t * 3) * 0.1); else screen1928(g, cx, 500, 0.5 * sc, t, false); } }
  const a = Math.min(1, Math.max(0, (t - 8.4) / 1.5)); g.strokeStyle = '#1f9d55'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(230, 700); g.lineTo(230 + 140 * a, 700); g.stroke();
  if (a >= 1) { g.beginPath(); g.moveTo(370, 700); g.lineTo(345, 680); g.moveTo(370, 700); g.lineTo(345, 720); g.stroke(); }
  txt(g, 'PRIMEIRO O PÃO!', 296, 770, 44, a >= 1 ? '#1f9d55' : 'rgba(0,0,0,0)');
  endCard(g); g.restore(); };
// imagem engraçada: cortando na faca, uma fatia gigante e uma fininha
export const pmKnife = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#c9ab7a', '#f3e6cc'); clipCard(g);
  g.fillStyle = '#8a5a34'; g.lineWidth = 10; g.fillRect(16, 650, 560, 170); g.strokeRect(16, 650, 560, 170);
  g.fillStyle = '#d9a86a'; g.beginPath(); g.roundRect(230, 600, 320, 50, 12); g.fill(); g.stroke();
  loaf(g, 330, 610, 0.75, { face: true, mood: 'shock' });
  const ka = 2.0 + 0.25 * Math.sin(t * 7), gs = 0.85, gx = 150, gy = 650;
  guy(g, gx, gy, gs, { shirt: '#e0453a', arms: [0.3, ka], mood: 'angry', stache: true });
  const hx = gx + gs * (34 + Math.sin(ka) * 110), hy = gy + gs * (-215 + Math.cos(ka) * 110);
  g.save(); g.translate(hx, hy); g.rotate(0.9); g.fillStyle = '#d8dde6'; g.strokeStyle = K; g.lineWidth = 7; g.beginPath(); g.moveTo(10, -12); g.lineTo(150, -12); g.lineTo(175, 4); g.lineTo(10, 12); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#6a3a1a'; g.beginPath(); g.roundRect(-40, -14, 52, 28, 10); g.fill(); g.stroke(); g.restore();
  const fl = Math.min(1, (t % 6) / 2);
  g.save(); g.translate(500, 330); g.rotate(0.2); slice(g, 0, 0, 1.0, 1.15, 0); txt(g, 'GIGANTE', 0, 95, 30, K); g.restore();
  thinSlab(g, 80, 260 + Math.sin(t * 4) * 10, 120, 10, -0.3); txt(g, 'FININHA', 100, 345, 28, K);
  bubble(g, 330, 210, 320, 90, 'SÓ NA FACA!', 40, -1);
  endCard(g); g.restore(); };
// manda: amigo orgulhoso com a fatia torta
export const pmTorto = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffd0e4', '#fff4f9'); clipCard(g);
  g.fillStyle = '#e8d6c0'; g.fillRect(16, 770, 560, 50); g.strokeRect(16, 770, 560, 50);
  guy(g, 200, 780, 1.0, { shirt: '#3fa86a', arms: [0.3, -2.4 + 0.1 * Math.sin(t * 5)], mood: 'happy' });
  g.save(); g.translate(330, 380 + Math.sin(t * 5) * 6); slice(g, 0, 0, 1.0, 1, -0.35, 70); g.restore();
  g.save(); g.translate(470, 640); g.rotate(Math.sin(t * 3) * 0.05); g.fillStyle = '#e8a35a'; g.lineWidth = 8; g.beginPath(); g.ellipse(0, 0, 60, 40, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = K; g.beginPath(); g.arc(-18, -6, 6, 0, 7); g.arc(18, -6, 6, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.arc(0, 16, 10, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); g.restore();
  bubble(g, 300, 210, 420, 100, 'FICOU RETINHO!', 42, -1);
  endCard(g); g.restore(); };

// ===== Hino: 78 anos sem a letra (25/12) =====
const staff = (g, x, y, w, t = 0, n = 6, lyric = null) => { g.save(); g.strokeStyle = K; g.lineWidth = 4; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x, y + k * 18); g.lineTo(x + w, y + k * 18); g.stroke(); }
  for (let k = 0; k < n; k++) { const nx = x + 40 + k * (w - 60) / n, ny = y + 36 + Math.round(Math.sin(k * 1.7) * 2) * 18 - Math.abs(Math.sin(t * 5 + k)) * 12; g.fillStyle = K; g.beginPath(); g.ellipse(nx, ny, 13, 10, -0.4, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.moveTo(nx + 12, ny); g.lineTo(nx + 12, ny - 56); g.stroke(); }
  if (lyric !== null) { g.lineWidth = 5; g.setLineDash([16, 14]); g.beginPath(); g.moveTo(x + 20, y + 130); g.lineTo(x + w - 20, y + 130); g.stroke(); g.setLineDash([]); if (lyric) txt(g, lyric, x + w / 2, y + 112, 34, '#e0453a'); }
  g.restore(); };
export const hnHook = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#1f8a4a', '#7fd08a'); clipCard(g);
  g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(296, 150); g.lineTo(560, 330); g.lineTo(296, 510); g.lineTo(32, 330); g.closePath(); g.fill(); g.lineWidth = 8; g.stroke();
  g.fillStyle = '#fffaf0'; g.lineWidth = 10; g.beginPath(); g.roundRect(70, 200, 452, 250, 18); g.fill(); g.stroke();
  staff(g, 95, 230, 400, t, 7, '???');
  guy(g, 296, 800, 0.95, { shirt: '#2f6fb2', arms: [-1.0, 1.0 + 0.1 * Math.sin(t * 6)], mood: 'shock' });
  for (let k = 0; k < 3; k++) { const yy = 520 - ((t * 25 + k * 40) % 110); txt(g, '♪', 140 + k * 150, yy, 56, '#fff'); }
  endCard(g); g.restore(); };
// pista: torcida de mão no peito cantando o começo
export const hnCrowd = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#4f9fe6', '#d4ecfb'); clipCard(g);
  g.fillStyle = '#3fa85a'; g.fillRect(16, 700, 560, 120); g.lineWidth = 10; g.strokeRect(16, 700, 560, 120); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(296, 820, 90, Math.PI, 0); g.stroke(); g.strokeStyle = K;
  for (let k = 0; k < 4; k++) { const x = 90 + k * 138; guy(g, x, 760, 0.62, { shirt: k % 2 ? '#1f9d55' : '#ffd23f', arms: [0.25, -1.2], mood: 'happy' }); }
  for (const [fx, ph] of [[60, 0], [540, 1]]) { g.save(); g.translate(fx, 330); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 160); g.stroke(); const w = Math.sin(t * 6 + ph) * 10; g.fillStyle = '#1f9d55'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(30, -10 + w, 70 * (fx < 300 ? 1 : -1), 0); g.lineTo(70 * (fx < 300 ? 1 : -1), 50); g.quadraticCurveTo(30, 40 + w, 0, 50); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  bubble(g, 296, 260, 470, 140, 'OUVIRAM DO\nIPIRANGA...', 44, -1);
  for (let k = 0; k < 3; k++) { const yy = 520 - ((t * 25 + k * 40) % 110); txt(g, '♪', 150 + k * 140, yy, 48, '#1a1030'); }
  endCard(g); g.restore(); };
// imagem engraçada: banda antiga tocando e o povo no lá lá lá
export const hnBand = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#c9ab7a', '#f3e6cc'); clipCard(g);
  g.fillStyle = '#a8865a'; g.fillRect(16, 740, 560, 80); g.lineWidth = 10; g.strokeRect(16, 740, 560, 80);
  guy(g, 150, 780, 0.85, { shirt: '#2a3a7a', stache: true, arms: [-1.3, 1.2], mood: 'whistle' });
  g.fillStyle = K; g.fillRect(150 - 40, 780 - 0.85 * 380, 80, 70 * 0.85 + 20); g.fillRect(150 - 58, 780 - 0.85 * 340 + 40, 116, 12);
  g.save(); g.translate(225, 600); g.fillStyle = '#ffd23f'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 52 + Math.sin(t * 8) * 4, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c89a1f'; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); g.stroke(); g.restore();
  g.save(); g.translate(320, 690); g.fillStyle = '#e0453a'; g.lineWidth = 8; g.beginPath(); g.ellipse(0, 0, 55, 18, 0, 0, 7); g.fill(); g.stroke(); g.fillRect(-55, 0, 110, 50); g.strokeRect(-55, 0, 110, 50); const d = Math.sin(t * 10) * 0.4; g.lineWidth = 6; g.beginPath(); g.moveTo(-30, -10); g.lineTo(-60, -60 + d * 30); g.moveTo(30, -10); g.lineTo(60, -60 - d * 30); g.stroke(); g.restore();
  for (let k = 0; k < 2; k++) guy(g, 420 + k * 95, 780, 0.7, { shirt: k ? '#6a4a8a' : '#3a7a5a', arms: [0.3 + 0.2 * Math.sin(t * 4 + k), -0.3 - 0.2 * Math.sin(t * 4 + k)], mood: 'happy', hat: k ? 'bow' : null });
  const b = Math.floor(t * 1.5) % 2; bubble(g, 440, 280 + b * 10, 250, 120, 'LÁ, LÁ,\nLÁ...', 42, 1);
  for (let k = 0; k < 3; k++) { const yy = 470 - ((t * 25 + k * 40) % 120); txt(g, '♪', 220 + k * 60, yy, 46, '#1a1030'); }
  endCard(g); g.restore(); };
// virada final: a letra vira oficial em 1922 (carimbo)
export const hnDecree = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#8fd0f5', '#e8f6ff'); clipCard(g);
  g.save(); g.translate(296, 470); g.rotate(-0.04); g.fillStyle = '#fffaf0'; g.lineWidth = 10; g.beginPath(); g.roundRect(-200, -270, 400, 540, 14); g.fill(); g.stroke();
  txt(g, 'LETRA DO HINO', 0, -220, 38, K); g.strokeStyle = '#999'; g.lineWidth = 6; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(-160, -150 + k * 45); g.lineTo(160 - (k % 3) * 30, -150 + k * 45); g.stroke(); }
  const sc = t < 2 ? 2.4 - 0.7 * t : 1; if (t > 0.6) { g.save(); g.translate(60, 140); g.rotate(-0.18); g.scale(sc, sc); g.strokeStyle = '#1f9d55'; g.lineWidth = 10; g.beginPath(); g.roundRect(-140, -60, 280, 120, 18); g.stroke();
    txt(g, 'OFICIAL', 0, -18, 52, '#1f9d55'); txt(g, '1922', 0, 34, 44, '#1f9d55'); g.restore(); }
  g.restore();
  if (t > 2) for (let k = 0; k < 4; k++) sparkle(g, 80 + k * 140, 760 - (k % 2) * 30, 24, t + k);
  endCard(g); g.restore(); };
// manda: amigo que só sabe o começo, suando
export const hnFriend = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffd0e4', '#fff4f9'); clipCard(g);
  g.fillStyle = '#e8d6c0'; g.fillRect(16, 770, 560, 50); g.strokeRect(16, 770, 560, 50);
  const ph = Math.floor(t / 4) % 2;
  guy(g, 220, 790, 1.05, { shirt: '#ffd23f', arms: [0.25, -1.2], mood: ph ? 'shock' : 'happy' });
  if (ph) for (let k = 0; k < 3; k++) { const yy = 440 + ((t * 40 + k * 30) % 90); g.fillStyle = '#6fc3f0'; g.lineWidth = 4; g.beginPath(); g.moveTo(280 + k * 18, yy - 18); g.quadraticCurveTo(292 + k * 18, yy, 280 + k * 18, yy + 6); g.quadraticCurveTo(268 + k * 18, yy, 280 + k * 18, yy - 18); g.fill(); g.stroke(); }
  bubble(g, 330, 250, 460, 140, ph ? 'LÁ, LÁ, LÁ...' : 'OUVIRAM DO\nIPIRANGA...', 44, -1);
  endCard(g); g.restore(); };

// ===== Lincoln x Darwin: nasceram no mesmo dia (28/12) =====
// ldMan: boneco palito famoso. kind 'lin' = cartola alta + barba preta no queixo (terno preto); 'dar' = careca, cabelo branco dos lados, barbona branca
// o = {arms, mood, baby (cabeça grande/corpinho), wag (balanço da barba), tip (cartola levantando)}
export const ldMan = (g, x, y, s = 1, kind = 'lin', o = {}) => {
  const lin = kind === 'lin';
  guy(g, x, y, s, { shirt: lin ? '#1a1a22' : '#7a5a3a', arms: o.arms, mood: lin ? (o.mood || 'happy') : (o.mood === 'shock' ? 'shock' : 'whistle'), skin: o.skin });
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 8;
  if (lin) {
    g.fillStyle = '#1a1a22'; g.beginPath(); g.moveTo(-55, -300); g.quadraticCurveTo(-58, -232, 0, -224); g.quadraticCurveTo(58, -232, 55, -300); g.quadraticCurveTo(40, -248, 0, -244); g.quadraticCurveTo(-40, -248, -55, -300); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-10, -232); g.lineTo(0, -206); g.lineTo(10, -232); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-22, -235); g.lineTo(0, -205); g.lineTo(22, -235); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke(); g.lineWidth = 8;
    const tp = o.tip || 0; g.save(); g.translate(0, -340 - tp * 40); g.rotate(-tp * 0.25);
    g.fillStyle = '#1a1a22'; g.beginPath(); g.roundRect(-72, -6, 144, 20, 8); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-44, -128, 88, 126, 6); g.fill(); g.stroke();
    g.fillStyle = '#5a5a6a'; g.fillRect(-44, -30, 88, 16); g.restore();
  } else {
    g.fillStyle = '#f4f4f4'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 54, -312, 18, 26, sx * 0.3, 0, 7); g.fill(); g.stroke(); }
    g.lineWidth = 8; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 8, -318); g.lineTo(sx * 36, -326); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); g.strokeStyle = K; g.lineWidth = 8; }
    const w = o.wag || 0, L = o.baby ? 70 : 150;
    g.fillStyle = '#f4f4f4'; g.beginPath(); g.moveTo(-56, -292); g.quadraticCurveTo(-60, -282 + L * 0.3, -30 + w * 10, -275 + L); g.quadraticCurveTo(w * 14, -262 + L * 1.15, 30 + w * 10, -275 + L); g.quadraticCurveTo(60, -282 + L * 0.3, 56, -292);
    g.quadraticCurveTo(30, -278, 0, -282); g.quadraticCurveTo(-30, -278, -56, -292); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#c0304a'; g.beginPath(); g.ellipse(0, -268, 10, o.mood === 'shock' ? 12 : 6, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke();
    g.strokeStyle = '#bbb'; g.lineWidth = 4; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 14, -250); g.quadraticCurveTo(k * 16 + w * 6, -250 + L * 0.5, k * 10 + w * 10, -280 + L); g.stroke(); }
  }
  g.restore(); };
// bebê no berço (kind 'lin' com cartolinha, 'dar' com barbinha branca)
const ldBaby = (g, x, y, s, kind, t = 0) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = K; g.lineWidth = 9; g.lineJoin = 'round';
  g.fillStyle = '#c98a4a'; g.beginPath(); g.roundRect(-110, -40, 220, 70, 14); g.fill(); g.stroke();
  for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * 30, -40); g.lineTo(k * 30, -110); g.stroke(); } g.beginPath(); g.moveTo(-110, -110); g.lineTo(110, -110); g.stroke();
  g.fillStyle = '#9fd0f0'; g.beginPath(); g.roundRect(-90, -70, 180, 40, 14); g.fill(); g.stroke();
  const by = -100 + Math.sin(t * 4 + (kind === 'lin' ? 0 : 1.5)) * 6;
  g.fillStyle = '#ffe0c0'; g.beginPath(); g.arc(0, by, 46, 0, 7); g.fill(); g.stroke();
  g.fillStyle = K; for (const ex of [-16, 16]) { g.beginPath(); g.arc(ex, by - 6, 6, 0, 7); g.fill(); }
  g.fillStyle = '#ff8ab0'; for (const ex of [-30, 30]) { g.beginPath(); g.ellipse(ex, by + 8, 8, 5, 0, 0, 7); g.fill(); }
  if (kind === 'lin') { g.fillStyle = K; g.lineWidth = 6; g.beginPath(); g.arc(0, by + 14, 9, 0, Math.PI); g.fill();
    g.fillStyle = '#1a1a22'; g.lineWidth = 7; g.beginPath(); g.roundRect(-40, by - 50, 80, 12, 5); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-24, by - 110, 48, 62, 4); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-36, by + 12); g.quadraticCurveTo(0, by + 52, 36, by + 12); g.quadraticCurveTo(0, by + 36, -36, by + 12); g.fill(); g.stroke(); }
  else { g.fillStyle = '#f4f4f4'; g.lineWidth = 6; g.beginPath(); g.moveTo(-40, by + 8); g.quadraticCurveTo(-30, by + 60, 0, by + 74); g.quadraticCurveTo(30, by + 60, 40, by + 8); g.quadraticCurveTo(0, by + 26, -40, by + 8); g.fill(); g.stroke();
    g.fillStyle = '#f4f4f4'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 44, by - 14, 10, 16, 0, 0, 7); g.fill(); g.stroke(); } }
  g.restore(); };
const ldCake = (g, x, y, s, t = 0) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = K; g.lineWidth = 9; g.lineJoin = 'round';
  g.fillStyle = '#e8d6c0'; g.beginPath(); g.ellipse(0, 10, 200, 30, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#2a2a36'; g.beginPath(); g.moveTo(-160, 0); g.lineTo(-160, -150); g.lineTo(0, -150); g.lineTo(0, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fafafa'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -150); g.lineTo(160, -150); g.lineTo(160, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#f4f4f4'; g.beginPath(); g.moveTo(0, -150); for (let k = 0; k <= 4; k++) { const xx = k * 40; g.quadraticCurveTo(xx - 20, -150, xx, -70 - (k % 2) * 30 - Math.sin(t * 3 + k) * 6); } g.lineTo(160, -150); g.fill(); g.lineWidth = 5; g.stroke(); g.lineWidth = 9;
  g.fillStyle = '#1a1a22'; g.beginPath(); g.roundRect(-130, -166, 110, 16, 6); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-110, -260, 70, 96, 5); g.fill(); g.stroke();
  for (const cx of [-40, 60]) { g.fillStyle = '#ff8ab0'; g.fillRect(cx - 9, -230, 18, 80); g.strokeRect(cx - 9, -230, 18, 80);
    const fl = 1 + 0.15 * Math.sin(t * 12 + cx); g.fillStyle = '#ffb02e'; g.beginPath(); g.ellipse(cx, -252, 11 * fl, 20 * fl, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.lineWidth = 9; }
  txt(g, '1809', 80, -40, 40, K); g.restore(); };
// gancho: os dois disputando o pódio do "1º"
export const ldHook = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#2a1f5a', '#7b5fd0'); clipCard(g);
  g.fillStyle = '#ffd23f'; g.lineWidth = 10; g.beginPath(); g.roundRect(216, 640, 160, 180, 10); g.fill(); g.stroke(); txt(g, '1º', 296, 715, 80, K);
  g.fillStyle = '#c9ccd2'; g.beginPath(); g.roundRect(40, 720, 176, 100, 10); g.fill(); g.stroke(); g.beginPath(); g.roundRect(376, 720, 176, 100, 10); g.fill(); g.stroke();
  const a = Math.sin(t * 3);
  ldMan(g, 128, 720, 0.82, 'lin', { arms: [-1.9 - 0.3 * a, 0.5 + 0.6 * Math.max(0, a)], mood: 'happy', tip: Math.max(0, a) * 0.5 });
  ldMan(g, 464, 720, 0.82, 'dar', { arms: [-0.5 - 0.6 * Math.max(0, -a), 1.9 - 0.3 * a], wag: Math.sin(t * 5) });
  for (let k = 0; k < 4; k++) sparkle(g, 60 + k * 150, 200 + (k % 2) * 40, 22, t + k);
  const j = Math.abs(Math.sin(t * 5)) * 24; txt(g, '?', 296, 560 - j, 120, '#ffd23f'); g.lineWidth = 6; g.strokeStyle = K; g.font = 'bold 120px DejaVu Sans, sans-serif'; g.strokeText('?', 296, 560 - j);
  endCard(g); g.restore(); };
// pista 1: Darwin vovô, barbona balançando, bengala e livro
export const ldOld = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#c9ab7a', '#f3e6cc'); clipCard(g);
  g.fillStyle = '#8a5a34'; g.lineWidth = 10; g.fillRect(16, 760, 560, 60); g.strokeRect(16, 760, 560, 60);
  ldMan(g, 230, 790, 1.08, 'dar', { arms: [0.25, -0.9 + 0.15 * Math.sin(t * 4)], wag: Math.sin(t * 3) });
  g.strokeStyle = '#6a3a1a'; g.lineWidth = 12; g.beginPath(); g.moveTo(140, 560); g.lineTo(128, 790); g.stroke(); g.strokeStyle = K;
  g.save(); g.translate(440, 640); g.rotate(-0.1); g.fillStyle = '#2f8a5a'; g.lineWidth = 8; g.beginPath(); g.roundRect(-70, -90, 140, 180, 10); g.fill(); g.stroke(); txt(g, 'A ORIGEM', 0, -30, 24, '#fff'); txt(g, 'DAS', 0, 2, 24, '#fff'); txt(g, 'ESPÉCIES', 0, 34, 24, '#fff'); g.restore();
  bubble(g, 330, 220, 360, 100, 'COF, COF...', 46, -1);
  endCard(g); g.restore(); };
// pista 2: Lincoln jovem e estiloso levantando a cartola
export const ldYoung = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#8fd0f5', '#e8f6ff'); clipCard(g);
  g.fillStyle = '#7fb85a'; g.fillRect(16, 760, 560, 60); g.lineWidth = 10; g.strokeRect(16, 760, 560, 60);
  const tp = Math.max(0, Math.sin(t * 2.5));
  ldMan(g, 260, 790, 1.0, 'lin', { arms: [0.4, -2.6 + 0.2 * tp], mood: 'happy', tip: tp });
  for (let k = 0; k < 4; k++) sparkle(g, 420 + (k % 2) * 80, 400 + k * 70, 22, t + k);
  bubble(g, 300, 220, 420, 100, 'TÔ NOVINHO!', 46, -1);
  endCard(g); g.restore(); };
// virada: calendário 12 FEV 1809 + dois berços
export const ldCal = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#fff0b0', '#fffaf0'); clipCard(g);
  g.save(); g.translate(296, 330); g.rotate(-0.03); g.fillStyle = '#fff'; g.lineWidth = 10; g.beginPath(); g.roundRect(-150, -170, 300, 300, 22); g.fill(); g.stroke();
  g.fillStyle = '#e0453a'; g.beginPath(); g.roundRect(-150, -170, 300, 80, [22, 22, 0, 0]); g.fill(); g.stroke(); txt(g, 'FEV 1809', 0, -128, 46, '#fff');
  const sc = t < 1.2 ? 0.4 + 0.5 * t : 1; g.save(); g.scale(sc, sc); txt(g, '12', 0, 20, 150, K); g.restore(); g.restore();
  ldBaby(g, 160, 760, 0.95, 'lin', t); ldBaby(g, 432, 760, 0.95, 'dar', t);
  for (let k = 0; k < 3; k++) sparkle(g, 100 + k * 200, 540 + (k % 2) * 20, 20, t + k);
  endCard(g); g.restore(); };
// mapa: EUA e Inglaterra, oceano no meio, bebês acenando
export const ldMap = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#3f8fd6', '#9fd0f0'); clipCard(g);
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 6; for (let r = 0; r < 6; r++) { g.beginPath(); for (let k = 0; k < 7; k++) { const xx = 30 + k * 90 + ((t * 20) % 90), yy = 200 + r * 110; g.moveTo(xx, yy); g.quadraticCurveTo(xx + 22, yy - 14, xx + 45, yy); } g.stroke(); } g.strokeStyle = K;
  g.fillStyle = '#7fb85a'; g.lineWidth = 10; g.beginPath(); g.moveTo(16, 300); g.quadraticCurveTo(150, 280, 190, 400); g.quadraticCurveTo(220, 560, 150, 720); g.lineTo(16, 740); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(470, 330); g.quadraticCurveTo(540, 300, 560, 420); g.quadraticCurveTo(570, 560, 500, 640); g.quadraticCurveTo(430, 600, 450, 500); g.quadraticCurveTo(420, 420, 470, 330); g.fill(); g.stroke();
  txt(g, 'EUA', 95, 260, 44, '#fff'); g.lineWidth = 6; g.strokeText('EUA', 95, 260); txt(g, 'EUA', 95, 260, 44, '#fff');
  g.font = 'bold 34px DejaVu Sans, sans-serif'; g.strokeText('INGLATERRA', 440, 270); txt(g, 'INGLATERRA', 440, 270, 34, '#fff');
  ldBaby(g, 110, 560, 0.62, 'lin', t); ldBaby(g, 505, 520, 0.55, 'dar', t);
  g.setLineDash([22, 16]); g.lineDashOffset = -t * 40; g.strokeStyle = '#ffd23f'; g.lineWidth = 10; g.beginPath(); g.moveTo(190, 470); g.quadraticCurveTo(310, 380, 430, 450); g.stroke(); g.setLineDash([]); g.strokeStyle = K;
  g.fillStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.roundRect(136, 728, 330, 74, 20); g.fill(); g.stroke(); txt(g, 'MESMO DIA!', 301, 766, 42, K);
  endCard(g); g.restore(); };
// imagem engraçada: bolo metade cartola, metade barbona, os dois cantando
export const ldParty = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ff8ab0', '#ffe0ec'); clipCard(g);
  g.fillStyle = '#c98a4a'; g.lineWidth = 10; g.fillRect(16, 700, 560, 120); g.strokeRect(16, 700, 560, 120);
  ldMan(g, 82, 800, 0.72, 'lin', { arms: [0.3, -2.2 + 0.3 * Math.sin(t * 6)], mood: 'happy' });
  ldMan(g, 512, 800, 0.72, 'dar', { arms: [2.2 - 0.3 * Math.sin(t * 6), -0.3], wag: Math.sin(t * 6) });
  ldCake(g, 296, 700, 0.8, t);
  for (let k = 0; k < 6; k++) { const yy = 150 + ((t * 40 + k * 60) % 300); g.fillStyle = ['#ffd23f', '#3fc1b0', '#7b3fe4', '#e0453a'][k % 4]; g.fillRect(60 + k * 95, yy, 14, 22); }
  bubble(g, 296, 230, 440, 100, 'PARABÉNS A NÓS!', 40, -1);
  endCard(g); g.restore(); };
// marca: dois amigos de chapéu de festa, mesmo aniversário
export const ldTwins = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffe28a', '#fff8e0'); clipCard(g);
  g.fillStyle = '#e8d6c0'; g.fillRect(16, 770, 560, 50); g.strokeRect(16, 770, 560, 50);
  const j = Math.abs(Math.sin(t * 5)) * 14;
  for (const [x, c, sh, sg] of [[190, '#e0453a', '#3fa86a', 1], [400, '#2f6fb2', '#ffd23f', -1]]) {
    guy(g, x, 790 - j, 0.95, { shirt: sh, arms: sg > 0 ? [0.3, -2.4] : [2.4, -0.3], mood: 'happy' });
    g.save(); g.translate(x, 790 - j - 0.95 * 345); g.fillStyle = c; g.lineWidth = 7; g.beginPath(); g.moveTo(-32, 0); g.lineTo(0, -80); g.lineTo(32, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -84, 10, 0, 7); g.fill(); g.stroke(); g.restore(); }
  bubble(g, 296, 230, 440, 100, 'MESMO DIA!', 50, -1);
  for (let k = 0; k < 3; k++) sparkle(g, 120 + k * 180, 360 + (k % 2) * 40, 22, t + k);
  endCard(g); g.restore(); };

// ===== Vênus: um dia dura mais que um ano (01/01/2027) =====
// vnPlanet: Vênus de desenho (bola amarelo-alaranjada com faixas de nuvem), rot = giro das faixas, face = 'happy'|'sleepy'|'sweat'|null
export const vnPlanet = (g, x, y, r, rot = 0, face = 'happy') => { g.save(); g.translate(x, y); g.strokeStyle = K; g.lineWidth = 10; g.lineJoin = 'round';
  g.fillStyle = '#f2b24a'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); g.fillStyle = '#f7d27a';
  for (let k = -2; k <= 2; k++) { const yy = k * r * 0.38, off = ((rot * r) % (r * 2)) - r; g.beginPath(); g.ellipse(off + (k % 2) * r * 0.5, yy, r * 0.9, r * 0.09, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(off + 2 * r + (k % 2) * r * 0.5, yy, r * 0.9, r * 0.09, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(off - 2 * r + (k % 2) * r * 0.5, yy, r * 0.9, r * 0.09, 0, 0, 7); g.fill(); }
  g.restore(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
  if (face) { const s = r / 100; g.fillStyle = K;
    if (face === 'sleepy') { g.lineWidth = 7 * s + 2; for (const ex of [-32, 32]) { g.beginPath(); g.arc(ex * s, -12 * s, 14 * s, 0.1, Math.PI - 0.1); g.stroke(); } }
    else for (const ex of [-32, 32]) { g.beginPath(); g.arc(ex * s, -14 * s, 10 * s, 0, 7); g.fill(); }
    g.fillStyle = '#ff8a6a'; for (const ex of [-56, 56]) { g.beginPath(); g.ellipse(ex * s, 14 * s, 14 * s, 8 * s, 0, 0, 7); g.fill(); }
    g.lineWidth = 6 * s + 2; g.strokeStyle = K;
    if (face === 'sleepy') { g.fillStyle = '#c0304a'; g.beginPath(); g.ellipse(0, 26 * s, 12 * s, 16 * s, 0, 0, 7); g.fill(); g.stroke(); }
    else if (face === 'sweat') { g.beginPath(); g.moveTo(-22 * s, 28 * s); g.lineTo(22 * s, 28 * s); g.stroke(); g.fillStyle = '#8fd0f5'; g.beginPath(); g.moveTo(70 * s, -60 * s); g.quadraticCurveTo(86 * s, -30 * s, 70 * s, -22 * s); g.quadraticCurveTo(54 * s, -30 * s, 70 * s, -60 * s); g.fill(); g.lineWidth = 4; g.stroke(); }
    else { g.fillStyle = '#c0304a'; g.beginPath(); g.arc(0, 18 * s, 20 * s, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); } }
  g.restore(); };
const vnSun = (g, x, y, r, t = 0) => { g.save(); g.translate(x, y); g.strokeStyle = K; g.lineWidth = 8;
  g.fillStyle = '#ffae00'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * 0.5; g.beginPath(); g.moveTo(Math.cos(a - 0.12) * r * 1.05, Math.sin(a - 0.12) * r * 1.05); g.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45); g.lineTo(Math.cos(a + 0.12) * r * 1.05, Math.sin(a + 0.12) * r * 1.05); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); const s = r / 100; g.fillStyle = K;
  for (const ex of [-30, 30]) { g.beginPath(); g.arc(ex * s, -12 * s, 9 * s, 0, 7); g.fill(); } g.lineWidth = 5; g.beginPath(); g.arc(0, 14 * s, 26 * s, 0.15, Math.PI - 0.15); g.stroke(); g.restore(); };
const vnStars = (g, t = 0) => { g.fillStyle = '#fff'; for (let k = 0; k < 24; k++) { const x = 40 + (k * 211) % 520, y = 150 + (k * 137) % 640, r = 2 + (k % 3) * 2 * (0.6 + 0.4 * Math.sin(t * 2 + k)); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } };
const vnClock = (g, x, y, r, h = 0, m = 0) => { g.save(); g.translate(x, y); g.strokeStyle = K; g.lineWidth = 8; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); g.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); g.stroke(); }
  g.lineWidth = 9; g.lineCap = 'round'; const ah = h * Math.PI / 6 - Math.PI / 2, am = m * Math.PI / 30 - Math.PI / 2;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(ah) * r * 0.5, Math.sin(ah) * r * 0.5); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(am) * r * 0.75, Math.sin(am) * r * 0.75); g.stroke(); g.restore(); };
// gancho: boneco em cima de Vênus, relógio quase parado e calendário voando
export const vnHook = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#1c1640', '#4a3a7a'); clipCard(g);
  vnStars(g, t); vnSun(g, 470, 240, 60, t);
  vnPlanet(g, 296, 930, 330, t * 0.05, null);
  guy(g, 250, 620, 0.78, { shirt: '#3fa86a', arms: [0.4, -2.3], mood: 'shock' });
  vnClock(g, 390, 360, 70, 11.9, (t * 2) % 60);
  g.save(); g.translate(150, 300 + Math.sin(t * 3) * 12); g.rotate(-0.15 + Math.sin(t * 2) * 0.1); g.fillStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.roundRect(-70, -70, 140, 140, 14); g.fill(); g.stroke();
  g.fillStyle = '#e0453a'; g.beginPath(); g.roundRect(-70, -70, 140, 40, [14, 14, 0, 0]); g.fill(); g.stroke(); txt(g, 'ANO', 0, -50, 26, '#fff'); txt(g, '?', 0, 20, 70, K); g.restore();
  endCard(g); g.restore(); };
// pista 1: boneco coçando a cabeça, "DIA > ANO ?!"
export const vnHuh = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#c9b8f0', '#f3eeff'); clipCard(g);
  g.fillStyle = '#a890d8'; g.lineWidth = 10; g.fillRect(16, 760, 560, 60); g.strokeRect(16, 760, 560, 60);
  guy(g, 200, 790, 1.0, { shirt: '#e0453a', arms: [0.3, -2.9 + 0.25 * Math.sin(t * 8)], mood: 'shock' });
  bubble(g, 400, 300, 300, 150, 'DIA > ANO\n?!', 52, -1);
  for (let k = 0; k < 3; k++) { const j = Math.abs(Math.sin(t * 4 + k)) * 20; txt(g, '?', 380 + k * 60, 560 - j, 70, '#7b3fe4'); }
  endCard(g); g.restore(); };
// pista 2: Vênus girando devagar, com sono, e um caracol ganhando dela
export const vnSlow = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#1c1640', '#3a2a5a'); clipCard(g);
  vnStars(g, t); vnPlanet(g, 296, 500, 190, t * 0.03, 'sleepy');
  g.strokeStyle = '#ffd23f'; g.lineWidth = 10; g.beginPath(); g.ellipse(296, 500, 250, 70, 0, 0.2, Math.PI - 0.2); g.stroke();
  const ax = 296 + Math.cos(0.2) * 250, ay = 500 + Math.sin(0.2) * 70; g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(ax + 10, ay - 26); g.lineTo(ax + 30, ay + 10); g.lineTo(ax - 14, ay + 8); g.closePath(); g.fill(); g.strokeStyle = K; g.lineWidth = 5; g.stroke();
  // caracol
  const sx = 120 + (t * 18) % 380, sy = 770; g.save(); g.translate(sx, sy); g.lineWidth = 7; g.fillStyle = '#c9e89a'; g.beginPath(); g.ellipse(0, 0, 60, 16, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(44, -8); g.lineTo(56, -46); g.moveTo(54, -8); g.lineTo(72, -40); g.stroke(); g.fillStyle = '#d98a4a'; g.beginPath(); g.arc(-6, -34, 34, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.arc(-6, -34, 18, 0, 5); g.stroke(); g.restore();
  txt(g, 'Z', 470, 300 - (t * 20) % 60, 50, '#fff'); txt(g, 'z', 510, 250 - (t * 20) % 60, 36, '#fff');
  endCard(g); g.restore(); };
// pista 3: Vênus correndo em volta do Sol
export const vnFast = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#1c1640', '#3a2a5a'); clipCard(g);
  vnStars(g, t); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 5; g.setLineDash([16, 14]); g.beginPath(); g.ellipse(296, 480, 230, 230, 0, 0, 7); g.stroke(); g.setLineDash([]);
  vnSun(g, 296, 480, 80, t);
  const a = t * 1.6, vx = 296 + Math.cos(a) * 230, vy = 480 + Math.sin(a) * 230;
  g.strokeStyle = '#ffd23f'; g.lineWidth = 8; for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(296, 480, 230 + (k - 2) * 24, a - 0.25 - k * 0.12, a - 0.18); g.stroke(); }
  vnPlanet(g, vx, vy, 62, t * 0.05, 'sweat');
  g.fillStyle = '#fff'; g.strokeStyle = K; g.lineWidth = 8; g.beginPath(); g.roundRect(150, 730, 296, 66, 20); g.fill(); g.stroke(); txt(g, 'ZUUUM!', 298, 764, 44, K);
  endCard(g); g.restore(); };
// virada: duas barras. stage 0 = só a volta nela (243), 1 = + a volta no Sol (225)
export const vnBars = (p, t = 0, stage = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#fff0b0', '#fffaf0'); clipCard(g);
  const gr = (u) => Math.min(1, Math.max(0, u));
  const row = (y, lab, days, u, col, icon) => { txt(g, lab, 40, y - 52, 32, K, 'left');
    g.fillStyle = '#eee'; g.lineWidth = 8; g.beginPath(); g.roundRect(40, y - 26, 512, 64, 16); g.fill(); g.stroke();
    const w = 512 * (days / 243) * u; if (w > 20) { g.fillStyle = col; g.beginPath(); g.roundRect(40, y - 26, w, 64, 16); g.fill(); g.stroke(); }
    txt(g, String(Math.round(days * u)) + ' DIAS', 296, y + 6, 40, K); icon(); };
  row(300, '1 VOLTA NELA MESMA', 243, gr(t * 0.9), '#ffd23f', () => vnPlanet(g, 500, 180, 50, t * 0.04, 'sleepy'));
  if (stage > 0) row(520, '1 VOLTA NO SOL', 225, gr((t - (stage > 1 ? 0 : 0)) * 0.9), '#ffd23f', () => {});
  if (stage > 0 && t > 1.2) { g.save(); g.translate(296, 700); g.rotate(-0.05); g.fillStyle = '#e0453a'; g.lineWidth = 8; g.beginPath(); g.roundRect(-220, -50, 440, 100, 22); g.fill(); g.stroke(); txt(g, 'DIA > ANO!', 0, 2, 60, '#fff'); g.restore(); }
  endCard(g); g.restore(); };
// imagem engraçada: aniversário ao meio-dia em Vênus
export const vnBday = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffb070', '#ffe8c8'); clipCard(g);
  vnSun(g, 296, 230, 62, t); txt(g, 'MEIO-DIA', 296, 340, 34, K);
  g.fillStyle = '#e0904a'; g.lineWidth = 10; g.beginPath(); g.moveTo(16, 720); g.quadraticCurveTo(300, 660, 576, 720); g.lineTo(576, 830); g.lineTo(16, 830); g.closePath(); g.fill(); g.stroke();
  guy(g, 150, 740, 0.82, { shirt: '#7b3fe4', arms: [0.4, -1.4], mood: 'happy' });
  g.save(); g.translate(150, 740 - 0.82 * 345); g.fillStyle = '#3fc1b0'; g.lineWidth = 7; g.beginPath(); g.moveTo(-30, 0); g.lineTo(0, -74); g.lineTo(30, 0); g.closePath(); g.fill(); g.stroke(); g.restore();
  // bolo
  g.save(); g.translate(390, 690); g.lineWidth = 9; g.fillStyle = '#ff8ab0'; g.beginPath(); g.roundRect(-110, -110, 220, 110, 14); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-110, -90); for (let k = 0; k <= 5; k++) g.quadraticCurveTo(-110 + k * 44 - 22, -60, -110 + k * 44, -90); g.lineTo(110, -110); g.lineTo(-110, -110); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke(); g.lineWidth = 9;
  for (const cx of [-50, 0, 50]) { g.fillStyle = '#ffd23f'; g.fillRect(cx - 8, -180, 16, 70); g.strokeRect(cx - 8, -180, 16, 70); const fl = 1 + 0.15 * Math.sin(t * 12 + cx); g.fillStyle = '#ffb02e'; g.beginPath(); g.ellipse(cx, -198, 10 * fl, 18 * fl, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.lineWidth = 9; }
  g.restore();
  for (let k = 0; k < 6; k++) { const yy = 150 + ((t * 40 + k * 60) % 300); g.fillStyle = ['#ffd23f', '#3fc1b0', '#7b3fe4', '#e0453a'][k % 4]; g.fillRect(50 + k * 95, yy, 14, 22); }
  bubble(g, 330, 450, 380, 90, 'PARABÉNS!', 48, -1);
  endCard(g); g.restore(); };
// manda: amigo reclamando do dia longo, olhando o relógio
export const vnTired = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#8fd0f5', '#e8f6ff'); clipCard(g);
  g.fillStyle = '#c98a4a'; g.lineWidth = 10; g.fillRect(16, 700, 560, 120); g.strokeRect(16, 700, 560, 120);
  guy(g, 200, 790, 0.95, { shirt: '#2f6fb2', arms: [0.2 + 0.15 * Math.sin(t * 5), -0.2 - 0.15 * Math.sin(t * 5)], mood: 'sad' });
  vnClock(g, 440, 330, 90, (t * 0.5) % 12, (t * 6) % 60);
  bubble(g, 260, 250, 320, 130, 'ESSE DIA\nNÃO ACABA!', 38, 1);
  endCard(g); g.restore(); };

// ===== O imperador e o telefone (Dom Pedro II, 1876) (01/01/2027) =====
// itKing: Dom Pedro II de palito (barbona branca + coroa + faixa verde-amarela). o = {arms, mood, wag, jump (coroa pulando)}
export const itKing = (g, x, y, s = 1, o = {}) => { ldMan(g, x, y, s, 'dar', { arms: o.arms, mood: o.mood, wag: o.wag });
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = K; g.lineJoin = 'round';
  g.lineWidth = 0; g.fillStyle = '#1f9d55'; g.beginPath(); g.moveTo(-38, -228); g.lineTo(-24, -228); g.lineTo(38, -118); g.lineTo(24, -108); g.closePath(); g.fill();
  g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-24, -228); g.lineTo(-12, -228); g.lineTo(40, -134); g.lineTo(38, -118); g.closePath(); g.fill();
  const j = o.jump || 0; g.save(); g.translate(0, -352 - j * 90); g.rotate(j * 0.5); g.lineWidth = 7; g.fillStyle = '#ffd23f';
  g.beginPath(); g.moveTo(-46, 10); g.lineTo(-52, -40); g.lineTo(-24, -14); g.lineTo(0, -52); g.lineTo(24, -14); g.lineTo(52, -40); g.lineTo(46, 10); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e0453a'; for (const cx of [-26, 0, 26]) { g.beginPath(); g.arc(cx, -2, 6, 0, 7); g.fill(); } g.restore();
  g.restore(); };
// aparelho de 1876: caixa de madeira com funil (bocal) e fio
const itBox = (g, x, y, s = 1, t = 0) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = K; g.lineWidth = 9; g.lineJoin = 'round';
  g.fillStyle = '#8a5a34'; g.beginPath(); g.roundRect(-70, -60, 140, 90, 10); g.fill(); g.stroke();
  g.fillStyle = '#d1a63c'; g.beginPath(); g.moveTo(-20, -60); g.lineTo(20, -60); g.lineTo(54, -150); g.lineTo(-54, -150); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#5a371f'; g.beginPath(); g.ellipse(0, -150, 54, 14, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };
const itHorn = (g, x, y, s = 1, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.strokeStyle = K; g.lineWidth = 8; g.lineJoin = 'round';
  g.fillStyle = '#d1a63c'; g.beginPath(); g.moveTo(-10, -14); g.lineTo(-10, 14); g.lineTo(60, 40); g.lineTo(60, -40); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#5a371f'; g.beginPath(); g.ellipse(60, 0, 12, 40, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };
const itWaves = (g, x, y, t, dir = 1) => { g.save(); g.strokeStyle = '#7b3fe4'; g.lineWidth = 8; g.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const r = 30 + ((t * 60 + k * 30) % 90); g.globalAlpha = 1 - ((t * 60 + k * 30) % 90) / 90; g.beginPath(); g.arc(x, y, r, dir > 0 ? -0.6 : Math.PI - 0.6, dir > 0 ? 0.6 : Math.PI + 0.6); g.stroke(); } g.restore(); };
// gancho: imperador de coroa olhando o telefone recém-inventado
export const itHook = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#1f8a4a', '#8fd08a'); clipCard(g);
  g.fillStyle = '#ffd23f'; g.globalAlpha = 0.35; g.beginPath(); g.moveTo(296, 180); g.lineTo(560, 470); g.lineTo(296, 760); g.lineTo(32, 470); g.closePath(); g.fill(); g.globalAlpha = 1;
  g.fillStyle = '#c98a4a'; g.lineWidth = 10; g.fillRect(16, 770, 560, 50); g.strokeRect(16, 770, 560, 50);
  itKing(g, 180, 790, 0.95, { arms: [0.3, -1.6 + 0.2 * Math.sin(t * 4)], mood: 'shock', wag: Math.sin(t * 3) });
  g.fillStyle = '#7a5434'; g.fillRect(360, 640, 160, 18); g.strokeRect(360, 640, 160, 18); g.fillRect(380, 658, 16, 112); g.fillRect(484, 658, 16, 112); g.lineWidth = 8; g.strokeRect(380, 658, 16, 112); g.strokeRect(484, 658, 16, 112);
  itBox(g, 440, 640, 0.9, t); for (let k = 0; k < 3; k++) sparkle(g, 380 + k * 60, 420 + (k % 2) * 40, 20, t + k);
  const j = Math.abs(Math.sin(t * 5)) * 20; g.lineWidth = 6; g.font = 'bold 110px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.strokeText('?', 440, 330 - j); txt(g, '?', 440, 330 - j, 110, '#ffd23f');
  endCard(g); g.restore(); };
// pista: na exposição, o inventor entrega o fone e o imperador encosta no ouvido
export const itExpo = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#8fd0f5', '#e8f6ff'); clipCard(g);
  for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#e0453a' : '#fff'; g.beginPath(); g.moveTo(16 + k * 80, 120); g.lineTo(96 + k * 80, 120); g.lineTo(56 + k * 80, 200); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke(); }
  g.fillStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.roundRect(120, 220, 352, 70, 16); g.fill(); g.stroke(); txt(g, 'EXPOSIÇÃO 1876', 296, 256, 36, K);
  g.fillStyle = '#c98a4a'; g.lineWidth = 10; g.fillRect(16, 770, 560, 50); g.strokeRect(16, 770, 560, 50);
  guy(g, 440, 790, 0.85, { shirt: '#2a2a36', arms: [0.4, -0.3], mood: 'happy' });
  g.save(); g.translate(440, 790 - 0.85 * 272); g.fillStyle = '#6a3a1a'; g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.moveTo(-40, -10); g.quadraticCurveTo(0, 60, 40, -10); g.quadraticCurveTo(0, 20, -40, -10); g.fill(); g.stroke(); g.restore();
  itBox(g, 440, 560, 0.55, t);
  const lean = Math.min(1, t * 0.8);
  itKing(g, 170, 790, 0.85, { arms: [0.3, -2.2 - 0.3 * lean], mood: 'happy', wag: Math.sin(t * 3) * 0.5 });
  const hx = 170 + 0.85 * (34 + Math.sin(2.2 + 0.3 * lean) * 110), hy = 790 - 0.85 * (215 - Math.cos(2.2 + 0.3 * lean) * 110);
  itHorn(g, hx, hy, 0.7, Math.PI * 0.9);
  g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(300, 760, 420, 540); g.stroke();
  endCard(g); g.restore(); };
// virada: "Meu Deus, isto fala!" — coroa pulando, ondas saindo do fone
export const itTalk = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffd23f', '#fff3b0'); clipCard(g);
  g.fillStyle = '#fff'; g.globalAlpha = 0.5; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * 0.4; g.beginPath(); g.moveTo(296, 470); g.lineTo(296 + Math.cos(a) * 600, 470 + Math.sin(a) * 600); g.lineTo(296 + Math.cos(a + 0.22) * 600, 470 + Math.sin(a + 0.22) * 600); g.closePath(); g.fill(); } g.globalAlpha = 1;
  const j = Math.max(0, Math.sin(t * 6));
  itKing(g, 260, 800, 1.05, { arms: [1.8 + 0.3 * j, -2.5], mood: 'shock', wag: Math.sin(t * 9), jump: j * 0.8 });
  const hx = 260 + 1.05 * (34 + Math.sin(2.5) * 110), hy = 800 - 1.05 * (215 - Math.cos(2.5) * 110);
  itHorn(g, hx + 10, hy, 0.8, Math.PI * 0.95); itWaves(g, hx + 80, hy, t, 1);
  for (let k = 0; k < 4; k++) sparkle(g, 80 + k * 150, 760 - (k % 2) * 60, 22, t + k);
  endCard(g); g.restore(); };
// comenta: boneco de hoje com o fone antigo, pensando no que falar
export const itYou = (p, t = 0) => { const g = p.g; g.save(); g.strokeStyle = K; g.lineWidth = 12; cardBg(g, '#ffd0e4', '#fff4f9'); clipCard(g);
  g.fillStyle = '#e8b0c8'; g.lineWidth = 10; g.fillRect(16, 770, 560, 50); g.strokeRect(16, 770, 560, 50);
  guy(g, 230, 790, 1.0, { shirt: '#3fa86a', arms: [0.3, -2.3], mood: 'happy', hat: 'cap', capCol: '#2f6fb2' });
  const hx = 230 + (34 + Math.sin(2.3) * 110), hy = 790 - (215 - Math.cos(2.3) * 110);
  itHorn(g, hx, hy, 0.75, Math.PI * 0.9); itWaves(g, hx + 70, hy, t, 1);
  bubble(g, 330, 250, 380, 120, 'ALÔ?! ...', 52, -1);
  g.save(); g.translate(470, 520); g.fillStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.roundRect(-60, -46, 120, 92, 20); g.fill(); g.stroke(); g.fillStyle = K; for (const dx of [-28, 0, 28]) { g.beginPath(); g.arc(dx, 0, 9 * (0.8 + 0.4 * Math.abs(Math.sin(t * 5 + dx))), 0, 7); g.fill(); } g.restore();
  endCard(g); g.restore(); };
