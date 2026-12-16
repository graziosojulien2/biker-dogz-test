/* BIKER DOGZ — circuit 3D d'une épreuve (three.js r128) */
(function (G) {
'use strict';
const T = () => G.THREE;
const TRACKS = {
  straight: { p: [[0, 0, 0], [0, 0, -130], [0, 0, -260], [0, 0, -390]] },
  short: { p: [[0, 0, 0], [0, 0, -90], [0, 0, -180]] },
  zigzag: { p: [[0, 0, 0], [45, 5, -60], [-35, 12, -115], [50, 20, -175], [-30, 28, -235], [35, 36, -300]] },
  wave: { p: [[0, 0, 0], [14, 0, -40], [-14, 0, -80], [14, 0, -120], [-14, 0, -160], [14, 0, -200], [0, 0, -240]], cones: 1 },
  curvy: { p: [[0, 0, 0], [35, 0, -60], [-12, 0, -130], [45, 0, -200], [8, 0, -270], [55, 0, -335]] },
  grid: { p: [[0, 0, 0], [0, 0, -70], [4, 0, -84], [18, 0, -88], [64, 0, -88], [78, 0, -94], [82, 0, -108], [82, 0, -170], [88, 0, -182], [102, 0, -186], [160, 0, -186]] },
  loop: { p: Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return [Math.sin(a) * 95, 0, -Math.cos(a) * 55 + 55]; }), closed: 1 },
  bumpy: { p: Array.from({ length: 11 }, (_, i) => [Math.sin(i) * 6, (i % 2) * 1.6, -i * 30]) },
  rise: { p: [[0, 0, 0], [6, 10, -80], [0, 26, -160], [-6, 46, -240], [0, 60, -300]] },
};
/* ambiance de chaque décor
   sky : zénith, horizon, bas ; sun : [intensité, élévation°, azimut°, couleur] ; hz : silhouettes à l'horizon ; dust : couleur de la poussière */
const THEME = {
  strip: { sky: ['#3b7cc4', '#f3d7a6', '#e9cf9f'], sun: [1.05, 28, 200, '#ffe3b0'], hemi: ['#cfe2ff', '#6b5a35'], ground: 'dry', road: 'asphalt', fog: [0xeedcb4, 160, 900], hz: ['hills', 'trees'], hzc: ['#8fa08a', '#5c7445'], dust: '#d9c7a4', props: ['hangar', 'cones', 'boards', 'fence', 'windsock'], clouds: 0.5 },
  mountain: { sky: ['#3f7fc8', '#dbe8f3', '#d6e3ee'], sun: [1.05, 40, 150, '#fff1d6'], hemi: ['#d5e6ff', '#4a5a35'], ground: 'grass', road: 'asphalt', fog: [0xdde8f1, 180, 1000], hz: ['alps', 'alps2'], hzc: ['#9fb0c4', '#6d7f8f'], dust: '#cfd3d0', props: ['pines', 'rocks', 'rail', 'boards'], clouds: 0.6, dyn: { fog: 300 } },
  circuit: { sky: ['#4a8fd8', '#e9f2f6', '#e2ecef'], sun: [1.05, 42, 210, '#fff4dc'], hemi: ['#d8ebff', '#3d6a2a'], ground: 'lawn', road: 'track', fog: [0xe6f0ea, 200, 1000], hz: ['hills', 'trees'], hzc: ['#93aa9a', '#557c48'], dust: '#d0d0cc', props: ['stands', 'kerbs', 'trees', 'boards', 'flags'], clouds: 0.45 },
  dirt: { sky: ['#5f79b0', '#f7c486', '#eab27a'], sun: [1.15, 16, 230, '#ffc27a'], hemi: ['#ffd7a8', '#7a4a22'], ground: 'sand', road: 'dirt', fog: [0xf1c99a, 110, 750], hz: ['mesas', 'mesas2'], hzc: ['#c98e66', '#a4603a'], dust: '#c8935c', props: ['rocks', 'cacti', 'boards'], clouds: 0.25, dyn: { sunset: 1 } },
  city: { sky: ['#33467e', '#f29a58', '#d98a52'], sun: [0.95, 10, 250, '#ffb070'], hemi: ['#ffc9a0', '#3a3036'], ground: 'concrete', road: 'asphalt', fog: [0xe7a476, 110, 750], hz: ['skyline', 'skyline2'], hzc: ['#8f6f78', '#5a4552'], dust: '#b9aaa0', props: ['buildings', 'lamps', 'boards', 'sidewalk'], clouds: 0.35, lit: 0.35 },
  cityrain: { sky: ['#27313c', '#6f7c87', '#5f6b75'], sun: [0.5, 35, 200, '#c9d6e2'], hemi: ['#9fb0c2', '#22262b'], ground: 'concrete', road: 'wet', fog: [0x5c6872, 60, 460], hz: ['skyline', 'skyline2'], hzc: ['#55606a', '#3b444c'], dust: '#a9b6c0', props: ['buildings', 'lamps', 'rain', 'neon', 'sidewalk', 'streaks'], clouds: 1, overcast: 1, lit: 1, dyn: { flash: 1 } },
  night: { sky: ['#01030a', '#18243f', '#101828'], sun: [0.22, 40, 120, '#9fb6ff'], hemi: ['#5a6c9a', '#0a0c12'], ground: 'nightgrass', road: 'asphalt', fog: [0x0c1424, 60, 520], hz: ['trees', 'hills'], hzc: ['#0a101c', '#050810'], dust: '#55607a', props: ['lamps', 'stars', 'pines', 'moon', 'boards'], clouds: 0.2, lit: 1, dyn: { flash: 0 } },
  snow: { sky: ['#7aaee2', '#eef5fb', '#e8f0f7'], sun: [1.0, 30, 160, '#fff6e6'], hemi: ['#e6f1ff', '#9aa8b8'], ground: 'snow', road: 'snow', fog: [0xeef4fa, 110, 700], hz: ['alps', 'alps2'], hzc: ['#c6d4e2', '#93a7ba'], dust: '#ffffff', props: ['pines', 'snowfall', 'rail', 'boards'], clouds: 0.55, snowy: 1, dyn: { snow: 1, fog: 380 } },
};
/* petit générateur pseudo-aléatoire, pour que chaque décor soit toujours le même */
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.anisotropy = 8; t.encoding = T().sRGBEncoding; return t; }
const hex = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
function speckle(g, w, h, n, cols, s0, s1, r) { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; const s = s0 + r() * (s1 - s0); g.fillRect(r() * w, r() * h, s, s); } }

function roadTex(kind) {
  const r = rng(11);
  return canvasTex(256, 512, (g, w, h) => {
    const base = { asphalt: '#3b3c40', track: '#36373b', wet: '#25292f', dirt: '#a87a48', snow: '#d9e2ea' }[kind];
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    if (kind === 'dirt') {
      speckle(g, w, h, 5000, ['rgba(70,45,20,.25)', 'rgba(220,180,130,.25)', 'rgba(120,85,45,.3)'], 1, 3, r);
      for (const x of [0.3, 0.7]) { const gr = g.createLinearGradient(w * x - 18, 0, w * x + 18, 0); gr.addColorStop(0, 'rgba(80,52,25,0)'); gr.addColorStop(.5, 'rgba(80,52,25,.45)'); gr.addColorStop(1, 'rgba(80,52,25,0)'); g.fillStyle = gr; g.fillRect(w * x - 18, 0, 36, h); }
      for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(90,70,50,.5)'; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 3, 0, 7); g.fill(); }
      return;
    }
    if (kind === 'snow') {
      speckle(g, w, h, 3000, ['rgba(255,255,255,.6)', 'rgba(160,180,200,.25)'], 1, 3, r);
      for (const x of [0.3, 0.7]) { g.fillStyle = 'rgba(140,160,180,.35)'; g.fillRect(w * x - 9, 0, 18, h); g.fillStyle = 'rgba(110,130,150,.25)'; for (let y = 0; y < h; y += 6) g.fillRect(w * x - 8, y, 16, 2); }
      return;
    }
    speckle(g, w, h, 9000, ['rgba(0,0,0,.22)', 'rgba(255,255,255,.07)', 'rgba(90,90,95,.3)'], 1, 2.4, r);
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(r() * w, r() * h, 30 + r() * 60, 3 + r() * 6); }
    for (const x of [0.32, 0.68]) { const gr = g.createLinearGradient(w * x - 16, 0, w * x + 16, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(0,0,0,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(w * x - 16, 0, 32, h); }
    g.fillStyle = '#ecebe6'; g.fillRect(8, 0, 9, h); g.fillRect(w - 17, 0, 9, h);
    if (kind === 'track') { for (let y = 0; y < h; y += 32) { g.fillStyle = (y / 32) % 2 ? '#d8202c' : '#f4f4f4'; g.fillRect(0, y, 7, 32); g.fillRect(w - 7, y, 7, 32); } }
    else { g.fillStyle = '#f2b632'; g.fillRect(w / 2 - 4, 0, 8, h * 0.5); }
    if (kind === 'wet') { for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, rw = 20 + r() * 50, rh = 8 + r() * 20; const gr = g.createRadialGradient(x, y, 1, x, y, rw); gr.addColorStop(0, 'rgba(170,195,220,.35)'); gr.addColorStop(1, 'rgba(170,195,220,0)'); g.fillStyle = gr; g.save(); g.translate(x, y); g.scale(1, rh / rw); g.beginPath(); g.arc(0, 0, rw, 0, 7); g.restore(); g.fill(); } }
  });
}
function groundTex(kind) {
  const r = rng(5);
  const P = { grass: ['#4f7a38', ['#3f6a2c', '#5f8a40', '#6a9248', '#476f33']], lawn: ['#4c8c36', ['#428030', '#58983e']], dry: ['#7d8a45', ['#8f9550', '#6a7a3a', '#a59a5e']], sand: ['#c08d56', ['#b07c48', '#cf9d66', '#a87342', '#d8aa74']], concrete: ['#5b5b5f', ['#525256', '#66666a', '#4a4a4e']], nightgrass: ['#162418', ['#101c12', '#1c2c1e']], snow: ['#edf3f8', ['#ffffff', '#dfe8f0', '#e6eef5']] }[kind] || ['#4f7a38', ['#3f6a2c']];
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = P[0]; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, s = 30 + r() * 90; const gr = g.createRadialGradient(x, y, 1, x, y, s); gr.addColorStop(0, hex(P[1][Math.floor(r() * P[1].length)], .55)); gr.addColorStop(1, hex(P[1][0], 0)); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
    if (kind === 'lawn') { for (let x = 0; x < w; x += 64) { g.fillStyle = (x / 64) % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.06)'; g.fillRect(x, 0, 64, h); } }
    if (kind === 'grass' || kind === 'lawn' || kind === 'dry' || kind === 'nightgrass') for (let i = 0; i < 6000; i++) { g.strokeStyle = hex(P[1][Math.floor(r() * P[1].length)], .7); g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - .5) * 3, y - 2 - r() * 4); g.stroke(); }
    if (kind === 'sand') { for (let y = 0; y < h; y += 9) { g.strokeStyle = 'rgba(120,80,40,.12)'; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 3); g.stroke(); } speckle(g, w, h, 2500, ['rgba(90,60,30,.3)', 'rgba(255,230,190,.3)'], 1, 2, r); }
    if (kind === 'concrete') { speckle(g, w, h, 6000, ['rgba(0,0,0,.18)', 'rgba(255,255,255,.06)'], 1, 2, r); g.strokeStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }
    if (kind === 'snow') speckle(g, w, h, 1500, ['rgba(170,190,210,.35)', 'rgba(255,255,255,.9)'], 1, 2, r);
  });
}
/* ciel : dégradé, halo du soleil, nuages, étoiles et lune */
function skyTex(th) {
  const r = rng(3);
  return canvasTex(2048, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, th.sky[0]); gr.addColorStop(0.47, th.sky[1]); gr.addColorStop(0.5, th.sky[1]); gr.addColorStop(1, th.sky[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const sx = (th.sun[2] / 360) * w, sy = h * (0.5 - th.sun[1] / 180);
    if (!th.overcast) { const sg = g.createRadialGradient(sx, sy, 2, sx, sy, h * 0.45); sg.addColorStop(0, hex(th.sun[3], th.lit === 1 ? 0.25 : 0.9)); sg.addColorStop(0.08, hex(th.sun[3], 0.45)); sg.addColorStop(1, hex(th.sun[3], 0)); g.fillStyle = sg; g.fillRect(0, 0, w, h); }
    if (th.props.includes('stars')) { for (let i = 0; i < 1400; i++) { const y = r() * h * 0.48; g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.75 * (1 - y / (h * 0.5))})`; const s = r() < 0.06 ? 2.2 : 1.1; g.fillRect(r() * w, y, s, s); } }
    if (th.props.includes('moon')) { const mx = w * 0.62, my = h * 0.22; const mg = g.createRadialGradient(mx, my, 10, mx, my, 120); mg.addColorStop(0, 'rgba(200,215,255,.45)'); mg.addColorStop(1, 'rgba(200,215,255,0)'); g.fillStyle = mg; g.fillRect(mx - 120, my - 120, 240, 240); g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(mx, my, 20, 0, 7); g.fill(); g.fillStyle = 'rgba(160,170,200,.35)'; g.beginPath(); g.arc(mx - 6, my + 4, 5, 0, 7); g.arc(mx + 7, my - 6, 3.5, 0, 7); g.fill(); }
    const nc = Math.round(70 * th.clouds), dark = th.overcast ? 1 : th.lit === 1 ? 0.5 : 0;
    for (let i = 0; i < nc; i++) {
      const cx = r() * w, cy = h * (0.18 + r() * 0.3), cw = 90 + r() * 260, ch = cw * (0.18 + r() * 0.12);
      for (let k = 0; k < 9; k++) { const px = cx + (r() - 0.5) * cw, py = cy + (r() - 0.5) * ch * 0.6, pr = ch * (0.5 + r() * 0.7);
        const cg = g.createRadialGradient(px, py - pr * 0.3, 1, px, py, pr); const top = dark ? `rgba(${120 - 70 * (dark === 1 ? 0.5 : 1)},${130 - 70 * (dark === 1 ? 0.5 : 1)},${145 - 60 * (dark === 1 ? 0.5 : 1)},` : 'rgba(255,255,255,'; const a = dark ? 0.5 : 0.55;
        cg.addColorStop(0, top + a + ')'); cg.addColorStop(0.6, top + a * 0.5 + ')'); cg.addColorStop(1, top + '0)'); g.fillStyle = cg; g.fillRect(px - pr, py - pr, pr * 2, pr * 2); }
    }
    if (th.overcast) { const og = g.createLinearGradient(0, 0, 0, h * 0.5); og.addColorStop(0, 'rgba(30,38,46,.6)'); og.addColorStop(1, 'rgba(30,38,46,0)'); g.fillStyle = og; g.fillRect(0, 0, w, h * 0.5); }
  });
}
/* silhouettes d'horizon : montagnes, collines, mesas, forêt, ville */
function ridge(r, n, rough) { const a = new Array(n + 1).fill(0); a[0] = r(); a[n] = a[0]; (function sub(l, h, d) { if (h - l < 2) return; const m = (l + h) >> 1; a[m] = (a[l] + a[h]) / 2 + (r() - 0.5) * d; sub(l, m, d * rough); sub(m, h, d * rough); })(0, n, 1); return a; }
function horizonTex(kind, col, th, seed) {
  const r = rng(seed);
  return canvasTex(2048, 256, (g, w, h) => {
    g.fillStyle = col; const base = h;
    if (kind === 'alps' || kind === 'alps2' || kind === 'hills') {
      const hills = kind === 'hills', a = ridge(r, 512, hills ? 0.62 : 0.64);
      const mn = Math.min(...a), mx = Math.max(...a), H = hills ? 0.38 : kind === 'alps' ? 0.95 : 0.7;
      const y = i => h - (h * 0.12 + Math.pow((a[i] - mn) / (mx - mn), hills ? 1 : 1.5) * h * H);
      g.beginPath(); g.moveTo(0, base); for (let i = 0; i <= 512; i++) g.lineTo(i / 512 * w, y(i)); g.lineTo(w, base); g.fill();
      if (!hills) { // neige sur les sommets : suit la crête, plus épaisse sur les plus hauts
        const nz = ridge(r, 512, 0.9), nm = Math.min(...nz), nx = Math.max(...nz); const k = i => (a[i] - mn) / (mx - mn);
        const dep = i => Math.max(0, Math.pow(k(i), 1.5) - (th.snowy ? 0.25 : 0.4)) * h * (0.25 + 1.3 * (nz[i] - nm) / (nx - nm || 1));
        g.fillStyle = 'rgba(250,252,255,.95)'; g.beginPath(); g.moveTo(0, y(0)); for (let i = 0; i <= 512; i++) g.lineTo(i / 512 * w, y(i));
        for (let i = 512; i >= 0; i--) g.lineTo(i / 512 * w, y(i) + dep(i)); g.closePath(); g.fill();
      }
      const fg = g.createLinearGradient(0, h * 0.5, 0, h); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, hex('#' + th.fog[0].toString(16).padStart(6, '0'), 0.55)); g.fillStyle = fg; g.globalCompositeOperation = 'source-atop'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
    } else if (kind === 'trees') {
      g.fillRect(0, h * 0.86, w, h);
      for (let x = 0; x < w; x += 5 + r() * 6) { const th2 = 18 + r() * 34, bw = 7 + r() * 8; g.beginPath(); g.moveTo(x - bw, h * 0.88); g.lineTo(x, h * 0.88 - th2); g.lineTo(x + bw, h * 0.88); g.fill(); }
    } else if (kind === 'mesas' || kind === 'mesas2') {
      let x = 0; while (x < w) { const mw = 60 + r() * 220, mh = (kind === 'mesas' ? 60 : 35) + r() * (kind === 'mesas' ? 110 : 60), sl = 14 + r() * 30;
        g.beginPath(); g.moveTo(x, h); g.lineTo(x + sl, h - mh); g.lineTo(x + mw - sl, h - mh); g.lineTo(x + mw, h); g.fill();
        g.fillStyle = 'rgba(0,0,0,.14)'; for (let k = 0; k < 4; k++) g.fillRect(x + sl, h - mh + 12 + k * (mh / 5), mw - sl * 2, 3); g.fillStyle = col; x += mw + r() * 160; }
      g.fillRect(0, h * 0.93, w, h);
    } else if (kind === 'skyline' || kind === 'skyline2') {
      const near = kind === 'skyline2'; let x = 0;
      while (x < w) { const bw = 18 + r() * 46, bh = (near ? 30 : 60) + r() * (near ? 90 : 150); g.fillStyle = col; g.fillRect(x, h - bh, bw, bh);
        if (r() < 0.2) { g.fillRect(x + bw / 2 - 1, h - bh - 18, 2, 18); }
        if (th.lit) { for (let yy = h - bh + 5; yy < h - 4; yy += 7) for (let xx = x + 3; xx < x + bw - 3; xx += 6) if (r() < 0.32 * th.lit) { g.fillStyle = r() < 0.8 ? 'rgba(255,210,130,.85)' : 'rgba(170,220,255,.8)'; g.fillRect(xx, yy, 3, 3); } }
        x += bw + r() * 6; }
    }
  });
}
function softTex(c0, c1) { return canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
function smokeTex() { const r = rng(9); return canvasTex(128, 128, (g) => { for (let i = 0; i < 14; i++) { const x = 46 + r() * 36, y = 46 + r() * 36, s = 16 + r() * 18; const gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, 'rgba(255,255,255,.32)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } }); }
function textTex(txt, bg, fg) { return canvasTex(512, 96, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = 'bold 60px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); }); }
function checker() { return canvasTex(64, 16, (g) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * 4, y * 4, 4, 4); } }); }
/* le pilote : on adoucit le bas de l'illustration (coupé par le bandeau de la carte) */
function riderCanvas(im) {
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'destination-out'; const gr = g.createLinearGradient(0, c.height * 0.74, 0, c.height); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, c.height * 0.74, c.width, c.height * 0.26);
  return c;
}

class Race3D {
  constructor(el) {
    const THREE = T(); this.el = el;
    this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.q = (G.BDGFX && G.BDGFX()) || 'haute';
    this.r.setPixelRatio(this.q === 'eco' ? 1 : Math.min(2, G.devicePixelRatio || 1));
    this.r.outputEncoding = THREE.sRGBEncoding; this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.05;
    this.r.shadowMap.enabled = this.q !== 'eco'; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(this.r.domElement);
    this.cam = new THREE.PerspectiveCamera(50, 1, 0.5, 3200);
    this.texCache = {}; this.resize();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(el);
  }
  resize() { const w = this.el.clientWidth || 300, h = this.el.clientHeight || 200; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.baseFov = this.cam.fov = w / h < 0.9 ? 58 : 48; this.cam.updateProjectionMatrix(); if (this.comp) { this.comp.setSize(w, h); } if (this.scene) this.still(); }
  draw() { if (this.comp) this.comp.render(); else this.r.render(this.scene, this.cam); }
  tex(url) { const THREE = T(); if (!this.texCache[url]) { const t = new THREE.TextureLoader().load(url); t.encoding = THREE.sRGBEncoding; this.texCache[url] = t; } return this.texCache[url]; }
  build(ev, imgA, imgB, vA, vB) {
    const THREE = T(); const th = THEME[ev.sc] || THEME.circuit; const tr = TRACKS[ev.pth] || TRACKS.straight;
    if (this.scene) this.disposeScene();
    const S = this.scene = new THREE.Scene(); this.theme = th;
    const fogC = new THREE.Color(th.fog[0]); S.background = fogC;
    S.fog = new THREE.Fog(th.fog[0], th.fog[1], th.fog[2]); this.fog0 = th.fog[2];
    this.comp = null;
    if (this.q === 'haute' && THREE.EffectComposer && THREE.UnrealBloomPass) { try {
      const w = this.el.clientWidth || 300, h = this.el.clientHeight || 200, c = new THREE.EffectComposer(this.r);
      c.addPass(new THREE.RenderPass(S, this.cam));
      c.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(w, h), th.lit ? 0.85 : 0.32, 0.55, th.lit ? 0.72 : 0.86));
      c.addPass(new THREE.ShaderPass(THREE.GammaCorrectionShader)); c.setSize(w, h); this.comp = c;
    } catch (e) { this.comp = null; } }
    this.hemi = new THREE.HemisphereLight(th.hemi[0], th.hemi[1], 0.5 * th.sun[0] + 0.2); this.hemi0 = this.hemi.intensity; S.add(this.hemi);
    this.confetti = null; this.sparks = null; this.flagList = null; this.crowdT = null;
    const el = th.sun[1] * Math.PI / 180, az = th.sun[2] * Math.PI / 180;
    const sun = this.sun = new THREE.DirectionalLight(th.sun[3], 1.25 * th.sun[0]);
    this.sunDir = new THREE.Vector3(-Math.cos(az) * Math.cos(el), Math.sin(Math.max(el, 0.35)), Math.sin(az) * Math.cos(el)).normalize();
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0008; Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 500 });
    S.add(sun); S.add(sun.target); this.sun0 = sun.intensity; this.sunC0 = sun.color.clone(); this.sunC1 = new THREE.Color('#ff7a3d');
    sun.castShadow = this.q !== 'eco';
    // la piste
    const curve = this.curve = new THREE.CatmullRomCurve3(tr.p.map(p => new THREE.Vector3(...p)), !!tr.closed, 'centripetal');
    const N = 500, W = this.W = 12, pos = [], uv = [], idx = [], len = curve.getLength();
    this.samples = []; this.len = len;
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = curve.getPointAt(u), t = curve.getTangentAt(u), side = new THREE.Vector3().crossVectors(t, new THREE.Vector3(0, 1, 0)).normalize();
      this.samples.push({ p, side, t });
      const L = p.clone().addScaledVector(side, -W / 2), R = p.clone().addScaledVector(side, W / 2);
      pos.push(L.x, L.y + 0.05, L.z, R.x, R.y + 0.05, R.z); uv.push(0, u * len / 22, 1, u * len / 22);
      if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const rt = roadTex(th.road); rt.wrapS = rt.wrapT = THREE.RepeatWrapping;
    const road = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: rt, roughness: th.road === 'wet' ? 0.18 : 0.88, metalness: th.road === 'wet' ? 0.45 : 0, envMapIntensity: 1 })); road.receiveShadow = true; S.add(road);
    // accotements (bande texturée de chaque côté, descend jusqu'au sol)
    const gt = groundTex(th.ground); gt.wrapS = gt.wrapT = THREE.RepeatWrapping;
    const sk = [], sku = [], ski = [];
    this.samples.forEach((s, i) => { for (const sg of [-1, 1]) { const e = s.p.clone().addScaledVector(s.side, sg * W / 2); const f = s.p.clone().addScaledVector(s.side, sg * (W / 2 + 9)); sk.push(e.x, e.y + 0.02, e.z, f.x, Math.min(0, e.y) - 0.6, f.z); sku.push(e.x / 30, e.z / 30, f.x / 30, f.z / 30); } });
    for (let i = 0; i < N; i++) for (let sg = 0; sg < 2; sg++) { const a = (i * 2 + sg) * 2, b = ((i + 1) * 2 + sg) * 2; ski.push(a, a + 1, b, a + 1, b + 1, b); }
    const skg = new THREE.BufferGeometry(); skg.setAttribute('position', new THREE.Float32BufferAttribute(sk, 3)); skg.setAttribute('uv', new THREE.Float32BufferAttribute(sku, 2)); skg.setIndex(ski); skg.computeVertexNormals();
    const shoulder = new THREE.Mesh(skg, new THREE.MeshLambertMaterial({ map: gt, color: 0xdddddd, side: THREE.DoubleSide })); shoulder.receiveShadow = true; S.add(shoulder);
    // sol
    const box = new THREE.Box3().setFromPoints(this.samples.map(s => s.p)); this.box = box; const c = box.getCenter(new THREE.Vector3()); this.center = c;
    const gt2 = gt.clone(); gt2.needsUpdate = true; gt2.wrapS = gt2.wrapT = THREE.RepeatWrapping; gt2.repeat.set(140, 140);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(4200, 4200, 1, 1), new THREE.MeshLambertMaterial({ map: gt2 })); ground.rotation.x = -Math.PI / 2; ground.position.set(c.x, -0.62, c.z); ground.receiveShadow = true; S.add(ground);
    // ciel et horizon (suivent la caméra / restent au loin)
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 40, 20), new THREE.MeshBasicMaterial({ map: skyTex(th), side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); this.sky.renderOrder = -2; S.add(this.sky);
    this.hz = th.hz.map((k, j) => { const R = j ? 1000 : 1250, H = j ? 170 : 260; const t = horizonTex(k, th.hzc[j], th, 21 + j * 7); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 3;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 96, 1, true), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
      m.position.set(c.x, H / 2 - 6, c.z); m.rotation.y = j * 1.3; m.renderOrder = -1; S.add(m); return m; });
    this.lightSpots = [];
    this.props(th, tr, c);
    this.extras(th);
    // départ et arrivée
    const fin = this.samples[N], ck = checker(); ck.wrapS = ck.wrapT = THREE.RepeatWrapping; ck.repeat.set(2, 1);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, 2.4), new THREE.MeshBasicMaterial({ map: ck })); fl.position.copy(fin.p).add(new THREE.Vector3(0, 0.08, 0)); fl.rotation.x = -Math.PI / 2; fl.rotation.z = Math.atan2(fin.side.x, fin.side.z) + Math.PI / 2; S.add(fl);
    const arch = new THREE.Group(); const postM = new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: 0.5, metalness: 0.6 });
    for (const sg of [-1, 1]) { const pst = new THREE.Mesh(new THREE.BoxGeometry(0.8, 9, 0.8), postM); pst.position.set(sg * (W / 2 + 1), 4.5, 0); pst.castShadow = true; arch.add(pst); }
    const fm = new THREE.MeshBasicMaterial({ map: textTex('ARRIVÉE', '#c8102e', '#ffe9a8') });
    const ban = new THREE.Mesh(new THREE.BoxGeometry(W + 3, 2.2, 0.5), [postM, postM, postM, postM, fm, fm]);
    ban.position.y = 9; arch.add(ban); arch.position.copy(fin.p); arch.lookAt(fin.p.clone().add(this.curve.getTangentAt(1))); S.add(arch);
    // les pilotes
    const shT = softTex('rgba(0,0,0,.55)', 'rgba(0,0,0,0)'), smT = smokeTex(), glT = softTex('rgba(255,236,190,1)', 'rgba(255,200,120,0)');
    this.smT = smT; const flT = canvasTex(128, 64, (g) => { const gr = g.createRadialGradient(96, 32, 2, 80, 32, 70); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(120,210,255,.95)'); gr.addColorStop(0.6, 'rgba(40,90,255,.5)'); gr.addColorStop(1, 'rgba(20,40,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 64); });
    this.bikes = [imgA, imgB].map((url, k) => {
      const t = new THREE.Texture(); t.encoding = THREE.sRGBEncoding; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
      const VW = [vA, vB][k], views = VW ? {} : null;
      if (VW) { let got = 0; ['r', 'l', 'f', 'b'].forEach(v => { const im = new Image(); im.onload = () => { views[v] = im; if (v === 'r' && !t.image) { t.image = im; t.needsUpdate = true; setScale(); this.still(); } if (++got === 4) this.still(); }; im.onerror = () => { got++; }; im.src = VW[v]; }); }
      else { const im = new Image(); im.onload = () => { t.image = riderCanvas(im); t.needsUpdate = true; setScale(); this.still(); }; im.src = url; }
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: 0.03, fog: true }));
      sp.center.set(0.5, VW ? 0.015 : 0.12);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.6), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2;
      // nuage de poussière à la base, toujours présent (masque la coupure)
      const cloud = new THREE.Sprite(new THREE.SpriteMaterial({ map: smT, color: th.dust, transparent: true, opacity: VW ? 0.32 : 0.9, depthWrite: false, fog: true }));
      const parts = Array.from({ length: 22 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smT, color: th.dust, transparent: true, opacity: 0, depthWrite: false, fog: true })); S.add(s); return { s, life: 0, v: new THREE.Vector3() }; });
      const head = th.lit ? new THREE.Sprite(new THREE.SpriteMaterial({ map: glT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 })) : null;
      if (head) { head.scale.set(5, 5, 1); S.add(head); }
      const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); flame.scale.set(3.4, 1.6, 1); S.add(flame);
      sp.renderOrder = 5;
      S.add(sp); S.add(sh); S.add(cloud);
      return { sp, sh, cloud, parts, head, flame, t, views, view: 'r', lane: k ? 2.6 : -2.6, flip: 1, u: 0, pu: 0, em: 0, ar: 1.6, lean: 0, leanT: 0, wh: 0, boost: 0, curv: 0 };
    });
    const setScale = () => (this.bikes || []).forEach(b => { const im = b.t.image; b.ar = im && im.width ? im.width / im.height : 1.6; const H = b.views ? (b.view === 'f' || b.view === 'b' ? 4.5 : 4.1) : 4.6; b.sp.scale.set(H * b.ar, H, 1); });
    this.setScale = setScale;
    setScale();
    this.place(0, 0); this.camAt(0);
  }
  props(th, tr, c) {
    const THREE = T(), S = this.scene, rnd = rng(7);
    const W = this.W;
    const far = (x, z, d) => this.samples.every(s => (s.p.x - x) ** 2 + (s.p.z - z) ** 2 > d * d);
    const span = Math.max(this.box.max.x - this.box.min.x, this.box.max.z - this.box.min.z) + 140;
    const spot = (d0, d1) => { for (let k = 0; k < 40; k++) { const x = c.x + (rnd() - 0.5) * span * 1.5, z = c.z + (rnd() - 0.5) * span * 1.5; if (far(x, z, d0) && !far(x, z, d1)) return [x, z]; } return null; };
    const side = (i, sg, d) => { const s = this.samples[i]; return s.p.clone().addScaledVector(s.side, sg * d); };
    const has = k => th.props.includes(k);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3();
    const inst = (geo, mat, list, shadow = true) => { if (!list.length) return; const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((o, i) => { Q.setFromEuler(new THREE.Euler(0, o.ry || 0, 0)); M.compose(V.set(o.x, o.y, o.z), Q, Sc.set(o.s, o.sy || o.s, o.s)); m.setMatrixAt(i, M); if (o.c && m.setColorAt) m.setColorAt(i, o.c); }); m.castShadow = shadow; m.receiveShadow = true; S.add(m); return m; };
    // sapins (3 étages), arbres feuillus (3 boules), avec teintes variées
    if (has('pines') || has('trees')) {
      const list = [];
      for (let i = 0; i < 380; i++) { const p = spot(W / 2 + 13, 150); if (!p) continue; list.push({ x: p[0], y: this.yAt(p[0], p[1]), z: p[1], s: 0.8 + rnd() * 1.2, ry: rnd() * 6, c: new THREE.Color().setHSL(has('trees') ? 0.27 + rnd() * 0.07 : 0.38 + rnd() * 0.06, 0.45 + rnd() * 0.2, th.lit === 1 ? 0.05 + rnd() * 0.04 : 0.12 + rnd() * 0.09) }); }
      const wood = new THREE.MeshLambertMaterial({ color: 0x5a3a22 });
      inst(new THREE.CylinderGeometry(0.35, 0.5, 3, 5).translate(0, 1.5, 0), wood, list);
      if (has('pines')) {
        const g1 = new THREE.ConeGeometry(3.6, 5, 7).translate(0, 4.5, 0), g2 = new THREE.ConeGeometry(2.8, 4.4, 7).translate(0, 7, 0), g3 = new THREE.ConeGeometry(1.9, 3.6, 7).translate(0, 9.3, 0);
        const lm = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
        for (const gg of [g1, g2, g3]) inst(gg, lm, list);
        if (th.snowy) { const sm = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }); inst(new THREE.ConeGeometry(1.3, 2, 7).translate(0, 10.4, 0), sm, list, false); inst(new THREE.ConeGeometry(3.0, 1.4, 7).translate(0, 6.2, 0), sm, list, false); }
      } else {
        const lm = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
        inst(new THREE.IcosahedronGeometry(2.9, 0).translate(0, 5.6, 0), lm, list);
        inst(new THREE.IcosahedronGeometry(2.2, 0).translate(1.7, 4.6, 0.8), lm, list);
        inst(new THREE.IcosahedronGeometry(2.1, 0).translate(-1.5, 4.9, -0.9), lm, list);
      }
    }
    if (has('rocks')) { const list = []; for (let i = 0; i < 120; i++) { const p = spot(W / 2 + 3, 90); if (!p) continue; list.push({ x: p[0], y: this.yAt(p[0], p[1]) + 0.2, z: p[1], s: 0.6 + rnd() * 2.2, sy: 0.4 + rnd() * 1.2, ry: rnd() * 6, c: new THREE.Color(has('cacti') ? 0x9a6a40 : 0x7c7f80).multiplyScalar(0.75 + rnd() * 0.4) }); }
      inst(new THREE.DodecahedronGeometry(1.4, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), list); }
    if (has('cacti')) { const list = []; for (let i = 0; i < 70; i++) { const p = spot(W / 2 + 6, 110); if (!p) continue; list.push({ x: p[0], y: 0, z: p[1], s: 0.8 + rnd() * 0.8, ry: rnd() * 6 }); }
      const cm = new THREE.MeshLambertMaterial({ color: 0x4f7a3a, flatShading: true });
      inst(new THREE.CylinderGeometry(0.55, 0.65, 6, 8).translate(0, 3, 0), cm, list); inst(new THREE.CylinderGeometry(0.35, 0.4, 2.4, 8).translate(1.3, 3.8, 0), cm, list); inst(new THREE.CylinderGeometry(0.33, 0.38, 2, 8).translate(-1.2, 3.2, 0), cm, list);
      inst(new THREE.BoxGeometry(1.2, 0.5, 0.5).translate(0.7, 2.7, 0), cm, list); inst(new THREE.BoxGeometry(1.1, 0.45, 0.45).translate(-0.65, 2.3, 0), cm, list); }
    if (has('buildings')) {
      const night = (th.lit || 0) >= 0.9; const r2 = rng(13);
      const mk = (wall, lit) => canvasTex(128, 256, (g, w, h) => { g.fillStyle = wall; g.fillRect(0, 0, w, h); speckle(g, w, h, 800, ['rgba(0,0,0,.15)', 'rgba(255,255,255,.05)'], 1, 2, r2); for (let y = 10; y < h - 6; y += 22) for (let x = 8; x < w - 8; x += 20) { const on = r2() < lit; g.fillStyle = on ? (r2() < 0.8 ? '#ffd383' : '#bfe3ff') : (night ? '#141a22' : '#2b3440'); g.fillRect(x, y, 12, 14); if (!on && !night) { g.fillStyle = 'rgba(150,190,230,.25)'; g.fillRect(x, y, 12, 5); } } });
      const walls = night ? ['#2a2e35', '#353a44', '#23272d'] : ['#9a6b55', '#b59a7c', '#7d7f86', '#a8846a', '#c2b6a2'];
      const mats = walls.map(wc => { const t = mk(wc, night ? 0.45 : (th.lit || 0) * 0.5); t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshLambertMaterial({ map: t, emissive: night || th.lit ? 0xffffff : 0, emissiveMap: night || th.lit ? t : null, emissiveIntensity: night ? 0.55 : 0.25 }); });
      const roof = new THREE.MeshLambertMaterial({ color: night ? 0x1a1d22 : 0x4a4a4e });
      for (let i = 0; i < 150; i++) { const h = 16 + rnd() * 70, w = 12 + rnd() * 14, d = 12 + rnd() * 14; const p = spot(W / 2 + 9 + Math.hypot(w, d) / 2, 120); if (!p) continue; const mat = mats[Math.floor(rnd() * mats.length)].clone(); mat.map = mat.map.clone(); mat.map.needsUpdate = true; mat.map.repeat.set(w / 13, h / 26); if (mat.emissiveMap) mat.emissiveMap = mat.map;
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mat, mat, roof, roof, mat, mat]); b.position.set(p[0], h / 2 - 0.6, p[1]); b.rotation.y = Math.round(rnd() * 4) * Math.PI / 2 + (rnd() - 0.5) * 0.1; b.castShadow = true; b.receiveShadow = true; S.add(b);
        if (rnd() < 0.3) { const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 3, 8), roof); tank.position.set(p[0], h + 1, p[1]); S.add(tank); } } }
    if (has('sidewalk')) { const list = []; this.samples.forEach((s, i) => { if (i % 3) return; for (const sg of [-1, 1]) { const q = side(i, sg, W / 2 + 1.6); list.push({ x: q.x, y: q.y + 0.1, z: q.z, s: 1, ry: Math.atan2(s.t.x, s.t.z) }); } });
      inst(new THREE.BoxGeometry(3.2, 0.3, 2.6), new THREE.MeshLambertMaterial({ color: 0x8c8c90 }), list, false); }
    if (has('neon')) { const cols = ['#ff2e88', '#2ee6ff', '#ffd23e', '#7dff5a', '#b05bff']; const words = ['BAR', 'MOTO', 'GARAGE', 'DOGZ', 'HÔTEL', 'PIZZA', 'NUIT'];
      for (let k = 0; k < 18; k++) { const i = Math.floor((0.04 + k / 18 * 0.92) * (this.samples.length - 1)), sg = k % 2 ? 1 : -1, q = side(i, sg, W / 2 + 5.5); const col = cols[k % cols.length];
        const t = canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#0b0d12'; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12); g.shadowColor = col; g.shadowBlur = 14; g.fillStyle = col; g.font = 'bold 56px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(words[k % words.length], w / 2, h / 2 + 2); });
        const sgn = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.25), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); sgn.position.set(q.x, q.y + 6 + (k % 3), q.z); sgn.lookAt(this.samples[i].p.clone().setY(sgn.position.y)); S.add(sgn); this.lightSpots.push({ x: q.x, y: this.samples[i].p.y, z: q.z, c: col }); } }
    if (has('hangar')) for (let i = 0; i < 5; i++) { const p = spot(40, 120); if (!p) continue; const g = new THREE.Group(); const hm = new THREE.MeshStandardMaterial({ color: 0x9aa1aa, roughness: 0.5, metalness: 0.5 });
      const hg = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 44, 20, 1, false, 0, Math.PI), hm); hg.rotation.z = Math.PI / 2; hg.rotation.y = Math.PI / 2; hg.castShadow = true;
      const door = new THREE.Mesh(new THREE.CircleGeometry(15.5, 20, 0, Math.PI), new THREE.MeshLambertMaterial({ color: 0x2a2d33 })); door.position.z = 22.05; g.add(hg, door); g.position.set(p[0], -0.5, p[1]); g.rotation.y = rnd() * 6; S.add(g); }
    if (has('windsock')) { const i = Math.floor(this.samples.length * 0.6), q = side(i, 1, W / 2 + 14); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 9, 6), new THREE.MeshLambertMaterial({ color: 0xdddddd })); pole.position.set(q.x, 4.5, q.z); S.add(pole);
      const sock = new THREE.Mesh(new THREE.ConeGeometry(0.8, 4, 10, 1, true), new THREE.MeshLambertMaterial({ color: 0xff6a1a, side: THREE.DoubleSide })); sock.rotation.z = Math.PI / 2; sock.position.set(q.x + 2, 8.6, q.z); S.add(sock); }
    if (has('fence')) { const list = []; this.samples.forEach((s, i) => { if (i % 4) return; for (const sg of [-1, 1]) { const q = side(i, sg, W / 2 + 6); list.push({ x: q.x, y: q.y + 0.6, z: q.z, s: 1, ry: Math.atan2(s.t.x, s.t.z) }); } });
      inst(new THREE.BoxGeometry(0.15, 1.2, 0.15), new THREE.MeshLambertMaterial({ color: 0x6b5a45 }), list); }
    if (has('rail')) { const rm = new THREE.MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.35, metalness: 0.7 }); const posts = [];
      for (const sg of [-1, 1]) { const pts = [], ix = []; this.samples.forEach((s, i) => { const a = side(i, sg, W / 2 + 2.6); pts.push(a.x, a.y + 0.55, a.z, a.x, a.y + 0.95, a.z); if (i < this.samples.length - 1) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } if (i % 5 === 0) posts.push({ x: a.x, y: a.y + 0.4, z: a.z, s: 1 }); });
        const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); rg.setIndex(ix); rg.computeVertexNormals(); const m = new THREE.Mesh(rg, rm.clone()); m.material.side = THREE.DoubleSide; S.add(m); }
      inst(new THREE.BoxGeometry(0.18, 0.9, 0.18), new THREE.MeshLambertMaterial({ color: 0x6d7378 }), posts); }
    if (has('stands')) { const sm = new THREE.MeshLambertMaterial({ color: 0x59606a }), roofM = new THREE.MeshLambertMaterial({ color: 0xc8102e, side: THREE.DoubleSide });
      const crowd = canvasTex(512, 64, (g, w, h) => { const r2 = rng(17); g.fillStyle = '#3d4249'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 12) for (let x = 2; x < w; x += 7) { g.fillStyle = `hsl(${r2() * 360},${40 + r2() * 50}%,${35 + r2() * 35}%)`; g.fillRect(x + r2() * 2, y + r2() * 2, 5, 5); g.fillStyle = '#e2b48c'; g.fillRect(x + 1 + r2(), y - 3, 3, 3); } });
      crowd.wrapS = crowd.wrapT = THREE.RepeatWrapping; crowd.repeat.set(3, 1); this.crowdT = crowd;
      for (let i = 0; i < 3; i++) { const s = this.samples[Math.floor((0.12 + i * 0.3) * this.samples.length)]; const st = new THREE.Group();
        for (let r = 0; r < 6; r++) { const step = new THREE.Mesh(new THREE.BoxGeometry(44, 1.4, 2.6), sm); step.position.set(0, r * 1.4, r * 2.6); step.castShadow = true; st.add(step); const fan = new THREE.Mesh(new THREE.PlaneGeometry(44, 1.4), new THREE.MeshLambertMaterial({ map: crowd })); fan.position.set(0, r * 1.4 + 1.4, r * 2.6 - 0.6); st.add(fan); }
        const rf = new THREE.Mesh(new THREE.PlaneGeometry(46, 12), roofM); rf.rotation.x = -Math.PI / 2 + 0.25; rf.position.set(0, 13, 7); st.add(rf);
        for (const sx of [-22, 22]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 13, 0.5), sm); p.position.set(sx, 6.5, 14); st.add(p); }
        st.position.copy(s.p).addScaledVector(s.side, -(W / 2 + 14)); st.lookAt(s.p.clone().setY(st.position.y)); st.rotateY(Math.PI); S.add(st); } }
    if (has('flags')) { const cols = [0xc8102e, 0xf2b632, 0x1e6fd9, 0xffffff];
      this.samples.forEach((s, i) => { if (i % 45 || !i) return; const q = side(i, 1, W / 2 + 4); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 7, 6), new THREE.MeshLambertMaterial({ color: 0xeeeeee })); pole.position.set(q.x, q.y + 3.5, q.z); S.add(pole);
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshLambertMaterial({ color: cols[(i / 45) % 4], side: THREE.DoubleSide })); fl.position.set(q.x + 1.2, q.y + 6.2, q.z); fl.rotation.y = fl.userData.r = rnd(); S.add(fl); (this.flagList = this.flagList || []).push(fl); }); }
    if (has('kerbs')) { // bordures rouges et blanches posées à plat
      const kt = canvasTex(64, 16, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff' : '#d01020'; g.fillRect(i * 8, 0, 8, 16); } }); kt.wrapS = kt.wrapT = THREE.RepeatWrapping;
      for (const sg of [-1, 1]) { const pts = [], uvs = [], ix = []; this.samples.forEach((s, i) => { const a = side(i, sg, W / 2), b = side(i, sg, W / 2 + 1.4); pts.push(a.x, a.y + 0.1, a.z, b.x, b.y + 0.06, b.z); uvs.push(i * this.len / 500 / 6, 0, i * this.len / 500 / 6, 1); if (i < this.samples.length - 1) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } });
        const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); kg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); kg.setIndex(ix); kg.computeVertexNormals();
        const km = new THREE.Mesh(kg, new THREE.MeshLambertMaterial({ map: kt, side: THREE.DoubleSide })); km.receiveShadow = true; S.add(km); } }
    if (has('cones') || tr.cones) { const list = []; this.samples.forEach((s, i) => { if (has('cones') && i % 25 === 0) { const q = side(i, (i / 25) % 2 ? 1 : -1, W / 2 + 1); list.push({ x: q.x, y: q.y, z: q.z, s: 1 }); } if (tr.cones && i % 40 === 0 && i) list.push({ x: s.p.x, y: s.p.y, z: s.p.z, s: 1.1 }); });
      inst(new THREE.ConeGeometry(0.5, 1.4, 10).translate(0, 0.7, 0), new THREE.MeshLambertMaterial({ color: 0xff6a12 }), list);
      inst(new THREE.CylinderGeometry(0.33, 0.4, 0.22, 10).translate(0, 0.75, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), list, false); }
    if (has('boards')) { // panneaux publicitaires BIKER DOGZ
      const logo = new THREE.TextureLoader().load('img/logo.webp'); logo.encoding = THREE.sRGBEncoding;
      const bgT = canvasTex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1a1210'); gr.addColorStop(1, '#3a2414'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2b632'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); });
      for (let k = 0; k < 6; k++) { const i = Math.floor((0.08 + k * 0.16) * (this.samples.length - 1)), sg = k % 2 ? 1 : -1, q = side(i, sg, W / 2 + 7.5); const g = new THREE.Group();
        const panel = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: bgT })); const lg = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 3.2), new THREE.MeshBasicMaterial({ map: logo, transparent: true })); lg.position.z = 0.05;
        const back = new THREE.Mesh(new THREE.BoxGeometry(9.3, 4.8, 0.3), new THREE.MeshLambertMaterial({ color: 0x222222 })); back.position.z = -0.2; back.castShadow = true;
        for (const lx of [-3.2, 3.2]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4, 0.3), new THREE.MeshLambertMaterial({ color: 0x333333 })); leg.position.set(lx, -4.2, -0.2); g.add(leg); }
        g.add(panel, lg, back); g.position.set(q.x, q.y + 6, q.z); g.lookAt(this.samples[Math.min(this.samples.length - 1, i + 8)].p.clone().setY(g.position.y)); S.add(g); } }
    if (has('lamps')) { const glT = softTex('rgba(255,220,150,1)', 'rgba(255,200,120,0)'), pm = new THREE.MeshLambertMaterial({ color: 0x3a3a3e }), list = [];
      this.samples.forEach((s, i) => { if (i % 24) return; const sg = (i / 24) % 2 ? 1 : -1, q = side(i, sg, W / 2 + 3); list.push({ x: q.x, y: q.y, z: q.z, s: 1 });
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 2.4), pm); arm.position.set(q.x, q.y + 8, q.z); arm.lookAt(s.p.clone().setY(q.y + 8)); arm.translateZ(1.1); S.add(arm);
        const bp = q.clone().addScaledVector(s.side, -sg * 2.4); bp.y += 7.8;
        this.lightSpots.push({ x: bp.x, y: s.p.y, z: bp.z, c: '#ffd58a' });
        if (th.lit) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85 })); gl.position.copy(bp); gl.scale.set(5, 5, 1); S.add(gl);
          const pool = new THREE.Mesh(new THREE.CircleGeometry(6.5, 24), new THREE.MeshBasicMaterial({ map: softTex('rgba(255,215,140,.55)', 'rgba(255,215,140,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; pool.position.set(bp.x, s.p.y + 0.12, bp.z); S.add(pool); } });
      inst(new THREE.CylinderGeometry(0.15, 0.22, 8, 6).translate(0, 4, 0), pm, list); }
    if (has('rain') || has('snowfall')) { const g = new THREE.BufferGeometry(), v = []; for (let i = 0; i < (this.q === 'eco' ? 1200 : 3000); i++) v.push((rnd() - 0.5) * 200, rnd() * 70, (rnd() - 0.5) * 200); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      this.precip = new THREE.Points(g, new THREE.PointsMaterial({ color: has('rain') ? 0xb5d0ea : 0xffffff, size: has('rain') ? 0.28 : 0.55, transparent: true, opacity: has('rain') ? 0.7 : 0.95 })); this.precip.userData.speed = has('rain') ? 55 : 7; this.scene.add(this.precip); }
  }
  extras(th) {
    const THREE = T(), S = this.scene, W = this.W, N = this.samples.length;
    // étincelles (bitume seulement)
    if (['asphalt', 'track', 'wet'].includes(th.road)) { const n = 80, pos = new Float32Array(n * 3).fill(-999);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.sparks = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffb347, size: 0.3, map: softTex('rgba(255,255,255,1)', 'rgba(255,255,255,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      this.sparks.frustumCulled = false; this.sparkV = Array.from({ length: n }, () => ({ l: 0 })); this.sparkI = 0; S.add(this.sparks); }
    // traces de pneus : au départ et dans les virages serrés
    if (['asphalt', 'track', 'wet'].includes(th.road)) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: th.road === 'wet' ? 0.25 : 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const strip = (i0, i1, off, w) => { const pts = [], ix = []; for (let i = i0; i <= i1; i++) { const sm = this.samples[i], a = sm.p.clone().addScaledVector(sm.side, off - w / 2), b = sm.p.clone().addScaledVector(sm.side, off + w / 2); pts.push(a.x, a.y + 0.07, a.z, b.x, b.y + 0.07, b.z); if (i < i1) { const k = (i - i0) * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setIndex(ix); S.add(new THREE.Mesh(g, mat)); };
      const startN = Math.min(N - 2, Math.round(28 / this.len * N));
      for (const ln of [-2.6, 2.6]) for (const d of [-0.35, 0.35]) strip(0, startN, ln + d, 0.22);
      const curv = this.samples.map((sm, i) => { const t2 = this.samples[Math.min(N - 1, i + 6)].t; return Math.abs(sm.t.x * t2.z - sm.t.z * t2.x); });
      for (let k = 0; k < 4; k++) { let bi = -1, bv = 0.02; curv.forEach((v, i) => { if (v > bv && i > 20 && i < N - 20) { bv = v; bi = i; } }); if (bi < 0) break;
        for (let j = bi - 22; j <= bi + 22; j++) if (curv[j] !== undefined) curv[j] = 0;
        for (const ln of [-1.2, 1.6]) strip(Math.max(0, bi - 14), Math.min(N - 1, bi + 14), ln, 0.18); }
    }
    // reflets des lumières sur la route mouillée
    if (th.props.includes('streaks') && this.lightSpots.length) {
      const tex = canvasTex(32, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.35, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const g2 = g.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = g2; g.fillRect(0, 0, w, h); });
      for (const L of this.lightSpots) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: L.c, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }));
        m.center.set(0.5, 1); m.scale.set(1.6, 9, 1); m.position.set(L.x, L.y + 0.1, L.z); m.renderOrder = 1; S.add(m); }
    }
  }
  yAt(x, z) { let best = 1e9, y = 0; for (const s of this.samples) { const d = (s.p.x - x) ** 2 + (s.p.z - z) ** 2; if (d < best) { best = d; y = s.p.y; } } return Math.min(y, 0) - 0.4; }
  place(ua, ub) {
    [ua, ub].forEach((u, k) => { const b = this.bikes[k]; b.pu = b.u; b.u = u; const i = Math.min(this.samples.length - 1, Math.round(u * (this.samples.length - 1))); const s = this.samples[i];
      const p = s.p.clone().addScaledVector(s.side, b.lane); b.pos = p; b.tan = s.t;
      b.sp.position.set(p.x, p.y + (b.views ? 0.06 : 0.2), p.z); b.sh.position.set(p.x, p.y + 0.12, p.z); b.sh.rotation.z = Math.atan2(s.t.x, s.t.z);
      const ahead = this.curve.getPointAt(Math.min(1, u + 0.01)).addScaledVector(s.side, b.lane);
      const s1 = b.sp.position.clone().project(this.cam), s2 = ahead.clone().setY(ahead.y + 1.8).project(this.cam);
      const f = (s2.x - s1.x) < -0.0005 ? -1 : (s2.x - s1.x) > 0.0005 ? 1 : b.flip;
      if (b.views) { // vues complètes : côté droit, côté gauche, face ou dos selon la caméra
        b.flip = f; const dx = p.x - this.cam.position.x, dz = p.z - this.cam.position.z, dl = Math.hypot(dx, dz) || 1, dot = (s.t.x * dx + s.t.z * dz) / dl;
        let v = dot > 0.95 ? 'b' : dot < -0.93 ? 'f' : f > 0 ? 'r' : 'l'; if (b.view === 'b' && dot > 0.9) v = 'b'; if (b.view === 'f' && dot < -0.88) v = 'f';
        if (v !== b.view && b.views[v]) { b.view = v; b.t.image = b.views[v]; b.t.repeat.x = 1; b.t.offset.x = 0; b.t.needsUpdate = true; this.setScale(); } }
      else if (f !== b.flip) { b.flip = f; b.t.repeat.x = f; b.t.offset.x = f < 0 ? 1 : 0; b.t.needsUpdate = true; }
      // nuage fixe à la base du pilote, légèrement vers l'arrière
      const back = s.t.clone().multiplyScalar(-1.2); b.cloud.position.set(p.x + back.x, p.y + 0.9, p.z + back.z); const w = 4.6 * b.ar; b.cloud.scale.set(w * 1.05, 2.6, 1);
      if (b.head) { const fr = s.t.clone().multiplyScalar(2.2); b.head.position.set(p.x + fr.x, p.y + 2.2, p.z + fr.z); }
      const t2 = this.samples[Math.min(this.samples.length - 1, i + 6)].t; b.curv = (s.t.x * t2.z - s.t.z * t2.x);
      const bk2 = s.t.clone().multiplyScalar(-(1.4 + 0.7 * b.ar)); b.flame.position.set(p.x + bk2.x, p.y + 0.9, p.z + bk2.z); });
  }
  /* poussière, fumée, gerbes d'eau ou de neige derrière les pilotes */
  tickFx(dt) {
    const THREE = T(); if (!this.bikes) return;
    for (const b of this.bikes) {
      const v = Math.max(0, b.u - b.pu) * this.len / Math.max(dt, 1e-3);
      const t = this._t || 0; b.sp.position.y += Math.sin(t * 18 + b.lane) * 0.04 * Math.min(1, v / 20);
      b.em += dt * Math.min(26, v * 0.6);
      while (b.em >= 1) { b.em -= 1; const pp = b.parts.find(q => q.life <= 0); if (!pp || !b.pos) break;
        pp.life = 1; pp.max = 0.5 + Math.random() * 0.5; const bk = b.tan.clone().multiplyScalar(-(1.5 + Math.random() * 1.5));
        pp.s.position.set(b.pos.x + bk.x + (Math.random() - 0.5) * 2.5, b.pos.y + 0.3 + Math.random() * 0.3, b.pos.z + bk.z + (Math.random() - 0.5) * 2.5);
        pp.v.copy(b.tan).multiplyScalar(-(1.5 + Math.random() * 2.5)).add(new THREE.Vector3((Math.random() - 0.5) * 2, 0.3 + Math.random() * 0.8, (Math.random() - 0.5) * 2)); pp.sz = 1.3 + Math.random() * 1.1; }
      for (const pp of b.parts) { if (pp.life <= 0) continue; pp.life -= dt / pp.max; if (pp.life <= 0) { pp.s.material.opacity = 0; continue; }
        pp.s.position.addScaledVector(pp.v, dt); const a = 1 - pp.life, sz = pp.sz * (1 + a * 1.6); pp.s.scale.set(sz, sz, 1); pp.s.material.opacity = 0.6 * pp.life * Math.min(1, a * 6) * Math.min(1, Math.max(0, pp.s.position.distanceTo(this.cam.position) - 5) / 10); }
      b.cloud.material.opacity = (this.theme.road === 'dirt' || this.theme.road === 'snow' ? 0.6 : 0.38) + Math.min(0.3, v / 80);
      // inclinaison dans les virages, roue arrière au départ et au nitro
      b.leanT = Math.max(-0.42, Math.min(0.42, -b.curv * 9)) * Math.min(1, v / 25);
      b.lean += (b.leanT - b.lean) * Math.min(1, dt * 5);
      const el = this._el || 0, whT = (el > 0 && el < 650 ? 0.16 : 0) + (b.boost > 0.6 ? 0.13 : 0);
      b.wh += (whT - b.wh) * Math.min(1, dt * 7);
      b.sp.material.rotation = b.views && (b.view === 'f' || b.view === 'b') ? b.lean * (b.view === 'b' ? -0.9 : 0.9) : b.lean * b.flip * 0.6 + b.wh * b.flip;
      b.sh.scale.set(1 + Math.abs(b.lean), 1, 1);
      // flamme du nitro
      if (b.boost > 0) { b.boost -= dt; b.flame.material.opacity = Math.min(1, b.boost * 2) * (0.75 + Math.random() * 0.25); const fl = 0.85 + Math.random() * 0.3; b.flame.scale.set(3.6 * fl, 1.5 * fl, 1); b.flame.material.rotation = b.flip < 0 ? Math.PI : 0; }
      else b.flame.material.opacity = 0;
      // étincelles quand ça frotte dans les virages (sur le bitume)
      if (this.sparks && Math.abs(b.lean) > 0.25 && v > 25 && Math.random() < dt * 30) this.spark(b);
    }
    this.spd = this.bikes.reduce((a, b) => Math.max(a, Math.max(0, b.u - b.pu) * this.len / Math.max(dt, 1e-3)), 0);
    const kick = Math.max(0, ...this.bikes.map(b => b.boost));
    const fov = this.baseFov + Math.min(1, kick) * 9; if (Math.abs(this.cam.fov - fov) > 0.05) { this.cam.fov += (fov - this.cam.fov) * Math.min(1, dt * 6); this.cam.updateProjectionMatrix(); }
    if (this.sparks) { const a = this.sparks.geometry.attributes.position, sv = this.sparkV; let any = false;
      for (let i = 0; i < sv.length; i++) { if (sv[i].l <= 0) continue; any = true; sv[i].l -= dt; sv[i].vy -= 22 * dt; a.array[i * 3] += sv[i].vx * dt; a.array[i * 3 + 1] = Math.max(sv[i].y0, a.array[i * 3 + 1] + sv[i].vy * dt); a.array[i * 3 + 2] += sv[i].vz * dt; if (sv[i].l <= 0) a.array[i * 3 + 1] = -999; }
      if (any) a.needsUpdate = true; }
    if (this.confetti) { const a = this.confetti.geometry.attributes.position, cv = this.confV; for (let i = 0; i < cv.length; i++) { a.array[i * 3] += cv[i].vx * dt; a.array[i * 3 + 1] = Math.max(this.confY, a.array[i * 3 + 1] + cv[i].vy * dt); a.array[i * 3 + 2] += cv[i].vz * dt; cv[i].vy = Math.max(-4, cv[i].vy - 6 * dt); cv[i].vx += Math.sin((this._t || 0) * 3 + i) * dt * 2; } a.needsUpdate = true; }
    if (this.flagList) { const tt = this._t || 0; this.flagList.forEach((f, i) => { f.rotation.y = f.userData.r + Math.sin(tt * 4 + i) * 0.35; }); }
    if (this.crowdT) { this.crowdT.offset.y = Math.abs(Math.sin((this._t || 0) * 6)) * 0.02; }
    this.dynamics(dt);
  }
  spark(b) { const THREE = T(); const a = this.sparks.geometry.attributes.position, sv = this.sparkV;
    for (let n = 0; n < 4; n++) { const i = this.sparkI = (this.sparkI + 1) % sv.length; const bk = b.tan.clone().multiplyScalar(-0.6);
      a.array[i * 3] = b.pos.x + bk.x; a.array[i * 3 + 1] = b.pos.y + 0.35; a.array[i * 3 + 2] = b.pos.z + bk.z;
      sv[i] = { l: 0.35 + Math.random() * 0.3, vx: -b.tan.x * 6 + (Math.random() - 0.5) * 5, vy: 2 + Math.random() * 4, vz: -b.tan.z * 6 + (Math.random() - 0.5) * 5, y0: b.pos.y + 0.15 }; }
    a.needsUpdate = true; }
  /* météo et lumière qui changent pendant la course */
  dynamics(dt) {
    const th = this.theme, lead = this.bikes ? Math.max(this.bikes[0].u, this.bikes[1].u) : 0, d = th.dyn; if (!d) return;
    if (d.fog) this.scene.fog.far = this.fog0 + (d.fog - this.fog0) * Math.min(1, lead * 1.3);
    if (d.sunset && this.sun) { const k = Math.min(1, lead); this.sun.intensity = this.sun0 * (1 - 0.45 * k); this.sun.color.copy(this.sunC0).lerp(this.sunC1, k); }
    if (d.flash && this.hemi) { this.flashT = (this.flashT || 0) - dt; if (this.flashT <= 0 && Math.random() < dt * 0.35) this.flashT = 0.18; this.hemi.intensity = this.hemi0 + (this.flashT > 0 ? 2.6 * (Math.random() < 0.6 ? 1 : 0.3) : 0); }
    if (d.snow && this.precip) this.precip.userData.speed = 7 + lead * 9;
  }
  /* confettis à l'arrivée */
  party() { if (this.confetti || !this.scene) return; const THREE = T(); const fin = this.samples[this.samples.length - 1].p, n = 260, pos = [], col = [], cv = [];
    const cols = [[1, .23, .3], [1, .84, .25], [.2, .7, 1], [.4, 1, .5], [1, 1, 1], [.8, .4, 1]];
    for (let i = 0; i < n; i++) { pos.push(fin.x + (Math.random() - 0.5) * 14, fin.y + 9 + Math.random() * 3, fin.z + (Math.random() - 0.5) * 8); col.push(...cols[i % cols.length]); cv.push({ vx: (Math.random() - 0.5) * 9, vy: 3 + Math.random() * 6, vz: (Math.random() - 0.5) * 9 }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    this.confetti = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.5, vertexColors: true, toneMapped: false, map: canvasTex(16, 16, (g) => { g.fillStyle = '#fff'; g.fillRect(3, 5, 10, 6); }), transparent: true, alphaTest: 0.5 })); this.confV = cv; this.confY = fin.y + 0.1; this.scene.add(this.confetti); }
  camAt(ph, lead = 0, dt = 1) {
    const THREE = T(); const c = this.center, sz = this.box.getSize(new THREE.Vector3()), span = Math.max(sz.x, sz.z, 80);
    let pos, look;
    if (ph === 0) { // vue d'ensemble qui tourne lentement, puis plongée vers la ligne de départ
      const a = (this._t || 0) * 0.25; const s0 = this.samples[0];
      const k = Math.min(1, (this._t || 0) / 1.2), e = k * k * (3 - 2 * k);
      const p0 = new THREE.Vector3(c.x + Math.sin(a) * span * 0.5, c.y + span * 0.35 + 18, c.z + Math.cos(a) * span * 0.5 + span * 0.2);
      const p1 = s0.p.clone().addScaledVector(s0.side, 11).addScaledVector(s0.t, -9).add(new THREE.Vector3(0, 3.2, 0));
      pos = p0.lerp(p1, e * 0.85); look = c.clone().lerp(s0.p.clone().addScaledVector(s0.t, 6).setY(s0.p.y + 2), e); }
    else if (ph === 1) { // caméra de poursuite, de trois quarts : les deux pilotes bien en vue
      const b = this.bikes; const mid = b[0].pos && b[1].pos ? b[0].pos.clone().lerp(b[1].pos, 0.5) : this.curve.getPointAt(lead);
      const um = Math.min(1, ((b[0].u || 0) + (b[1].u || 0)) / 2), s = this.samples[Math.round(um * (this.samples.length - 1))];
      const gap = b[0].pos && b[1].pos ? b[0].pos.distanceTo(b[1].pos) : 0, back = 9 + Math.min(10, gap * 0.4);
      const port = this.cam.aspect < 1, bd = port ? back * 1.1 + 2 : back * 1.1 + 2.5;
      const ub = Math.max(0, um - bd / this.len), sb = this.samples[Math.round(ub * (this.samples.length - 1))];
      const ext = Math.max(0, bd - um * this.len); // avant la ligne de départ : on recule en ligne droite
      pos = sb.p.clone().addScaledVector(sb.side, port ? 6.2 : 7).addScaledVector(sb.t, -ext).add(new THREE.Vector3(0, port ? 4.4 : 4.2, 0)); pos.y = Math.max(pos.y, mid.y + (port ? 4.4 : 4.2));
      look = mid.clone().addScaledVector(s.t, port ? 6 : 4).add(new THREE.Vector3(0, 1.6, 0)); }
    else { const s = this.samples[this.samples.length - 1], back = this.curve.getPointAt(0.96); pos = s.p.clone().addScaledVector(s.side, 7).add(new THREE.Vector3(0, 3.5, 0)).addScaledVector(this.curve.getTangentAt(1), 16); look = back.clone().add(new THREE.Vector3(0, 1.8, 0)); }
    if (!this._cp || dt >= 1) { this._cp = pos.clone(); this._cl = look.clone(); } else { this._cp.lerp(pos, dt); this._cl.lerp(look, dt); }
    this.cam.position.copy(this._cp); this.cam.lookAt(this._cl);
    // le ciel suit la caméra, le soleil éclaire autour d'elle (ombres nettes)
    if (this.sky) this.sky.position.copy(this.cam.position);
    if (this.sun) { const f = this._cl; this.sun.position.copy(f).addScaledVector(this.sunDir, 220); this.sun.target.position.copy(f); this.sun.target.updateMatrixWorld(); }
  }
  /* joue la course : durées en ms pour chaque pilote ; renvoie une promesse */
  /* joue la course : durées en ms pour chaque pilote ; opt.gate = promesse qui retient le départ (feux du mode Pilote) */
  run(durA, durB, onFrame, opt = {}) {
    return new Promise(done => {
      const intro = 1400, t0 = performance.now(); let last = t0, ph = 0, open = !opt.gate, tS = null, vt = 0; this.slow = false;
      if (opt.gate) opt.gate.then(() => { open = true; });
      this.P = [0, 0]; this.rate = [1 / durA, 1 / durB]; this.tEnd = [durA, durB];
      const ease = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      const loop = now => {
        const fdt = (now - last) / 1000; if (tS !== null && fdt < 0.5) { this._fn = (this._fn || 0) + 1; this._fs = (this._fs || 0) + fdt; }
        const dt = Math.min(0.05, (now - last) / 1000), last0 = last; last = now; this._t = (now - t0) / 1000;
        if (tS === null && open && now - t0 >= intro) tS = now;
        const near = Math.max(this.P[0], this.P[1]) > 0.9 && Math.min(this.P[0], this.P[1]) < 1;
        this.slow = !!opt.photo && near; const ts = this.slow ? 0.28 : 1;
        if (tS !== null) vt += (now - last0) * ts;
        const t = tS === null ? -1 : vt; this._el = t;
        if (t > 0) for (let k = 0; k < 2; k++) this.P[k] = Math.min(1, this.P[k] + dt * 1000 * this.rate[k] * ts);
        if (Math.max(this.P[0], this.P[1]) >= 1) this.party();
        const ua = ease(this.P[0]), ub = ease(this.P[1]);
        const lead = Math.max(ua, ub);
        const nph = t <= 0 ? 0 : lead > 0.93 ? 2 : 1;
        if (nph !== ph) { ph = nph; this._cut = ph === 2; }
        this.place(ua, ub);
        this.camAt(ph, lead, this._cut ? 1 : Math.min(1, dt * (ph === 1 && t < 500 ? 4 : 14))); this._cut = false;
        this.tickFx(dt);
        if (this.precip) { const a = this.precip.geometry.attributes.position; for (let i = 1; i < a.array.length; i += 3) { a.array[i] -= this.precip.userData.speed * dt; if (a.array[i] < 0) a.array[i] += 70; } a.needsUpdate = true; this.precip.position.set(this.cam.position.x, this.cam.position.y - 30, this.cam.position.z); }
        this.draw(); if (onFrame) onFrame(t, ua, ub, this.P);
        if (!(this.P[0] >= 1 && this.P[1] >= 1 && t > Math.max(...this.tEnd) + 600)) this.raf = requestAnimationFrame(loop); else done();
      };
      this.raf = requestAnimationFrame(loop);
    });
  }
  /* change la durée totale d'un pilote en pleine course (nitro) : il arrive pile à la nouvelle heure */
  retime(k, total) { const el = Math.max(0, this._el || 0); this.tEnd[k] = total; this.rate[k] = (1 - this.P[k]) / Math.max(250, total - el); }
  boost(k) { if (this.bikes && this.bikes[k]) this.bikes[k].boost = 1.1; }
  still() { if (this.scene && this.bikes) this.draw(); }
  disposeScene() { this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map && !Object.values(this.texCache).includes(m.map)) m.map.dispose(); m.dispose(); }); }); this.precip = null; }
  destroy() { cancelAnimationFrame(this.raf); this.ro.disconnect(); if (this.scene) this.disposeScene(); this.r.dispose(); try { this.r.forceContextLoss(); } catch (e) {} this.r.domElement.remove(); }
}
G.R3D = { Race3D, ok: () => { try { if (!G.THREE) return false; const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } } };
})(typeof window !== 'undefined' ? window : globalThis);
