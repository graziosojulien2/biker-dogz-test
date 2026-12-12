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
const THEME = {
  strip: { sky: ['#4f97d0', '#f2d6a2'], ground: '#5b7a3c', road: 'asphalt', fog: [0xe8d6b0, 120, 700], sun: 1.0, props: ['hangar', 'cones'] },
  mountain: { sky: ['#5f9bd3', '#e4eef6'], ground: '#557a40', road: 'asphalt', fog: [0xdfe9f2, 150, 800], sun: 1.0, props: ['mountains', 'pines'] },
  circuit: { sky: ['#73afe0', '#eef4e2'], ground: '#4f8a3a', road: 'asphalt', fog: [0xe8f0e0, 160, 800], sun: 1.0, props: ['stands', 'kerbs', 'trees'] },
  dirt: { sky: ['#d79a55', '#f3dcb0'], ground: '#9a6a34', road: 'dirt', fog: [0xf0d3a2, 90, 600], sun: 1.05, props: ['rocks', 'mesas'] },
  city: { sky: ['#e2874a', '#f7d38c'], ground: '#3b3b3b', road: 'asphalt', fog: [0xf0b878, 90, 600], sun: 0.9, props: ['buildings'] },
  cityrain: { sky: ['#36424f', '#78858f'], ground: '#2b2f33', road: 'wet', fog: [0x5d6872, 50, 380], sun: 0.55, props: ['buildings', 'rain'] },
  night: { sky: ['#03050c', '#18203c'], ground: '#0e1420', road: 'asphalt', fog: [0x0b1020, 50, 420], sun: 0.18, props: ['lamps', 'stars', 'pines'] },
  snow: { sky: ['#9cc0de', '#f3f8fc'], ground: '#eef4f8', road: 'snow', fog: [0xf0f5fa, 80, 520], sun: 1.0, props: ['mountains', 'pines', 'snowfall'] },
};
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.anisotropy = 4; return t; }
function roadTex(kind) {
  return canvasTex(128, 256, (g, w, h) => {
    const base = { asphalt: '#3a3a3c', wet: '#2b2f35', dirt: '#a77a45', snow: '#cfd8df' }[kind];
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${kind === 'dirt' ? '60,40,20' : kind === 'snow' ? '255,255,255' : '0,0,0'},${Math.random() * 0.18})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    if (kind === 'asphalt' || kind === 'wet') {
      g.fillStyle = '#f2f2f2'; g.fillRect(4, 0, 5, h); g.fillRect(w - 9, 0, 5, h);
      g.fillStyle = '#f2b632'; g.fillRect(w / 2 - 3, 0, 6, h * 0.55);
      if (kind === 'wet') { g.fillStyle = 'rgba(160,190,220,.25)'; for (let i = 0; i < 14; i++) g.fillRect(Math.random() * w, Math.random() * h, 20, 8); }
    } else { g.fillStyle = kind === 'dirt' ? 'rgba(90,60,30,.35)' : 'rgba(150,170,185,.6)'; g.fillRect(w * 0.28, 0, 12, h); g.fillRect(w * 0.66, 0, 12, h); }
  });
}
function skyTex(a, b, stars) {
  return canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
}
function textTex(txt, bg, fg) { return canvasTex(512, 96, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = 'bold 60px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); }); }
function checker() { return canvasTex(64, 16, (g) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * 4, y * 4, 4, 4); } }); }

class Race3D {
  constructor(el) {
    const THREE = T(); this.el = el;
    this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.r.setPixelRatio(Math.min(2, G.devicePixelRatio || 1));
    this.r.outputEncoding = THREE.sRGBEncoding; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(this.r.domElement);
    this.cam = new THREE.PerspectiveCamera(55, 1, 0.5, 2000);
    this.texCache = {}; this.resize();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(el);
  }
  resize() { const w = this.el.clientWidth || 300, h = this.el.clientHeight || 200; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (this.scene) this.still(); }
  tex(url) { const THREE = T(); if (!this.texCache[url]) { const t = new THREE.TextureLoader().load(url); t.encoding = THREE.sRGBEncoding; this.texCache[url] = t; } return this.texCache[url]; }
  build(ev, imgA, imgB) {
    const THREE = T(); const th = THEME[ev.sc] || THEME.circuit; const tr = TRACKS[ev.pth] || TRACKS.straight;
    if (this.scene) this.disposeScene();
    const S = this.scene = new THREE.Scene(); this.theme = th;
    S.background = skyTex(th.sky[0], th.sky[1]);
    S.fog = new THREE.Fog(th.fog[0], th.fog[1], th.fog[2]);
    S.add(new THREE.HemisphereLight(0xffffff, 0x445533, 0.55 * th.sun + 0.15));
    const sun = new THREE.DirectionalLight(0xfff2dd, 0.9 * th.sun); sun.position.set(-120, 200, 80); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -260, right: 260, top: 260, bottom: -260, far: 700 }); S.add(sun);
    // la piste
    const curve = this.curve = new THREE.CatmullRomCurve3(tr.p.map(p => new THREE.Vector3(...p)), !!tr.closed, 'centripetal');
    const N = 500, W = 11, pos = [], uv = [], idx = [], len = curve.getLength();
    this.samples = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = curve.getPointAt(u), t = curve.getTangentAt(u), side = new THREE.Vector3().crossVectors(t, new THREE.Vector3(0, 1, 0)).normalize();
      this.samples.push({ p, side });
      const L = p.clone().addScaledVector(side, -W / 2), R = p.clone().addScaledVector(side, W / 2);
      pos.push(L.x, L.y + 0.05, L.z, R.x, R.y + 0.05, R.z); uv.push(0, u * len / 14, 1, u * len / 14);
      if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const rt = roadTex(th.road); rt.wrapS = rt.wrapT = THREE.RepeatWrapping;
    const road = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: rt, roughness: th.road === 'wet' ? 0.25 : 0.9, metalness: th.road === 'wet' ? 0.3 : 0 })); road.receiveShadow = true; S.add(road);
    // talus sous la route (pour les routes en hauteur)
    const sk = [], ski = [];
    this.samples.forEach((s, i) => { for (const sg of [-1, 1]) { const e = s.p.clone().addScaledVector(s.side, sg * W / 2); const f = s.p.clone().addScaledVector(s.side, sg * (W / 2 + 6)); sk.push(e.x, e.y, e.z, f.x, Math.min(0, e.y) - 0.5, f.z); } });
    for (let i = 0; i < N; i++) for (let sg = 0; sg < 2; sg++) { const a = (i * 2 + sg) * 2, b = ((i + 1) * 2 + sg) * 2; ski.push(a, a + 1, b, a + 1, b + 1, b); }
    const skg = new THREE.BufferGeometry(); skg.setAttribute('position', new THREE.Float32BufferAttribute(sk, 3)); skg.setIndex(ski); skg.computeVertexNormals();
    S.add(new THREE.Mesh(skg, new THREE.MeshLambertMaterial({ color: new THREE.Color(th.ground).multiplyScalar(0.8), side: THREE.DoubleSide })));
    // sol
    const box = new THREE.Box3().setFromPoints(this.samples.map(s => s.p)); this.box = box; const c = box.getCenter(new THREE.Vector3()); this.center = c;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400, 1, 1), new THREE.MeshLambertMaterial({ color: th.ground })); ground.rotation.x = -Math.PI / 2; ground.position.set(c.x, -0.6, c.z); ground.receiveShadow = true; S.add(ground);
    this.props(th, tr, c);
    // départ et arrivée
    const fin = this.samples[N], ck = checker(); ck.wrapS = ck.wrapT = THREE.RepeatWrapping; ck.repeat.set(1, 1);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, 2.4), new THREE.MeshBasicMaterial({ map: ck })); fl.position.copy(fin.p).add(new THREE.Vector3(0, 0.08, 0)); fl.rotation.x = -Math.PI / 2; fl.rotation.z = Math.atan2(fin.side.x, fin.side.z) + Math.PI / 2; S.add(fl);
    const arch = new THREE.Group(); const postM = new THREE.MeshStandardMaterial({ color: 0x222222 });
    for (const sg of [-1, 1]) { const pst = new THREE.Mesh(new THREE.BoxGeometry(0.8, 9, 0.8), postM); pst.position.set(sg * (W / 2 + 1), 4.5, 0); pst.castShadow = true; arch.add(pst); }
    const ban = new THREE.Mesh(new THREE.BoxGeometry(W + 3, 2.2, 0.5), [postM, postM, postM, postM, new THREE.MeshBasicMaterial({ map: textTex('ARRIVÉE', '#c8102e', '#ffe9a8') }), new THREE.MeshBasicMaterial({ map: textTex('ARRIVÉE', '#c8102e', '#ffe9a8') })]);
    ban.position.y = 9; arch.add(ban); arch.position.copy(fin.p); arch.lookAt(fin.p.clone().add(this.curve.getTangentAt(1))); S.add(arch);
    // les pilotes
    this.bikes = [imgA, imgB].map((url, k) => {
      const b0 = {}; const t = new THREE.TextureLoader().load(url, () => { setScale(); this.still(); }); t.encoding = THREE.sRGBEncoding; t.wrapS = THREE.RepeatWrapping;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: 0.08, fog: true }));
      const sh = new THREE.Mesh(new THREE.CircleGeometry(1.8, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 })); sh.rotation.x = -Math.PI / 2;
      S.add(sp); S.add(sh); return { sp, sh, t, lane: k ? 2.4 : -2.4, flip: 1, u: 0 };
    });
    const setScale = () => (this.bikes || []).forEach(b => { const im = b.t.image; const ar = im && im.width ? im.width / im.height : 1.6; b.sp.scale.set(3.6 * ar, 3.6, 1); });
    setScale();
    this.place(0, 0); this.camAt(0);
  }
  props(th, tr, c) {
    const THREE = T(), S = this.scene, rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const far = (x, z, d) => this.samples.every(s => (s.p.x - x) ** 2 + (s.p.z - z) ** 2 > d * d);
    const span = Math.max(this.box.max.x - this.box.min.x, this.box.max.z - this.box.min.z) + 120;
    const spot = (d0, d1) => { for (let k = 0; k < 40; k++) { const x = c.x + (rnd() - 0.5) * span * 1.4, z = c.z + (rnd() - 0.5) * span * 1.4; if (far(x, z, d0) && !far(x, z, d1)) return [x, z]; } return null; };
    const has = k => th.props.includes(k);
    if (has('mountains') || has('mesas')) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, R = span * 0.9 + rnd() * 160, h = 90 + rnd() * 140;
      const m = new THREE.Mesh(has('mesas') ? new THREE.CylinderGeometry(50, 80, h * 0.5, 7) : new THREE.ConeGeometry(70 + rnd() * 60, h, 6), new THREE.MeshLambertMaterial({ color: has('mesas') ? 0xb0703a : 0x6d7b8a, flatShading: true }));
      m.position.set(c.x + Math.cos(a) * R, (has('mesas') ? h * 0.25 : h / 2) - 1, c.z + Math.sin(a) * R); S.add(m);
      if (!has('mesas')) { const cap = new THREE.Mesh(new THREE.ConeGeometry(28, h * 0.3, 6), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true })); cap.position.set(m.position.x, h * 0.85 - 1, m.position.z); S.add(cap); } }
    if (has('pines') || has('trees')) { const tm = new THREE.MeshLambertMaterial({ color: has('trees') ? 0x2f6b2a : 0x24503a, flatShading: true }), wm = new THREE.MeshLambertMaterial({ color: 0x5a3a22 });
      for (let i = 0; i < 160; i++) { const p = spot(24, 100); if (!p) continue; const s = 0.8 + rnd() * 1.1, g = new THREE.Group();
        const top = new THREE.Mesh(has('trees') ? new THREE.SphereGeometry(4 * s, 7, 5) : new THREE.ConeGeometry(3.4 * s, 10 * s, 7), tm); top.position.y = has('trees') ? 7 * s : 8 * s; top.castShadow = true;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.5 * s, 0.6 * s, 4 * s, 5), wm); trunk.position.y = 2 * s; g.add(top, trunk); g.position.set(p[0], this.yAt(p[0], p[1]), p[1]); S.add(g); } }
    if (has('rocks')) for (let i = 0; i < 70; i++) { const p = spot(12, 70); if (!p) continue; const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5 + rnd() * 3, 0), new THREE.MeshLambertMaterial({ color: 0x8a6036, flatShading: true })); r.position.set(p[0], 0.5, p[1]); r.castShadow = true; S.add(r); }
    if (has('buildings')) { const night = th.sun < 0.6; const win = canvasTex(64, 128, (g, w, h) => { g.fillStyle = night ? '#1a1f26' : '#6b4a3c'; g.fillRect(0, 0, w, h); for (let y = 4; y < h; y += 12) for (let x = 4; x < w; x += 12) { g.fillStyle = Math.random() < (night ? 0.55 : 0.3) ? '#ffd27a' : (night ? '#0c0f14' : '#3b2a22'); g.fillRect(x, y, 7, 8); } });
      for (let i = 0; i < 120; i++) { const p = spot(22, 80); if (!p) continue; const h = 14 + rnd() * 50, w = 10 + rnd() * 12; const t = win.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 12, h / 20);
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshLambertMaterial({ map: t, emissive: night ? 0x2a2210 : 0x000000, emissiveMap: night ? t : null })); b.position.set(p[0], h / 2, p[1]); b.castShadow = true; S.add(b); } }
    if (has('hangar')) for (let i = 0; i < 4; i++) { const p = spot(30, 90); if (!p) continue; const hg = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 40, 16, 1, false, 0, Math.PI), new THREE.MeshLambertMaterial({ color: 0x8a9099 })); hg.rotation.z = Math.PI / 2; hg.rotation.y = Math.PI / 2; hg.position.set(p[0], 0, p[1]); S.add(hg); }
    if (has('stands')) { const sm = new THREE.MeshLambertMaterial({ color: 0x59606a }), cm = new THREE.MeshLambertMaterial({ color: 0xc8102e });
      for (let i = 0; i < 3; i++) { const s = this.samples[Math.floor((0.15 + i * 0.3) * this.samples.length)]; const st = new THREE.Group(); for (let r = 0; r < 5; r++) { const step = new THREE.Mesh(new THREE.BoxGeometry(40, 1.6, 3), r % 2 ? cm : sm); step.position.set(0, r * 1.6, r * 3); st.add(step); }
        st.position.copy(s.p).addScaledVector(s.side, -20); st.lookAt(s.p); S.add(st); } }
    if (has('kerbs') || has('cones')) { const kt = canvasTex(32, 8, (g) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fff' : '#d01020'; g.fillRect(i * 8, 0, 8, 8); } });
      if (has('kerbs')) this.samples.forEach((s, i) => { if (i % 6) return; for (const sg of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 3.2), new THREE.MeshLambertMaterial({ color: (i / 6) % 2 ? 0xffffff : 0xd01020 })); k.position.copy(s.p).addScaledVector(s.side, sg * 6.2); k.position.y += 0.15; k.lookAt(k.position.clone().add(this.curve.getTangentAt(i / (this.samples.length - 1)))); this.scene.add(k); } });
      if (has('cones') || tr.cones) this.samples.forEach((s, i) => { if (i % 25) return; const cn = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.4, 8), new THREE.MeshLambertMaterial({ color: 0xff7a1a })); cn.position.copy(s.p).addScaledVector(s.side, (i / 25) % 2 ? 7 : -7); cn.position.y += 0.7; this.scene.add(cn); }); }
    if (tr.cones) this.samples.forEach((s, i) => { if (i % 40 || !i) return; const cn = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.6, 8), new THREE.MeshLambertMaterial({ color: 0xff7a1a })); cn.position.copy(s.p); cn.position.y += 0.8; this.scene.add(cn); });
    if (has('lamps')) this.samples.forEach((s, i) => { if (i % 30) return; const sg = (i / 30) % 2 ? 1 : -1; const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 8, 6), new THREE.MeshLambertMaterial({ color: 0x444444 })); pole.position.copy(s.p).addScaledVector(s.side, sg * 7.5); pole.position.y += 4; this.scene.add(pole);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe08a })); bulb.position.copy(pole.position); bulb.position.y += 4; this.scene.add(bulb);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(6, 20), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.18 })); pool.rotation.x = -Math.PI / 2; pool.position.copy(s.p).addScaledVector(s.side, sg * 3); pool.position.y += 0.1; this.scene.add(pool); });
    if (has('stars')) { const g = new THREE.BufferGeometry(), v = []; for (let i = 0; i < 600; i++) { const a = rnd() * Math.PI * 2, e = rnd() * 0.5 + 0.1, R = 900; v.push(c.x + Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, c.z + Math.sin(a) * Math.cos(e) * R); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); this.scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2, fog: false }))); }
    if (has('rain') || has('snowfall')) { const g = new THREE.BufferGeometry(), v = []; for (let i = 0; i < 2500; i++) v.push((rnd() - 0.5) * 300, rnd() * 80, (rnd() - 0.5) * 300); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      this.precip = new THREE.Points(g, new THREE.PointsMaterial({ color: has('rain') ? 0xaac8e8 : 0xffffff, size: has('rain') ? 0.35 : 0.7, transparent: true, opacity: 0.8 })); this.precip.userData.speed = has('rain') ? 60 : 8; this.scene.add(this.precip); }
  }
  yAt(x, z) { let best = 1e9, y = 0; for (const s of this.samples) { const d = (s.p.x - x) ** 2 + (s.p.z - z) ** 2; if (d < best) { best = d; y = s.p.y; } } return Math.min(y, 0) - 0.3; }
  place(ua, ub) {
    [ua, ub].forEach((u, k) => { const b = this.bikes[k]; b.u = u; const i = Math.min(this.samples.length - 1, Math.round(u * (this.samples.length - 1))); const s = this.samples[i];
      const p = s.p.clone().addScaledVector(s.side, b.lane); b.sp.position.set(p.x, p.y + 1.8, p.z); b.sh.position.set(p.x, p.y + 0.1, p.z);
      const ahead = this.curve.getPointAt(Math.min(1, u + 0.01)).addScaledVector(s.side, b.lane);
      const s1 = b.sp.position.clone().project(this.cam), s2 = ahead.clone().setY(ahead.y + 1.8).project(this.cam);
      const f = (s2.x - s1.x) < -0.0005 ? -1 : (s2.x - s1.x) > 0.0005 ? 1 : b.flip;
      if (f !== b.flip) { b.flip = f; b.t.repeat.x = f; b.t.offset.x = f < 0 ? 1 : 0; b.t.needsUpdate = true; } });
  }
  camAt(ph, lead = 0, dt = 1) {
    const THREE = T(); const c = this.center, sz = this.box.getSize(new THREE.Vector3()), span = Math.max(sz.x, sz.z, 80);
    let pos, look;
    if (ph === 0) { const a = (this._t || 0) * 0.25; pos = new THREE.Vector3(c.x + Math.sin(a) * span * 0.55, c.y + span * 0.45 + 20, c.z + Math.cos(a) * span * 0.55 + span * 0.2); look = c.clone(); }
    else if (ph === 1) { const u = Math.max(0, lead - 0.035), s = this.samples[Math.round(u * (this.samples.length - 1))], q = this.curve.getPointAt(Math.min(1, lead + 0.03));
      pos = s.p.clone().addScaledVector(s.side, 9).add(new THREE.Vector3(0, 6, 0)); look = q.clone().add(new THREE.Vector3(0, 1.5, 0)); }
    else { const s = this.samples[this.samples.length - 1], back = this.curve.getPointAt(0.96); pos = s.p.clone().addScaledVector(s.side, 7).add(new THREE.Vector3(0, 4.5, 0)).addScaledVector(this.curve.getTangentAt(1), 18); look = back.clone().add(new THREE.Vector3(0, 1.5, 0)); }
    if (!this._cp || dt >= 1) { this._cp = pos.clone(); this._cl = look.clone(); } else { this._cp.lerp(pos, dt); this._cl.lerp(look, dt); }
    this.cam.position.copy(this._cp); this.cam.lookAt(this._cl);
  }
  /* joue la course : durées en ms pour chaque pilote ; renvoie une promesse */
  run(durA, durB, onFrame) {
    return new Promise(done => {
      const D = Math.max(durA, durB), intro = 1200, t0 = performance.now(); let last = t0, ph = 0;
      const ease = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      const loop = now => {
        const dt = Math.min(0.05, (now - last) / 1000); last = now; this._t = (now - t0) / 1000;
        const t = now - t0 - intro;
        const ua = t <= 0 ? 0 : ease(Math.min(1, t / durA)), ub = t <= 0 ? 0 : ease(Math.min(1, t / durB));
        const lead = Math.max(ua, ub);
        const nph = t <= 0 ? 0 : lead > 0.9 ? 2 : 1;
        if (nph !== ph) { ph = nph; this._cut = true; }
        this.camAt(ph, lead, this._cut ? 1 : Math.min(1, dt * 4)); this._cut = false;
        this.place(ua, ub);
        if (this.precip) { const a = this.precip.geometry.attributes.position; for (let i = 1; i < a.array.length; i += 3) { a.array[i] -= this.precip.userData.speed * dt; if (a.array[i] < 0) a.array[i] += 80; } a.needsUpdate = true; this.precip.position.set(this.cam.position.x, this.center.y, this.cam.position.z); }
        this.r.render(this.scene, this.cam); if (onFrame) onFrame(t, ua, ub);
        if (t < D + 700) this.raf = requestAnimationFrame(loop); else done();
      };
      this.raf = requestAnimationFrame(loop);
    });
  }
  still() { if (this.scene && this.bikes) this.r.render(this.scene, this.cam); }
  disposeScene() { this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map && !Object.values(this.texCache).includes(m.map)) m.map.dispose(); m.dispose(); }); }); this.precip = null; }
  destroy() { cancelAnimationFrame(this.raf); this.ro.disconnect(); if (this.scene) this.disposeScene(); this.r.dispose(); try { this.r.forceContextLoss(); } catch (e) {} this.r.domElement.remove(); }
}
G.R3D = { Race3D, ok: () => { try { if (!G.THREE) return false; const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } } };
})(typeof window !== 'undefined' ? window : globalThis);
