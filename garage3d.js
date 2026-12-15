/* BIKER DOGZ — le garage en 3D (three.js r128) : tes meilleurs pilotes sur présentoirs, posters, néons ; la lumière suit l'heure réelle */
(function (G) {
'use strict';
const T = () => G.THREE;
function ctex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.encoding = T().sRGBEncoding; t.anisotropy = 4; return t; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);
function concrete() { return ctex(512, 512, (g, w, h) => { g.fillStyle = '#5b5a58'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() < .5 ? 0 : 255},${rnd() < .5 ? 0 : 255},${rnd() < .5 ? 0 : 255},${0.03 + rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
  for (let i = 0; i < 7; i++) { const x = rnd() * w, y = rnd() * h, r = 30 + rnd() * 70, gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, 'rgba(20,16,12,.35)'); gr.addColorStop(1, 'rgba(20,16,12,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); }); }
function bricks() { return ctex(512, 512, (g, w, h) => { g.fillStyle = '#3a2a22'; g.fillRect(0, 0, w, h); const bw = 64, bh = 28;
  for (let y = 0, r = 0; y < h; y += bh, r++) for (let x = (r % 2) * -bw / 2; x < w; x += bw) { const v = 70 + rnd() * 50; g.fillStyle = `rgb(${v + 40},${v * 0.55},${v * 0.42})`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(x + 2, y + bh - 8, bw - 4, 6); } }); }
function metal() { return ctex(256, 256, (g, w, h) => { g.fillStyle = '#7d8590'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#5d646c'); gr.addColorStop(0.5, '#a3aab3'); gr.addColorStop(1, '#5d646c'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); } }); }
function wood() { return ctex(256, 128, (g, w, h) => { g.fillStyle = '#6b4325'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(40,20,8,${0.2 + rnd() * 0.3})`; g.beginPath(); const y = rnd() * h; g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 3); g.stroke(); } }); }
function pegboard() { return ctex(512, 256, (g, w, h) => { g.fillStyle = '#b08a58'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a4022'; for (let x = 8; x < w; x += 16) for (let y = 8; y < h; y += 16) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
  g.fillStyle = '#2b2f35'; g.strokeStyle = '#2b2f35'; g.lineWidth = 7; g.lineCap = 'round';
  const tool = (x, y, l, a) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, l); g.stroke(); g.fillRect(-10, -6, 20, 14); g.restore(); };
  [[60, 40, 110, 0.1], [120, 50, 120, -0.1], [190, 40, 90, 0], [250, 45, 130, 0.05], [320, 40, 100, -0.05], [390, 50, 115, 0.12], [450, 40, 95, 0]].forEach(t => tool(...t));
  g.fillStyle = '#c8102e'; g.fillRect(40, 190, 160, 40); g.fillStyle = '#f2b632'; g.fillRect(260, 185, 200, 46); }); }
function neon(text, col) { return ctex(1024, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = 'bold 150px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = col; g.shadowBlur = 40; g.fillStyle = col; g.fillText(text, w / 2, h / 2); g.shadowBlur = 12; g.fillStyle = '#fff'; g.fillText(text, w / 2, h / 2); }); }
function sky(h) { return ctex(256, 256, (g, w, hh) => { let c0, c1, stars = false; if (h >= 7 && h < 17) { c0 = '#5aa2e8'; c1 = '#cfe6fb'; } else if (h >= 17 && h < 20 || h >= 6 && h < 7) { c0 = '#3b4a8a'; c1 = '#ff9a55'; } else { c0 = '#04060f'; c1 = '#1a2647'; stars = true; }
  const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(0, 0, w, hh);
  if (stars) for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.7})`; g.fillRect(rnd() * w, rnd() * hh * 0.8, 1.3, 1.3); }
  g.fillStyle = '#1c1714'; g.beginPath(); g.moveTo(0, hh); for (let x = 0; x <= w; x += 16) g.lineTo(x, hh - 30 - Math.sin(x * 0.04) * 12 - rnd() * 20); g.lineTo(w, hh); g.fill();
  g.fillStyle = '#2a211b'; g.fillRect(w / 2 - 3, 0, 6, hh); g.fillRect(0, hh / 2 - 3, w, 6); }); }
function damier() { return ctex(512, 512, (g, w, h) => { const n = 8, q = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#e9e4da' : '#17171a'; g.fillRect(i * q, j * q, q, q); } for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.06})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }); }
function softTex() { return ctex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,230,180,1)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }); }

class Garage3D {
  /* d : { riders: [n…], posters: [url…], level, hour, onPick(n), sprite(n), card(n) } */
  constructor(el, d) {
    const THREE = T(); this.el = el; this.d = d; this.q = (G.BDGFX && G.BDGFX()) || 'haute';
    const r = this.r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(this.q === 'eco' ? 1 : Math.min(2, G.devicePixelRatio || 1));
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1; r.shadowMap.enabled = this.q !== 'eco'; r.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(r.domElement);
    const loader0 = new THREE.TextureLoader(); const S = this.scene = new THREE.Scene(); S.background = new THREE.Color(0x0c0907); S.fog = new THREE.Fog(0x0c0907, 14, 34);
    this.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 80);
    const h = d.hour, day = h >= 7 && h < 17, dusk = (h >= 17 && h < 20) || (h >= 6 && h < 7), night = !day && !dusk;
    // lumières selon l'heure
    S.add(new THREE.HemisphereLight(day ? 0xdfeaff : dusk ? 0xffc08a : 0x5a6a9a, 0x2a1e16, day ? 0.75 : dusk ? 0.55 : 0.28));
    const win = new THREE.DirectionalLight(day ? 0xfff2da : dusk ? 0xff9a55 : 0x7f9cff, day ? 1.1 : dusk ? 0.8 : 0.25); win.position.set(-9, 8, 4); win.castShadow = true; win.shadow.mapSize.set(1024, 1024); Object.assign(win.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); S.add(win);
    const lampOn = !day;
    const lamp = new THREE.PointLight(0xffc477, lampOn ? 1.6 : 0.6, 18, 1.6); lamp.position.set(0, 6.3, 0.5); lamp.castShadow = this.q !== 'eco'; S.add(lamp);
    // pièce
    const D = d.deco || {};
    const cTex = D.sol === 'damier' ? damier() : D.sol === 'bois' ? wood() : concrete(); cTex.wrapS = cTex.wrapT = THREE.RepeatWrapping; cTex.repeat.set(D.sol === 'bois' ? 6 : 4, D.sol === 'bois' ? 12 : 3);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(22, 16), D.sol === 'resine' ? new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.12, metalness: 0.35 }) : new THREE.MeshStandardMaterial({ map: cTex, roughness: D.sol === 'damier' ? 0.35 : 0.75, metalness: 0.05 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
    const bTex = D.mur === 'beton' ? concrete() : D.mur === 'tole' ? metal() : bricks(); bTex.wrapS = bTex.wrapT = THREE.RepeatWrapping; bTex.repeat.set(D.mur === 'tole' ? 10 : 5, D.mur === 'tole' ? 1 : 2);
    const wallM = new THREE.MeshStandardMaterial({ map: bTex, roughness: D.mur === 'tole' ? 0.5 : 0.95, metalness: D.mur === 'tole' ? 0.5 : 0, color: D.mur === 'tole' ? 0x55606b : D.mur === 'beton' ? 0xb8b4ad : 0xffffff });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(22, 8), wallM); back.position.set(0, 4, -6); back.receiveShadow = true; S.add(back);
    const left = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), wallM); left.position.set(-9, 4, 2); left.rotation.y = Math.PI / 2; left.receiveShadow = true; S.add(left);
    const mTex = metal(); mTex.wrapS = mTex.wrapT = THREE.RepeatWrapping; mTex.repeat.set(6, 1);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(10, 6.5), new THREE.MeshStandardMaterial({ map: mTex, roughness: 0.45, metalness: 0.6 })); door.position.set(9, 3.25, 1); door.rotation.y = -Math.PI / 2; S.add(door);
    const rightW = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), wallM); rightW.position.set(9.02, 4, 2); rightW.rotation.y = -Math.PI / 2; S.add(rightW); door.position.x = 8.98;
    // fenêtre
    const winM = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.4), new THREE.MeshBasicMaterial({ map: sky(h), toneMapped: false })); winM.position.set(-8.98, 4.6, -1.5); winM.rotation.y = Math.PI / 2; S.add(winM);
    const frM = new THREE.MeshStandardMaterial({ color: 0x1d1612, roughness: 0.8 });
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.7, 3.9), frM); fr.position.set(-8.95, 4.6, -1.5); S.add(fr); fr.scale.set(1, 1, 1); winM.position.x = -8.83;
    if (day || dusk) { const beam = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.4), new THREE.MeshBasicMaterial({ color: dusk ? 0xffa060 : 0xfff2d0, transparent: true, opacity: 0.06, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); beam.position.set(-5, 2.6, -1.5); beam.rotation.set(0, 0, -0.55); S.add(beam); }
    // établi et panneau à outils
    const wd = wood(); const bench = new THREE.Mesh(new THREE.BoxGeometry(5, 0.25, 1.4), new THREE.MeshStandardMaterial({ map: wd, roughness: 0.8 })); bench.position.set(-5.4, 1.5, -5.2); bench.castShadow = bench.receiveShadow = true; S.add(bench);
    [-7.6, -3.2].forEach(x => { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.5, 1.2), frM); leg.position.set(x, 0.75, -5.2); S.add(leg); });
    const peg = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.5), new THREE.MeshStandardMaterial({ map: pegboard(), roughness: 0.9 })); peg.position.set(-5.4, 3.3, -5.97); S.add(peg);
    // bidons, pneus
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.22, 10, 24), new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.9 }));
    for (let i = 0; i < 3; i++) { const t = tire.clone(); t.rotation.x = Math.PI / 2; t.position.set(7.4, 0.22 + i * 0.44, -4.6); t.castShadow = true; S.add(t); }
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1, 16), new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.4, metalness: 0.5 })); can.position.set(6.2, 0.5, -5.1); can.castShadow = true; S.add(can);
    // posters de tes meilleures cartes
    const loader = new THREE.TextureLoader();
    (d.posters || []).slice(0, 3).forEach((url, i) => { const t = loader.load(url); t.encoding = THREE.sRGBEncoding;
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.13), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); p.position.set(0.6 + i * 2.4, 4.3, -5.95); p.rotation.z = (i - 1) * 0.03; S.add(p);
      const f = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.33, 0.06), new THREE.MeshStandardMaterial({ color: 0xb08a2a, roughness: 0.3, metalness: 0.8 })); f.position.set(p.position.x, p.position.y, -5.99); f.rotation.z = p.rotation.z; S.add(f); });
    // néon (niveau 10+)
    this.glows = [];
    if (d.level >= 10 || D.neon) { const nc = D.neon || '#ff2e88'; const n = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.4), new THREE.MeshBasicMaterial({ map: neon('BIKER DOGZ', nc), transparent: true, toneMapped: false, depthWrite: false })); n.position.set(3, 6.6, -5.9); S.add(n); this.neon = n;
      const nl = new THREE.PointLight(new THREE.Color(nc), 0.8, 9); nl.position.set(3, 6.4, -4.8); S.add(nl); }
    if (D.amb) { const al = this.amb = new THREE.PointLight(D.amb === 'froide' ? 0x7fb0ff : 0xffa850, 0.9, 20, 1.4); al.position.set(4, 5, 3); S.add(al); this.ambRgb = D.amb === 'rgb'; }
    if (D.ens) { const t = loader0.load('img/m' + D.ens + '.webp'); t.encoding = THREE.sRGBEncoding; const e = new THREE.Mesh(new THREE.CircleGeometry(0.85, 40), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
      e.position.set(-5.4, 5.75, -5.93); S.add(e); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.06, 8, 48), new THREE.MeshStandardMaterial({ color: 0xf2b632, metalness: 1, roughness: 0.3 })); ring.position.copy(e.position); S.add(ring); }
    // étagère à trophées (niveau 20+)
    if (d.level >= 20) { const sh = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.6), new THREE.MeshStandardMaterial({ map: wd })); sh.position.set(-8.6, 3, 3.5); sh.rotation.y = Math.PI / 2; S.add(sh);
      const gold = new THREE.MeshStandardMaterial({ color: 0xf2b632, metalness: 1, roughness: 0.25 });
      [-1, 0, 1].forEach(k => { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.08, 0.45, 16), gold); cup.position.set(-8.6, 3.32, 3.5 + k * 0.9); const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.24), gold); base.position.set(-8.6, 3.12, 3.5 + k * 0.9); S.add(cup, base); }); }
    // lampe suspendue
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.5, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0x2b2f35, metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide })); shade.position.set(0, 6.6, 0.5); S.add(shade);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2), frM); cord.position.set(0, 7.8, 0.5); S.add(cord);
    if (lampOn) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.set(2.2, 2.2, 1); gl.position.set(0, 6.3, 0.5); S.add(gl); }
    // présentoirs et pilotes (1 à 3 selon le niveau)
    const nP = Math.min((d.riders || []).length, d.level >= 15 ? 3 : d.level >= 5 ? 2 : 1);
    const pedM = new THREE.MeshStandardMaterial({ color: 0x1c1a19, roughness: 0.4, metalness: 0.6 }), rimM = new THREE.MeshStandardMaterial({ color: 0xf2b632, metalness: 1, roughness: 0.3, emissive: 0x3a2200 });
    this.peds = []; this.pick = [];
    const xs = nP === 1 ? [0] : nP === 2 ? [-2.2, 2.2] : [-3.9, 0, 3.9], SH = nP === 3 ? 2.7 : 3.1;
    for (let i = 0; i < nP; i++) { const n = d.riders[i], x = xs[i], z = i === 1 && nP === 3 ? -0.6 : 0.2;
      const ped = new THREE.Group(); ped.position.set(x, 0, z);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.5, 40), pedM); base.position.y = 0.25; base.castShadow = base.receiveShadow = true;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.05, 8, 48), rimM); rim.rotation.x = Math.PI / 2; rim.position.y = 0.5;
      ped.add(base, rim); S.add(ped);
      const t = new THREE.Texture(); t.encoding = THREE.sRGBEncoding; const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; sp.scale.set(SH * im.width / im.height, SH, 1); }; im.src = d.sprite(n);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: 0.05 })); sp.center.set(0.5, 0.02); sp.position.set(x, 0.5, z + 0.1); sp.scale.set(4.8, 3.2, 1); sp.userData.n = n; S.add(sp); this.pick.push(sp);
      const sh = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(x, 0.51, z); S.add(sh);
      const spot = new THREE.SpotLight(0xffe6b0, lampOn ? 1.3 : 0.7, 12, 0.45, 0.6); spot.position.set(x, 6.8, z + 2.4); spot.target.position.set(x, 1.2, z); S.add(spot, spot.target);
      this.peds.push({ ped, sp, rim, x }); }
    // composeur (halo)
    this.comp = null;
    if (this.q === 'haute' && THREE.EffectComposer && THREE.UnrealBloomPass) { try { const c = new THREE.EffectComposer(r); c.addPass(new THREE.RenderPass(S, this.cam)); c.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(300, 300), lampOn ? 0.7 : 0.35, 0.5, 0.8)); c.addPass(new THREE.ShaderPass(THREE.GammaCorrectionShader)); this.comp = c; } catch (e) { this.comp = null; } }
    this.ray = new THREE.Raycaster(); this.t0 = performance.now(); this.vis = true;
    this.resize(); this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(el);
    this.io = new IntersectionObserver(es => { this.vis = es[0].isIntersecting; if (this.vis) this.loop(); }, { threshold: 0.05 }); this.io.observe(el);
    this.onTap = e => { const b = r.domElement.getBoundingClientRect(); const v = new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); this.ray.setFromCamera(v, this.cam); const hit = this.ray.intersectObjects(this.pick)[0]; if (hit && d.onPick) d.onPick(hit.object.userData.n); };
    r.domElement.addEventListener('click', this.onTap);
    this.loop = this.loop.bind(this); this.loop();
  }
  resize() { const w = this.el.clientWidth || 300, h = this.el.clientHeight || 260; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w / h < 1 ? 62 : 46; this.cam.updateProjectionMatrix(); if (this.comp) this.comp.setSize(w, h); }
  loop() {
    cancelAnimationFrame(this.raf); if (!this.r) return; if (!document.body.contains(this.el)) return this.destroy(); if (!this.vis || document.hidden || !this.r) return;
    const t = (performance.now() - this.t0) / 1000, de = document.documentElement, tx = parseFloat(de.style.getPropertyValue('--tx')) || 0, ty = parseFloat(de.style.getPropertyValue('--ty')) || 0;
    const port = this.cam.aspect < 1, k = Math.min(1, t / 2.2), e = 1 - Math.pow(1 - k, 3);
    const R = port ? 11.5 : 10, a = -0.35 + e * 0.35 + tx * 0.12 + Math.sin(t * 0.15) * 0.05;
    this.cam.position.set(Math.sin(a) * R, (port ? 4.2 : 3.6) + (1 - e) * 2 + ty * 0.4, Math.cos(a) * R + 0.5); this.cam.lookAt(0, port ? 2.1 : 2.3, -0.6);
    this.peds.forEach((p, i) => { p.rim.material.emissiveIntensity = 0.6 + Math.sin(t * 2 + i) * 0.4; p.sp.position.y = 0.5 + Math.max(0, Math.sin(t * 1.4 + i * 1.7)) * 0.04; });
    if (this.ambRgb) this.amb.color.setHSL((t * 0.08) % 1, 1, 0.55);
    if (this.neon) this.neon.material.opacity = Math.random() < 0.015 ? 0.4 : 1;
    if (this.comp) this.comp.render(); else this.r.render(this.scene, this.cam);
    this.raf = requestAnimationFrame(this.loop);
  }
  destroy() { if (!this.r) return; cancelAnimationFrame(this.raf); try { this.ro.disconnect(); this.io.disconnect(); } catch (e) {} this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); });
    this.r.domElement.removeEventListener('click', this.onTap); this.r.dispose(); try { this.r.forceContextLoss(); } catch (e) {} this.r.domElement.remove(); this.r = null; }
}
G.G3D = { Garage3D };
})(typeof window !== 'undefined' ? window : globalThis);
