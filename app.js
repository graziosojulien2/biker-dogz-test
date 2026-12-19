{
'use strict';
const { Battle, AB, RAR, SN, waitFor, tot } = window.BD;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const byId = {}; for (const c of CARDS) byId[c.n] = c;
const HOM = { n: 'H', name: 'Gratzob', rar: 'Hommage', cl: 0, race: 'Le Créateur', ab: "L'ESPRIT DU CRÉATEUR", txt: "À l'origine de BIKER DOGZ, deux motos de caractère et un compagnon fidèle.", moto: 'Julian Coyote Bobber · JG Moto Fenghuang 675', col: 'Noir & bleu', sign: 'Bull Terrier bringé' };
const HOMX = {
  HA: { n: 'HA', f: 'hom-alexandra', name: 'Alexandra', rar: 'Hommage', cl: 0, race: 'La Muse', ab: 'LE CŒUR DE LA MEUTE', txt: 'Celle qui fait battre le cœur du créateur et veille sur toute la meute.', moto: 'Citadine anglaise 2010', col: 'Rouge', sign: 'Chihuahua' },
  HN: { n: 'HN', f: 'hom-nina', name: 'Nina', rar: 'Hommage', cl: 0, race: 'Enfant du créateur', ab: 'LA PETITE ÉTINCELLE', txt: 'La plus jeune de la meute, celle qui illumine chaque balade.', moto: 'Quad 125', col: 'Noir & rose', sign: 'Uros, Bull Terrier miniature' },
  HO: { n: 'HO', f: 'hom-noah', name: 'Noah', rar: 'Hommage', cl: 0, race: 'Enfant du créateur', ab: "L'HÉRITIER DE LA ROUTE", txt: 'Le fils du créateur, prêt à prendre la route à son tour.', moto: 'Trottinette électrique', col: 'Gris', sign: 'Uros, Bull Terrier miniature' },
  HQ: { n: 'HQ', f: 'hom-quentin', name: 'Quentin', rar: 'Hommage', cl: 0, race: 'Enfant du créateur', ab: 'LE COMPAGNON DE ROUTE', txt: 'Arrivé dans la meute, il en est devenu un pilier.', moto: 'Scooter sportif 50', col: 'Rouge & blanc', sign: 'Cane Corso noire' }
};
const HIDS = ['H', 'HA', 'HN', 'HO', 'HQ'];
const isHom = n => typeof n === 'string' && n[0] === 'H';
const TOTAL = 203 + HIDS.length;
const homNums = id => id === 'H' ? st.hom : ((st.homx = st.homx || {})[id] = (st.homx[id] || []));
const nk = k => isHom(k) ? k : +k;
let lastHom = {};
const CLANS = { 1: { nm: 'Bull Terrier', moto: 'Julian Motor Co.', c: 'var(--c1)' }, 2: { nm: 'Cane Corso', moto: 'Mercer & Kessler', c: 'var(--c2)' }, 3: { nm: 'American Staff', moto: 'Calder', c: 'var(--c3)' }, 4: { nm: 'Dobermann', moto: 'Castellani Moto', c: 'var(--c4)' }, 5: { nm: 'Bouledogue anglais', moto: 'Ashby & Crane', c: 'var(--c5)' } , 6: { nm: 'Chow-Chow', moto: 'Tsurugi Motors', c: 'var(--c6)' }, 7: { nm: 'Berger allemand', moto: 'Falkenrad', c: 'var(--c7)' }, 8: { nm: 'Husky', moto: 'Kaamos', c: 'var(--c8)' }, 9: { nm: 'Rottweiler', moto: 'Dubplate Motors', c: 'var(--c9)' }, 10: { nm: 'Shar-Peï', moto: 'JG Moto', c: 'var(--c10)' } };
const CLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const QUEEN = 201, COLLECTOR = 202;
const isUlt = n => n === 0 || n === QUEEN;
const numL = n => (byId[n] && byId[n].num) || pad(n);
const clanCard = n => typeof n === 'number' && n >= 1 && n <= 200;
const RCOL = { Commune: 'var(--r0)', Rare: 'var(--r1)', 'Épique': 'var(--r2)', 'Ultra Rare': 'var(--r3)', 'Légendaire': 'var(--r4)', Ultime: 'var(--r5)', Hommage: 'var(--r5)', 'Trophée': 'var(--r5)' };
const pad = n => String(n).padStart(3, '0');
const img = (n, big) => isHom(n) ? `img/${big ? 'c' : 't'}/${n === 'H' ? 'hom' : HOMX[n].f}.webp` : `img/${big ? 'c' : 't'}/${pad(n)}.webp`;
const back = (n, num) => n === 'H' ? `img/b/hom${num || 1}.webp` : isHom(n) ? `img/b/${HOMX[n].f}-${num || 1}.webp` : n === 0 ? 'img/b/king.webp' : n === QUEEN ? 'img/b/queen.webp' : n === COLLECTOR ? 'img/b/collector.webp' : `img/b/clan${byId[n].cl}.webp`;
const cardOf = n => n === 'H' ? HOM : isHom(n) ? HOMX[n] : byId[n];

/* ---------- règles économiques ---------- */
const H12 = 12 * 3600e3, FREE_MAX = 2;
const ODDS = [
  { lbl: 'Cartes 1 à 3', t: { Commune: 60, Rare: 40 } },
  { lbl: 'Carte 4', t: { Rare: 70, 'Épique': 25, 'Ultra Rare': 5 } },
  { lbl: 'Carte 5', t: { Rare: 50, 'Épique': 38, 'Ultra Rare': 10, 'Légendaire': 2 } },
];
const P_KING = 1 / 20000, P_HOM = 1 / 5000;
const DUST = { Commune: 5, Rare: 10, 'Épique': 25, 'Ultra Rare': 60, 'Légendaire': 150 };
const PRICE = { Commune: 25, Rare: 50, 'Épique': 150, 'Ultra Rare': 400, 'Légendaire': 1000 };
const POOL = {}; for (const c of CARDS) if (clanCard(c.n)) (POOL[c.rar] = POOL[c.rar] || []).push(c.n);
const rand = a => a[Math.floor(Math.random() * a.length)];
function pickRar(t) { let r = Math.random() * 100; for (const k in t) { if ((r -= t[k]) < 0) return k; } return Object.keys(t)[0]; }
function drawPack() {
  const out = [];
  for (let i = 0; i < 5; i++) {
    if (i === 4) { const r = Math.random(); if (r < P_KING) { out.push(0); continue; } if (r < 2 * P_KING) { out.push(QUEEN); continue; } const h = Math.floor((r - 2 * P_KING) / P_HOM); if (h < HIDS.length) { out.push(HIDS[h]); continue; } }
    out.push(rand(POOL[pickRar(ODDS[i < 3 ? 0 : i === 3 ? 1 : 2].t)]));
  }
  return out;
}

/* ---------- sauvegarde ---------- */
const KEY = 'bikerdogz.save.v1';
let st = null, db = null, docRef = null, saveT = 0, dbOk = false;
const fresh = () => ({ v: 1, created: Date.now(), coll: {}, hom: [], points: 0, free: { stock: 1, t: Date.now() }, bonus: 0, stats: { w: 0, l: 0, d: 0, packs: 0 }, teams: {}, starter: 0 });
function lsGet() { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function lsSet(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
function save() {
  if (st) st.ts = Date.now();
  if (WEB) { webSave(); return; }
  lsSet(st); clearTimeout(saveT);
  if (dbOk && docRef) saveT = setTimeout(() => { docRef.set(JSON.parse(JSON.stringify(st))).catch(() => {}); }, 500);
}
/* ---------- version web : connexion Google + sauvegarde Firebase ---------- */
const WEB = !!window.BD_WEB;
let fbUser = null, webT = 0;
const wKey = () => KEY + '.' + (fbUser ? fbUser.uid : 'x');
function webSave() {
  if (typeof statPush === 'function') statPush();
  try { localStorage.setItem(wKey(), JSON.stringify(st)); } catch (e) {}
  clearTimeout(webT);
  if (fbUser) webT = setTimeout(() => window.BDFB.save(fbUser, st).catch(() => {}), 800);
}
const xferCode = s => 'BDZ1-' + btoa(unescape(encodeURIComponent(JSON.stringify(s))));
function readCode(t) {
  t = String(t || '').replace(/\s+/g, '');
  const i = t.indexOf('BDZ1-'); if (i < 0) return null;
  try { const o = JSON.parse(decodeURIComponent(escape(atob(t.slice(i + 5))))); return o && o.coll && typeof o.coll === 'object' ? o : null; } catch (e) { return null; }
}
const fbReady = () => window.BDFB ? Promise.resolve(window.BDFB) : new Promise(r => window.addEventListener('bdfb', () => r(window.BDFB), { once: true }));
function loginScreen(msg) {
  $('#main').innerHTML = `<section class="view"><div class="hero" style="grid-template-columns:1fr;text-align:center">
    <div><img src="img/logo.webp" alt="BIKER DOGZ" style="width:min(320px,80%);display:block;margin:0 auto 18px"><h1>Bienvenue au club</h1>
    <p style="margin-left:auto;margin-right:auto">Connecte-toi avec ton compte Google : ta collection, tes cartes améliorées et ta progression sont enregistrées en ligne et te suivent sur tous tes appareils.</p>
    <div class="acts" style="justify-content:center"><button class="btn" id="gLogin"><svg width="18" height="18" viewBox="0 0 48 48" style="vertical-align:-3px;margin-right:6px"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Se connecter avec Google</button></div>
    <p class="note" id="gMsg" style="margin-top:14px">${msg || ''}</p>
    <p class="note" style="margin-top:22px">Pas encore installée ? <a href="installer.html" style="color:var(--gold2)">Installer l'appli sur ton téléphone</a></p>
    <p class="note" style="margin-top:8px">📱 Tu as un Android ? <a href="testeur.html" style="color:var(--gold2)">Deviens testeur sur Google Play</a></p></div></div></section>`;
  $('#gLogin').onclick = async () => {
    $('#gMsg').textContent = 'Connexion en cours…';
    try { await (await fbReady()).login(); } catch (e) { $('#gMsg').textContent = 'La connexion n\'a pas abouti (' + (e && e.code || 'erreur') + '). Réessaie.'; }
  };
}
function importScreen(done) {
  $('#main').innerHTML = `<section class="view"><div class="hero" style="grid-template-columns:1fr"><div><h1>Salut ${esc((fbUser.displayName || '').split(' ')[0] || 'pilote')} !</h1>
    <p>Première connexion sur ce compte. Tu démarres une nouvelle partie, ou tu récupères la progression de l'ancienne version de l'appli.</p>
    <div class="acts"><button class="btn" id="newG">Nouvelle partie</button></div></div></div>
    <div class="sec"><h2>Récupérer mon ancienne progression</h2><p class="note">Dans l'ancienne version (sur Claude), va dans le Garage, tout en bas : « Transférer ma progression », copie le code puis colle-le ici.</p>
    <textarea id="code" rows="4" style="width:100%;margin-top:10px;background:var(--bg2);color:var(--ink);border:1px solid var(--line);border-radius:12px;padding:10px;font:14px monospace" placeholder="BDZ1-…"></textarea>
    <div class="acts"><button class="btn ghost" id="impB">Récupérer</button> <span class="note" id="impM"></span></div></div></section>`;
  $('#newG').onclick = () => done(fresh());
  $('#impB').onclick = () => { const o = readCode($('#code').value); if (!o) { $('#impM').textContent = 'Code non reconnu : vérifie qu\'il est copié en entier.'; return; } toast('Progression récupérée !'); done(o); };
}
async function bootWeb() {
  $('#main').innerHTML = '<section class="view"><p class="note" style="text-align:center;margin-top:30vh">Démarrage…</p></section>';
  const fb = await fbReady();
  let started = false;
  fb.onUser(async u => {
    fbUser = u;
    if (!u) { started = false; st = null; if (TOUR.unsub) { TOUR.unsub(); TOUR.unsub = null; TOUR.list = []; } if (GIFT.unsub) { GIFT.unsub(); GIFT.unsub = null; } if (TR.unsub) { TR.unsub(); TR.unsub = null; TR.list = []; TR.seen = null; } if (MP.unsub) { MP.unsub(); MP.unsub = null; MP.me = null; MP.defis = []; } hdr0(); return loginScreen(); }
    if (started) return; started = true;
    let local = null; try { local = JSON.parse(localStorage.getItem(wKey()) || 'null'); } catch (e) {}
    let cloud = null; try { cloud = await Promise.race([fb.load(u), sleep(9000).then(() => undefined)]); } catch (e) { cloud = undefined; }
    const go = s => { st = s; tickFree(); save(); route('garage'); setTimeout(mpInit, 300); setTimeout(giftInit, 900); setTimeout(annInit, 1800); };
    if (cloud && local) return go((local.ts || 0) > (cloud.ts || 0) ? local : cloud);
    if (cloud || local) return go(cloud || local);
    if (cloud === undefined) { started = false; $('#main').innerHTML = `<section class="view"><div class="hero" style="grid-template-columns:1fr;text-align:center"><div><h1>Pas de réseau</h1><p>Il faut une connexion internet pour récupérer ta progression la première fois sur cet appareil.</p><div class="acts" style="justify-content:center"><button class="btn" id="retry">Réessayer</button></div></div></div></section>`; $('#retry').onclick = () => location.reload(); return; }
    importScreen(go);
  });
}
function hdr0() { $('#hdrPts b').textContent = 0; $('#hdrPk b').textContent = 0; }
async function boot() {
  if (WEB) return bootWeb();
  const local = lsGet();
  try {
    const pDb = window.claude && window.claude.use ? Promise.all([claude.use('db'), claude.use('user')]) : Promise.resolve([null, null]);
    const [d, u] = await Promise.race([pDb, sleep(10000).then(() => [null, null])]);
    if (d && u) {
      const id = await u.id();
      docRef = d.collection('data/users/' + id).doc('save');
      const snap = await Promise.race([docRef.get(), sleep(10000).then(() => null)]);
      const cached = snap && !snap.exists && snap.metadata && snap.metadata.fromCache;
      if (snap && !cached) { dbOk = true; db = d;
        if (snap.exists) st = JSON.parse(JSON.stringify(snap.data()));
        else if (local) st = local;
      }
    }
  } catch (e) { dbOk = false; }
  if (!st) st = local || null;
  if (!st) { st = fresh(); }
  tickFree(); save(); route();
}

/* ---------- boosters gratuits ---------- */
function tickFree() {
  const f = st.free, now = Date.now();
  while (f.stock < FREE_MAX && now >= f.t + H12) { f.stock++; f.t += H12; }
  if (f.stock >= FREE_MAX) f.t = now;
}
const packs = () => { tickFree(); return st.free.stock + st.bonus; };
const BUY_PRICE = 200, BUY_MAX = 2;
function buyLeft() { const t = today(); if (!st.buy || st.buy.d !== t) st.buy = { d: t, n: 0 }; return Math.max(0, BUY_MAX - st.buy.n); }
function nextFreeIn() { tickFree(); return st.free.stock >= FREE_MAX ? 0 : st.free.t + H12 - Date.now(); }
const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return `${h}h ${String(m).padStart(2, '0')}min ${String(x).padStart(2, '0')}s`; };

/* ---------- utilitaires d'affichage ---------- */
const owned = n => st.coll[n] || 0;
const ownedSet = () => Object.keys(st.coll).filter(k => st.coll[k] > 0);
const playable = () => CARDS.filter(c => owned(c.n) > 0);
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
function hdr() { $('#hdrPts b').textContent = st.points; $('#hdrPk b').textContent = packs(); setTimeout(checkCollector, 0); }
/* ---------- The Collector : débloqué avec les 200 cartes des clans ---------- */
let collShown = false;
function checkCollector() {
  if (!st || owned(COLLECTOR) || collShown) return;
  for (let n = 1; n <= 200; n++) if (!owned(n)) return;
  if (document.querySelector('.scene,.arena')) { setTimeout(checkCollector, 1500); return; }
  collShown = true; st.coll[COLLECTOR] = 1; st.collAt = Date.now(); save();
  const m = document.createElement('div'); m.className = 'modal collwin'; m.setAttribute('role', 'dialog');
  m.innerHTML = `<div class="lbox" style="text-align:center"><h2>Collection complète !</h2><p class="note">Tu as réuni les 200 cartes des 10 clans. Une carte que personne ne peut tirer en booster rejoint ta collection :</p>
    <div class="cwcard"><img src="${img(COLLECTOR, 1)}" alt="The Collector"><i class="holo"></i></div>
    <p class="note"><b style="color:var(--gold2)">The Collector</b> · N°T-200 · Trophée. Jouable en course, et la preuve que tu as tout collectionné.</p>
    <div class="acts" style="justify-content:center"><button class="btn" id="cwOk">Magnifique !</button></div></div>`;
  document.body.appendChild(m); sfx('rare'); setTimeout(() => sfx('win'), 600);
  $('#cwOk', m).onclick = () => { m.remove(); route(view); };
}
const ico = { fuel: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 9h2l2 2v6a2 2 0 0 0 4 0V8l-3-3"/><path d="M7 7h5v4H7z"/></svg>',
  pack: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M5 7h14"/></svg>' };

let view = 'garage';
/* effet holographique : suit l'inclinaison du téléphone (ou la souris sur ordinateur) */
const FOIL_R = new Set(['Ultra Rare', 'Légendaire', 'Ultime', 'Trophée']);
const isFoil = n => isHom(n) || FOIL_R.has(cardOf(n).rar);
const POP = {"0":[5.56,9.17,88.89],"1":[10.14,9.17,84.31],"2":[5.56,9.17,88.89],"3":[5.56,9.17,88.89],"4":[5.56,10.1,88.89],"5":[5.56,9.17,88.89],"6":[5.56,9.17,88.89],"7":[16.94,9.17,77.5],"8":[5.56,10.21,87.36],"9":[5.56,9.17,88.89],"10":[5.56,9.17,88.89],"11":[5.56,9.17,88.89],"12":[5.56,9.17,88.89],"13":[5.56,9.17,88.89],"14":[5.56,9.17,88.89],"15":[5.56,9.17,88.19],"16":[5.56,9.38,88.89],"17":[5.56,9.17,88.89],"18":[6.53,9.17,87.92],"19":[5.56,9.17,88.89],"20":[5.56,9.17,88.89],"21":[12.64,9.17,81.81],"22":[16.81,9.17,77.64],"23":[15.28,9.17,79.17],"24":[14.86,9.17,79.58],"25":[12.78,9.17,81.67],"26":[5.56,9.17,87.22],"27":[13.61,9.17,80.83],"28":[15.69,9.17,78.75],"29":[16.11,9.17,77.08],"30":[13.19,9.17,81.25],"31":[21.11,9.17,73.33],"32":[16.25,9.17,78.19],"33":[12.22,9.17,82.22],"34":[5.56,9.17,88.89],"35":[5.56,9.17,88.89],"36":[5.56,9.17,88.89],"37":[5.56,9.17,88.89],"38":[5.56,9.17,88.89],"39":[5.56,9.17,88.89],"40":[5.56,9.17,88.89],"41":[5.56,9.9,88.89],"42":[10.42,11.15,81.67],"43":[5.56,10.0,88.89],"44":[11.11,9.79,83.33],"45":[11.81,9.69,82.64],"46":[7.08,10.73,87.36],"47":[7.92,9.79,83.89],"48":[10.42,10.73,80.97],"49":[8.06,9.38,85.97],"50":[14.03,11.25,80.42],"51":[11.25,9.9,83.19],"52":[9.58,10.1,79.31],"53":[5.56,10.21,82.78],"54":[5.56,10.1,83.06],"55":[9.58,10.62,84.86],"56":[5.56,10.1,85.42],"57":[5.56,10.21,85.14],"58":[9.86,10.52,84.58],"59":[5.56,9.69,86.94],"60":[5.56,10.0,88.89],"61":[5.56,9.17,88.89],"62":[14.44,9.17,70.56],"63":[5.97,9.17,80.42],"64":[8.06,9.17,86.39],"65":[10.42,9.17,77.22],"66":[5.56,9.17,85.56],"67":[9.17,9.17,77.08],"68":[5.56,9.17,82.5],"69":[7.36,9.17,76.94],"70":[6.11,9.17,83.06],"71":[5.56,9.17,80.28],"72":[5.56,9.17,80.83],"73":[15.28,9.17,73.61],"74":[5.56,9.17,83.47],"75":[10.97,9.17,76.39],"76":[5.56,9.17,80.56],"77":[7.5,9.17,79.58],"78":[5.56,9.17,88.89],"79":[5.97,9.17,79.86],"80":[5.56,9.17,88.89],"81":[5.56,10.21,78.61],"82":[5.56,11.04,78.47],"83":[5.56,10.94,80.28],"84":[13.06,11.04,74.03],"85":[5.56,10.31,85.0],"86":[5.56,11.15,84.03],"87":[5.56,10.52,82.5],"88":[5.56,10.83,87.5],"89":[5.56,9.79,88.89],"90":[5.56,9.17,78.33],"91":[5.97,9.48,88.47],"92":[9.44,9.79,75.56],"93":[17.08,12.08,75.56],"94":[9.31,9.79,81.94],"95":[7.92,9.27,78.75],"96":[5.56,10.21,88.89],"97":[8.33,10.73,85.69],"98":[12.22,11.25,82.22],"99":[5.56,11.25,86.94],"100":[8.19,9.17,79.72],"101":[8.33,10.83,86.11],"102":[14.31,10.83,73.75],"103":[15.28,10.94,77.08],"104":[8.33,10.83,83.06],"105":[8.33,10.83,79.31],"106":[8.33,10.0,85.28],"107":[8.33,10.62,80.28],"108":[11.25,10.73,80.28],"109":[10.97,10.73,78.33],"110":[8.33,9.38,86.11],"111":[8.33,11.04,80.42],"112":[8.75,10.62,85.69],"113":[8.33,10.31,85.14],"114":[8.33,10.83,81.67],"115":[19.44,10.83,71.67],"116":[22.64,10.83,71.81],"117":[22.08,10.62,68.89],"118":[5.56,10.73,88.89],"119":[8.33,10.52,85.0],"122":[5.56,10.94,88.89],"124":[5.56,11.04,88.89],"125":[5.56,10.94,88.89],"126":[5.56,10.94,80.56],"128":[7.78,9.17,75.28],"129":[5.56,10.83,85.28],"133":[9.17,10.94,80.83],"134":[5.56,10.73,88.89],"135":[5.56,10.62,80.28],"136":[7.08,10.83,85.83],"137":[7.22,10.62,79.03],"138":[8.33,10.83,86.11],"139":[8.33,10.94,77.92],"140":[8.33,11.56,75.28],"142":[5.56,10.42,86.94],"143":[5.56,10.52,87.22],"144":[5.56,9.9,84.86],"145":[8.33,10.21,80.97],"146":[5.56,10.21,87.08],"147":[8.33,9.38,83.06],"148":[22.08,9.27,72.36],"150":[5.56,9.58,80.56],"151":[5.56,9.17,80.28],"153":[18.75,9.27,75.69],"155":[8.33,10.0,82.5],"157":[5.56,9.17,86.53],"159":[19.03,9.17,71.94],"160":[19.72,11.15,68.61],"161":[5.56,12.19,85.0],"162":[5.56,12.4,77.08],"163":[8.33,11.67,76.67],"164":[8.33,12.08,73.75],"165":[6.39,12.5,76.39],"166":[20.69,12.08,70.0],"167":[16.25,11.88,77.22],"168":[9.86,12.08,76.11],"169":[15.97,11.98,78.47],"170":[8.33,12.08,83.19],"171":[14.58,11.77,70.42],"172":[8.33,11.77,73.89],"173":[20.56,11.98,63.61],"174":[5.56,11.56,83.33],"175":[19.03,12.08,75.42],"176":[14.31,11.56,72.92],"177":[7.92,11.56,77.36],"178":[7.5,11.56,80.56],"179":[5.56,11.88,88.89],"180":[5.56,11.15,88.89],"181":[24.31,14.27,61.94],"182":[20.69,14.37,64.44],"183":[16.67,14.17,72.36],"184":[8.33,14.27,79.86],"185":[16.39,13.75,71.67],"186":[17.22,14.17,69.17],"187":[14.72,14.06,76.81],"188":[17.08,14.17,75.0],"189":[22.64,13.96,64.31],"190":[5.56,13.96,85.42],"191":[14.44,14.06,77.5],"192":[25.56,13.96,67.22],"193":[8.33,14.27,86.11],"194":[24.72,14.17,60.69],"195":[8.33,13.85,79.86],"196":[26.11,14.17,65.69],"197":[11.25,13.75,78.75],"198":[8.89,13.54,81.39],"199":[8.33,14.37,84.17],"200":[8.33,13.96,86.11],"201":[8.33,8.75,86.11],"202":[23.06,8.75,71.39],"120":[8.33,8.75,86.11],"121":[8.33,8.75,86.11],"123":[8.33,8.75,86.11],"127":[8.33,8.75,86.11],"130":[8.33,8.75,86.11],"131":[8.33,8.75,86.11],"132":[8.33,8.75,86.11],"141":[8.33,8.96,82.08],"149":[8.33,8.75,79.44],"152":[8.33,8.75,80.42],"154":[8.33,8.96,86.11],"156":[18.89,9.06,71.39],"158":[14.17,9.06,70.42]};
/* vues complètes (côté droit, gauche, face, dos) des pilotes et de leur moto */
const VIEWN = new Set([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202]);
const views4 = n => VIEWN.has(n) ? { r: `img/v/${pad(n)}_r.webp`, l: `img/v/${pad(n)}_l.webp`, f: `img/v/${pad(n)}_f.webp`, b: `img/v/${pad(n)}_b.webp` } : null;
const sideImg = n => VIEWN.has(n) ? `img/v/${pad(n)}_r.webp` : `img/s/${pad(n)}.webp`;
const popHTML = n => !isHom(n) && POP[n] ? `<img class="pop" src="img/s/${pad(n)}.webp" alt="" style="left:${POP[n][0]}%;top:${POP[n][1]}%;width:${POP[n][2]}%" draggable="false">` : '';
const foilHTML = n => isFoil(n) ? `<i class="foil ${isHom(n) || cardOf(n).rar !== 'Ultra Rare' ? 'sp' : ''}"></i>` : '';
const FOIL = (() => {
  const de = document.documentElement; let tx = 0, ty = 0, gx = 0, gy = 0, last = 0, src = 0, asked = false;
  const set = (x, y, s) => { tx = Math.max(-1, Math.min(1, x)); ty = Math.max(-1, Math.min(1, y)); last = performance.now(); src = s; };
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; set(e.gamma / 28, (e.beta - 50) / 28, 2); });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && src !== 2) set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1, 1); }, { passive: true });
  const loop = now => {
    if (now - last > 2500) { tx = Math.sin(now / 1900) * 0.55; ty = Math.cos(now / 2600) * 0.4; } // léger mouvement quand rien ne bouge
    const nx = gx + (tx - gx) * 0.12, ny = gy + (ty - gy) * 0.12;
    if (Math.abs(nx - gx) + Math.abs(ny - gy) > 0.002) { gx = nx; gy = ny; de.style.setProperty('--tx', gx.toFixed(3)); de.style.setProperty('--ty', gy.toFixed(3)); }
    requestAnimationFrame(loop);
  };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(loop);
  return { ask() { if (asked) return; asked = true; try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(() => {}); } catch (e) {} } };
})();
const WIDE = () => matchMedia('(min-width:700px) and (min-aspect-ratio:4/5)').matches;
function route(v) {
  if ((v || view) !== 'garage') g3dKill();
  const ORD = ['garage', 'boosters', 'combat', 'collection', 'route'], from = ORD.indexOf(view), to = ORD.indexOf(v || view); document.body.dataset.dir = from >= 0 && to >= 0 && to !== from ? (to > from ? 'r' : 'l') : '';
  document.querySelectorAll('.modal.side').forEach(x => x.remove()); document.body.classList.remove('sideon');
  if (v) view = v;
  for (const b of document.querySelectorAll('.nav button')) b.setAttribute('aria-current', b.dataset.go === (view === 'tactique' ? 'combat' : view) ? 'page' : 'false');
  if (view !== 'combat' && view !== 'route') pendingRoute = null;
  if (view === 'tactique') pendingRoute = null;
  hdr();
  if (!st.starter) return viewStarter();
  ({ garage: viewGarage, boosters: viewBoosters, collection: viewCollection, combat: viewCombat, route: viewRoute, tactique: viewTactique, admin: () => ISADM() ? viewAdmin() : viewGarage(), echanges: () => MPON() ? viewTrades() : viewGarage(), ...(window.PLUS ? PLUS.views : {}) }[view] || viewGarage)();
  window.scrollTo(0, 0); mpBadge();
}
document.querySelector('.nav').addEventListener('click', e => { const b = e.target.closest('button[data-go]'); if (!b || !st) return; if (b.dataset.go === 'combat') { b.classList.remove('vroom'); void b.offsetWidth; b.classList.add('vroom'); sfx('rev'); if (navigator.vibrate) try { navigator.vibrate([20, 40, 20]); } catch (x) {} } route(b.dataset.go); });
$('#hdrPts').innerHTML = ico.fuel + ' <b>0</b>'; $('#hdrPk').innerHTML = ico.pack + ' <b>0</b>';
const sndIco = () => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 9h4l5-4v14l-5-4H4z"/>${sndOn() ? '<path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>' : '<path d="m17 9 5 6M22 9l-5 6"/>'}</svg>`;
const sb = document.createElement('button'); sb.className = 'chip'; sb.id = 'hdrSnd'; sb.setAttribute('aria-label', 'Son'); sb.style.minHeight = '36px';
$('.top').appendChild(sb); const sbUpd = () => { sb.innerHTML = sndIco(); sb.setAttribute('aria-pressed', sndOn()); };
sb.onclick = () => { if (!st) return; st.sound = sndOn() ? 0 : 1; save(); sbUpd(); sfx('flip'); };
setTimeout(sbUpd, 0);
$('#hdrPk').style.cursor = 'pointer'; $('#hdrPk').addEventListener('click', () => st && route('boosters'));

/* ---------- premier lancement ---------- */
function viewStarter() {
  $('#main').innerHTML = `<section class="view"><div class="hero" style="grid-template-columns:1fr">
    <div><h1>Bienvenue au club</h1><p>Choisis ton clan de départ. Tu reçois 3 Communes et 2 Rares de ce clan : de quoi former ta première équipe et rouler tout de suite. Le reste, il faudra le gagner en boosters.</p></div></div>
    <div class="clanrow" style="margin-top:24px">${[1, 2, 3, 4, 5].map(i => `<button class="cl" data-c="${i}" style="min-height:44px"><img src="img/m${i}.webp" alt=""><b style="color:${CLANS[i].c}">${String(i).padStart(3, '0')}</b>${CLANS[i].nm}<small>${CLANS[i].moto}</small></button>`).join('')}</div>
    <p class="note" style="margin-top:18px">Ta collection est enregistrée sur ton compte et te suit sur tes appareils.</p></section>`;
  $('#main').querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => {
    const cl = +b.dataset.c; const pool = CARDS.filter(c => c.cl === cl);
    const com = pool.filter(c => c.rar === 'Commune').map(c => c.n);
    const rar = pool.filter(c => c.rar === 'Rare').map(c => c.n).sort(() => Math.random() - .5).slice(0, 2);
    st.starter = cl; for (const n of com.concat(rar)) st.coll[n] = 1; save();
    revealCards(com.concat(rar), 'Ton équipe de départ', () => { route('garage'); offerTuto(); });
  }));
}

/* ---------- Garage ---------- */
/* ---------- gagner des points : caisse, prime du jour, trophées ---------- */
const CASH_CAP_H = 8;
const cashRate = () => 5 + Math.floor(ownedSet().length / 5);
function cashNow() { if (!st.cash) st.cash = { t: Date.now() - 2 * 3600e3 }; const r = cashRate(); return Math.min(Math.floor((Date.now() - st.cash.t) / 3600e3 * r), CASH_CAP_H * r); }
function cashFullIn() { const r = cashRate(), cap = CASH_CAP_H * r, v = cashNow(); return v >= cap ? 0 : (cap - v) / r * 3600e3; }
function coinBurst(fromEl, n) {
  const to = $('#hdrPts'); if (!fromEl || !to) return; const a = fromEl.getBoundingClientRect(), b = to.getBoundingClientRect();
  for (let i = 0; i < Math.min(14, n); i++) { const c = document.createElement('i'); c.className = 'coin'; document.body.appendChild(c);
    const x0 = a.left + a.width / 2 + (Math.random() - .5) * 60, y0 = a.top + a.height / 2 + (Math.random() - .5) * 20;
    c.animate([{ transform: `translate(${x0}px,${y0}px) scale(.6)`, opacity: 0 }, { transform: `translate(${x0 + (Math.random() - .5) * 90}px,${y0 - 60 - Math.random() * 50}px) scale(1.1)`, opacity: 1, offset: .35 }, { transform: `translate(${b.left + 14}px,${b.top + 10}px) scale(.5)`, opacity: .9 }], { duration: 900 + i * 45, easing: 'cubic-bezier(.3,.1,.3,1)' }).onfinish = () => c.remove(); }
  setTimeout(() => { to.classList.add('ping'); setTimeout(() => to.classList.remove('ping'), 500); }, 900);
}
const LOGIN = [20, 30, 40, 60, 80, 100, 150];
const dayStr = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
function loginState() { st.login = st.login || { d: '', s: 0, best: 0 }; const L = st.login, t = today(); if (L.d === t) return { claimed: true, day: L.s };
  const y = new Date(); y.setDate(y.getDate() - 1); const day = L.d === dayStr(y) ? (L.s % 7) + 1 : 1; return { claimed: false, day }; }
let loginShown = false;
function loginModal(force) {
  const S = loginState(); if (S.claimed && !force) return;
  const m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog');
  m.innerHTML = `<div class="lbox"><h2>Prime du jour</h2><p class="note">Reviens chaque jour : la prime grossit pendant 7 jours d'affilée. Un jour manqué et on repart au jour 1.</p>
    <div class="ldays">${LOGIN.map((v, i) => { const d = i + 1, got = S.claimed ? d <= S.day : d < S.day, cur = !S.claimed && d === S.day; return `<div class="ld ${got ? 'got' : ''} ${cur ? 'cur' : ''} ${d === 7 ? 'big' : ''}"><small>Jour ${d}</small><b>+${v}</b><span>points</span>${d === 7 ? '<em>+1 booster</em>' : ''}${got ? '<i>✓</i>' : ''}</div>`; }).join('')}</div>
    <div class="acts" style="justify-content:center">${S.claimed ? '<p class="note">Prime déjà récupérée aujourd\'hui. À demain !</p><button class="btn ghost" id="lx">Fermer</button>' : `<button class="btn" id="lgo">Récupérer · +${LOGIN[S.day - 1]} points${S.day === 7 ? ' + 1 booster' : ''}</button>`}</div></div>`;
  document.body.appendChild(m);
  const close = () => { m.remove(); if (view === 'garage') viewGarage(); };
  m.addEventListener('click', e => { if (e.target === m && S.claimed) close(); });
  const x = $('#lx', m); if (x) x.onclick = close;
  const g = $('#lgo', m); if (g) g.onclick = () => { const v = LOGIN[S.day - 1]; st.points += v; if (S.day === 7) st.bonus++; st.login = { d: today(), s: S.day, best: Math.max(st.login.best || 0, S.day) }; save(); hdr(); sfx('rare'); coinBurst(g, 12); toast(`+${v} points${S.day === 7 ? ' · +1 booster' : ''}`); setTimeout(close, 950); };
}
const totalUpg = () => Object.values(st.tunes || {}).reduce((a, t) => a + t.length, 0);
const maxLv = () => Math.max(1, ...Object.keys(st.tunes || {}).map(k => 1 + st.tunes[k].length));
const uniq = () => CARDS.filter(c => owned(c.n)).length;
const TROPH = [
  { id: 'w5', nm: 'Premières victoires', d: 'Gagne 5 courses', n: 5, v: () => st.stats.w, p: 30 },
  { id: 'w25', nm: 'Pilote confirmé', d: 'Gagne 25 courses', n: 25, v: () => st.stats.w, p: 80 },
  { id: 'w100', nm: 'Légende de la route', d: 'Gagne 100 courses', n: 100, v: () => st.stats.w, p: 250 },
  { id: 'sw1', nm: 'Grand chelem', d: 'Gagne une course 5 épreuves à 0', n: 1, v: () => st.stats.sweeps || 0, p: 40 },
  { id: 'sw10', nm: 'Rouleau compresseur', d: 'Réussis 10 grands chelems', n: 10, v: () => st.stats.sweeps || 0, p: 150 },
  { id: 'str5', nm: 'Inarrêtable', d: 'Enchaîne 5 victoires d\'affilée', n: 5, v: () => st.stats.best || 0, p: 60 },
  { id: 'pk10', nm: 'Déchireur de boosters', d: 'Ouvre 10 boosters', n: 10, v: () => st.stats.packs, p: 30 },
  { id: 'pk50', nm: 'Accro aux boosters', d: 'Ouvre 50 boosters', n: 50, v: () => st.stats.packs, p: 120 },
  { id: 'c25', nm: 'Collectionneur', d: 'Possède 25 cartes différentes', n: 25, v: uniq, p: 50 },
  { id: 'c50', nm: 'Grand collectionneur', d: 'Possède 50 cartes différentes', n: 50, v: uniq, p: 120 },
  { id: 'c100', nm: 'Grand collectionneur II', d: 'Possède 100 cartes différentes', n: 100, v: uniq, p: 200 },
  { id: 'c200', nm: 'Collection complète', d: 'Possède les 200 cartes des 10 clans (débloque The Collector)', n: 200, v: () => CARDS.filter(c => clanCard(c.n) && owned(c.n)).length, p: 600 },
  ...CLS.map(cl => ({ id: 'cl' + cl, nm: `Clan ${CLANS[cl].nm} au complet`, d: `Possède les 20 cartes du clan ${pad(cl)}`, n: 20, v: () => CARDS.filter(c => c.cl === cl && owned(c.n)).length, p: 150 })),
  { id: 'lv3', nm: 'Mécano', d: 'Monte une carte au niveau 3', n: 3, v: maxLv, p: 40 },
  { id: 'lv5', nm: 'Préparateur de légende', d: 'Monte une carte au niveau 5', n: 5, v: maxLv, p: 150 },
  { id: 'up10', nm: 'Atelier tournant', d: 'Fais 10 évolutions de cartes', n: 10, v: totalUpg, p: 80 },
  { id: 'rs15', nm: 'Sur la Route des Clans', d: 'Gagne 15 étoiles sur la Route des Clans', n: 15, v: routeStars, p: 80 },
  { id: 'king', nm: 'Couronné', d: 'Bats The King au bout de la Route (clans 1 à 5)', n: 1, v: () => (st.route && st.route.king) ? 1 : 0, p: 300 },
  { id: 'queen', nm: 'Sacré par la Reine', d: 'Bats The Queen au bout de la Route (clans 6 à 10)', n: 1, v: () => (st.route && st.route.queen) ? 1 : 0, p: 300 },
  { id: 'log7', nm: 'Fidèle au club', d: 'Récupère la prime du jour 7 jours d\'affilée', n: 7, v: () => (st.login && st.login.best) || 0, p: 100 },
];
const trophReady = () => TROPH.filter(t => !(st.troph || {})[t.id] && t.v() >= t.n).length;
const trophGot = () => TROPH.filter(t => (st.troph || {})[t.id]).length;
function trophModal() {
  const m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog');
  const draw = () => { const T = st.troph || {};
    const list = TROPH.slice().sort((a, b) => ((T[a.id] ? 2 : a.v() >= a.n ? 0 : 1) - (T[b.id] ? 2 : b.v() >= b.n ? 0 : 1)));
    m.innerHTML = `<div class="lbox tbox"><h2>Trophées</h2><p class="note">${trophGot()} / ${TROPH.length} obtenus. Chaque trophée rapporte des points de garage une seule fois.</p>
      <div class="tlist">${list.map(t => { const v = Math.min(t.v(), t.n), got = T[t.id], ok = !got && v >= t.n;
        return `<div class="tr ${got ? 'got' : ''} ${ok ? 'ok' : ''}"><div class="tic"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8"/></svg></div>
        <div class="ti"><b>${esc(t.nm)}</b><small>${esc(t.d)}</small><div class="evb"><i style="width:${v / t.n * 100}%"></i></div><small>${v} / ${t.n}</small></div>
        ${got ? '<span class="chip">Obtenu</span>' : `<button class="btn ${ok ? '' : 'ghost'}" data-tr="${t.id}" ${ok ? '' : 'disabled'}>+${t.p}</button>`}</div>`; }).join('')}</div>
      <div class="acts" style="justify-content:center"><button class="btn ghost" id="tx">Fermer</button></div></div>`;
    $('#tx', m).onclick = close;
    m.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => { const t = TROPH.find(x => x.id === b.dataset.tr); if (!t || t.v() < t.n) return; st.troph = st.troph || {}; st.troph[t.id] = 1; st.points += t.p; save(); hdr(); sfx('rare'); coinBurst(b, 10); toast(`Trophée « ${t.nm} » · +${t.p} points`); setTimeout(draw, 700); });
  };
  const close = () => { m.remove(); if (view === 'garage') viewGarage(); };
  m.addEventListener('click', e => { if (e.target === m) close(); });
  document.body.appendChild(m); draw();
}
/* ---------- Multijoueur : défis entre amis ---------- */
const MP = { me: null, defis: [], unsub: null, err: '' };
const MPON = () => WEB && !!window.BDMP && !!fbUser;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mySide = d => d.a === fbUser.uid ? 'a' : 'b';
const oppSide = d => mySide(d) === 'a' ? 'b' : 'a';
const oppName = d => d[oppSide(d) + 'n'] || 'Ton ami';
const oppUid = d => d[oppSide(d)];
const dState = d => { const m = mySide(d), o = oppSide(d); if (!d['f' + m]) return 'play'; if (!d['f' + o]) return 'wait'; return d['vu' + m] ? 'done' : 'see'; };
const mpTodo = () => MP.defis.filter(d => ['play', 'see'].includes(dState(d))).length;
function mpBadge() { const b = $('.nav .ign'); if (!b) return; let e = b.querySelector('.nbdg'); const n = MPON() ? mpTodo() : 0; if (!n) { if (e) e.remove(); return; } if (!e) { e = document.createElement('span'); e.className = 'nbdg'; b.appendChild(e); } e.textContent = n; }
/* ---------- profil : titre, bannière, vitrine ---------- */
const ALLIDS = () => CARDS.map(c => c.n).concat(HIDS);
const ownBits = () => { const ids = ALLIDS(); let h = ''; for (let i = 0; i < ids.length; i += 4) { let v = 0; for (let k = 0; k < 4; k++) if (ids[i + k] !== undefined && owned(ids[i + k])) v |= 1 << k; h += v.toString(16); } return h; };
const bitsHas = (h, i) => !!h && (parseInt(h[i >> 2] || '0', 16) >> (i & 3)) & 1;
function titles() {
  const have = CARDS.filter(c => owned(c.n)).length + HIDS.filter(h => owned(h)).length, R = st.route || {};
  const dw = Object.values(st.amis || {}).reduce((a, f) => a + (f.w || 0), 0), T = [['Pilote du club', 1]];
  T.push(['Collectionneur', have >= 100], ['Grand collectionneur', have >= 200], ['Champion', st.stats.w >= 50], ['Légende du bitume', st.stats.w >= 200], ['Pilote d\'élite', lvlOf(st.xp) >= 20], ['As du défi', dw >= 10],
    ['Maître de la Route', CLS.every(cl => R[rKey(cl, 5)])], ['Tombeur du King', !!R.king], ['Tombeur de la Queen', !!R.queen], ['Pilote de saison', (st.frames || []).some(f => !/^Clan /.test(f))], ['Champion de tournoi', Object.keys(st.tourW || {}).length > 0], ['Le King en personne', !!owned(0)], ['Sa Majesté', !!owned(QUEEN)]);
  if (window.PLUS) T.push(...PLUS.titles());
  T.push(...dragTitles());
  CLS.forEach(cl => T.push([`Roi des ${CLANS[cl].nm}`, CARDS.filter(c => c.cl === cl).every(c => owned(c.n))]));
  return T;
}
const myTitle = () => { const t = (st.prof || {}).ti, ok = titles().filter(x => x[1]).map(x => x[0]); return ok.includes(t) ? t : 'Pilote du club'; };
/* p : profil d'un ami (classement) ; null : le mien, modifiable */
function profModal(p) {
  const mine = !p; st.prof = st.prof || {};
  const m = document.createElement('div'); m.className = 'modal';
  const draw = () => {
    const P = mine ? Object.assign({ nom: st.pseudo || (MP.me && MP.me.nom) || (fbUser && fbUser.displayName || 'Moi').split(' ')[0] }, myStats()) : p;
    const ba = +P.ba || 0, col = ba ? CLANS[ba].c : '#f2b632', vit = (P.vit || []).map(x => nk(x)).filter(n => mine ? owned(n) : true).slice(0, 3);
    m.innerHTML = `<div class="box profbox" style="grid-template-columns:1fr;max-width:560px"><div class="pban" style="--c:${col}"><img src="img/m${ba}.webp" alt=""><div><small>${esc(P.ti || 'Pilote du club')}</small><b>${esc(P.nom || 'Pilote')}${mine ? ' <button class="chip pseb" id="pfNom" aria-label="Changer de pseudo">✎ Pseudo</button>' : ''}</b></div><span class="plv2">Niv. ${P.niv || 1}</span></div>
      <div class="pst"><span><b>${P.w || 0}</b> victoires</span><span><b>${P.col || 0}</b>/${TOTAL} cartes</span><span><b>${P.dw || 0}</b> défis gagnés</span></div>
      <h3 class="admt">Vitrine</h3><div class="vit">${[0, 1, 2].map(i => { const n = vit[i]; return n !== undefined ? `<button class="vc ${isFoil(n) ? 'fo' : ''}" data-vi="${i}"><img src="${img(n, 1)}" alt="${esc(cardOf(n).name)}">${foilHTML(n)}</button>` : `<button class="vc empty" data-vi="${i}" ${mine ? '' : 'disabled'}>${mine ? '+ Ajouter' : '—'}</button>`; }).join('')}</div>
      ${mine ? `<h3 class="admt">Titre</h3><div class="tis">${titles().map(([t, ok]) => `<button class="chip ${myTitle() === t ? 'on' : ''}" data-ti="${esc(t)}" ${ok ? '' : 'disabled title="À débloquer"'}>${ok ? '' : '🔒 '}${esc(t)}</button>`).join('')}</div>
        <h3 class="admt">Bannière</h3><div class="bas">${[0].concat(CLS).map(cl => `<button data-ba="${cl}" aria-pressed="${ba === cl}" style="--c:${cl ? CLANS[cl].c : '#f2b632'}"><img src="img/m${cl}.webp" alt="${cl ? esc(CLANS[cl].nm) : 'Biker Dogz'}"></button>`).join('')}</div>` : ''}
      <div class="acts">${P.own ? '<button class="btn" id="pfCol">Voir la collection</button>' : ''}<button class="btn ghost" id="cls">Fermer</button></div></div>`;
    m.querySelectorAll('[data-vi]').forEach(b => b.onclick = () => { const i = +b.dataset.vi; if (mine) pickVit(i, draw); else if (vit[i] !== undefined) cardPeek(vit[i]); });
    m.querySelectorAll('[data-ti]').forEach(b => b.onclick = () => { st.prof.ti = b.dataset.ti; save(); statPush(true); sfx('flip'); draw(); });
    m.querySelectorAll('[data-ba]').forEach(b => b.onclick = () => { st.prof.ba = +b.dataset.ba; save(); statPush(true); sfx('flip'); draw(); });
    const pc = $('#pfCol', m); if (pc) pc.onclick = () => colPeek(P.nom, P.own);
    const pn = $('#pfNom', m); if (pn) pn.onclick = e => { e.stopPropagation(); pseudoModal(draw); };
  };
  draw(); document.body.appendChild(m);
  m.addEventListener('click', e => { if (e.target === m || e.target.id === 'cls') { m.remove(); if (mine && view === 'garage') keepY(viewGarage); } });
}
/* ---------- pseudo du joueur ---------- */
const PSBAN = ['connard', 'conasse', 'salope', 'pute', 'putain', 'enculé', 'encule', 'batard', 'bâtard', 'merde', 'nique', 'niquer', 'fdp', 'ntm', 'pd', 'pédé', 'pede', 'tapette', 'bite', 'couille', 'chatte', 'nazi', 'hitler', 'negro', 'nègre', 'negre', 'bougnoule', 'youpin', 'fuck', 'shit', 'bitch', 'dick', 'cunt', 'admin', 'moderateur', 'modérateur', 'biker dogz'];
function pseudoCheck(v) {
  v = String(v || '').replace(/\s+/g, ' ').trim();
  if (v.length < 3) return [null, '3 caractères minimum'];
  if (v.length > 16) return [null, '16 caractères maximum'];
  if (!/^[A-Za-zÀ-ÖØ-öø-ÿ0-9 _\-.]+$/.test(v)) return [null, 'Lettres, chiffres, espace, tiret, point ou _ seulement'];
  const low = v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[0@]/g, 'o').replace(/[1!]/g, 'i').replace(/3/g, 'e').replace(/[^a-z ]/g, '');
  if (PSBAN.some(w => { const x = w.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return x.length <= 3 ? low.split(' ').includes(x) : low.replace(/ /g, '').includes(x.replace(/ /g, '')); })) return [null, 'Ce pseudo n\'est pas autorisé'];
  return [v, ''];
}
const pseudoKey = v => String(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ /g, '_').replace(/[^a-z0-9_.-]/g, '').slice(0, 16);
function pseudoModal(after) {
  const m = document.createElement('div'); m.className = 'modal'; const cur = st.pseudo || (MP.me && MP.me.nom) || '';
  m.innerHTML = `<div class="box" style="grid-template-columns:1fr;max-width:420px"><div class="info"><h2>✎ Ton pseudo</h2><p class="note">C'est le nom que verront tes amis : classements, défis, échanges, tournois. 3 à 16 caractères.</p>
    <input id="psIn" maxlength="16" value="${esc(cur)}" autocomplete="off" style="width:100%;font-size:18px;padding:10px 12px;border-radius:10px;border:1px solid #6b5a2a;background:#120e09;color:#fff">
    <p class="note" id="psErr" style="color:#ff8a8a;min-height:1.2em"></p>
    <div class="acts"><button class="btn" id="psOk">Enregistrer</button><button class="btn ghost" id="psX">Annuler</button></div></div></div>`;
  document.body.appendChild(m); const inp = $('#psIn', m); setTimeout(() => inp.focus(), 50);
  const close = () => m.remove(); $('#psX', m).onclick = close; m.addEventListener('click', e => { if (e.target === m) close(); });
  inp.oninput = () => { $('#psErr', m).textContent = inp.value.trim().length >= 3 ? pseudoCheck(inp.value)[1] : ''; };
  $('#psOk', m).onclick = async () => { const [v, err] = pseudoCheck(inp.value); if (!v) { $('#psErr', m).textContent = err; return; }
    if (MPON() && fbUser && window.BDMP.claimPseudo) { const ok = $('#psOk', m); ok.disabled = true; ok.textContent = 'Vérification…';
      const r = await window.BDMP.claimPseudo(fbUser, pseudoKey(v), st.pseudoK || null); ok.disabled = false; ok.textContent = 'Enregistrer';
      if (r === 'taken') { $('#psErr', m).textContent = 'Ce pseudo est déjà pris par un autre joueur'; return; }
      if (r === 'net') { $('#psErr', m).textContent = 'Vérification impossible (réseau ?). Réessaie.'; return; }
      st.pseudoK = r === 'ok' ? pseudoKey(v) : null; }
    st.pseudo = v; save(); if (MP.me) MP.me.nom = v;
    if (MPON() && fbUser) { try { await window.BDMP.stats(fbUser, { nom: v }); } catch (e) { toast('Pseudo enregistré ici ; il sera envoyé à tes amis à la prochaine connexion'); } }
    sfx('flip'); toast(`Ton pseudo : ${v}`); close(); if (after) after(); };
}
function pickVit(i, after) {
  const ids = ownedSet().map(nk).sort((a, b) => rk(b) - rk(a)); const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box" style="grid-template-columns:1fr;max-width:640px"><div class="info"><h2>Choisis une carte</h2><div class="tgrid" style="max-height:60vh">${ids.map(n => `<button class="tcd" data-p="${n}" style="--rc:${RCOL[cardOf(n).rar]}"><img loading="lazy" src="${img(n)}" alt="${esc(cardOf(n).name)}"></button>`).join('')}</div><div class="acts"><button class="btn ghost" id="cls">Annuler</button></div></div></div>`;
  document.body.appendChild(m); m.onclick = e => { if (e.target === m || e.target.id === 'cls') m.remove(); };
  m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const v = (st.prof.vit || []).slice(); v[i] = nk(b.dataset.p); st.prof.vit = v.filter((x, k, a) => x !== undefined && a.indexOf(x) === k); save(); statPush(true); sfx('flip'); m.remove(); after(); });
}
function cardPeek(n) { const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="box" style="grid-template-columns:1fr;max-width:380px;background:none;border:0;box-shadow:none"><div class="zoom"><div class="flip"><img src="${img(n, 1)}" alt="${esc(cardOf(n).name)}">${popHTML(n)}${foilHTML(n)}</div></div></div>`; document.body.appendChild(m); m.onclick = () => m.remove(); }
function colPeek(nom, bits) {
  const ids = ALLIDS(), have = ids.filter((n, i) => bitsHas(bits, i)).length, m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box" style="grid-template-columns:1fr;max-width:760px"><div class="info"><h2>Collection de ${esc(nom || 'ton ami')}</h2><div class="sub">${have} / ${ids.length} cartes</div>
    <div class="tgrid peek" style="max-height:62vh">${ids.map((n, i) => { const o = bitsHas(bits, i); return `<span class="tcd ${o ? '' : 'off'}" style="--rc:${RCOL[cardOf(n).rar]}"><img loading="lazy" src="${o ? img(n) : back(n)}" alt=""></span>`; }).join('')}</div>
    <div class="acts"><button class="btn ghost" id="cls">Fermer</button></div></div></div>`;
  document.body.appendChild(m); m.onclick = e => { if (e.target === m || e.target.id === 'cls') m.remove(); };
}
/* ---------- saisons de 2 mois : 30 paliers de récompenses ---------- */
const MOIS = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
function seaInfo(t = Date.now()) {
  const L0 = new Date(2026, 11, 14).getTime(), Y = new Date(2027, 0, 1).getTime();
  let id, nm, start, end;
  if (t < Y) { id = 'S0'; nm = 'Saison de lancement'; start = L0; end = Y; }
  else { const d = new Date(t), k = Math.floor(((d.getFullYear() - 2027) * 12 + d.getMonth()) / 2); const s0 = new Date(2027, k * 2, 1), e0 = new Date(2027, k * 2 + 2, 1);
    id = 'S' + (k + 1); nm = `Saison ${k + 1}`; start = s0.getTime(); end = e0.getTime(); }
  const days = Math.max(10, Math.round((end - start) / 864e5)), step = Math.max(40, Math.round(150 * days / 61) / 5 * 5 | 0);
  const s = new Date(start), e = new Date(end - 1);
  return { id, nm, start, end, step, per: `${s.getDate()} ${MOIS[s.getMonth()]} – ${e.getDate()} ${MOIS[e.getMonth()]} ${e.getFullYear()}` };
}
const SEA_N = 30;
const seaRew = i => i === 30 ? { b: 3, frame: 1 } : i % 10 === 0 ? { b: 2 } : i % 3 === 0 ? { b: 1 } : { p: 30 + i * 5 };
const seaLabel = r => [r.b ? `${r.b} booster${r.b > 1 ? 's' : ''}` : '', r.p ? `${r.p} pts` : '', r.frame ? 'cadre exclusif' : ''].filter(Boolean).join(' + ');
function seaGive(r, id) { if (r.b) st.bonus = (st.bonus || 0) + r.b; if (r.p) st.points += r.p; if (r.frame) { st.frames = st.frames || []; const f = id === 'S0' ? 'S0' : id; if (!st.frames.includes(f)) st.frames.push(f); } }
function ensureSea() {
  const I = seaInfo();
  if (st.sea && st.sea.id === I.id) return I;
  if (st.sea && st.sea.id) { // fin de saison : on donne ce qui avait été atteint mais pas récupéré
    const old = st.sea, oStep = old.step || I.step; let gave = 0;
    for (let i = 1; i <= SEA_N; i++) if (old.sp >= i * oStep && !old.got[i]) { seaGive(seaRew(i), old.id); gave++; }
    if (gave) setTimeout(() => toast(`Fin de saison : ${gave} récompense${gave > 1 ? 's' : ''} non récupérée${gave > 1 ? 's' : ''} ajoutée${gave > 1 ? 's' : ''}`), 1200);
  }
  st.sea = { id: I.id, sp: 0, got: {}, step: I.step }; return I;
}
function spAdd(n) { if (!st || !n) return; ensureSea(); st.sea.sp += n; }
const seaReady = () => { const I = ensureSea(); let n = 0; for (let i = 1; i <= SEA_N; i++) if (st.sea.sp >= i * st.sea.step && !st.sea.got[i]) n++; return n; };
function seaHTML() {
  const I = ensureSea(), S = st.sea, lv = Math.min(SEA_N, Math.floor(S.sp / S.step)), into = lv >= SEA_N ? 100 : (S.sp - lv * S.step) / S.step * 100, left = Math.max(0, Math.ceil((I.end - Date.now()) / 864e5)), r = seaReady();
  return `<button class="seab" id="tSea"><span class="sem">${lv}</span><div><small>${esc(I.nm)} · fin dans ${left} j</small><b>Palier ${lv} / ${SEA_N}</b><div class="evb"><i style="width:${into}%"></i></div></div>${r ? `<em class="badge">${r}</em>` : '<span class="sgo">›</span>'}</button>`;
}
function seaModal() {
  const I = ensureSea(), S = st.sea;
  const m = document.createElement('div'); m.className = 'modal';
  const draw = () => { const lv = Math.min(SEA_N, Math.floor(S.sp / S.step)), r = seaReady(), left = Math.max(0, Math.ceil((I.end - Date.now()) / 864e5));
    m.innerHTML = `<div class="box seabox" style="grid-template-columns:1fr"><div class="info">
      <h2>${esc(I.nm)}</h2><div class="sub">${I.per} · encore ${left} jour${left > 1 ? 's' : ''}</div>
      <div class="seastat"><span><b>${S.sp}</b> points de saison</span><span>Palier <b>${lv}</b>/${SEA_N}</span><span>1 palier = ${S.step} pts</span></div>
      <p class="note">Tout ce qui te rapporte de l'XP compte aussi pour la saison (courses, défis, missions), plus 10 par booster ouvert et 15 par évolution. Au palier 30 : un cadre exclusif autour de ton médaillon.</p>
      <ol class="seat">${Array.from({ length: SEA_N }, (_, k) => { const i = k + 1, rw = seaRew(i), ok = S.sp >= i * S.step, got = S.got[i];
        return `<li class="${got ? 'got' : ok ? 'ready' : ''} ${rw.b ? 'bk' : ''} ${rw.frame ? 'fin' : ''}"><small>${i}</small><span class="sei">${rw.frame ? '👑' : rw.b ? '🎁' : '⛽'}</span><b>${rw.frame ? `${rw.b} boosters + cadre` : seaLabel(rw)}</b>${got ? '<i>✔</i>' : ok ? `<button class="btn sm" data-c="${i}">Prendre</button>` : `<i class="lk">${i * S.step - S.sp} pts</i>`}</li>`; }).join('')}</ol>
      <div class="acts">${r > 1 ? `<button class="btn" id="seAll">Tout récupérer (${r})</button>` : ''}<button class="btn ghost" id="cls">Fermer</button></div></div></div>`;
    m.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const i = +b.dataset.c; if (S.got[i] || S.sp < i * S.step) return; S.got[i] = 1; seaGive(seaRew(i), S.id); save(); hdr(); sfx('rare'); toast(`Palier ${i} : ${seaLabel(seaRew(i))}`); draw(); });
    const all = $('#seAll', m); if (all) all.onclick = () => { let n = 0; for (let i = 1; i <= SEA_N; i++) if (S.sp >= i * S.step && !S.got[i]) { S.got[i] = 1; seaGive(seaRew(i), S.id); n++; } save(); hdr(); sfx('rare'); toast(`${n} récompenses récupérées`); draw(); };
    const cur = m.querySelector('.seat li.ready, .seat li:not(.got)'); if (cur) setTimeout(() => cur.scrollIntoView({ block: 'nearest', inline: 'center' }), 50);
  };
  draw(); document.body.appendChild(m);
  m.addEventListener('click', e => { if (e.target === m || e.target.id === 'cls') { m.remove(); if (view === 'garage') keepY(viewGarage); } });
}
/* ---------- classement, échanges entre amis, quoi de neuf ---------- */
let statT = 0, statLast = '';
function myStats() {
  const col = CARDS.filter(c => owned(c.n)).length + HIDS.filter(h => owned(h)).length;
  const dbl = CARDS.filter(c => c.n >= 1 && c.n <= 200 && owned(c.n) >= 2).map(c => c.n).slice(0, 200);
  const dw = Object.values(st.amis || {}).reduce((a, f) => a + (f.w || 0), 0);
  const P = st.prof || {};
  return { niv: lvlOf(st.xp), w: st.stats.w || 0, col, dw, dbl, sp: (ensureSea(), st.sea.sp), sid: st.sea.id, bj: (() => { const DB = st.dragBest || {}, o = st.boss && st.boss.best !== null ? { d: st.boss.d, s: st.boss.best } : (DB.d400 || DB.d1000 ? { d: '', s: null } : null); const dd = st.dday && st.dday.d === today() && st.dday.t ? st.dday : null; let oo = o || (dd ? { d: '', s: null } : null); if (oo && DB.d400) oo.d4 = DB.d400; if (oo && DB.d1000) oo.d10 = DB.d1000; if (oo && dd) { oo.dd = dd.t; oo.ddd = dd.d; } return oo; })(), vit: (P.vit || []).filter(n => owned(n)).slice(0, 3).map(String), ti: myTitle(), ba: P.ba || 0, own: ownBits() };
}
function statPush(now) {
  if (!MPON() || !MP.me || !st) return; clearTimeout(statT);
  statT = setTimeout(() => { const d = myStats(), j = JSON.stringify(d); if (j === statLast) return; statLast = j; window.BDMP.stats(fbUser, d).catch(() => { statLast = ''; }); }, now ? 500 : 15000);
}
async function lbModal() {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box lbbox" style="grid-template-columns:1fr"><div class="info"><h2>🏆 Classement</h2><div class="sub">Toi et tes amis du club</div><div id="lbB"><p class="note">Chargement…</p></div><div class="acts"><button class="btn ghost" id="cls">Fermer</button></div></div></div>`;
  document.body.appendChild(m); m.onclick = e => { if (e.target === m || e.target.id === 'cls') m.remove(); };
  let rows = []; try { rows = await window.BDMP.profiles(Object.keys(st.amis || {})); } catch (e) {}
  rows = rows.filter(r => r.uid !== fbUser.uid).concat([{ uid: fbUser.uid, nom: (MP.me && MP.me.nom) || 'Moi', ...myStats(), me: 1 }]);
  const sid = seaInfo().id, bd = bossToday().d; rows.forEach(r => { if (r.sid !== sid) r.sp = 0; r.bjs = r.bj && r.bj.d === bd ? r.bj.s : null; r.d4 = (r.bj && r.bj.d4) || null; r.d10 = (r.bj && r.bj.d10) || null; r.dd = r.bj && r.bj.ddd === today() ? r.bj.dd : null; });
  const T = [['w', 'Victoires'], ['bjs', 'Boss du jour'], ['sp', 'Saison'], ['col', 'Collection'], ['niv', 'Niveau'], ['dw', 'Défis gagnés'], ['d4', 'Drag 400 m'], ['d10', 'Drag 1000 m'], ['dd', 'Drag du jour']]; let k = window.LBK || 'w'; window.LBK = null;
  const draw = () => { const asc = k === 'd4' || k === 'd10' || k === 'dd'; const R = rows.slice().sort((a, b) => asc ? ((a[k] || 1e12) - (b[k] || 1e12) || (a.me ? -1 : 1)) : (b[k] ?? -1e9) - (a[k] ?? -1e9) || (a.me ? -1 : 1));
    $('#lbB', m).innerHTML = `<div class="seg lbseg">${T.map(([id, l]) => `<button data-t="${id}" aria-pressed="${k === id}">${l}</button>`).join('')}</div>
      <ol class="lbl">${R.map((r, i) => `<li class="${r.me ? 'me' : ''}" data-pu="${r.uid}"><span class="lbr">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span><b>${esc(r.nom || 'Pilote')}${r.me ? ' <small>(toi)</small>' : ''}</b><em>${asc ? (r[k] ? fmtT(r[k] / 1000) : '—') : k === 'bjs' ? (r.bjs === null || r.bjs === undefined ? '—' : `${r.bjs >= 0 ? '+' : ''}${r.bjs.toFixed(2).replace('.', ',')} s`) : (r[k] || 0)}${k === 'col' ? `<small>/${TOTAL}</small>` : ''}</em></li>`).join('')}</ol>
      ${rows.length < 2 ? '<p class="note">Ajoute des amis avec leur code (Course → Amis) pour les voir ici.</p>' : ''}`;
    $('#lbB', m).querySelectorAll('[data-t]').forEach(b => b.onclick = () => { k = b.dataset.t; draw(); });
    $('#lbB', m).querySelectorAll('[data-pu]').forEach(li => li.onclick = () => { const r = rows.find(x => x.uid === li.dataset.pu); if (r) profModal(r.me ? null : r); }); };
  draw();
}
const TR = { unsub: null, list: [], seen: null };
const trRecv = () => MPON() ? TR.list.filter(t => t.b === fbUser.uid && t.etat === 'prop') : [];
const isTradable = n => typeof n === 'number' && n >= 1 && n <= 200;
function trInit() {
  if (TR.unsub || !window.BDMP.tradeListen) return;
  TR.unsub = window.BDMP.tradeListen(fbUser, list => { TR.list = list; trProcess(); });
}
function trProcess() {
  const me = fbUser.uid; st.trx = st.trx || {}; let ch = false;
  for (const t of TR.list) {
    if (t.a !== me || t.etat === 'prop' || t.ra) continue;
    if (!st.trx[t.id]) { st.trx[t.id] = 1; ch = true;
      if (t.etat === 'ok') { st.coll[t.cb] = owned(t.cb) + 1; toast(`🔄 ${t.bn} a accepté : tu reçois ${byId[t.cb].name}`); tradeTruck({ inn: t.cb, title: `${t.bn} a accepté l'échange`, sub: `${byId[t.cb].name} arrive dans ton garage` }); }
      else { st.coll[t.ca] = owned(t.ca) + 1; tradeTruck({ inn: t.ca, title: t.etat === 'non' ? `${t.bn} a refusé l'échange` : 'Échange annulé', sub: `${byId[t.ca].name} revient dans ton garage` }); toast(t.etat === 'non' ? `${t.bn} a refusé l'échange : ${byId[t.ca].name} revient dans ta collection` : `Échange annulé : ${byId[t.ca].name} revient dans ta collection`); } }
    window.BDMP.tradeSet(t.id, { ra: true }).catch(() => {});
  }
  const ks = Object.keys(st.trx); if (ks.length > 120) ks.slice(0, ks.length - 120).forEach(k => delete st.trx[k]);
  if (ch) save();
  const recv = trRecv().map(t => t.id);
  if (TR.seen) recv.filter(id => !TR.seen.includes(id)).forEach(id => { const t = TR.list.find(x => x.id === id); toast(`🔄 ${t.an} te propose un échange`); });
  TR.seen = recv;
  if (!document.querySelector('.modal,#arena,.scene')) { if (view === 'echanges') keepY(viewTrades); else if (view === 'garage' && ch) keepY(viewGarage); }
}
const TRS = { f: null, prof: null, want: null, give: null, busy: false };
/* échanges : la carte s'affiche en grand avant d'être choisie */
function trZoom(n, label, on, pick) {
  const c = byId[n]; const m = document.createElement('div'); m.className = 'modal trz';
  m.innerHTML = `<div class="trzb"><img src="${img(n, 1)}" alt="${esc(c.name)}"><div class="trzi"><b>${esc(c.name)}</b><small style="color:${RCOL[c.rar]}">${esc(c.rar)} · ${c.cl ? 'Clan ' + pad(c.cl) + ' ' + esc(CLANS[c.cl].nm) : ''}</small><small>P${c.P} · V${c.V} · D${c.D} · I${c.I} · M${c.M}</small><small>${esc(c.moto || '')}</small></div>
    <div class="acts" style="justify-content:center"><button class="btn ${on ? 'ghost' : ''}" id="tzOk">${on ? '✓ Déjà choisie' : label}</button><button class="btn ghost" id="tzX">Retour</button></div></div>`;
  document.body.appendChild(m); sfx('tap');
  const close = () => m.remove(); m.addEventListener('click', e => { if (e.target === m) close(); }); $('#tzX', m).onclick = close;
  $('#tzOk', m).onclick = () => { close(); if (!on) { sfx('flip'); pick(); } };
}
const tcard = (n, attr, on, extra = '') => `<button class="tcd ${on ? 'on' : ''}" ${attr} style="--rc:${RCOL[byId[n].rar]}" aria-label="${esc(byId[n].name)}"><img loading="lazy" src="${img(n)}" alt="">${extra}</button>`;
function viewTrades() {
  const me = fbUser.uid, L = TR.list;
  const recv = trRecv(), sent = L.filter(t => t.a === me && t.etat === 'prop'), past = L.filter(t => t.etat !== 'prop').sort((a, b) => (b.cree || 0) - (a.cree || 0)).slice(0, 8);
  const amis = Object.entries(st.amis || {});
  const mine = CARDS.filter(c => isTradable(c.n) && owned(c.n)).sort((a, b) => owned(b.n) - owned(a.n) || a.n - b.n);
  const fd = TRS.prof, wantL = fd ? (fd.dbl || []).filter(isTradable) : [];
  const nm = n => esc(byId[n].name);
  const row = (t, mineSide) => { const give = t.a === me ? t.ca : t.cb, get = t.a === me ? t.cb : t.ca, who = t.a === me ? t.bn : t.an;
    return `<div class="trow">${tcard(give, '', 0)}<span class="tarr">⇄</span>${tcard(get, '', 0)}<div class="tinf"><b>${esc(who)}</b><small>Tu donnes ${nm(give)} · tu reçois ${nm(get)}</small>${mineSide}</div></div>`; };
  $('#main').innerHTML = `<section class="view trd">
    <div class="trh"><h1>Échanges</h1><p class="note">Échange tes cartes de clan avec tes amis. Ta carte est mise de côté jusqu'à leur réponse ; si ils refusent, elle revient dans ta collection. The King, The Queen, The Collector et les Hommage ne s'échangent pas.</p></div>
    ${recv.length ? `<h2 class="sh">Propositions reçues <span class="cnt">${recv.length}</span></h2><div class="tlist">${recv.map(t => row(t, `<div class="acts">${owned(t.cb) ? `<button class="btn sm" data-ok="${t.id}">Accepter</button>` : '<span class="bad">Tu n\'as plus cette carte</span>'}<button class="btn ghost sm" data-no="${t.id}">Refuser</button></div>`)).join('')}</div>` : ''}
    <h2 class="sh">Proposer un échange</h2>
    <div class="bpanel tnew">${!amis.length ? '<p class="note">Ajoute d\'abord un ami avec son code dans Course → Amis.</p>' : `
      <b class="tst">1. Avec qui ?</b><div class="tami">${amis.map(([u, f]) => `<button class="chip ${TRS.f === u ? 'on' : ''}" data-f="${u}">${esc(f.nom || 'Ami')}</button>`).join('')}</div>
      ${TRS.f ? `<b class="tst">2. La carte que tu veux <small>(ses doublons)</small></b>
        ${!fd ? '<p class="note">Chargement de ses doublons…</p>' : wantL.length ? `<div class="tgrid">${wantL.map(n => tcard(n, `data-w="${n}"`, TRS.want === n, owned(n) ? '' : '<i class="tnew">Nouvelle</i>')).join('')}</div>` : `<p class="note">${esc(amis.find(([u]) => u === TRS.f)[1].nom || 'Ton ami')} n'a pas encore de doublon de carte de clan à échanger.</p>`}
        ${TRS.want ? `<b class="tst">3. La carte que tu donnes</b><div class="tgrid">${mine.map(c => tcard(c.n, `data-g="${c.n}"`, TRS.give === c.n, owned(c.n) > 1 ? `<span class="qty">×${owned(c.n)}</span>` : '<span class="qty one">1</span>')).join('')}</div>` : ''}
        ${TRS.want && TRS.give ? `<div class="tsum">${tcard(TRS.give, '', 0)}<span class="tarr">⇄</span>${tcard(TRS.want, '', 0)}<div><p>Tu donnes <b>${nm(TRS.give)}</b> et tu reçois <b>${nm(TRS.want)}</b>.</p>${owned(TRS.give) === 1 ? '<p class="bad">Attention : c\'est ton seul exemplaire de cette carte.</p>' : ''}<button class="btn red" id="tGo" ${TRS.busy ? 'disabled' : ''}>Proposer l'échange</button></div></div>` : ''}` : ''}`}
    </div>
    ${sent.length ? `<h2 class="sh">En attente de réponse</h2><div class="tlist">${sent.map(t => row(t, `<div class="acts"><button class="btn ghost sm" data-x="${t.id}">Annuler</button></div>`)).join('')}</div>` : ''}
    ${past.length ? `<h2 class="sh">Derniers échanges</h2><div class="tlist past">${past.map(t => row(t, `<span class="tet ${t.etat}">${t.etat === 'ok' ? '✔ Fait' : t.etat === 'non' ? 'Refusé' : 'Annulé'}</span>`)).join('')}</div>` : ''}
  </section>`;
  const M = $('#main');
  M.querySelectorAll('[data-f]').forEach(b => b.onclick = async () => { TRS.f = b.dataset.f; TRS.prof = null; TRS.want = TRS.give = null; keepY(viewTrades);
    try { const r = await window.BDMP.profiles([TRS.f]); TRS.prof = r[0] || { dbl: [] }; } catch (e) { TRS.prof = { dbl: [] }; } if (view === 'echanges') keepY(viewTrades); });
  M.querySelectorAll('[data-w]').forEach(b => b.onclick = () => trZoom(+b.dataset.w, 'Je la veux', TRS.want === +b.dataset.w, () => { TRS.want = +b.dataset.w; keepY(viewTrades); }));
  M.querySelectorAll('[data-g]').forEach(b => b.onclick = () => trZoom(+b.dataset.g, 'Je la donne', TRS.give === +b.dataset.g, () => { TRS.give = +b.dataset.g; keepY(viewTrades); }));
  const go = $('#tGo'); if (go) go.onclick = async () => {
    const g = TRS.give, w = TRS.want, f = TRS.f; if (!isTradable(g) || !isTradable(w) || owned(g) < 1) return;
    TRS.busy = true; st.coll[g] = owned(g) - 1; if (st.coll[g] <= 0) delete st.coll[g]; save();
    try { await window.BDMP.tradeCreate(fbUser, MP.me, { uid: f, nom: st.amis[f].nom }, g, w); toast('Proposition envoyée'); TRS.want = TRS.give = null; tradeTruck({ out: g, title: `Échange proposé à ${st.amis[f].nom}`, sub: `${byId[g].name} part en attendant sa réponse` }); }
    catch (e) { st.coll[g] = owned(g) + 1; save(); toast('Envoi impossible (réseau ?)'); }
    TRS.busy = false; keepY(viewTrades);
  };
  M.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => { const t = TR.list.find(x => x.id === b.dataset.ok); if (!t || owned(t.cb) < 1) return; b.disabled = true;
    st.coll[t.cb] = owned(t.cb) - 1; if (st.coll[t.cb] <= 0) delete st.coll[t.cb]; const isNew = !owned(t.ca); st.coll[t.ca] = owned(t.ca) + 1; save();
    try { await window.BDMP.tradeSet(t.id, { etat: 'ok' }); tradeTruck({ inn: t.ca, out: t.cb, title: `Échange avec ${t.an}`, sub: `Tu donnes ${byId[t.cb].name} · tu reçois ${byId[t.ca].name}`, done: () => revealCards([t.ca], 'Échange réussi', () => route('echanges'), isNew ? new Set([t.ca]) : new Set()) }); }
    catch (e) { st.coll[t.ca] = owned(t.ca) - 1; if (st.coll[t.ca] <= 0) delete st.coll[t.ca]; st.coll[t.cb] = owned(t.cb) + 1; save(); toast('Cet échange n\'est plus disponible'); keepY(viewTrades); } });
  M.querySelectorAll('[data-no]').forEach(b => b.onclick = () => { b.disabled = true; window.BDMP.tradeSet(b.dataset.no, { etat: 'non' }).then(() => toast('Échange refusé')).catch(() => toast('Réseau indisponible')); });
  M.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { b.disabled = true; window.BDMP.tradeSet(b.dataset.x, { etat: 'annule' }).catch(() => toast('Réseau indisponible')); });
}
function newsHTML(p) {
  const it = [];
  if (MPON()) { const d = mpTodo(); if (d) it.push(['defi', '⚔️', `${d} défi${d > 1 ? 's' : ''} d'ami à jouer`]); const r = trRecv().length; if (r) it.push(['ech', '🔄', `${r} échange${r > 1 ? 's' : ''} proposé${r > 1 ? 's' : ''}`]); }
  if (p) it.push(['pk', '🎁', `${p} booster${p > 1 ? 's' : ''} à ouvrir`]);
  if (cashNow() && !cashFullIn()) it.push(['cash', '💰', 'Ta caisse est pleine']);
  return it.length ? `<div class="news"><b>Quoi de neuf</b><div>${it.map(([k, i, t]) => `<button class="nw" data-news="${k}"><span>${i}</span>${t} ›</button>`).join('')}</div></div>` : '';
}
/* ---------- cadeaux de l'admin et panneau admin ---------- */
const ISADM = () => WEB && !!fbUser && !!window.BDADM && window.BDADM.isAdmin(fbUser);
const GIFT = { unsub: null, busy: false, q: [] };
function giftInit() {
  if (!WEB || !fbUser || !window.BDADM || GIFT.unsub) return;
  try { GIFT.unsub = window.BDADM.gifts(fbUser, list => { GIFT.q = list; giftRun(); }); } catch (e) {}
}
function giftRun() {
  if (GIFT.busy || !st || !GIFT.q.length || document.querySelector('.scene,.pwheel,#arena')) { if (GIFT.q.length && !GIFT.busy) setTimeout(giftRun, 2500); return; }
  GIFT.busy = true; const list = GIFT.q.slice(); GIFT.q = [];
  st.giftsDone = st.giftsDone || []; const lines = []; let reset = false, msg = [];
  for (const g of list) {
    if (st.giftsDone.includes(g.id)) { window.BDADM.done(g.id).catch(() => {}); continue; }
    const n = Math.max(0, Math.min(5000, g.n | 0));
    if (g.kind === 'booster' && n) { st.bonus = (st.bonus || 0) + n; lines.push(`+${n} booster${n > 1 ? 's' : ''} dans ta réserve`); }
    else if (g.kind === 'points' && n) { st.points += n; lines.push(`+${n} points garage`); }
    else if (g.kind === 'reset') reset = g.id;
    if (g.msg) msg.push(g.msg);
    st.giftsDone = st.giftsDone.concat(g.id).slice(-40);
  }
  if (reset) { st = fresh(); st.giftsDone = list.map(g => g.id); }
  save(); hdr(); list.forEach(g => window.BDADM.done(g.id).catch(() => {}));
  if (!lines.length && !reset) { GIFT.busy = false; return; }
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box giftbox" style="grid-template-columns:1fr"><div class="gifti">${reset ? '🔄' : '🎁'}</div>
    <h2>${reset ? 'Nouvelle partie' : 'Un cadeau de Gratzob !'}</h2>
    ${reset ? '<p>Ta partie a été remise à zéro par Gratzob. Choisis ton premier pilote et c\'est reparti !</p>' : `<ul class="giftl">${lines.map(l => `<li>${l}</li>`).join('')}</ul>`}
    ${msg.length ? `<blockquote>« ${msg.map(esc).join(' » « ')} »</blockquote>` : ''}
    <div class="acts big"><button class="btn" id="giftOk">${reset ? 'C\'est parti' : 'Merci !'}</button></div></div>`;
  document.body.appendChild(m); sfx('rare');
  $('#giftOk', m).onclick = () => { m.remove(); GIFT.busy = false; route(reset ? 'garage' : view); if (GIFT.q.length) giftRun(); };
}
const ago = t => { if (!t) return 'jamais'; const d = (Date.now() - t) / 1000; return d < 120 ? 'à l\'instant' : d < 3600 ? `il y a ${Math.round(d / 60)} min` : d < 86400 ? `il y a ${Math.round(d / 3600)} h` : `il y a ${Math.round(d / 86400)} j`; };
/* ---------- retours des joueurs + annonce (console BIKER DOGZ) ---------- */
function fbkModal() {
  if (!WEB || !fbUser || !window.BDCOM) return toast('Connecte-toi pour envoyer un message');
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box" style="grid-template-columns:1fr;max-width:520px"><div class="info">
    <h2>💬 Ton avis compte</h2><p class="note">Un bug, une idée, un avis : ton message arrive directement chez Gratzob.</p>
    <div class="admb" id="fkT">${[['bug', '🐞 Un bug'], ['idee', '💡 Une idée'], ['avis', '⭐ Un avis']].map(([k, l], i) => `<button class="btn ${i ? 'ghost' : ''}" data-t="${k}">${l}</button>`).join('')}</div>
    <textarea id="fkX" rows="5" maxlength="1500" style="width:100%;margin-top:12px;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:12px;padding:10px;font:500 17px 'Barlow Condensed',sans-serif" placeholder="Explique-nous… (pour un bug : ce que tu faisais et ce qui s'est passé)"></textarea>
    <p class="note" id="fkM"></p>
    <div class="acts"><button class="btn" id="fkS">Envoyer</button> <button class="btn ghost" id="cls">Annuler</button></div></div></div>`;
  document.body.appendChild(m);
  let type = 'bug';
  m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { type = b.dataset.t; m.querySelectorAll('[data-t]').forEach(x => x.className = 'btn' + (x === b ? '' : ' ghost')); });
  $('#fkS', m).onclick = async () => {
    const t = $('#fkX', m).value.trim(); if (t.length < 3) { $('#fkM', m).textContent = 'Écris quelques mots avant d\'envoyer.'; return; }
    $('#fkS', m).disabled = true; $('#fkM', m).textContent = 'Envoi…';
    try { await window.BDCOM.feedback(fbUser, { type, texte: t, nom: st && st.pseudo, ecran: view }); m.remove(); toast('Merci ! Message envoyé à Gratzob'); }
    catch (e) { $('#fkS', m).disabled = false; $('#fkM', m).textContent = 'Envoi impossible pour l\'instant. Réessaie plus tard.'; }
  };
  m.onclick = e => { if (e.target === m || e.target.id === 'cls') m.remove(); };
}
async function annInit() {
  if (!WEB || !window.BDCOM) return;
  let a = null; try { a = await window.BDCOM.annonce(); } catch (e) { return; }
  if (!a || !a.actif || !a.texte || !a.id) return;
  let vu = ''; try { vu = localStorage.getItem('bdz.annonce') || ''; } catch (e) {}
  if (vu === a.id || document.querySelector('.modal')) return;
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box" style="grid-template-columns:1fr;max-width:480px;text-align:center"><div class="info">
    <h2 style="justify-content:center">📣 ${esc(a.titre || 'Message de Gratzob')}</h2><p style="white-space:pre-line">${esc(a.texte)}</p>
    <div class="acts" style="justify-content:center"><button class="btn" id="annOk">C'est noté !</button></div></div></div>`;
  document.body.appendChild(m);
  $('#annOk', m).onclick = () => { try { localStorage.setItem('bdz.annonce', a.id); } catch (e) {} m.remove(); };
}
let ADM = { list: null, err: '', q: '', cand: null };
function admCand() {
  if (!ADM.cand) return '';
  const N = ADM.cand.filter(c => c.etat === 'nouveau').sort((a, b) => a.cree - b.cree), A = ADM.cand.filter(c => c.etat === 'ajoute').length;
  return `<div class="bpanel" style="margin:0 0 16px"><h3 style="margin:0 0 6px">📱 Demandes de testeurs Android</h3>
    <p class="note">${N.length} nouvelle${N.length > 1 ? 's' : ''} demande${N.length > 1 ? 's' : ''} · ${A} déjà ajouté${A > 1 ? 's' : ''}. Page publique : bikerdogz.fr/testeur.html</p>
    ${N.length ? `<div class="admL">${N.map(c => `<article class="apl"><header><span class="aav">${esc((c.nom || c.email || '?').slice(0, 1).toUpperCase())}</span><div><b>${esc(c.nom || 'Sans prénom')}</b><small>${esc(c.email)} · ${ago(c.cree)}</small></div><button class="btn sm" data-cand="${c.uid}">Ajouté ✓</button></header></article>`).join('')}</div>
    <div class="acts"><button class="btn ghost sm" id="candCp">Copier les ${N.length} adresse${N.length > 1 ? 's' : ''}</button></div>` : ''}</div>`;
}
async function viewAdmin(reload) {
  const draw = () => {
    const L = (ADM.list || []).filter(p => !ADM.q || (p.nom + ' ' + p.email).toLowerCase().includes(ADM.q.toLowerCase())).sort((a, b) => b.maj - a.maj);
    const act7 = (ADM.list || []).filter(p => Date.now() - p.maj < 7 * 864e5).length;
    $('#main').innerHTML = `<section class="view adm">
      <div class="admh"><div><h1>Panneau admin</h1><p class="note">Visible uniquement par toi. Les cadeaux arrivent chez le joueur à sa prochaine ouverture de l'appli (ou tout de suite s'il joue).</p></div><button class="btn ghost sm" id="admR" aria-label="Actualiser" title="Actualiser">↻</button></div>
      ${ADM.err ? `<p class="bpanel note">${esc(ADM.err)}</p>` : !ADM.list ? '<p class="note">Chargement des joueurs…</p>' : `
      ${admCand()}
      <div class="admst"><span><b>${ADM.list.length}</b> joueurs</span><span><b>${act7}</b> actifs cette semaine</span></div>
      <input class="admq" id="admQ" type="search" placeholder="Chercher un joueur (nom ou e-mail)" value="${esc(ADM.q)}">
      <div class="admL">${L.map(p => { const S = p.s || {}; const cards = Object.keys(S.coll || {}).filter(k => S.coll[k] > 0).length + (S.hom || []).length + Object.values(S.homx || {}).reduce((a, x) => a + x.length, 0);
        const rs = Object.values(S.route || {}).reduce((a, x) => a + x, 0), bo = ((S.free || {}).stock || 0) + (S.bonus || 0);
        return `<article class="apl"><header><span class="aav">${esc((p.nom || p.email || '?').slice(0, 1).toUpperCase())}</span><div><b>${esc(p.nom || 'Sans nom')}</b><small>${esc(p.email || '')} · vu ${ago(p.maj)}</small></div><button class="btn sm" data-u="${p.uid}">Gérer</button></header>
          <div class="aps"><span>Niv. <b>${lvlOf(S.xp || 0)}</b></span><span><b>${S.points || 0}</b> pts</span><span><b>${bo}</b> boosters</span><span><b>${cards}</b>/${TOTAL} cartes</span><span><b>${(S.stats || {}).w || 0}</b> victoires</span><span><b>${rs}</b> ★ route</span></div></article>`; }).join('') || '<p class="note">Aucun joueur trouvé.</p>'}</div>`}
    </section>`;
    $('#admR').onclick = () => viewAdmin(true);
    const q = $('#admQ'); if (q) q.oninput = () => { ADM.q = q.value; const pos = q.selectionStart; draw(); const q2 = $('#admQ'); q2.focus(); q2.setSelectionRange(pos, pos); };
    $('#main').querySelectorAll('[data-u]').forEach(b => b.onclick = () => admModal(ADM.list.find(p => p.uid === b.dataset.u)));
    $('#main').querySelectorAll('[data-cand]').forEach(b => b.onclick = async () => { b.disabled = true; try { await window.BDADM.candEtat(b.dataset.cand, 'ajoute'); const c = ADM.cand.find(x => x.uid === b.dataset.cand); if (c) c.etat = 'ajoute'; toast('Marqué comme ajouté'); draw(); } catch (e) { b.disabled = false; toast('Impossible (réseau ou règles Firebase)'); } });
    const cp = $('#candCp'); if (cp) cp.onclick = () => { const t = ADM.cand.filter(c => c.etat === 'nouveau').map(c => c.email).join(', '); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Adresses copiées')).catch(() => prompt('Adresses à copier :', t)); };
  };
  if (!ADM.list || reload) { ADM.err = ''; ADM.list = null; draw(); try { ADM.list = await window.BDADM.players(); } catch (e) { ADM.err = 'Impossible de lire les joueurs : les règles de sécurité Firebase ne sont peut-être pas encore à jour.'; }
    try { ADM.cand = window.BDADM.candidatures ? await window.BDADM.candidatures() : null; } catch (e) { ADM.cand = null; } }
  if (view === 'admin') draw();
}
function admModal(p) {
  if (!p) return; const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box" style="grid-template-columns:1fr;max-width:520px"><div class="info">
    <h2>${esc(p.nom || 'Joueur')}</h2><div class="sub">${esc(p.email || '')}</div>
    <h3 class="admt">Offrir des boosters</h3><div class="admb">${[1, 3, 5, 10].map(n => `<button class="btn ghost" data-k="booster" data-n="${n}">+${n}</button>`).join('')}</div>
    <h3 class="admt">Offrir des points garage</h3><div class="admb">${[200, 500, 1000, 2000].map(n => `<button class="btn ghost" data-k="points" data-n="${n}">+${n}</button>`).join('')}</div>
    <label class="admt" for="admMsg">Petit message (facultatif)</label><input class="admq" id="admMsg" maxlength="140" placeholder="Ex. : Joyeux Noël, champion !">
    <h3 class="admt">Remettre à zéro</h3><p class="note">Efface toute la progression de ${esc(p.nom || 'ce joueur')} : cartes, points, niveau, route. Impossible à annuler.</p>
    <button class="btn ghost" id="admZ">Remettre à zéro…</button>
    <div class="acts"><button class="btn ghost" id="cls">Fermer</button></div></div></div>`;
  document.body.appendChild(m);
  const send = async (k, n, label) => { try { await window.BDADM.gift(p.uid, k, n, $('#admMsg', m).value.trim()); toast(`${label} envoyé à ${p.nom || 'ce joueur'}`); m.remove(); } catch (e) { toast('Envoi impossible (réseau ou règles Firebase)'); } };
  m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const n = +b.dataset.n, k = b.dataset.k; send(k, n, k === 'booster' ? `+${n} booster${n > 1 ? 's' : ''}` : `+${n} points`); });
  const z = $('#admZ', m); z.onclick = () => { if (!z.dataset.ok) { z.dataset.ok = 1; z.className = 'btn red'; z.textContent = `Confirmer : tout effacer pour ${p.nom || 'ce joueur'}`; return; } send('reset', 0, 'Remise à zéro'); };
  m.onclick = e => { if (e.target === m || e.target.id === 'cls') m.remove(); };
}
async function mpInit() {
  if (!MPON() || MP.unsub) return;
  try { MP.me = await window.BDMP.profile(fbUser, lvlOf(st.xp), st.pseudo); } catch (e) { MP.err = 'Le mode multijoueur n\'est pas disponible pour l\'instant.'; return; }
  trInit(); tourInit(); statPush(true);
  if (st.pseudo && !st.pseudoK && window.BDMP.claimPseudo) window.BDMP.claimPseudo(fbUser, pseudoKey(st.pseudo), null).then(r => { if (r === 'ok') { st.pseudoK = pseudoKey(st.pseudo); save(); } else if (r === 'taken') toast('Ton pseudo est déjà pris par un autre joueur : choisis-en un autre dans ton profil'); }).catch(() => {});
  MP.unsub = window.BDMP.listen(fbUser, list => {
    MP.defis = list.sort((x, y) => (y.cree || 0) - (x.cree || 0));
    st.amis = st.amis || {};
    let add = false; for (const d of MP.defis) { const u = oppUid(d); if (!st.amis[u]) { st.amis[u] = { nom: oppName(d), w: 0, l: 0 }; add = true; } }
    if (add) save();
    st.mpx = st.mpx || {}; let nx = false; for (const d of MP.defis) { const x = d['x' + oppSide(d)]; if (x && st.mpx[d.id] !== x) { if (MP.seenX) toast(`${oppName(d)} : ${x}`); st.mpx[d.id] = x; nx = true; } } MP.seenX = 1; if (nx) save();
    mpBadge(); if (view === 'combat' && clvl === 'ami' && !$('#arena') && !document.querySelector('.modal')) keepY(viewCombat);
  });
}

function amiPanel() {
  if (!MP.me) return `<div class="bpanel" id="amiP"><p class="note">${MP.err || 'Connexion au club en cours…'}</p></div>`;
  const amis = Object.entries(st.amis || {});
  const byS = s => MP.defis.filter(d => dState(d) === s);
  const play = byS('play'), see = byS('see'), wait = byS('wait'), done = byS('done').slice(0, 5);
  const row = (d, btn) => `<div class="drow"><span class="dav">${esc(oppName(d)[0] || '?')}</span><div><b>${esc(oppName(d))}</b><small>${d.mode === 'draft' ? '🎴 Draft · ' : d.mode === 'drag' ? '🏁 Drag · ' : ''}${new Date(d.cree).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</small></div>${btn}</div>`;
  const res = d => { const r = (st.mpres || {})[d.id], x = d['x' + oppSide(d)]; return (x ? `<span class="rxb" title="Réaction de ${esc(oppName(d))}">${esc(x)}</span>` : '') + (r ? `<span class="chip ${r === 'w' ? 'good' : 'bad'}">${r === 'w' ? 'Gagné' : 'Perdu'}</span>` : ''); };
  return `<div class="bpanel amip" id="amiP">
    <div class="mycode"><div><small>Ton code ami</small><b>${esc(MP.me.code)}</b></div><button class="btn ghost" id="cpCode">${navigator.share ? 'Partager' : 'Copier'}</button></div>
    <div class="addf"><input id="fCode" placeholder="Code de ton ami (ex. BDZ-7K4Q)" autocomplete="off" autocapitalize="characters" maxlength="9"><button class="btn" id="fAdd">Ajouter</button></div>
    ${play.length ? `<div class="dsec hot">À toi de jouer</div>${play.map(d => row(d, `<button class="btn red" data-dp="${d.id}">Jouer</button>`)).join('')}` : ''}
    ${see.length ? `<div class="dsec hot">Résultats prêts</div>${see.map(d => row(d, `<button class="btn" data-ds="${d.id}">Voir la course</button>`)).join('')}` : ''}
    ${wait.length ? `<div class="dsec">En attente</div>${wait.map(d => row(d, `<span class="note">Au tour de ${esc(oppName(d))}</span>`)).join('')}` : ''}
    <div class="dsec">Tournois</div>${TOUR.list.slice().sort((a, b) => (b.cree || 0) - (a.cree || 0)).slice(0, 4).map(t => { const ch = tourChamp(t), my = tourTodo(t);
      return `<div class="drow"><span class="dav">🏆</span><div><b>${esc(t.nom)}</b><small>${t.size} joueurs · ${ch ? `Vainqueur : ${esc(tourName(t, ch))}` : my ? 'À toi de jouer !' : 'En cours'}${t.mode === 'pilot' ? ' · 🏁 Pilote' : ''}</small></div><button class="btn ${my ? 'red' : 'ghost'} sm" data-tv="${t.id}">Voir</button></div>`; }).join('')}
    <button class="btn ghost" id="tNew" style="width:100%;margin:6px 0 4px">🏆 Créer un tournoi</button>
    <div class="dsec">Mes amis</div>
    ${amis.length ? amis.map(([u, f]) => `<div class="drow"><span class="dav">${esc((f.nom || '?')[0])}</span><div><b>${esc(f.nom)}</b><small>${f.w || 0} V · ${f.l || 0} D</small></div><span class="dbtns"><button class="btn ghost sm" data-dc="${u}">Défier</button><button class="btn ghost sm" data-dd="${u}">🎴 Draft</button></span></div>`).join('') : '<p class="note">Ajoute un ami avec son code pour le défier. Envoie-lui ton code pour qu\'il t\'ajoute aussi.</p>'}
    ${done.length ? `<div class="dsec">Derniers défis</div>${done.map(d => row(d, `${res(d)}<button class="btn ghost sm" data-ds="${d.id}">Revoir</button>`)).join('')}` : ''}
    <p class="note">Chacun place ses pilotes quand il veut, sans voir le placement de l'autre. La course se joue dès que les deux ont validé.</p>
  </div>`;
}
function bindAmi(M, teamOk) {
  const tn = $('#tNew'); if (tn) tn.onclick = tourNew;
  M.querySelectorAll('[data-tv]').forEach(b => b.onclick = () => { const t = TOUR.list.find(x => x.id === b.dataset.tv); if (t) tourModal(t); });
  const cp = $('#cpCode'); if (cp) cp.onclick = async () => { const c = MP.me.code, t = `Ajoute-moi sur BIKER DOGZ avec mon code ami : ${c}`;
    if (navigator.share) { try { await navigator.share({ text: t, url: location.origin + location.pathname }); return; } catch (e) {} }
    try { await navigator.clipboard.writeText(c); toast('Code copié'); } catch (e) { toast(c); } };
  const fa = $('#fAdd'); if (fa) fa.onclick = async () => { const v = $('#fCode').value.trim(); if (!v) return; fa.disabled = true;
    try { const f = await window.BDMP.lookup(v); if (!f) toast('Code inconnu : vérifie-le'); else if (f.uid === fbUser.uid) toast('C\'est ton propre code !'); else { st.amis = st.amis || {}; st.amis[f.uid] = Object.assign({ w: 0, l: 0 }, st.amis[f.uid] || {}, { nom: f.nom, code: f.code }); save(); toast(`${f.nom} ajouté à tes amis`); keepY(viewCombat); } }
    catch (e) { toast('Impossible de vérifier le code (réseau ?)'); } fa.disabled = false; };
  M.querySelectorAll('[data-dc]').forEach(b => b.onclick = async () => {
    if (!teamOk) { toast('Complète d\'abord ton équipe de 5 pilotes plus bas'); const t = $('#teambar'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const u = b.dataset.dc, f = st.amis[u]; b.disabled = true;
    try { const ev = shuffleIds(RACE.EVENTS.map(e => e.id)).slice(0, 5); const mode = st.pmode === 'pilot' ? 'pilot' : undefined; const id = await window.BDMP.create(fbUser, MP.me, { uid: u, nom: f.nom }, ev, mode);
      defiPlace({ id, a: fbUser.uid, b: u, an: MP.me.nom, bn: f.nom, ev, fa: false, fb: false, mode }); }
    catch (e) { toast('Impossible de lancer le défi (réseau ?)'); b.disabled = false; }
  });
  M.querySelectorAll('[data-dd]').forEach(b => b.onclick = async () => {
    const u = b.dataset.dd, f = st.amis[u]; b.disabled = true;
    try { const ev = shuffleIds(RACE.EVENTS.map(e => e.id)).slice(0, 5); const id = await window.BDMP.create(fbUser, MP.me, { uid: u, nom: f.nom }, ev, 'draft');
      defiPlace({ id, a: fbUser.uid, b: u, an: MP.me.nom, bn: f.nom, ev, fa: false, fb: false, mode: 'draft' }); }
    catch (e) { toast('Impossible de lancer le Draft (réseau ?)'); } b.disabled = false;
  });
  M.querySelectorAll('[data-dp]').forEach(b => b.onclick = () => { const dd = MP.defis.find(x => x.id === b.dataset.dp); if (dd && dd.mode === 'draft') return defiPlace(dd); if (!teamOk) { toast('Complète d\'abord ton équipe de 5 pilotes plus bas'); return; } const d = MP.defis.find(x => x.id === b.dataset.dp); if (d) defiPlace(d); });
  M.querySelectorAll('[data-ds]').forEach(b => b.onclick = () => { const d = MP.defis.find(x => x.id === b.dataset.ds); if (d) defiWatch(d); });
}
const shuffleIds = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const evOf = id => (typeof DRAGEV !== 'undefined' && DRAGEV[id]) || RACE.EVENTS.find(e => e.id === id);
const fromPlace = x => RACE.racer(byId[x.n], (x.tunes || []).slice(0, 4));
function mpArena(title, d) {
  const ar = document.createElement('div'); ar.className = 'arena grid5'; ar.id = 'arena';
  ar.innerHTML = `<div class="abar"><b class="slab" style="color:var(--gold2)">${title}</b><span class="score"><span>Toi</span><b id="sc0">0</b><i>–</i><b id="sc1">0</b><span class="opn">${esc(oppName(d))}</span></span><span class="sp"></span><button class="chip" id="quit" style="min-height:40px">Retour</button></div>
    <p class="note gtip" id="gtip"></p><ol class="rows" id="rows"></ol><div class="hand" id="hand"></div>
    <div class="goRow"><span class="note" id="pred"></span><button class="btn red" id="goB" disabled></button></div>`;
  document.body.appendChild(ar);
  $('#quit').onclick = () => { ar.remove(); MT = null; route('combat'); };
  return ar;
}
/* Draft entre amis : chacun pioche dans ses propres tirages, avec la même suite de raretés (tirée du défi) */
function draftPicks(d) {
  return new Promise(done => {
    let h = 7; for (const ch of String(d.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const rr = mulberry(h);
    const W = [['Commune', 30], ['Rare', 35], ['Épique', 22], ['Ultra Rare', 10], ['Légendaire', 3]];
    const sched = Array.from({ length: 5 }, () => { let x = rr() * 100; for (const [r, w] of W) { if ((x -= w) < 0) return r; } return 'Rare'; });
    let leg = 0; for (let i = 0; i < 5; i++) if (sched[i] === 'Légendaire' && leg++) sched[i] = 'Ultra Rare';
    const team = []; let round = 0, offer = [];
    const m = document.createElement('div'); m.className = 'modal draft';
    const deal = () => { const L = CARDS.filter(c => c.n >= 1 && c.n <= 200 && c.rar === sched[round] && !team.includes(c.n)); offer = shuffleIds(L.map(c => c.n)).slice(0, 3); };
    const draw = () => {
      m.innerHTML = `<div class="box pbox" style="grid-template-columns:1fr"><div class="info"><h2>🎴 Draft contre ${esc(oppName(d))} · pioche ${round + 1}/5</h2><div class="sub">Choisis 1 pilote parmi 3. Tout le monde roule en ★1. ${esc(oppName(d))} pioche dans ses propres tirages, avec les mêmes raretés que toi.</div>
        <div class="dteam">${[0, 1, 2, 3, 4].map(i => team[i] !== undefined ? `<img src="${img(team[i])}" alt="">` : `<span style="--rc:${RCOL[sched[i]]}"></span>`).join('')}</div>
        <div class="doffer">${offer.map(n => `<button data-d="${n}"><img src="${img(n, 1)}" alt=""><b>${esc(byId[n].name)}</b><small style="color:${RCOL[byId[n].rar]}">${byId[n].rar}</small><small>P${byId[n].P} V${byId[n].V} D${byId[n].D} I${byId[n].I} M${byId[n].M}</small></button>`).join('')}</div>
        <div class="acts" style="justify-content:center"><button class="btn ghost" id="drX">Plus tard</button></div></div></div>`;
      $('#drX', m).onclick = () => { m.remove(); done(null); };
      m.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { team.push(+b.dataset.d); sfx('flip'); round++;
        if (round < 5) { deal(); draw(); return; } m.remove(); done(team); });
    };
    deal(); draw(); document.body.appendChild(m);
  });
}
function defiPlace(d, picks) {
  if (d.mode === 'draft' && !picks) { draftPicks(d).then(p => { if (p) defiPlace(d, p); }); return; }
  MCTX = { kind: 'amiPlace', d }; mSel = null; TU = null;
  MT = { evs: d.ev.map(evOf), mine: picks ? picks.map(n => RACE.racer(byId[n], [])) : rsel.map(rcard), opp: [], hidden: true, slot: [null, null, null, null, null], res: [], ready() { return this.slot.every(x => x !== null); } };
  mpArena('Défi secret', d);
  $('#goB').textContent = 'Valider mon placement';
  $('#goB').onclick = async () => {
    if (!MT.ready()) return; const gb = $('#goB'); gb.disabled = true; gb.textContent = 'Envoi…';
    const team = MT.slot.map(k => ({ n: MT.mine[k].n, tunes: MT.mine[k].tunes || [] }));
    let ch = null; if (d.mode === 'pilot') { ch = await chauffe(MT.slot.map(k => MT.mine[k]), MT.evs); if (!ch) { gb.disabled = false; gb.textContent = 'Valider mon placement'; return; } }
    if (d.mode === 'drag') { let gh = null; try { const pl = await window.BDMP.places(d); const o = mySide(d) === 'a' ? pl.chb : pl.cha; if (o && o.length === 5) gh = o; } catch (e) {}
      ch = await dragSolo(MT.slot.map(k => MT.mine[k]), MT.evs, gh); }
    try { await window.BDMP.place(fbUser, d, team, ch); if (!picks) { st.teams.race = rsel.slice(); save(); } }
    catch (e) { gb.disabled = false; gb.textContent = 'Valider mon placement'; return toast('Envoi impossible (réseau ?)'); }
    const other = d['f' + oppSide(d)];
    if (other) { $('#arena').remove(); MT = null; defiWatch(Object.assign({}, d, { ['f' + mySide(d)]: true })); }
    else { const ar = $('#arena'); const e = document.createElement('div'); e.className = 'end'; e.innerHTML = `<div class="endin"><h2>Défi envoyé !</h2><p class="note">${esc(oppName(d))} va découvrir les mêmes épreuves, sans voir ton placement. Dès qu'il aura joué, la course apparaîtra dans « Résultats prêts ».</p><div class="acts" style="justify-content:center"><button class="btn" id="eQ">Retour</button></div></div>`; ar.appendChild(e); $('#eQ', e).onclick = () => { ar.remove(); MT = null; route('combat'); }; sfx('rare'); }
  };
  drawGrid();
  $('#gtip').textContent = `Les mêmes 5 épreuves pour toi et ${oppName(d)}. Place tes pilotes : son placement reste secret.`;
}
async function defiWatch(d) {
  let pl; try { pl = await window.BDMP.places(d); } catch (e) { return toast('Impossible de charger la course (réseau ?)'); }
  if (!pl.a || !pl.b) return toast('La course n\'est pas encore prête');
  const evs = d.ev.map(evOf), A = pl.a.map(fromPlace), B = pl.b.map(fromPlace), rng = mulberry(d.seed);
  const resA = evs.map((ev, i) => { const sa = RACE.perf(A[i], ev) + (rng() - 0.5) * 2.4, sb = RACE.perf(B[i], ev) + (rng() - 0.5) * 2.4; return { ev, sa, sb, ta: RACE.timeOf(sa, ev), tb: RACE.timeOf(sb, ev) }; });
  const me = mySide(d) === 'a', mine = me ? A : B, opp = me ? B : A;
  const chM = me ? pl.cha : pl.chb, chO = me ? pl.chb : pl.cha, pilot = d.mode === 'pilot' && chM && chO, dragM = d.mode === 'drag' && chM && chO;
  const res = resA.map((r, i) => { const ta = dragM ? chM[i] / 1000 : me ? r.ta : r.tb, tb = dragM ? chO[i] / 1000 : me ? r.tb : r.ta; return { ev: r.ev, a: mine[i], b: opp[i], ta, tb, w: ta <= tb ? 0 : 1, gap: Math.abs(ta - tb), ch: dragM ? { drag: 1 } : pilot ? { me: chM[i], op: chO[i] } : null }; });
  MCTX = { kind: 'ami', d }; mSel = null; TU = null;
  MT = { evs, mine, opp, theirs: opp, locked: true, slot: [0, 1, 2, 3, 4], res: [], ready() { return true; }, run() { this.res = res; this.wins = res.filter(r => r.w === 0).length; this.winner = this.wins >= 3 ? 0 : 1; return res; } };
  mpArena('Défi entre amis', d);
  $('#goB').textContent = 'Lancer la course'; $('#goB').onclick = runMatch;
  drawGrid(); $('#hand').style.display = 'none'; $('#gtip').textContent = `Placements révélés ! Toi contre ${oppName(d)}.`; sfx('rev');
}
/* ---------- tournois entre amis (4 ou 8 joueurs, à élimination directe) ---------- */
const TOUR = { unsub: null, list: [] };
const tKey = (r, k) => `r${r}m${k}`;
const tRounds = t => Math.log2(t.size);
const tourName = (t, u) => u === (fbUser && fbUser.uid) ? 'toi' : (t.n[t.j.indexOf(u)] || 'Pilote');
function tPlayers(t, r, k) { if (r === 0) return [t.j[2 * k], t.j[2 * k + 1]]; const a = (t.m[tKey(r - 1, 2 * k)] || {}).w || null, b = (t.m[tKey(r - 1, 2 * k + 1)] || {}).w || null; return [a, b]; }
const tourChamp = t => (t.m[tKey(tRounds(t) - 1, 0)] || {}).w || null;
function tourTodo(t) { const me = fbUser.uid; for (let r = 0; r < tRounds(t); r++) for (let k = 0; k < t.size >> (r + 1); k++) { const [a, b] = tPlayers(t, r, k), mm = t.m[tKey(r, k)] || {}; if (a && b && (a === me || b === me) && !mm.w) { if (!mm.d) return { r, k, a, b, start: 1 }; const d = MP.defis.find(x => x.id === mm.d); if (d && (dState(d) === 'play' || dState(d) === 'see')) return { r, k, a, b, d }; } } return null; }
function tourInit() {
  if (TOUR.unsub || !window.BDMP.tourListen) return;
  TOUR.unsub = window.BDMP.tourListen(fbUser, list => { TOUR.list = list; st.tourW = st.tourW || {}; let ch = false;
    for (const t of list) { if (tourChamp(t) === fbUser.uid && !st.tourW[t.id]) { st.tourW[t.id] = 1; st.bonus += 2; ch = true; setTimeout(() => toast(`🏆 Tu remportes « ${t.nom} » ! +2 boosters`), 600); } }
    if (ch) { save(); hdr(); } mpBadge(); if (view === 'combat' && clvl === 'ami' && !$('#arena') && !document.querySelector('.modal')) keepY(viewCombat); });
}
function tourNew() {
  const amis = Object.entries(st.amis || {}); const sel = new Set(); const m = document.createElement('div'); m.className = 'modal';
  const draw = () => { const n = sel.size, ok = n === 3 || n === 7;
    m.innerHTML = `<div class="box" style="grid-template-columns:1fr;max-width:520px"><div class="info"><h2>🏆 Nouveau tournoi</h2><p class="note">Choisis 3 amis (tournoi à 4) ou 7 amis (tournoi à 8). Élimination directe : chaque match est un défi en 5 épreuves, joué quand chacun veut. Le vainqueur gagne 2 boosters.</p>
      <div class="tami">${amis.map(([u, f]) => `<button class="chip ${sel.has(u) ? 'on' : ''}" data-f="${u}">${esc(f.nom || 'Ami')}</button>`).join('') || '<p class="note">Ajoute d\'abord des amis avec leur code.</p>'}</div>
      <p class="note">${n} ami${n > 1 ? 's' : ''} choisi${n > 1 ? 's' : ''} · mode ${st.pmode === 'pilot' ? '🏁 Pilote' : 'Classique'} (celui choisi en haut de la page Course)</p>
      <div class="acts"><button class="btn red" id="tGo" ${ok ? '' : 'disabled'}>Lancer le tournoi${ok ? ` à ${n + 1}` : ''}</button><button class="btn ghost" id="cls">Annuler</button></div></div></div>`;
    m.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const u = b.dataset.f; if (sel.has(u)) sel.delete(u); else if (sel.size < 7) sel.add(u); draw(); });
    const g = $('#tGo', m); if (g) g.onclick = async () => { g.disabled = true; const j = [fbUser.uid, ...sel].sort(() => Math.random() - 0.5);
      const data = { org: fbUser.uid, nom: `Tournoi de ${MP.me.nom}`, j, n: j.map(u => u === fbUser.uid ? MP.me.nom : (st.amis[u] || {}).nom || 'Pilote'), size: j.length, m: {}, mode: st.pmode === 'pilot' ? 'pilot' : 'classic', cree: Date.now() };
      try { const id = await window.BDMP.tourCreate(data); m.remove(); toast('Tournoi lancé !'); tourModal({ id, ...data }); } catch (e) { g.disabled = false; toast('Impossible de créer le tournoi (réseau ?)'); } };
  };
  draw(); document.body.appendChild(m); m.addEventListener('click', e => { if (e.target === m || e.target.id === 'cls') m.remove(); });
}
function tourModal(t0) {
  const m = document.createElement('div'); m.className = 'modal';
  const RN = (r, R) => R - r === 1 ? 'Finale' : R - r === 2 ? 'Demi-finales' : 'Quarts de finale';
  const draw = () => { const t = TOUR.list.find(x => x.id === t0.id) || t0, R = tRounds(t), me = fbUser.uid, champ = tourChamp(t);
    m.innerHTML = `<div class="box tbox" style="grid-template-columns:1fr;max-width:760px"><div class="info"><h2>🏆 ${esc(t.nom)}</h2><div class="sub">${t.size} joueurs · ${t.mode === 'pilot' ? '🏁 mode Pilote' : 'mode Classique'}</div>
      ${champ ? `<div class="tchamp">👑 ${esc(tourName(t, champ))} ${champ === me ? 'remportes' : 'remporte'} le tournoi !</div>` : ''}
      <div class="brk">${Array.from({ length: R }, (_, r) => `<div class="brc"><small>${RN(r, R)}</small>${Array.from({ length: t.size >> (r + 1) }, (_, k) => { const [a, b] = tPlayers(t, r, k), mm = t.m[tKey(r, k)] || {}; const mine = a && b && (a === me || b === me) && !mm.w;
        const d = mm.d && MP.defis.find(x => x.id === mm.d), ds = d ? dState(d) : null;
        const act = !mine ? '' : !mm.d ? `<button class="btn red sm" data-ts="${r}:${k}">Lancer le match</button>` : ds === 'play' ? `<button class="btn red sm" data-tp="${mm.d}">Placer mes pilotes</button>` : ds === 'see' ? `<button class="btn sm" data-tw="${mm.d}">Voir la course</button>` : '<small class="note">En attente de l\'autre joueur</small>';
        const pl = u => u ? `<span class="${mm.w ? (mm.w === u ? 'win' : 'out') : ''} ${u === me ? 'me' : ''}">${esc(tourName(t, u))}</span>` : '<span class="tbd">…</span>';
        return `<div class="bm">${pl(a)}${pl(b)}${act}</div>`; }).join('')}</div>`).join('')}</div>
      <div class="acts"><button class="btn ghost" id="cls">Fermer</button></div></div></div>`;
    m.querySelectorAll('[data-ts]').forEach(b => b.onclick = async () => { const [r, k] = b.dataset.ts.split(':').map(Number), [a, bb] = tPlayers(t, r, k), opp = a === me ? bb : a;
      if (rsel.length !== 5) { toast('Compose d\'abord ton équipe de 5 pilotes sur la page Course'); return; } b.disabled = true;
      try { const ev = shuffleIds(RACE.EVENTS.map(e => e.id)).slice(0, 5), key = tKey(r, k), nm = tourName(t, opp), mode = t.mode === 'pilot' ? 'pilot' : undefined;
        const id = await window.BDMP.create(fbUser, MP.me, { uid: opp, nom: nm }, ev, mode, { tn: t.id, tm: key });
        await window.BDMP.tourSet(t.id, key, { a: me, b: opp, d: id }); m.remove();
        defiPlace({ id, a: me, b: opp, an: MP.me.nom, bn: nm, ev, fa: false, fb: false, mode, tn: t.id, tm: key }); } catch (e) { b.disabled = false; toast('Impossible de lancer le match (réseau ?)'); } });
    m.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { const d = MP.defis.find(x => x.id === b.dataset.tp); if (!d) return; if (rsel.length !== 5) return toast('Compose d\'abord ton équipe de 5 pilotes sur la page Course'); m.remove(); defiPlace(d); });
    m.querySelectorAll('[data-tw]').forEach(b => b.onclick = () => { const d = MP.defis.find(x => x.id === b.dataset.tw); if (d) { m.remove(); defiWatch(d); } });
  };
  draw(); document.body.appendChild(m); m.addEventListener('click', e => { if (e.target === m || e.target.id === 'cls') m.remove(); });
}
const REACTS = ['GG 🤝', 'Bien joué 👏', '🔥🔥🔥', 'Revanche ! 😤', 'Trop fort 😂', 'La prochaine fois… 😏'];
function amiFinish() {
  const d = MCTX.d, w = MT.winner, wins = MT.wins, ar = $('#arena'); if (!ar) return;
  st.mpres = st.mpres || {}; const first = !st.mpres[d.id]; const rew = [];
  if (d.tn && d.tm && window.BDMP.tourSet) window.BDMP.tourSet(d.tn, d.tm, { a: d.a, b: d.b, d: d.id, w: w === 0 ? fbUser.uid : oppUid(d) }).catch(() => {});
  if (first) {
    st.mpres[d.id] = w === 0 ? 'w' : 'l'; const ks = Object.keys(st.mpres); if (ks.length > 80) delete st.mpres[ks[0]];
    st.amis = st.amis || {}; const f = st.amis[oppUid(d)] = st.amis[oppUid(d)] || { nom: oppName(d), w: 0, l: 0 }; if (w === 0) f.w = (f.w || 0) + 1; else f.l = (f.l || 0) + 1;
    const p = w === 0 ? 25 : 5, x = w === 0 ? 40 : 15; st.points += p; addXp(x); rew.push(`+${p} points`, `+${x} XP`);
    window.BDMP.seen(fbUser, d).catch(() => {});
  } else rew.push('Course déjà jouée : pas de nouvelle récompense');
  save(); hdr(); sfx(w === 0 ? 'win' : 'lose');
  const e = document.createElement('div'); e.className = 'end' + (w === 1 ? ' lose' : '');
  e.innerHTML = `<div class="endin">${podiumHTML(w)}<h2>${w === 0 ? 'Victoire !' : 'Défaite'}</h2><p class="note">${wins} épreuve${wins > 1 ? 's' : ''} sur 5 contre ${esc(oppName(d))}</p>
    <div class="rews">${rew.map(r => `<span>${esc(r)}</span>`).join('')}</div>
    <div class="reacts"><small>Envoie une réaction à ${esc(oppName(d))}</small><div>${REACTS.map((r, i) => `<button class="chip" data-rx="${i}">${r}</button>`).join('')}</div></div>
    <div class="acts" style="justify-content:center"><button class="btn red" id="eR">Revanche</button><button class="btn ghost" id="eQ">Retour</button></div></div>`;
  ar.appendChild(e);
  e.querySelectorAll('[data-rx]').forEach(b => b.onclick = () => { const r = REACTS[+b.dataset.rx]; window.BDMP.react(fbUser, d, r).then(() => toast(`Envoyé : ${r}`)).catch(() => toast('Envoi impossible')); e.querySelectorAll('[data-rx]').forEach(x => x.disabled = true); b.classList.add('on'); });
  $('#eQ', e).onclick = () => { ar.remove(); MT = null; clvl = 'ami'; route('combat'); };
  $('#eR', e).onclick = async () => { const b = $('#eR', e); b.disabled = true;
    if (rsel.length !== 5) { ar.remove(); MT = null; clvl = 'ami'; route('combat'); return toast('Complète ton équipe pour la revanche'); }
    try { const ev = d.mode === 'drag' ? d.ev.slice() : shuffleIds(RACE.EVENTS.map(x => x.id)).slice(0, 5); const u = oppUid(d); const id = await window.BDMP.create(fbUser, MP.me, { uid: u, nom: oppName(d) }, ev, d.mode); ar.remove(); MT = null; defiPlace({ id, a: fbUser.uid, b: u, an: MP.me.nom, bn: oppName(d), ev, fa: false, fb: false, mode: d.mode }); }
    catch (x) { b.disabled = false; toast('Impossible de lancer la revanche (réseau ?)'); } };
}
function ring(pct, label, sub, col) {
  const r = 34, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, pct));
  const ticks = Array.from({ length: 24 }, (_, i) => { const t = i / 24 * Math.PI * 2; return `<line x1="${44 + Math.cos(t) * 40}" y1="${44 + Math.sin(t) * 40}" x2="${44 + Math.cos(t) * (i % 6 ? 38 : 36)}" y2="${44 + Math.sin(t) * (i % 6 ? 38 : 36)}"/>`; }).join('');
  return `<div class="gauge"><svg viewBox="0 0 88 88" aria-hidden="true"><g class="tk">${ticks}</g><circle cx="44" cy="44" r="${r}" class="gtr"/><circle cx="44" cy="44" r="${r}" class="gfl" style="stroke:${col || 'url(#gGold)'};stroke-dasharray:${c};--off:${c * (1 - v / 100)};stroke-dashoffset:${c}"/></svg><b>${label}</b><span>${sub}</span></div>`;
}
let G3 = null;
function G3OK() { if (!window.G3D || !window.THREE) return false; if (G3OK.v === undefined) { try { const c = document.createElement('canvas'); G3OK.v = !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (x) { G3OK.v = false; } } return G3OK.v; }
function g3dKill() { if (G3) { try { G3.destroy(); } catch (x) {} G3 = null; } }
function g3dMake(el, riders, posters, lv, hr) {
  try { G3 = new G3D.Garage3D(el, { riders, posters: posters.map(n => img(n, 1)), level: lv, hour: hr, deco: (window.PLUS && PLUS.deco()) || {}, sprite: n => sideImg(n), onPick: n => { sfx('tap'); cardModal(n); } }); }
  catch (x) { G3 = null; el.remove(); }
}
/* =========================================================
   GARAGE ILLUSTRÉ (décor jour / crépuscule / nuit)
   ========================================================= */
const GX = { tm: 0, sel: null };
const gxHour = () => { if (window.GX_T) return window.GX_T; const h = new Date().getHours(); return h >= 7 && h < 17 ? 'jour' : (h >= 17 && h < 21) || h === 6 ? 'crepuscule' : 'nuit'; };
const GXPL = [[0.188, 0.282], [0.499, 0.268], [0.807, 0.282]]; // centre x, largeur des plateaux
const GXFR = [[0.304, 0.412], [0.443, 0.554], [0.585, 0.697]]; // cadres du mur (x début, x fin)
const gxRiderOk = n => n !== COLLECTOR && !isHom(n) && (n <= 200 || n === QUEEN) && owned(n);
function gxTeam() {
  let t = ((st.teams && st.teams.race) || []).filter(gxRiderOk);
  if (t.length < 5) { const more = ownedSet().map(nk).filter(n => gxRiderOk(n) && !t.includes(n)).sort((a, b) => rk(b) - rk(a)); t = t.concat(more).slice(0, 5); }
  const o = (st.garOrder || []).filter(n => t.includes(n));
  return o.concat(t.filter(n => !o.includes(n))).slice(0, 5);
}
/* les 3 pilotes exposés dans le garage : choisis librement dans toute la collection */
function gx3() { const g = (st.gar3 || []).map(nk).filter(gxRiderOk); const t = gxTeam(); for (const n of t) { if (g.length >= 3) break; if (!g.includes(n)) g.push(n); } return g.slice(0, 3); }
const RORD = ['Ultime', 'Légendaire', 'Ultra Rare', 'Épique', 'Rare', 'Commune'];
function gxPickModal(slot0) {
  const cur = gx3(); let sel = cur.slice(), slot = slot0 == null ? 0 : slot0;
  const all = ownedSet().map(nk).filter(gxRiderOk);
  const m = document.createElement('div'); m.className = 'modal gpick'; m.setAttribute('role', 'dialog');
  const draw = () => {
    m.innerHTML = `<div class="box"><h2>🏍️ Mes 3 pilotes du garage</h2><p class="note">Touche un plateau, puis la carte à y installer. Ils sont seulement exposés : ton équipe de course ne change pas.</p>
      <div class="gpk3">${[0, 1, 2].map(i => { const n = sel[i]; return `<button class="gpks ${slot === i ? 'on' : ''}" data-s="${i}">${n !== undefined ? `<img src="${img(n, 1)}" alt=""><b>${esc(cardOf(n).name)}</b>` : '<span>+</span><b>Vide</b>'}<em>Plateau ${i + 1}</em></button>`; }).join('')}</div>
      <div class="gpkl">${RORD.map(r => { const L = all.filter(n => cardOf(n).rar === r).sort((a, b) => a - b); if (!L.length) return '';
        return `<h3 style="color:${RCOL[r]}">${r} <small>${L.length}</small></h3><div class="gpkg">${L.map(n => `<button class="gpkc ${sel.includes(n) ? 'in' : ''}" data-n="${n}" style="--rc:${RCOL[r]}"><img loading="lazy" src="${img(n)}" alt=""><small>${esc(cardOf(n).name)}</small>${sel.includes(n) ? `<i>${sel.indexOf(n) + 1}</i>` : ''}</button>`).join('')}</div>`; }).join('')}</div>
      <div class="acts" style="justify-content:center"><button class="btn" id="gpOk">Valider</button><button class="btn ghost" id="gpX">Annuler</button></div></div>`;
    m.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { slot = +b.dataset.s; sfx('tap'); keep(); });
    m.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const n = nk(b.dataset.n), j = sel.indexOf(n);
      if (j >= 0 && j !== slot) { sel[j] = sel[slot]; } sel[slot] = n; sel = sel.filter(x => x !== undefined); if (sel.length < 3 && slot >= sel.length) slot = sel.length; else slot = Math.min(2, (slot + 1) % 3); sfx('flip'); keep(); });
    $('#gpX', m).onclick = () => m.remove();
    $('#gpOk', m).onclick = () => { st.gar3 = sel.slice(0, 3); save(); m.remove(); toast('Garage mis à jour'); const gx = $('#gx'); if (gx) { const tmp = document.createElement('div'); tmp.innerHTML = gxHTML(lvlOf(st.xp)); gx.replaceWith(tmp.firstElementChild); gxInit(); } };
  };
  const keep = () => { const l = m.querySelector('.gpkl'), y = l ? l.scrollTop : 0; draw(); const l2 = m.querySelector('.gpkl'); if (l2) l2.scrollTop = y; };
  draw(); document.body.appendChild(m); m.addEventListener('click', e => { if (e.target === m) m.remove(); });
}
function gxNext(lv) { return lv < 5 ? 'Niv. 5 : lampe d\'atelier' : lv < 10 ? 'Niv. 10 : néon' : lv < 15 ? 'Niv. 15 : trophées' : lv < 20 ? 'Niv. 20 : moto de collection' : lv < 30 ? 'Niv. 30 : tapis rouge' : 'Garage complet'; }
const gxCup = s => `<svg viewBox="0 0 40 50" style="height:${s}%"><defs><linearGradient id="gxg" x1="0" x2="1"><stop offset="0" stop-color="#8a5a10"/><stop offset=".45" stop-color="#ffe9a0"/><stop offset="1" stop-color="#a86a0c"/></linearGradient></defs><path d="M8 4h24v10c0 9-5 15-12 15S8 23 8 14z" fill="url(#gxg)"/><path d="M8 8H3c0 6 3 9 6 9M32 8h5c0 6-3 9-6 9" fill="none" stroke="url(#gxg)" stroke-width="2.4"/><rect x="17" y="29" width="6" height="8" fill="url(#gxg)"/><rect x="10" y="37" width="20" height="5" rx="1" fill="url(#gxg)"/><rect x="7" y="42" width="26" height="6" rx="1.5" fill="#2a1d0c"/></svg>`;
function gxHTML(lv) {
  const T = gxHour(), D = (window.PLUS && PLUS.deco()) || {}, on3 = gx3(), subs = [];
  const posters = ((window.PLUS && PLUS.posters()) || ownedSet().map(nk).filter(n => n <= 200 || n === QUEEN).sort((a, b) => rk(b) - rk(a))).filter(n => !isHom(n)).slice(0, 3);
  const nc = D.neon || (lv >= 10 ? '#ff2e88' : null);
  const seen = st.honSeen || [];
  const hon = HIDS.map((h, i) => { const o = owned(h), c = cardOf(h) || {}, nums = o ? homNums(h).slice().sort((a, b) => a - b) : [];
    return `<button class="gxhf ${o ? 'on' : ''} ${o && !seen.includes(h) ? 'new' : ''}" data-hon="${h}" aria-label="${o ? esc(c.name) : 'Carte Hommage à découvrir'}" style="--i:${i}">${o ? `<img src="${img(h, 1)}" alt="">` : '<span>?</span>'}<small>${o ? esc(c.name || '') + (nums.length ? ` · ${nums[0]}/10` : '') : '???'}</small></button>`; }).join('');
  const names = ['jour', 'crepuscule', 'nuit'], lab = { jour: ['☀️', 'Jour'], crepuscule: ['🌇', 'Crépuscule'], nuit: ['🌙', 'Nuit'] }[T];
  return `<div class="gx t-${T} ${D.amb ? 'amb-' + D.amb : ''}" id="gx">
    <div class="gxs" id="gxs"><div class="gxw" id="gxw" style="background-image:url(img/garage/${T}.webp)">
      ${T === 'jour' ? `<div class="gxdust">${Array.from({ length: 14 }, (_, i) => `<i style="--x:${3 + (i * 23) % 26}%;--y:${30 + (i * 37) % 38}%;--d:${(i * 0.7) % 6}s;--s:${0.6 + (i % 3) * 0.35}"></i>`).join('')}</div>` : ''}
      ${T !== 'jour' ? `<div class="gxlmp">${[0.25, 0.5, 0.755].map((x, i) => `<i style="left:${x * 100}%;--d:${i * 1.3}s"></i>`).join('')}</div>` : ''}
      ${lv >= 5 ? '<i class="gxdesk"></i>' : ''}
      ${nc ? `<div class="gxneon" style="--nc:${nc}">BIKER DOGZ</div>` : ''}
      ${D.ens ? `<img class="gxens" src="img/m${D.ens}.webp" alt="Emblème de clan">` : ''}
      ${GXFR.map(([a, b], i) => `<button class="gxpo" data-po="${posters[i] ?? ''}" style="left:${a * 100}%;width:${(b - a) * 100}%">${posters[i] !== undefined ? `<img src="${img(posters[i], 1)}" alt="${esc(cardOf(posters[i]).name)}">` : ''}</button>`).join('')}
      <div class="gxhon" aria-label="Mur d'honneur"><b>MUR D'HONNEUR</b><div class="gxhg">${hon}</div></div>
      ${lv >= 15 ? `<div class="gxtro" title="${trophGot()} trophée(s)">${gxCup(70)}${gxCup(100)}${gxCup(80)}${trophGot() ? `<em>${trophGot()}</em>` : ''}</div>` : ''}
      ${(st.dragBest || {}).d400 || (st.dragBest || {}).d1000 ? `<div class="gxdrag"><b>🏁 RECORDS DRAG</b>${st.dragBest.d400 ? `<span>400 m · ${fmtT(st.dragBest.d400 / 1000)}</span>` : ''}${st.dragBest.d1000 ? `<span>1000 m · ${fmtT(st.dragBest.d1000 / 1000)}</span>` : ''}</div>` : ''}
      ${lv >= 20 ? `<svg class="gxtarp" viewBox="0 0 200 130" aria-label="Moto de collection sous sa bâche"><defs><linearGradient id="gtp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6570"/><stop offset=".6" stop-color="#2f343b"/><stop offset="1" stop-color="#15181c"/></linearGradient></defs><ellipse cx="100" cy="122" rx="96" ry="7" fill="#000" opacity=".55"/><circle cx="40" cy="104" r="20" fill="#111"/><circle cx="40" cy="104" r="12" fill="#2b2b2b" stroke="#9a7a3a" stroke-width="2"/><path d="M14 112C12 70 40 40 82 30c20-5 44-6 62 4 22 12 40 34 46 62 2 10-2 18-10 18H70c-10 0-22-2-30-6-8-4-18 0-26 4z" fill="url(#gtp)"/><path d="M60 40c10 20 12 50 8 72M110 30c6 22 6 56 0 84M150 44c4 20 6 44 2 68" stroke="#000" stroke-opacity=".35" stroke-width="3" fill="none"/><path d="M30 70c30-10 80-14 140-2" stroke="#fff" stroke-opacity=".12" stroke-width="4" fill="none"/></svg>` : ''}
      ${lv >= 30 ? '<i class="gxcarpet"></i>' : ''}
      <div class="gxfg" id="gxfg">${GXPL.map(([x, w], i) => { const n = on3[i];
        return `<div class="gxpl" style="left:${x * 100}%;width:${w * 100}%" data-pl="${i}"><i class="gxspin"></i>${n !== undefined ? `<button class="gxr" data-r="${n}" aria-label="${esc(cardOf(n).name)}"><img src="${views4(n) ? views4(n).r : sideImg(n)}" alt=""></button><span class="gxtag"><b>${esc(cardOf(n).name)}</b><small style="color:${RCOL[cardOf(n).rar]}">${esc(cardOf(n).rar)}</small></span>` : '<span class="gxtag empty"><b>Place libre</b></span>'}</div>`; }).join('')}</div>
    </div></div>
    <div class="gxcap"><b>${lab[0]} Ton garage · ${lab[1]}</b><span>${esc(gxNext(lv))}</span></div>
    <span class="gxhint" id="gxhint">⟷ glisse</span>
    <div class="gxsub"><button class="chip gxch" id="gxCh">🏍️ Choisir mes 3 pilotes</button></div>
  </div>`;
}
function gxInit() {
  const gx = $('#gx'); if (!gx) return; clearInterval(GX.tm); GX.sel = null;
  const sc = $('#gxs', gx), w = $('#gxw', gx), fg = $('#gxfg', gx);
  const center = () => { sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2; };
  requestAnimationFrame(center); setTimeout(center, 300);
  let hid = false; sc.addEventListener('scroll', () => { const mid = (sc.scrollWidth - sc.clientWidth) / 2, d = sc.scrollLeft - mid; fg.style.transform = `translateX(${-d * 0.05}px)`; if (!hid && Math.abs(d) > 20) { hid = true; const h = $('#gxhint', gx); if (h) h.classList.add('off'); } }, { passive: true });
  if (sc.scrollWidth <= sc.clientWidth + 4) { const h = $('#gxhint', gx); if (h) h.remove(); }
  // plateaux tournants
  const riders = [...gx.querySelectorAll('.gxr')]; let step = 0;
  const turn = () => { step++; riders.forEach((b, i) => { if ((step + i) % 2) return; const n = nk(b.dataset.r), V = views4(n), im = b.querySelector('img'); b.classList.add('flip');
      setTimeout(() => { b.dataset.k = ((+b.dataset.k || 0) + 1) % 4; if (V) { im.src = V[['r', 'f', 'l', 'b'][b.dataset.k]]; im.style.transform = ''; } else im.style.transform = b.dataset.k % 2 ? 'scaleX(-1)' : ''; b.classList.remove('flip'); }, 180); }); };
  GX.tm = setInterval(() => { if (!document.body.contains(gx)) return clearInterval(GX.tm); if (document.hidden) return; turn(); }, 1300);
  // pilotes, posters, hommages
  gx.querySelectorAll('.gxr').forEach(b => b.onclick = e => { e.stopPropagation(); const n = nk(b.dataset.r);
    if (GX.sel !== null) { gxSwap(GX.sel, n); return; } sfx('tap'); cardModal(n); });
  gx.querySelectorAll('[data-pl]').forEach(p => p.addEventListener('click', () => { if (GX.sel === null) return; const r = p.querySelector('.gxr'); if (!r) { gxSwap(GX.sel, null, +p.dataset.pl); } }));
  gx.querySelectorAll('[data-po]').forEach(b => b.onclick = () => { const v = b.dataset.po; if (v === '') { if (window.PLUS && PLUS.posterPick) PLUS.posterPick(); return; } sfx('tap'); cardModal(nk(v)); });
  gx.querySelectorAll('[data-hon]').forEach(b => b.onclick = () => { const h = b.dataset.hon; if (owned(h)) { sfx('tap'); cardModal(h); } else toast('Carte Hommage à découvrir : 1 chance sur 5 000 par booster'); });
  const gch = $('#gxCh', gx); if (gch) gch.onclick = () => { sfx('tap'); gxPickModal(0); };
  gx.querySelectorAll('[data-pl]').forEach(p => { if (!p.querySelector('.gxr')) p.addEventListener('click', () => gxPickModal(+p.dataset.pl)); });
  // nouvelles cartes Hommage : animation d'arrivée, une seule fois
  const nw = [...gx.querySelectorAll('.gxhf.new')];
  if (nw.length) { st.honSeen = (st.honSeen || []).concat(nw.map(b => b.dataset.hon)); save();
    setTimeout(() => { const hb = gx.querySelector('.gxhon'); if (hb) sc.scrollTo({ left: Math.max(0, hb.offsetLeft - 20), behavior: 'smooth' }); }, 600);
    setTimeout(() => { toast('🏅 Nouvelle carte au mur d\'honneur !'); sfx('rare'); }, 900); }
}
function gxSwapModal(sub) {
  const t = gxTeam(), on3 = t.slice(0, 3), c = cardOf(sub);
  const card = (n, big) => { const k = cardOf(n); return `<div class="gsc ${big ? 'big' : ''}"><img src="${img(n, 1)}" alt="${esc(k.name)}"><b>${esc(k.name)}</b><small style="color:${RCOL[k.rar]}">${esc(k.rar)}</small></div>`; };
  const m = document.createElement('div'); m.className = 'modal gswap'; m.setAttribute('role', 'dialog');
  m.innerHTML = `<div class="box"><h2>⇄ Échanger un pilote</h2><p class="note">Ce remplaçant monte sur un plateau. Choisis le pilote qu'il remplace.</p>
    <div class="gsin">${card(sub, 1)}<span class="gsar">⇅</span></div>
    <div class="gsout">${on3.map((n, i) => `<button data-sw="${n}" aria-label="Remplacer ${esc(cardOf(n).name)}">${card(n)}<em>Plateau ${i + 1}</em></button>`).join('')}${on3.length < 3 ? `<button data-sw="" class="free"><div class="gsc"><span>+</span><b>Place libre</b></div></button>` : ''}</div>
    <div class="acts" style="justify-content:center"><button class="btn ghost" id="gsX">Annuler</button></div></div>`;
  document.body.appendChild(m);
  const close = () => m.remove();
  m.addEventListener('click', e => { if (e.target === m) close(); }); $('#gsX', m).onclick = close;
  m.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => { const v = b.dataset.sw; close(); gxSwap(sub, v === '' ? null : nk(v), on3.length); toast(`${c.name} monte sur le plateau`); });
}
/* camion plateau : apporte le remplaçant, repart avec le pilote qui quitte le plateau */
const GXTRUCK = `<svg viewBox="0 0 400 160" class="gxtk-svg" aria-hidden="true"><defs>
  <linearGradient id="tkc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0283a"/><stop offset="1" stop-color="#7a0a16"/></linearGradient>
  <linearGradient id="tkb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b9097"/><stop offset=".25" stop-color="#4a4f56"/><stop offset="1" stop-color="#24272b"/></linearGradient>
  <pattern id="tkp" width="10" height="6" patternUnits="userSpaceOnUse"><path d="M1 3l3-2M6 5l3-2" stroke="#9aa0a8" stroke-width="1.2"/></pattern>
  <linearGradient id="tkg" x1="0" x2="1"><stop offset="0" stop-color="#a86a0c"/><stop offset=".5" stop-color="#ffe9a0"/><stop offset="1" stop-color="#a86a0c"/></linearGradient></defs>
  <ellipse cx="200" cy="152" rx="196" ry="8" fill="#000" opacity=".55"/>
  <rect x="112" y="92" width="282" height="14" rx="2" fill="url(#tkb)"/><rect x="112" y="92" width="282" height="5" fill="url(#tkp)"/>
  <rect x="112" y="106" width="282" height="18" fill="#1b1d21"/><rect x="118" y="110" width="270" height="4" fill="url(#tkg)"/>
  <text x="178" y="121.5" fill="#f6dc8c" font-family="Georgia,serif" font-size="8" font-weight="700" text-anchor="middle" letter-spacing="1.5">BIKER DOGZ TRANSPORT</text>
  <path d="M14 124V82q0-14 12-22l26-22q8-6 20-6h30q10 0 10 10v82z" fill="url(#tkc)"/>
  <path d="M36 74l22-20q6-5 14-5h22q4 0 4 4v21z" fill="#a9d6ff" opacity=".8"/><path d="M40 74l20-18h10l-18 18z" fill="#fff" opacity=".45"/>
  <rect x="14" y="98" width="98" height="5" fill="url(#tkg)"/><rect x="6" y="104" width="20" height="10" rx="3" fill="#ffd86a"/><rect x="2" y="114" width="30" height="10" rx="3" fill="#2a2a2a"/>
  <rect x="104" y="40" width="6" height="84" fill="#2a1d0c"/>
  ${[66, 262, 338].map(x => `<circle cx="${x}" cy="132" r="20" fill="#0d0d0d"/><circle cx="${x}" cy="132" r="11" fill="#3a3a3a" stroke="url(#tkg)" stroke-width="3"/><circle cx="${x}" cy="132" r="3" fill="#ffd86a"/>`).join('')}
  <path class="gxtk-ramp" d="M390 96l0 0" stroke="#6a7078" stroke-width="6"/></svg>`;
/* scène du camion : w = décor (container 3:2), P = centre du plateau (en cqw), PW = largeur du plateau (en cqw) */
async function tkRun(w, P, PW, inn, out, plateR, onSkip) {
  const TW = 56, TL = P - 0.62 * TW, TH = TW * 160 / 400 * 1.5, BED = 99 - TH + TH * 92 / 160, SPOT = [0.40, 0.84];
  const has = n => n !== null && n !== undefined;
  const face = n => { const V = views4(n); return V ? { src: V.l, flip: false } : { src: sideImg(n), flip: true }; };
  const rideImg = (n, x, cls) => { const f = face(n); return `<img class="gxtk-r ${cls}" src="${f.src}" alt="" style="left:${x}%;${f.flip ? 'transform:translateX(-50%) scaleX(-1)' : ''}">`; };
  const asp = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i.naturalWidth / i.naturalHeight || 1); i.onerror = () => ok(1); i.src = src; });
  const plateH = a => Math.min(37, PW * 0.96 * 1.5 / a);
  const [aIn, aOut] = await Promise.all([has(inn) ? asp(face(inn).src) : 1, has(out) ? asp(face(out).src) : 1]);
  const plateP = a => [P, 77.5, plateH(a)], spotP = k => [TL + SPOT[k] * TW, BED, 23];
  const tk = document.createElement('div'); tk.className = 'gxtk'; tk.style.cssText = `left:${TL}cqw;width:${TW}cqw;top:${99 - TH}cqh;height:${TH}cqh`;
  tk.innerHTML = (has(inn) ? rideImg(inn, SPOT[1] * 100, 'in') : '') + GXTRUCK; w.appendChild(tk);
  const fly = (n, from, to, ms) => { const f = face(n), im = document.createElement('img'); im.className = 'gxtk-fly'; im.src = f.src; if (f.flip) im.style.transform = 'translateX(-50%) scaleX(-1)'; w.appendChild(im);
    const kf = (p, lift) => ({ left: `${p[0]}cqw`, top: `${p[1] - p[2] - (lift || 0)}cqh`, height: `${p[2]}cqh` });
    const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
    const a = im.animate([kf(from), kf(mid, 7), kf(to)], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }); anims.push(a); return a.finished.then(() => im); };
  let ended = false; const anims = [];
  onSkip(() => { ended = true; anims.forEach(a => { try { a.finish(); } catch (e) {} }); });
  sfx('swish');
  const a1 = tk.animate([{ transform: 'translateX(115cqw)' }, { transform: 'translateX(-1.5cqw)', offset: 0.85 }, { transform: 'translateX(0)' }], { duration: 1700, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }); anims.push(a1); await a1.finished.catch(() => {}); if (ended) return;
  tk.classList.add('tkstop'); await sleep(250); if (ended) return;
  if (has(out)) { if (plateR) plateR.style.visibility = 'hidden'; sfx('rev'); const im = await fly(out, plateP(aOut), spotP(0), 1000); if (ended) return; im.remove(); tk.insertAdjacentHTML('afterbegin', rideImg(out, SPOT[0] * 100, 'out')); }
  if (has(inn)) { const inR = tk.querySelector('.gxtk-r.in'); if (inR) inR.remove(); sfx('rev'); const im2 = await fly(inn, spotP(1), plateP(aIn), 1000); if (ended) return; im2.classList.add('land'); }
  await sleep(250); if (ended) return; tk.classList.remove('tkstop'); sfx('swish');
  const a2 = tk.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-140cqw)' }], { duration: 1500, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }); anims.push(a2); await a2.finished.catch(() => {});
}
/* échange entre joueurs : le camion apporte la carte reçue et repart avec la carte donnée */
const TKQ = []; let tkBusy = false;
function tradeTruck(o) { TKQ.push(o); tkNext(); }
function tkNext() {
  if (tkBusy || !TKQ.length) return; if (document.querySelector('.modal,#arena,.scene,.drag')) { setTimeout(tkNext, 1500); return; }
  const o = TKQ.shift(); if (RM) { if (o.done) o.done(); return tkNext(); } tkBusy = true;
  const T = gxHour(), m = document.createElement('div'); m.className = 'trk';
  const has = n => n !== null && n !== undefined;
  m.innerHTML = `<div class="trkcap"><b>🚚 ${esc(o.title)}</b><span>${esc(o.sub || '')}</span></div><div class="trkw" style="background-image:url(img/garage/${T}.webp)">${has(o.out) ? `<img class="trkp" src="${views4(o.out) ? views4(o.out).l : sideImg(o.out)}" alt="" style="${views4(o.out) ? '' : 'transform:translateX(-50%) scaleX(-1)'}">` : ''}</div><button class="gxtk-skip">Passer ⏩</button>`;
  document.body.appendChild(m);
  const w = m.querySelector('.trkw'), pr = m.querySelector('.trkp');
  if (pr) { const i = new Image(); i.onload = () => { pr.style.height = Math.min(37, 26.8 * 0.96 * 1.5 / (i.naturalWidth / i.naturalHeight)) + 'cqh'; }; i.src = pr.src; }
  let skipFn = null; const end = () => { if (!m.isConnected) return; m.classList.add('out'); setTimeout(() => { m.remove(); tkBusy = false; if (o.done) o.done(); tkNext(); }, 300); };
  m.querySelector('.gxtk-skip').onclick = () => { if (skipFn) skipFn(); end(); };
  tkRun(w, 49.9, 26.8, o.inn, o.out, pr, f => { skipFn = f; }).then(() => setTimeout(end, o.inn !== undefined && o.inn !== null ? 700 : 200));
}
function gxSwap(sub, onPlate, slot) {
  const t = gxTeam(), a = t.indexOf(sub); let b = onPlate === null ? slot : t.indexOf(onPlate);
  if (a < 0 || b < 0) return; if (b >= t.length) b = t.length - 1;
  [t[a], t[b]] = [t[b], t[a]]; st.garOrder = t; save(); GX.sel = null;
  const redraw = () => { const lv = lvlOf(st.xp), gx = $('#gx'); if (!gx) return; const sl = $('#gxs', gx).scrollLeft, tmp = document.createElement('div'); tmp.innerHTML = gxHTML(lv); gx.replaceWith(tmp.firstElementChild); $('#gxs').scrollLeft = sl; gxInit(); setTimeout(() => { const s = $('#gxs'); if (s) s.scrollLeft = sl; }, 320); };
  sfx('flip'); redraw();
}
function viewGarage() {
  const have = CARDS.filter(c => owned(c.n)).length + HIDS.filter(h => owned(h)).length;
  const pct = Math.round(have / TOTAL * 100);
  const ids = ownedSet().map(nk).sort((a, b) => rk(b) - rk(a));
  const star = ids.length ? ids[0] : null, sc = star === null ? null : cardOf(star);
  const racer = ids.find(n => !isHom(n) && n <= 200) ?? 1;
  const p = packs(), lv = lvlOf(st.xp), xp = st.xp || 0, cur = 60 * (lv - 1) ** 2, nxt = 60 * lv ** 2;
  const xpPct = Math.round((xp - cur) / (nxt - cur) * 100);
  const nm = st.pseudo || (WEB && fbUser && fbUser.displayName ? fbUser.displayName.split(' ')[0] : 'Pilote');
  const D = daily(), mDone = D.ids.filter(id => D.got[id]).length;
  const games = st.stats.w + st.stats.l, wr = games ? Math.round(st.stats.w / games * 100) : 0;
  const nf = nextFreeIn();
  const clanOf = sc && sc.cl ? CLANS[sc.cl].nm : star === 0 ? 'Clans 1 à 5' : star === QUEEN ? 'Clans 6 à 10' : sc ? sc.race : '';
  g3dKill();
  const g3h = new Date().getHours(), g3m = g3h >= 7 && g3h < 17 ? ['☀️', 'Jour'] : (g3h >= 17 && g3h < 20) || (g3h >= 6 && g3h < 7) ? ['🌇', 'Crépuscule'] : ['🌙', 'Nuit'];
  const g3r = ids.filter(n => !isHom(n) && n <= 200).slice(0, 3), g3ok = G3OK() && g3r.length;
  const g3nx = lv < 5 ? 'Niv. 5 : 2e présentoir' : lv < 10 ? 'Niv. 10 : néon' : lv < 15 ? 'Niv. 15 : 3e présentoir' : lv < 20 ? 'Niv. 20 : trophées' : 'Garage complet';
  $('#main').innerHTML = `<section class="view gar">
    <svg width="0" height="0" style="position:absolute"><defs><linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#f2b632"/><stop offset="1" stop-color="#a86a0c"/></linearGradient></defs></svg>
    <div class="plate">
      <div class="pmed ${(st.frames || []).length ? 'fr' : ''}"><img src="img/m${st.starter || 0}.webp" alt="">${(st.frames || []).length ? `<i class="frb">${esc(st.frames[st.frames.length - 1])}</i>` : ''}</div>
      <div class="pinfo" id="myProf" role="button" tabindex="0"><small>${esc(myTitle())} ✎</small><b>${esc(nm)}</b><div class="xpb"><i style="width:${xpPct}%"></i></div><span>${xp} XP · encore ${nxt - xp} XP pour le niveau ${lv + 1} (+1 booster)</span></div>
      <div class="plv"><small>Niv.</small><b>${lv}</b></div>
    </div>
    ${gxHTML(lv)}
    ${newsHTML(p)}
    ${seaHTML()}
    <div class="ggrid"><div>
    ${sc ? `<div class="show">
      <div class="lamp" aria-hidden="true"></div>
      <div class="stage3d"><div class="card3d" id="c3d" data-n="${star}" role="button" tabindex="0" aria-label="Voir ${esc(sc.name)}"><img src="${img(star, 1)}" alt="${esc(sc.name)}">${popHTML(star)}${isFoil(star) ? foilHTML(star) : '<i class="holo"></i>'}<i class="glint"></i></div></div>
      <div class="ped" aria-hidden="true"></div>
      <div class="showcap"><span class="rb" style="color:${RCOL[sc.rar]};border-color:${RCOL[sc.rar]}">${esc(sc.rar)}</span><b>${esc(sc.name)}</b><small>${isHom(star) ? 'Collector' : 'N°' + numL(star)} · ${esc(clanOf)}</small></div>
    </div>` : ''}
    <div class="acts big"><button class="btn" id="goPk">${p ? `Ouvrir un booster (${p})` : 'Voir les boosters'}</button><button class="btn red" id="goFight">Courir</button></div>
    </div><div>
    <div class="gtiles">
      <button class="gt" id="tPk"><div class="gimg"><div class="minipk"><img class="mcov" src="img/booster.webp" alt=""></div></div><b>Boosters</b><span>${p ? `${p} à ouvrir` : nf ? 'Prochain dans ' + fmt(nf).replace(/ \d+s$/, '') : 'Stock plein'}</span>${p ? `<em class="badge">${p}</em>` : ''}</button>
      <button class="gt" id="tRace"><div class="gimg"><img class="rider" src="img/s/${pad(racer)}.webp" alt=""></div><b>Course</b><span>${st.stats.w} victoire${st.stats.w > 1 ? 's' : ''} · ${st.stats.l} défaite${st.stats.l > 1 ? 's' : ''}</span></button>
      <button class="gt" id="tRoute"><div class="gimg"><img class="med" src="img/m0.webp" alt=""></div><b>Route des Clans</b><span>${routeStars()} ★ · jusqu'à The King</span></button>
      <button class="gt" id="tCol"><div class="gimg"><div class="minicards">${ids.slice(0, 3).map(n => `<img src="${img(n)}" alt="">`).join('')}</div></div><b>Collection</b><span>${have} / ${TOTAL} cartes</span></button>
    </div>
    ${MPON() ? `<div class="erow amrow"><button class="eb" id="tLb"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/></svg><b>Classement</b><span>Toi et tes amis</span></button><button class="eb" id="tTr"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg><b>Échanges</b><span>${trRecv().length ? trRecv().length + ' proposition' + (trRecv().length > 1 ? 's' : '') + ' reçue' + (trRecv().length > 1 ? 's' : '') : 'Avec tes amis'}</span>${trRecv().length ? `<em class="badge">${trRecv().length}</em>` : ''}</button></div>` : ''}
    <div class="earn">
      <div class="cash" id="cash"><div class="cic"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M3 11h18M8 7V5a4 4 0 0 1 8 0v2"/><circle cx="12" cy="15" r="1.6"/></svg></div>
        <div class="ci"><small>Caisse du garage</small><b id="cashV">${cashNow()}</b><div class="evb"><i id="cashB" style="width:${cashNow() / (CASH_CAP_H * cashRate()) * 100}%"></i></div><span id="cashT">${cashRate()} pts / heure · ${cashFullIn() ? 'pleine dans ' + fmt(cashFullIn()).replace(/ \d+s$/, '') : 'pleine : encaisse !'}</span></div>
        <button class="btn" id="cashGo" ${cashNow() ? '' : 'disabled'}>Encaisser</button></div>
      <div class="erow">
        <button class="eb" id="tLog"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/></svg><b>Prime du jour</b><span>${loginState().claimed ? `Jour ${loginState().day} récupéré` : `Jour ${loginState().day} : +${LOGIN[loginState().day - 1]} pts`}</span>${loginState().claimed ? '' : '<em class="badge">!</em>'}</button>
        <button class="eb" id="tTro"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8"/></svg><b>Trophées</b><span>${trophGot()} / ${TROPH.length} obtenus</span>${trophReady() ? `<em class="badge">${trophReady()}</em>` : ''}</button>
      </div>
    </div>
    <div class="gauges">${ring(pct, pct + ' %', 'Collection')}${ring(wr, wr + ' %', 'Victoires', '#5fd38a')}${ring(mDone / 3 * 100, mDone + ' / 3', 'Missions', '#ff5a5f')}</div>
    </div></div>
    <div class="sec"><h2 class="sh">Missions du jour</h2><div class="mwrap">${missionsHTML()}</div></div>
    <div class="sec"><h2 class="sh">Les 10 clans</h2><div class="clans">${CLS.map(i => { const n = CARDS.filter(c => c.cl === i && owned(c.n)).length; return `<button class="clm" data-cl="${i}" style="--c:${CLANS[i].c};--p:${n / 20 * 100}%"><span class="rg"><img src="img/m${i}.webp" alt=""></span><b>${CLANS[i].nm}</b><small>${n} / 20</small></button>`; }).join('')}</div></div>
    <div class="sec"><h2 class="sh">L'atelier</h2><div class="atel">
      <div class="ap"><b>Apprendre à jouer</b><p class="note">Une course d'entraînement guidée pas à pas.${st.tuto ? '' : ' Termine-le pour gagner un booster.'}</p><button class="btn ${st.tuto ? 'ghost' : ''}" id="tutoB">${st.tuto ? 'Revoir le tutoriel' : 'Lancer le tutoriel'}</button></div>
      <div class="ap"><b>${WEB ? 'Mon compte' : 'Transférer ma progression'}</b>${WEB ? `<p class="note">${esc(fbUser && (fbUser.displayName || fbUser.email) || '')}${fbUser && fbUser.email ? ' · ' + esc(fbUser.email) : ''}<br>Progression enregistrée en ligne automatiquement.</p><div class="acts">${ISADM() ? '<a class="btn" href="console/">🛠 Console</a> <button class="btn ghost" id="admGo">Panneau admin</button> ' : ''}<button class="btn ghost" id="fbk">💬 Signaler un bug ou une idée</button> <button class="btn ghost" id="logout">Se déconnecter</button> <a class="btn ghost" href="installer.html">Installer sur un téléphone</a></div><p class="note" style="margin-top:10px"><a href="confidentialite.html" style="color:var(--gold2)">Confidentialité</a> · <a href="suppression.html" style="color:var(--gold2)">Supprimer mon compte</a> · <a href="testeur.html" style="color:var(--gold2)">Devenir testeur Android</a></p>` : `<p class="note">Pour passer à la nouvelle appli avec connexion Google, copie ce code et colle-le à ta première connexion.</p><div class="acts"><button class="btn ghost" id="xfer">Afficher mon code de transfert</button></div><div id="xferBox"></div>`}</div>
      <div class="ap"><b>Qualité graphique</b><p class="note">« Auto » choisit selon ton téléphone. Passe en « Économie » si les courses saccadent.</p><div class="seg gfxs">${[['auto', 'Auto'], ['haute', 'Haute'], ['eco', 'Économie']].map(([k, l]) => `<button data-gfx="${k}" aria-pressed="${(st.gfx || 'auto') === k}">${l}</button>`).join('')}</div></div>
    </div>
    </div>
  </section>`;
  gxInit();
  if (window.PLUS) PLUS.garageHook();
  if (window.PLUS && PLUS.refund) { const rv = PLUS.refund(); if (rv) { hdr(); setTimeout(() => toast(`Le garage a changé : sols et murs remboursés (+${rv} points)`), 900); } }
  $('#goPk').onclick = () => route('boosters'); $('#tPk').onclick = () => route('boosters'); $('#goFight').onclick = () => route('combat'); $('#tRace').onclick = () => route('combat');
  $('#tLog').onclick = () => loginModal(true); $('#tTro').onclick = trophModal;
  const tse = $('#tSea'); if (tse) tse.onclick = seaModal; const mp = $('#myProf'); if (mp) mp.onclick = () => profModal(null);
  const tlb = $('#tLb'); if (tlb) tlb.onclick = lbModal; const ttr = $('#tTr'); if (ttr) ttr.onclick = () => route('echanges');
  $('#main').querySelectorAll('[data-news]').forEach(b => b.onclick = () => { const k = b.dataset.news; if (k === 'defi') { clvl = 'ami'; route('combat'); } else if (k === 'ech') route('echanges'); else if (k === 'pk') route('boosters'); else if (k === 'cash') { const c = $('#cashGo'); if (c) c.click(); } });
  $('#cashGo').onclick = () => { const v = cashNow(); if (!v) return; st.points += v; st.cash.t = Date.now(); save(); hdr(); sfx('rare'); coinBurst($('#cashGo'), v); toast(`+${v} points encaissés`); setTimeout(() => view === 'garage' && viewGarage(), 950); };
  clearInterval(window.cashTmr); window.cashTmr = setInterval(() => { if (view !== 'garage' || !$('#cashV')) return clearInterval(window.cashTmr); const v = cashNow(); $('#cashV').textContent = v; $('#cashB').style.width = v / (CASH_CAP_H * cashRate()) * 100 + '%'; $('#cashGo').disabled = !v; const f = cashFullIn(); $('#cashT').textContent = `${cashRate()} pts / heure · ${f ? 'pleine dans ' + fmt(f).replace(/ \d+s$/, '') : 'pleine : encaisse !'}`; }, 5000);
  if (!loginShown && !loginState().claimed && st.tuto) { loginShown = true; setTimeout(() => view === 'garage' && !document.querySelector('.modal,.scene,.coach') && loginModal(), 700); }
  $('#tRoute').onclick = () => route('route'); $('#tCol').onclick = () => { colTab = 0; route('collection'); };
  bindMissions($('#main')); $('#tutoB').onclick = startTuto;
  $('#main').querySelectorAll('[data-cl]').forEach(b => b.onclick = () => { colTab = +b.dataset.cl; route('collection'); });
  if (WEB) $('#logout').onclick = () => window.BDFB.logout();
  if (WEB && $('#fbk')) $('#fbk').onclick = fbkModal;
  else $('#xfer').onclick = () => { const c = xferCode(st); $('#xferBox').innerHTML = `<textarea readonly rows="4" style="width:100%;margin-top:10px;background:var(--bg2);color:var(--ink);border:1px solid var(--line);border-radius:12px;padding:10px;font:12px monospace">${c}</textarea><div class="acts"><button class="btn" id="xcopy">Copier le code</button></div>`; const ta = $('#xferBox textarea'); ta.onclick = () => ta.select(); $('#xcopy').onclick = async () => { try { await navigator.clipboard.writeText(c); toast('Code copié !'); } catch (e) { ta.select(); document.execCommand('copy'); toast('Code copié !'); } }; };
  const ag = $('#admGo'); if (ag) ag.onclick = () => route('admin');
  $('#main').querySelectorAll('[data-gfx]').forEach(b => b.onclick = () => { st.gfx = b.dataset.gfx; delete st.gfxAuto; save(); toast(st.gfx === 'eco' ? 'Économie : courses plus légères' : st.gfx === 'haute' ? 'Haute : tous les effets' : 'Auto : selon ton téléphone'); keepY(viewGarage); });
  requestAnimationFrame(() => $('#main').querySelectorAll('.gfl').forEach(c => c.style.strokeDashoffset = c.style.getPropertyValue('--off')));
  const c3 = $('#c3d');
  if (c3) {
    const open = () => cardModal ? cardModal(star) : null;
    let drag = null;
    c3.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, m: 0 }; c3.classList.add('held'); c3.setPointerCapture(e.pointerId); });
    c3.addEventListener('pointermove', e => { if (!drag) return; const r = c3.getBoundingClientRect(); const dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5; drag.m = Math.max(drag.m, Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y)); c3.style.transform = `rotateY(${dx * 40}deg) rotateX(${-dy * 30}deg) scale(1.04)`; c3.style.setProperty('--gx', (dx + .5) * 100 + '%'); c3.style.setProperty('--gy', (dy + .5) * 100 + '%'); });
    const end = () => { if (!drag) return; const tap = drag.m < 8; drag = null; c3.classList.remove('held'); c3.style.transform = ''; if (tap) { sfx && sfx('flip'); open(); } };
    c3.addEventListener('pointerup', end); c3.addEventListener('pointercancel', () => { drag = null; c3.classList.remove('held'); c3.style.transform = ''; });
    c3.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  }
}
const rk = n => isHom(n) ? 7 : isUlt(n) || n === COLLECTOR ? 6 : RAR.indexOf(byId[n].rar);

/* ---------- Boosters ---------- */
let tmr = 0;
function packHTML() { return `<div class="pack" id="pack"><img class="cov" src="img/booster.webp" alt="BIKER DOGZ · The King et The Queen"><div class="lbl">BOOSTER · 5 CARTES</div></div>`; }
function viewBoosters() {
  clearInterval(tmr);
  const p = packs(), fs = st.free.stock, ms0 = nextFreeIn();
  const R = 52, C = 2 * Math.PI * R;
  const slot = i => i < fs ? `<div class="bslot on"><div class="minipk"><img class="mcov" src="img/booster.webp" alt=""></div><small>Gratuit</small></div>` : `<div class="bslot"><div class="bempty">${i === fs ? '<span id="slotPct">0 %</span>' : ''}</div><small>${i === fs ? 'En charge' : 'Vide'}</small></div>`;
  const d = dupes();
  $('#main').innerHTML = `<section class="view boo">
    <h2 class="sh">Le comptoir à boosters</h2>
    <div class="bstage">
      <div class="lamp" aria-hidden="true"></div>
      <div class="sparks" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i style="--x:${8 + i * 10.5}%;--d:${(i * 0.37) % 2.4}s;--s:${0.6 + (i % 3) * 0.3}"></i>`).join('')}</div>
      <div class="pk3dw"><div class="pk3d ${p ? 'can' : 'off'}" id="pk3d" role="button" tabindex="0" aria-label="${p ? 'Ouvrir un booster' : 'Aucun booster disponible'}">${packHTML()}<i class="pkshine"></i>${p ? `<em class="pkcount">×${p}</em>` : ''}</div></div>
      <div class="ped" aria-hidden="true"></div>
      <p class="bhint">${p ? 'Touche le booster pour l\'ouvrir' : 'Plus de booster pour l\'instant'}</p>
    </div>
    <button class="btn bopen" id="open" ${p ? '' : 'disabled'}>${p ? 'Ouvrir un booster' : 'Aucun booster disponible'}</button>
    <div class="bgrid">
      <div class="bpanel"><div class="bph"><b>Ton stock</b><span>${p} booster${p > 1 ? 's' : ''} à ouvrir</span></div>
        <div class="bstock">
          <div class="bslots">${slot(0)}${slot(1)}</div>
          <div class="bclock"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${R}" class="gtr"/><circle cx="60" cy="60" r="${R}" class="gfl" id="clkR" style="stroke-dasharray:${C};stroke-dashoffset:${C}"/></svg>
            <div class="bct"><small id="clkL">${ms0 ? 'Prochain dans' : 'Stock plein'}</small><b id="clkT">${ms0 ? fmt(ms0).replace(/ \d+s$/, '') : '2 / 2'}</b><small id="clkS">${ms0 ? fmt(ms0).match(/\d+s$/)[0] : 'Ouvre-en un !'}</small></div></div>
        </div>
        ${st.bonus ? `<div class="bwon"><span class="minipk sm"><img class="mcov" src="img/booster.webp" alt=""></span><span><b>+${st.bonus} booster${st.bonus > 1 ? 's' : ''} en réserve</b> (gagnés ou achetés), en plus de la limite de 2.</span></div>` : ''}
        <p class="note">Un booster gratuit toutes les 12 heures, 2 en réserve au maximum : passe au moins une fois par jour pour ne rien perdre.</p></div>
      <div class="bpanel"><div class="bph"><b>Gagner plus de boosters</b></div>
        <div class="bways">
          <div><i>⏱</i><b>Toutes les 12 h</b><span>Gratuit, 2 en réserve</span></div>
          <div><i>✓</i><b>Missions du jour</b><span>Les 3 réussies : +1</span></div>
          <div><i>★</i><b>Niveau de pilote</b><span>+1 à chaque niveau</span></div>
          <div><i>⚑</i><b>Route des Clans</b><span>Étapes et boss</span></div>
          <div><i>7</i><b>Prime du jour</b><span>+1 au 7e jour</span></div>
          <div><i>♛</i><b>The King</b><span>+5 si tu le bats</span></div>
        </div></div>
    </div>
    <div class="bpanel bbuy"><div class="bph"><b>Acheter un booster</b><span>${buyLeft()} achat${buyLeft() > 1 ? 's' : ''} restant${buyLeft() > 1 ? 's' : ''} aujourd'hui</span></div>
      <div class="bbrow"><span class="minipk"><img class="mcov" src="img/booster.webp" alt=""></span><div><b>${BUY_PRICE} points garage</b><p class="note">2 achats par jour au maximum. Le booster acheté va dans ta réserve : tu l'ouvres quand tu veux.</p></div></div>
      <button class="btn ${buyLeft() && st.points >= BUY_PRICE ? '' : 'ghost'}" id="buyPk" ${buyLeft() && st.points >= BUY_PRICE ? '' : 'disabled'}>${!buyLeft() ? 'Limite atteinte · reviens demain' : st.points < BUY_PRICE ? `Il te manque ${BUY_PRICE - st.points} points` : `Acheter pour ${BUY_PRICE} points`}</button></div>
    <div class="bpanel"><div class="bph"><b>Recycler les doublons</b>${d.n ? `<span>${d.n} doublon${d.n > 1 ? 's' : ''} · ${d.pts} points</span>` : ''}</div>
      ${d.n ? `<div class="brec"><div class="cic"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 19H4l3-5M17 19h3l-3-5M12 4l2 4h-4z"/><path d="M7 14 4 9l4-1M17 14l3-5-4-1M9 19h6"/></svg></div><div><b>+${d.pts} points</b><p class="note">Garde ceux dont tu as besoin pour faire évoluer tes cartes : le recyclage en masse les retire tous (1 exemplaire est toujours conservé). Pour recycler carte par carte, ouvre-la dans la Collection.</p></div></div><button class="btn ghost" id="recy">Recycler tous les doublons</button>`
      : '<p class="note">Aucun doublon pour l\'instant. The King et les cartes Hommage ne se recyclent jamais.</p>'}</div>
    <details class="bpanel bodds"><summary><b>Probabilités de tirage</b><span>Voir le détail</span></summary>${oddsTable()}</details>
  </section>`;
  const upd = () => {
    const ms = nextFreeIn(); const f = st.free.stock;
    const pr = f >= FREE_MAX ? 1 : 1 - ms / H12;
    const r = $('#clkR'); if (!r) return; r.style.strokeDashoffset = C * (1 - pr);
    $('#clkL').textContent = ms ? 'Prochain dans' : 'Stock plein';
    $('#clkT').textContent = ms ? fmt(ms).replace(/ \d+s$/, '') : '2 / 2';
    $('#clkS').textContent = ms ? fmt(ms).match(/\d+s$/)[0] : 'Ouvre-en un !';
    const sp = $('#slotPct'); if (sp) sp.textContent = Math.floor(pr * 100) + ' %';
    if (f !== fs) route('boosters'); hdr();
  };
  requestAnimationFrame(upd); tmr = setInterval(() => { if (view !== 'boosters' || !$('#clkR')) return clearInterval(tmr); upd(); }, 1000);
  $('#open').onclick = openPack;
  const pk = $('#pk3d');
  if (pk) {
    let drag = null;
    pk.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, m: 0 }; pk.classList.add('held'); pk.setPointerCapture(e.pointerId); });
    pk.addEventListener('pointermove', e => { if (!drag) return; const b = pk.getBoundingClientRect(); const dx = (e.clientX - b.left) / b.width - .5, dy = (e.clientY - b.top) / b.height - .5; drag.m = Math.max(drag.m, Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y)); pk.style.transform = `rotateY(${dx * 36}deg) rotateX(${-dy * 26}deg) scale(1.03)`; });
    const end = () => { if (!drag) return; const tap = drag.m < 8; drag = null; pk.classList.remove('held'); pk.style.transform = ''; if (tap && packs()) openPack(); else if (tap) toast('Plus de booster : reviens quand le compteur est plein'); };
    pk.addEventListener('pointerup', end); pk.addEventListener('pointercancel', () => { drag = null; pk.classList.remove('held'); pk.style.transform = ''; });
    pk.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && packs()) { e.preventDefault(); openPack(); } });
  }
  const bb = $('#buyPk'); if (bb) bb.onclick = () => {
    if (!buyLeft() || st.points < BUY_PRICE) return;
    if (!bb.dataset.ok) { bb.dataset.ok = 1; bb.className = 'btn red'; bb.textContent = `Confirmer : payer ${BUY_PRICE} points`; setTimeout(() => { if (document.body.contains(bb) && bb.dataset.ok) { delete bb.dataset.ok; bb.className = 'btn'; bb.textContent = `Acheter pour ${BUY_PRICE} points`; } }, 4000); return; }
    buyLeft(); st.points -= BUY_PRICE; st.buy.n++; st.bonus++; save(); hdr(); sfx('rare'); toast('+1 booster dans ta réserve'); route('boosters');
  };
  const rb = $('#recy'); if (rb) rb.onclick = () => { if (rb.dataset.ok) return recycleAll(); rb.dataset.ok = 1; rb.className = 'btn red'; rb.textContent = `Confirmer : recycler ${d.n} doublon${d.n > 1 ? 's' : ''}`; setTimeout(() => { if (document.body.contains(rb)) { delete rb.dataset.ok; rb.className = 'btn ghost'; rb.textContent = 'Recycler tous les doublons'; } }, 4000); };
}
function oddsTable() {
  const cols = ['Commune', 'Rare', 'Épique', 'Ultra Rare', 'Légendaire'];
  return `<table class="odds"><thead><tr><th>Position</th>${cols.map(c => `<th style="color:${RCOL[c]}">${c}</th>`).join('')}</tr></thead><tbody>
  ${ODDS.map(o => `<tr><td>${o.lbl}</td>${cols.map(c => `<td>${o.t[c] ? o.t[c] + ' %' : '—'}</td>`).join('')}</tr>`).join('')}</tbody></table>
  <p class="note">En carte 5, avant la rareté : <b>chacune des 5 cartes Hommage</b> (Gratzob, Alexandra, Nina, Noah, Quentin) 1 chance sur 5 000, soit environ 1 sur 1 000 pour en avoir une, <b>The King</b> et <b>The Queen</b> 1 chance sur 20 000 chacune. Dans une rareté, chaque carte des 10 clans a la même chance de sortir.</p>
  <p class="note">Soit, pour une carte précise : Commune ${(100 * (3 * .6) / 15).toFixed(1)} % par booster, Rare ${(100 * (3 * .4 + .7 + .5) / 40).toFixed(1)} %, Épique ${(100 * (.25 + .38) / 30).toFixed(1)} %, Ultra Rare ${(100 * (.05 + .1) / 10).toFixed(1)} %, Légendaire ${(100 * .02 / 5).toFixed(2)} %.</p>`;
}
function dupes() { let pts = 0, n = 0; for (const k in st.coll) { const c = byId[k]; if (!c || !c.n) continue; const x = st.coll[k] - 1; if (x > 0) { pts += x * DUST[c.rar]; n += x; } } return { pts, n }; }
function dustBlock() { const d = dupes(); return d.n ? `<p><b>${d.n}</b> doublon${d.n > 1 ? 's' : ''} recyclable${d.n > 1 ? 's' : ''} pour <b style="color:var(--gold2)">${d.pts} points</b>.</p><button class="btn ghost" id="recy">Recycler tous les doublons</button><p class="note">Attention : les doublons servent aussi à faire monter tes cartes de niveau. Recycle seulement ceux dont tu n'as pas besoin.</p>`
  : '<p class="note">Aucun doublon pour l\'instant. The King et les cartes Hommage ne se recyclent jamais.</p>'; }
function recycleAll() { const d = dupes(); for (const k in st.coll) { const c = byId[k]; if (c && c.n && st.coll[k] > 1) st.coll[k] = 1; } st.points += d.pts; save(); toast(`+${d.pts} points de garage`); route(view); }
function openPack() { if (packs()) packWheel(doOpenPack); }
function packWheel(go) {
  if (document.querySelector('.pwheel')) return;
  const N = 10, w = document.createElement('div'); w.className = 'pwheel';
  const ph = packHTML().replace(' id="pack"', '');
  w.innerHTML = `<button class="pwx" aria-label="Fermer">✕</button><h3>Choisis ton booster</h3><p class="pwh">Fais tourner avec le doigt, puis touche celui du milieu</p>
    <div class="pwring" id="pwr">${Array.from({ length: N }, (_, i) => `<div class="pwp" data-i="${i}">${ph}<i class="pkshine"></i></div>`).join('')}</div>
    <button class="btn bopen" id="pwGo">Ouvrir celui-ci</button>`;
  document.body.appendChild(w); sfx('swish');
  const ring = $('#pwr', w), els = [...w.querySelectorAll('.pwp')];
  let pos = Math.floor(Math.random() * N), vel = 0, drag = null, raf = 0, done = false, snap = null;
  const wrap = d => { d = ((d % N) + N) % N; return d > N / 2 ? d - N : d; };
  const lay = () => {
    const sp = Math.min(150, ring.clientWidth * 0.34);
    els.forEach((e, i) => { const d = wrap(i - pos), a = d * 0.38, x = Math.sin(a) * sp * 1.75, z = (Math.cos(a) - 1) * sp * 2.2, f = Math.abs(d);
      e.style.transform = `translate(-50%,-50%) translate3d(${x}px,${f * 10}px,${z}px) rotateY(${-a * 1.15}rad) scale(${1.12 - Math.min(f, 4) * 0.1})`;
      e.style.zIndex = 100 - Math.round(f * 10); e.style.opacity = f > 3.6 ? Math.max(0, 4.6 - f) : 1; e.classList.toggle('mid', f < 0.5); });
  };
  const tick = () => {
    if (!drag && !done) {
      if (Math.abs(vel) > 0.002) { pos += vel; vel *= 0.92; }
      else { const t = snap != null ? snap : Math.round(pos); const d = t - pos; if (Math.abs(d) < 0.002) { pos = t; snap = null; } else pos += d * 0.18; }
    }
    lay(); raf = requestAnimationFrame(tick);
  };
  let lastIdx = Math.round(pos);
  const clickTick = () => { const r = Math.round(pos); if (r !== lastIdx) { lastIdx = r; sfx('flip'); if (navigator.vibrate) try { navigator.vibrate(6); } catch (e) {} } };
  const close = () => { done = true; cancelAnimationFrame(raf); w.classList.add('out'); setTimeout(() => w.remove(), 300); };
  const choose = () => {
    if (done) return; const i = ((Math.round(pos) % N) + N) % N; done = true; snap = null;
    const el = els[i]; el.classList.add('chosen'); w.classList.add('picked'); sfx('rare');
    setTimeout(() => { cancelAnimationFrame(raf); w.remove(); go(); }, 650);
  };
  ring.addEventListener('pointerdown', e => { if (done) return; drag = { x: e.clientX, t: performance.now(), m: 0, p: pos, el: e.target.closest('.pwp') }; vel = 0; snap = null; ring.setPointerCapture(e.pointerId); });
  ring.addEventListener('pointermove', e => { if (!drag) return; const sp = Math.min(150, ring.clientWidth * 0.34) * 0.9; const dx = e.clientX - drag.x; drag.m = Math.max(drag.m, Math.abs(dx)); const np = drag.p - dx / sp; const now = performance.now(); vel = (np - pos) / Math.max(1, (now - drag.t) / 16.7); drag.t = now; pos = np; clickTick(); });
  const up = () => { if (!drag) return; const d = drag; drag = null;
    if (d.m < 8) { vel = 0; if (d.el) { const i = +d.el.dataset.i; const dd = wrap(i - pos); if (Math.abs(dd) < 0.5) return choose(); snap = pos + dd; } return; }
    vel = Math.max(-0.6, Math.min(0.6, vel)); };
  ring.addEventListener('pointerup', up); ring.addEventListener('pointercancel', up);
  const ct = setInterval(() => { if (!document.body.contains(w)) return clearInterval(ct); clickTick(); }, 40);
  $('#pwGo', w).onclick = () => { vel = 0; snap = Math.round(pos); setTimeout(choose, 120); };
  $('.pwx', w).onclick = close;
  w.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { vel = 0; snap = Math.round(pos) - 1; } else if (e.key === 'ArrowRight') { vel = 0; snap = Math.round(pos) + 1; } else if (e.key === 'Enter') choose(); else if (e.key === 'Escape') close(); });
  w.tabIndex = -1; w.focus(); tick();
}
function doOpenPack() {
  if (!packs()) return;
  if (st.bonus > 0) st.bonus--; else { if (st.free.stock >= FREE_MAX) st.free.t = Date.now(); st.free.stock--; }
  const cards = drawPack(); const newOnes = new Set();
  for (const n of cards) {
    if (isHom(n)) { const num = 1 + Math.floor(Math.random() * 10); homNums(n).push(num); lastHom[n] = num; if (!st.coll[n]) newOnes.add(n); st.coll[n] = (st.coll[n] || 0) + 1; }
    else { if (!owned(n)) newOnes.add(n); st.coll[n] = owned(n) + 1; }
  }
  st.stats.packs++; track('pack'); spAdd(10); save(); hdr();
  revealCards(cards, 'Booster ouvert', () => route(view), newOnes, true);
}
/* scène d'ouverture : on déchire le booster, puis les cartes se révèlent une à une */
const RAYC = ['', '', '#c06bff', '#ffcc33', '#ff7a1a', '#ffe9a8', '#ffe9a8', '#ff4d4d'];
/* mises en scène des grosses raretés avant de retourner la carte */
function cinema(sc, n, r) {
  return new Promise(done => {
    const c = cardOf(n), col = c.cl ? CLANS[c.cl].c : '#ffe9a8', o = document.createElement('div');
    if (r === 3) { o.className = 'cine ur'; o.style.setProperty('--c', col); o.innerHTML = '<i></i><i></i><i></i>'; sfx('rev'); sc.appendChild(o); sc.classList.add('shake'); setTimeout(() => { o.remove(); sc.classList.remove('shake'); done(); }, 1100); return; }
    if (r === 4 || r === 5) { o.className = 'cine leg'; o.innerHTML = [0, 1, 2].map(k => `<svg class="bolt" style="--k:${k}" viewBox="0 0 60 200"><path d="M34 0 L12 92 L30 92 L18 200 L50 70 L30 70 L44 0 Z"/></svg>`).join('') + '<b class="cflash"></b>';
      sc.appendChild(o); SND.thunder(); setTimeout(() => SND.thunder(), 520); sc.classList.add('shake'); if (navigator.vibrate) try { navigator.vibrate([60, 60, 120]); } catch (e) {}
      setTimeout(() => { o.remove(); sc.classList.remove('shake'); done(); }, 1700); return; }
    o.className = 'cine ult'; o.innerHTML = `<b class="cflash"></b><div class="cname">${esc(c.name)}</div><div class="cparts">${Array.from({ length: 36 }, (_, k) => `<i style="--a:${k * 10}deg;--d:${(k % 6) * 40}ms"></i>`).join('')}</div>`;
    sc.appendChild(o); [0, 650, 1300].forEach(t => setTimeout(() => SND.heart(), t));
    setTimeout(() => { o.classList.add('boom'); SND.boom(); sc.classList.add('shake'); if (navigator.vibrate) try { navigator.vibrate([100, 50, 200]); } catch (e) {} }, 1900);
    setTimeout(() => { o.classList.add('fade'); sc.classList.remove('shake'); done(); }, 2700); setTimeout(() => o.remove(), 3900);
  });
}
const SND = { thunder() { if (!sndOn() || !ac()) return; try { noise(1.2, 0.55, 120, 40); noise(0.25, 0.4, 2400, 600); tone('sawtooth', 60, 30, 0.9, 0.2); } catch (e) {} },
  heart() { if (!sndOn() || !ac()) return; try { tone('sine', 70, 40, 0.18, 0.7); tone('sine', 65, 38, 0.16, 0.5, 0.2); } catch (e) {} },
  boom() { if (!sndOn() || !ac()) return; try { noise(1.6, 0.6, 300, 50); tone('sine', 90, 25, 1.4, 0.7); tone('triangle', 880, 1760, 0.8, 0.12, 0.1); } catch (e) {} } };
function revealCards(cards, title, done, newOnes = new Set(cards), withPack = false) {
  const order = cards.map((n, i) => ({ n, i })).sort((a, b) => rk(a.n) - rk(b.n) || a.i - b.i).map(x => x.n); // la plus rare en dernier
  const sc = document.createElement('div'); sc.className = 'scene';
  sc.innerHTML = `<div class="rays" id="rays"></div><div class="burst" id="burst"></div><div class="rar" id="rarL"></div>
    <div class="stage">
      ${withPack ? `<div class="bpack" id="bp"><div class="cap"><div class="capin"></div></div><div class="body">${packHTML()}</div><div class="cut"><i></i></div><div class="beam"></div></div>` : ''}
      <div class="stack ${withPack ? 'inpack' : ''}" id="stk">${order.map((n, i) => { const r = rk(n);
        return `<div class="cardx r${r}" data-i="${i}" style="z-index:${10 - i};--o:${i}"><div class="tilt"><div class="flip">
          <div class="face"><img src="${back(n, lastHom[n] || (isHom(n) ? homNums(n).slice(-1)[0] : 0))}" alt="Dos de carte" draggable="false"></div>
          <div class="face front"><img src="${img(n, 1)}" alt="${esc(cardOf(n).name)}" draggable="false">${r >= 2 ? '<div class="holo"></div>' : ''}</div></div></div></div>`; }).join('')}</div>
    </div>
    <div class="hint"><span id="hintT">${withPack ? 'Glisse ton doigt le long du haut du booster pour l\'ouvrir' : 'Touche ou glisse la carte pour la retourner'}</span>
      <div class="acts" style="justify-content:center">${withPack ? '<button class="btn ghost" id="tap">Ouvrir sans glisser</button>' : ''}<button class="btn ghost" id="skip" ${withPack ? 'hidden' : ''}>Tout révéler</button></div></div>`;
  document.body.appendChild(sc);
  const stk = $('#stk', sc), hint = $('#hintT', sc), rays = $('#rays', sc);
  const els = [...sc.querySelectorAll('.cardx')];
  let i = 0, opened = false, busy = withPack;
  const lbl = n => { const c = cardOf(n); return `<span style="color:${RCOL[c.rar]}">${esc(c.rar)}${newOnes.has(n) ? ' · Nouveau !' : ''}</span>`; };
  /* --- le booster --- */
  if (withPack) {
    const bp = $('#bp', sc); let x0 = null, best = 0;
    const tear = () => {
      if (bp.classList.contains('torn')) return; bp.classList.add('torn'); sfx('tear'); $('#tap', sc).hidden = true; hint.textContent = '';
      if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) {}
      setTimeout(() => { stk.classList.remove('inpack'); stk.classList.add('rise'); }, 650);
      setTimeout(() => { bp.remove(); stk.classList.remove('rise'); busy = false; $('#skip', sc).hidden = false; hint.textContent = 'Touche ou glisse la carte pour la retourner'; }, 1500);
    };
    bp.addEventListener('pointerdown', e => { const r = bp.getBoundingClientRect(); if (e.clientY - r.top < r.height * 0.32) { x0 = e.clientX; best = 0; bp.setPointerCapture(e.pointerId); } else { bp.classList.remove('nudge'); void bp.offsetWidth; bp.classList.add('nudge'); } });
    bp.addEventListener('pointermove', e => { if (x0 === null) return; const r = bp.getBoundingClientRect(); best = Math.max(best, Math.abs(e.clientX - x0) / r.width); bp.style.setProperty('--cut', Math.min(1, best)); if (best > 0.6) { x0 = null; tear(); } });
    bp.addEventListener('dragstart', e => e.preventDefault());
    bp.addEventListener('pointerup', () => { if (x0 !== null && best < 0.6) bp.style.setProperty('--cut', 0); x0 = null; });
    $('#tap', sc).onclick = tear;
  }
  /* --- les cartes --- */
  const flipTop = () => {
    const el = els[i], n = order[i], r = rk(n);
    const go = () => {
      el.classList.remove('charge'); el.classList.add('open'); opened = true; busy = false; sfx(r >= 2 ? 'rare' : 'flip');
      $('#rarL', sc).innerHTML = lbl(n);
      if (r >= 2) { rays.style.setProperty('--rc', RAYC[r]); rays.classList.add('on'); }
      if (r >= 4) { const b = $('#burst', sc); b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); if (navigator.vibrate) try { navigator.vibrate([40, 40, 80]); } catch (e) {} }
      hint.textContent = i < els.length - 1 ? 'Glisse la carte pour voir la suivante' : 'Glisse la carte pour le récapitulatif';
    };
    if (r >= 3) { busy = true; el.classList.add('charge'); hint.textContent = '…'; cinema(sc, n, r).then(go); } else go();
  };
  const throwTop = dir => {
    const el = els[i]; el.style.setProperty('--fx', (dir || 1) * 130 + 'vw'); el.classList.add('gone');
    rays.classList.remove('on'); opened = false; i++; $('#rarL', sc).innerHTML = '';
    if (i >= els.length) setTimeout(summary, 350);
  };
  const act = dir => { if (busy || i >= els.length) return; if (!opened) flipTop(); else throwTop(dir); };
  let px = null, py = 0;
  stk.addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; });
  stk.addEventListener('pointerup', e => { if (px === null) return; const dx = e.clientX - px; px = null; act(Math.abs(dx) > 30 ? Math.sign(dx) : 1); });
  stk.addEventListener('pointermove', e => {   // la carte suit le doigt (effet holo)
    const el = els[i]; if (!el || !opened) return; const r = el.getBoundingClientRect();
    const mx = (e.clientX - r.left) / r.width, my = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', ((0.5 - my) * 18).toFixed(1) + 'deg'); el.style.setProperty('--ry', ((mx - 0.5) * 22).toFixed(1) + 'deg');
    el.style.setProperty('--mx', (mx * 100).toFixed(0) + '%'); el.style.setProperty('--my', (my * 100).toFixed(0) + '%');
  });
  stk.addEventListener('pointerleave', () => { const el = els[i]; if (el) { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); } });
  $('#skip', sc).onclick = summary;
  function summary() {
    rays.classList.remove('on');
    sc.innerHTML = `<div style="display:grid;gap:18px;justify-items:center;padding:20px;max-height:100%;overflow:auto"><h2 style="color:var(--gold2);font-size:32px">${esc(title)}</h2>
      <div class="sum">${order.map((n, k) => `<figure class="r${rk(n)}" style="--d:${k * 90}ms">${newOnes.has(n) ? '<span class="new">NOUVEAU</span>' : ''}<img src="${img(n, 1)}" alt="${esc(cardOf(n).name)}"><figcaption style="text-align:center;font-size:14px;color:${RCOL[cardOf(n).rar]}">${esc(cardOf(n).name)}</figcaption></figure>`).join('')}</div>
      <div class="acts" style="justify-content:center">${packs() ? '<button class="btn" id="again">Ouvrir le suivant</button>' : ''}<button class="btn ghost" id="close">Continuer</button></div></div>`;
    $('#close', sc).onclick = () => { sc.remove(); done(); };
    const ag = $('#again', sc); if (ag) ag.onclick = () => { sc.remove(); view = 'boosters'; route('boosters'); openPack(); };
    sc.querySelectorAll('.sum figure').forEach(f => f.onclick = () => { const n = order[[...f.parentNode.children].indexOf(f)]; cardModal(n); });
  }
}

/* ---------- Collection ---------- */
let colTab = 0, colPage = 0;
const chunk = (a, k) => { const o = []; for (let i = 0; i < a.length; i += k) o.push(a.slice(i, i + k)); return o; };
/* le classeur : on tourne les pages au doigt */
function binderInit() {
  const P = $('#pages'); if (!P || !P.classList.contains('pages')) return; const pages = [...P.querySelectorAll('.page')], info = $('#pInfo');
  const per = () => (P.clientWidth > 640 ? 2 : 1);
  const upd = () => { const w = P.clientWidth / per(), x = P.scrollLeft; colPage = Math.round(x / w);
    pages.forEach((pg, i) => { const d = (i * w - x) / w; const c = Math.max(-1, Math.min(1, d - (per() === 2 && d > 0.5 ? 1 : 0)));
      pg.style.transform = per() === 2 ? '' : `perspective(1400px) rotateY(${-c * 28}deg) scale(${1 - Math.abs(c) * 0.08})`; pg.style.opacity = 1 - Math.min(0.5, Math.abs(c) * 0.5); });
    if (info) info.textContent = `Page ${Math.min(pages.length, colPage + 1)}${per() === 2 && colPage + 2 <= pages.length ? '-' + (colPage + 2) : ''} / ${pages.length}`; };
  P.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
  const go = k => { const w = P.clientWidth / per(); P.scrollTo({ left: Math.max(0, Math.min(pages.length - 1, colPage + k * per())) * w, behavior: 'smooth' }); sfx('swish'); };
  $('#pPrev').onclick = () => go(-1); $('#pNext').onclick = () => go(1);
  P.scrollLeft = colPage * (P.clientWidth / per()); upd();
}
let colSort = 'num', colFilt = 'all';
const canUp = n => { if (isHom(n) || !owned(n)) return false; const u = upgCost(n); return !!u && owned(n) - 1 >= u.d && st.points >= u.p; };
function viewCollection() {
  const tabs = [[0, 'Toutes']].concat(CLS.map(i => [i, CLANS[i].nm])).concat([[99, 'Spéciales']]);
  const SPEC = [0, QUEEN, COLLECTOR].concat(HIDS);
  let list = colTab === 99 ? SPEC : CARDS.filter(c => clanCard(c.n) && (!colTab || c.cl === colTab)).map(c => c.n);
  if (!colTab) list = list.concat(SPEC);
  const have = list.filter(n => owned(n)).length;
  const allHave = CARDS.filter(c => owned(c.n)).length + HIDS.filter(h => owned(h)).length, allPct = Math.round(allHave / TOTAL * 100);
  const rars = ['Commune', 'Rare', 'Épique', 'Ultra Rare', 'Légendaire'];
  const rc = r => { const pool = CARDS.filter(c => clanCard(c.n) && c.rar === r); return [pool.filter(c => owned(c.n)).length, pool.length]; };
  const ups = CARDS.filter(c => canUp(c.n)).length;
  let shown = list.slice();
  if (colFilt === 'own') shown = shown.filter(n => owned(n)); else if (colFilt === 'miss') shown = shown.filter(n => !owned(n)); else if (colFilt === 'up') shown = shown.filter(canUp);
  if (colSort === 'rar') shown.sort((x, y) => rk(y) - rk(x) || (isHom(x) ? 999 + HIDS.indexOf(x) : x) - (isHom(y) ? 999 + HIDS.indexOf(y) : y));
  else if (colSort === 'lvl') shown.sort((x, y) => (owned(y) ? (isHom(y) ? 0 : lvOf(y)) : -1) - (owned(x) ? (isHom(x) ? 0 : lvOf(x)) : -1) || rk(y) - rk(x));
  const R = 40, C = 2 * Math.PI * R;
  const clanCnt = i => CARDS.filter(c => c.cl === i && owned(c.n)).length;
  const ban = colTab >= 1 && colTab <= 10 ? `<div class="cban" style="--c:${CLANS[colTab].c}"><img src="img/m${colTab}.webp" alt=""><div><small>Clan ${pad(colTab)} · motos ${esc(CLANS[colTab].moto)}</small><b>${esc(CLANS[colTab].nm)}</b><div class="evb"><i style="width:${have / list.length * 100}%;background:var(--c)"></i></div><span>${have} / ${list.length} cartes${have === list.length ? ' · clan complet !' : ''}</span></div></div>`
    : colTab === 99 ? `<div class="cban" style="--c:#ffe9a8"><img src="img/m0.webp" alt=""><div><small>Éditions ultra-limitées</small><b>Cartes spéciales</b><span>The King et The Queen (1/1), The Collector (collection complète) et les 5 cartes Hommage de la famille</span></div></div>` : '';
  $('#main').innerHTML = `<section class="view col">
    <div class="chead">
      <div class="cring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${R}" class="gtr"/><circle cx="50" cy="50" r="${R}" class="gfl" style="stroke-dasharray:${C};stroke-dashoffset:${C};--off:${C * (1 - allPct / 100)}"/></svg><div><b>${allPct} %</b><small>${allHave} / ${TOTAL}</small></div></div>
      <div class="cinfo"><h1>Ma collection</h1>
        <div class="crar">${rars.map(r => { const [h, t] = rc(r); return `<span style="--rc:${RCOL[r]}"><i></i>${r === 'Ultra Rare' ? 'UR' : r === 'Légendaire' ? 'Légende' : r} <b>${h}/${t}</b></span>`; }).join('')}</div>
        ${ups ? `<button class="cup" id="cupB">▲ ${ups} à faire évoluer</button>` : ''}</div>
    </div>
    <div class="cclans" role="toolbar" aria-label="Clans">${tabs.map(([k, l]) => { const on = colTab === k; const prog = k >= 1 && k <= 10 ? clanCnt(k) / 20 * 100 : k === 99 ? [0, QUEEN, COLLECTOR].concat(HIDS).filter(h => owned(h)).length / (3 + HIDS.length) * 100 : allPct;
      return `<button data-t="${k}" aria-pressed="${on}" style="--c:${k >= 1 && k <= 10 ? CLANS[k].c : '#f2b632'};--p:${prog}%"><span class="rg">${k >= 1 && k <= 10 ? `<img src="img/m${k}.webp" alt="">` : k === 99 ? '<img src="img/m0.webp" alt="">' : `<em>${TOTAL}</em>`}</span><small>${esc(l)}</small></button>`; }).join('')}</div>
    ${ban}
    <div class="ctools">
      <div class="seg" role="group" aria-label="Afficher">${[['all', 'Toutes'], ['own', 'Obtenues'], ['miss', 'Manquantes'], ['up', '▲ Évolution']].map(([k, l]) => `<button data-f="${k}" aria-pressed="${colFilt === k}">${l}</button>`).join('')}</div>
      <div class="seg cview" role="group" aria-label="Vue">${[['binder', '📖 Classeur'], ['grid', '▦ Liste']].map(([k, l]) => `<button data-v="${k}" aria-pressed="${(st.colView || 'binder') === k}">${l}</button>`).join('')}</div>
      <label class="csort">Trier <select id="cSort"><option value="num" ${colSort === 'num' ? 'selected' : ''}>par numéro</option><option value="rar" ${colSort === 'rar' ? 'selected' : ''}>par rareté</option><option value="lvl" ${colSort === 'lvl' ? 'selected' : ''}>par niveau</option></select></label>
    </div>
    <div class="binder ${st.colView === 'grid' ? '' : 'bk'}">${shown.length ? `<div class="${st.colView === 'grid' ? 'grid cgrid' : 'pages'}" id="pages">${(st.colView === 'grid' ? [shown] : chunk(shown, 9)).map((pgL, pi, PG) => (st.colView === 'grid' ? '' : `<section class="page"><div class="grid cgrid pg9">`) + pgL.map((n, i) => { const o = owned(n); const c = cardOf(n); const lv = o && !isHom(n) ? lvOf(n) : 0; const up = canUp(n);
      return `<button class="cd ${o ? 'own' : 'miss'}" data-n="${n}" style="--rc:${RCOL[c.rar]};--i:${Math.min(i, 24)}" aria-label="${o ? esc(c.name) + (lv > 1 ? ', niveau ' + lv : '') : 'Carte manquante N°' + (isHom(n) ? 'Hommage' : numL(n))}"><img loading="lazy" src="${o ? img(n) : back(n)}" alt="">${o ? foilHTML(n) : ''}
        ${o ? `${o > 1 ? `<span class="qty">×${o}</span>` : ''}${lv > 1 ? `<span class="clv">★${lv}</span>` : ''}${up ? '<span class="cupb" title="Évolution possible">▲</span>' : ''}` : `<span class="no">${isHom(n) ? '???' : 'N°' + numL(n)}</span>`}</button>`; }).join('') + (st.colView === 'grid' ? '' : `</div><span class="pnum">${pi + 1} / ${PG.length}</span></section>`)).join('')}</div>${st.colView === 'grid' ? '' : `<div class="pnav"><button id="pPrev" aria-label="Page précédente">‹</button><span id="pInfo"></span><button id="pNext" aria-label="Page suivante">›</button></div>`}`
      : `<p class="note cempty">${colFilt === 'up' ? 'Aucune carte ne peut évoluer pour l\'instant : il faut des doublons et des points de garage.' : colFilt === 'miss' ? 'Rien ne manque ici : bravo !' : 'Aucune carte dans cette vue.'}</p>`}</div>
    <p class="note" style="text-align:center;margin-top:14px">Touche une carte pour la voir en grand, la retourner ou la faire évoluer.</p>
  </section>`;
  $('#main').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { colTab = +b.dataset.t; colPage = 0; viewCollection(); });
  $('#main').querySelectorAll('[data-f]').forEach(b => b.onclick = () => { colFilt = b.dataset.f; colPage = 0; viewCollection(); });
  $('#cSort').onchange = e => { colSort = e.target.value; colPage = 0; viewCollection(); };
  $('#main').querySelectorAll('[data-v]').forEach(b => b.onclick = () => { st.colView = b.dataset.v; save(); viewCollection(); });
  binderInit();
  const cu = $('#cupB'); if (cu) cu.onclick = () => { colFilt = 'up'; colTab = 0; viewCollection(); };
  $('#main').querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const n = nk(b.dataset.n); cardModal(n, canUp(n) ? 'evo' : undefined); });
  requestAnimationFrame(() => $('#main').querySelectorAll('.cring .gfl').forEach(c => c.style.strokeDashoffset = c.style.getPropertyValue('--off')));
  const act = $('.cclans [aria-pressed=true]'); if (act) act.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (window.PLUS) PLUS.collHook();
}
const RULINGS = {
  1: "Interprétation : « allié » = un autre pilote de l'équipe, Indiana ne se donne donc pas le bonus.",
  3: "Interprétation : Dakota ne se donne pas le bonus (« allié » = un autre pilote).",
  11: "Interprétation : ne fonctionne que si Maverick est le dernier pilote de son équipe en piste.",
  15: "Interprétation : attaque de base immédiate à +23 %, qui passe à travers les protections, esquives et ripostes de la cible.",
  0: "Interprétation : ne copie que les capacités à lancer, pas celles à déclenchement automatique. Les cibles sont choisies automatiquement.",
  43: "Interprétation : effet toujours actif. Chaque tour où Mako n'attaque pas (il passe ou est étourdi), il récupère 11 PV.",
  85: "Interprétation : effet toujours actif sur ses attaques de base.",
  8: "Interprétation : retire le bonus de statistique le plus récent de la cible ; si elle n'en a pas, son prochain bonus est annulé.",
  95: "À valider : la seule capacité d'Eudora étant Bouton Secret, l'effet de répétition n'a pour l'instant aucune cible.",
};
const SELF_NEXT = new Set([4, 7, 11, 14, 16, 18, 47, 59, 61, 67, 68, 71, 78, 80, 81, 86, 87, 92, 96, 97]);
function cardModal(n, tab) {
  const c = cardOf(n), o = owned(n);
  const m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog');
  const ab = AB[c.n]; const isP = !isHom(n);
  let wait = ''; if (false && isP && ab && !ab.passive) wait = ab.once ? '1 fois par combat' : ab.cd ? `1 fois tous les ${ab.cd + 1} tours` : `Recharge : ${waitFor(c.M)} tour${waitFor(c.M) > 1 ? 's' : ''} d'attente`;
  if (false) wait = '';
  const nums = isHom(n) ? homNums(n).slice().sort((a, b) => a - b) : [];
  const price = PRICE[c.rar];
  m.innerHTML = `<div class="box"><div class="zoom" id="zm" title="Touche pour retourner"><div class="flip"><img src="${o ? img(n, 1) : back(n)}" alt="${esc(c.name)}">${o ? popHTML(n) + foilHTML(n) : ''}<img class="bk" src="${back(n, nums[0])}" alt="Dos"></div></div>
    <div class="info">
      <h2>${o ? esc(c.name) : 'Carte non obtenue'}</h2>
      <div class="sub">${isHom(n) ? 'Édition Hommage · collector non jouable' : n === 0 ? 'N°000 · Ultime 1/1 · jouable avec les clans 001 à 005' : n === QUEEN ? 'N°000-II · Ultime 1/1 · jouable avec les clans 006 à 010' : n === COLLECTOR ? 'N°T-200 · Trophée · débloquée avec les 200 cartes des clans' : `N°${pad(n)} · Clan ${pad(c.cl)} ${esc(CLANS[c.cl].nm)}`} · <span style="color:${RCOL[c.rar]}">${esc(c.rar)}</span></div>
      ${o && isP ? `<div class="ctabs" role="tablist"><button role="tab" data-tab="card" aria-selected="${tab !== 'evo'}">Carte</button><button role="tab" data-tab="evo" aria-selected="${tab === 'evo'}">Évolution <span class="evbadge">Niv. ${lvOf(n)}</span>${upgCost(n) && owned(n) - 1 >= upgCost(n).d && st.points >= upgCost(n).p ? '<em class="dot"></em>' : ''}</button></div><div class="tabp" data-p="evo" ${tab === 'evo' ? '' : 'hidden'}>${upgradeHTML(n)}</div>` : ''}
      ${o ? `<div class="tabp" data-p="card" ${tab === 'evo' && isP ? 'hidden' : ''}>
      ${window.FICHES && FICHES[n] ? '<button class="btn fbtn" id="fiche">📜 Fiche Pilote &amp; moto</button>' : ''}
      <div class="abx"><b>${esc(c.ab)}</b><br>${esc(c.txt)}<div class="abr">En course : ${esc(RACE.abText(c))}</div>${wait ? `<br><small style="color:var(--mute)">${wait}</small>` : ''}</div>
      
      ${isP && SELF_NEXT.has(c.n) ? '<div class="rule">Interprétation : ce bonus que le pilote se donne compte à partir de son prochain tour.</div>' : ''}
      <p class="note">${isHom(n) && n !== 'H' ? 'Véhicule' : 'Moto'} : ${esc(c.moto)} · ${esc(c.col)} · ${esc(c.sign)}</p>
      <p class="note">Exemplaires : <b>${o}</b>${nums.length ? ` · numéro${nums.length > 1 ? 's' : ''} ${nums.map(x => x + '/10').join(', ')}` : ''}</p>${o > 1 && DUST[c.rar] && isP ? '<p class="note">Garde tes doublons si tu veux faire évoluer cette carte : chaque niveau en consomme.</p>' : ''}</div>`
      : `<p class="note">${isHom(n) ? 'Une carte ultra-secrète se cache ici… 1 chance sur 5 000 par booster.' : n === COLLECTOR ? 'Elle ne se tire pas : elle se mérite. Réunis les 200 cartes des 10 clans et The Collector rejoindra ta collection.' : isUlt(n) ? 'Une des deux cartes les plus rares du jeu : 1 chance sur 20 000 par booster.' : 'Tire-la en booster ou obtiens-la avec tes points de garage.'}</p>`}
      <div class="acts">${!o && price ? `<button class="btn" id="buy" ${st.points >= price ? '' : 'disabled'}>Obtenir · ${price} points</button>` : ''}
        ${o > 1 && DUST[c.rar] ? `<button class="btn ghost" id="dust">Recycler 1 doublon (+${DUST[c.rar]})</button>` : ''}
        <button class="btn ghost" id="cls">Fermer</button></div>
      ${!o && price && st.points < price ? `<p class="note">Il te manque ${price - st.points} points.</p>` : ''}
    </div></div>`;
  document.body.appendChild(m);
  if (window.PLUS) PLUS.cardHook(m, n);
  if (o && isFoil(n)) FOIL.ask();
  const side = view === 'collection' && WIDE();
  if (side) { document.querySelectorAll('.modal.side').forEach(x => x.remove()); m.classList.add('side'); document.body.classList.add('sideon'); }
  const close = () => { m.remove(); if (!document.querySelector('.modal.side')) document.body.classList.remove('sideon'); if (view === 'collection') viewCollection(); };
  m.addEventListener('click', e => { if (e.target === m) close(); });
  { const fb = $('#fiche', m); if (fb) fb.onclick = () => ficheModal(n); }
  $('#cls', m).onclick = close; $('#zm', m).onclick = () => $('#zm', m).classList.toggle('back');
  if (o && isP) { bindUpgrade(m, n); m.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { m.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', x === b)); m.querySelectorAll('.tabp').forEach(p => p.hidden = p.dataset.p !== b.dataset.tab); $('#dust', m) && ($('#dust', m).hidden = b.dataset.tab === 'evo'); }); if (tab === 'evo' && $('#dust', m)) $('#dust', m).hidden = true; }
  const bu = $('#buy', m); if (bu) bu.onclick = () => { st.points -= price; st.coll[n] = 1; save(); m.remove(); revealCards([n], 'Nouvelle carte', () => route(view)); };
  const du = $('#dust', m); if (du) du.onclick = () => { st.coll[n]--; st.points += DUST[c.rar]; save(); hdr(); toast(`+${DUST[c.rar]} points`); m.remove(); cardModal(n); };
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
}

/* ---------- Niveaux des cartes ---------- */
const tunesOf = n => (st.tunes && st.tunes[n]) || [];
const lvOf = n => 1 + tunesOf(n).length;
const rcard = n => RACE.racer(byId[n], tunesOf(n));
const costOf = n => RACE.COST[byId[n].rar];
const pilotLv = () => lvlOf(st.xp);
const budget = () => RACE.budgetFor(pilotLv());
const stars5 = lv => '★'.repeat(lv) + '☆'.repeat(RACE.MAXLV - lv);
function upgCost(n) { const lv = lvOf(n); if (lv >= RACE.MAXLV) return null; const u = RACE.UPG[lv + 1]; const m = RACE.RMUL[byId[n].rar]; return { d: u.d, p: u.p * m, lv: lv + 1 }; }
const TICO = { moteur: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 10h3l2-3h5l2 3h4v7h-4l-2 2H9l-2-2H4z"/><path d="M10 12h4"/></svg>',
  chassis: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="16" r="3"/><circle cx="18" cy="16" r="3"/><path d="M6 16 10 8h5l3 8M10 8 8 5H6M15 8l1-3h2"/></svg>',
  pilote: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 13a7 7 0 0 1 14 0v3H5z"/><path d="M5 13h14M9 16v3h6v-3"/></svg>' };
const SLBL = { P: 'Puissance', V: 'Vitesse', D: 'Défense', I: 'Instinct', M: 'Maîtrise' };
function upgradeHTML(n) {
  const lv = lvOf(n), u = upgCost(n), r = rcard(n), c = byId[n], dup = owned(n) - 1, mul = RACE.RMUL[c.rar], tl = tunesOf(n);
  const node = l => { const U = RACE.UPG[l]; const done = l <= lv, next = l === lv + 1;
    return `<div class="evn ${done ? 'done' : next ? 'next' : ''}"><i>${done ? '★' : l}</i><b>Niv. ${l}</b><small>${l === 1 ? 'Base' : done ? esc(RACE.TUNES[tl[l - 2]].nm) : `${U.d} doublon${U.d > 1 ? 's' : ''}<br>${U.p * mul} pts`}</small></div>`; };
  const stat = k => { const d = r[k] - c[k]; return `<div class="evs" data-k="${k}"><span>${SLBL[k]}</span><div class="evb"><i class="b0" style="width:${c[k] / 1.2}%"></i><i class="b1" style="left:${c[k] / 1.2}%;width:${d / 1.2}%"></i><i class="b2" style="left:${r[k] / 1.2}%;width:0"></i></div><b>${r[k]}</b><small class="up">${d ? '+' + d : ''}</small><small class="pv"></small></div>`; };
  const res = (lbl, have, need) => `<div class="evr ${have >= need ? 'ok' : ''}"><span>${lbl}</span><div class="evb"><i style="width:${Math.min(100, have / need * 100)}%"></i></div><b>${have} / ${need}</b></div>`;
  return `<div class="evo">
    <div class="evhead"><div class="evlv"><small>Niveau</small><b>${lv}</b><span>/ ${RACE.MAXLV}</span></div><div><div class="evst">${stars5(lv)}</div><div class="note">${tl.length ? 'Réglages : ' + tl.map(t => RACE.TUNES[t].nm).join(' · ') : 'Aucun réglage pour l\'instant'}</div></div></div>
    <div class="evtrack">${[1, 2, 3, 4, 5].map(node).join('<span class="evl"></span>')}</div>
    <div class="evsec">Statistiques en course</div>
    <div class="evstats">${['P', 'V', 'D', 'I', 'M'].map(stat).join('')}</div>
    ${u ? `<div class="evsec">Passer au niveau ${u.lv}</div>
    <div class="evres">${res('Doublons de cette carte', dup, u.d)}${res('Points de garage', st.points, u.p)}</div>
    <div class="evsec">Choisis le réglage</div>
    <div class="tunes evt">${Object.keys(RACE.TUNES).map(k => `<button class="op" data-tune="${k}">${TICO[k]}<b>${RACE.TUNES[k].nm}</b><small>${Object.entries(RACE.TUNES[k].s).map(([a, v]) => `+${v} ${SLBL[a]}`).join('<br>')}</small></button>`).join('')}</div>
    <button class="btn" id="evGo" disabled>Choisis un réglage</button>
    ${dup < u.d ? `<p class="note">Il te manque ${u.d - dup} doublon${u.d - dup > 1 ? 's' : ''} : tire-${u.d - dup > 1 ? 'les' : 'le'} en booster ou gagne-${u.d - dup > 1 ? 'les' : 'le'} en course.</p>` : ''}${st.points < u.p ? `<p class="note">Il te manque ${u.p - st.points} points de garage : caisse du garage, prime du jour, trophées et courses en rapportent.</p>` : ''}`
    : '<div class="evmax">Niveau maximum atteint : ce pilote est au top de sa forme.</div>'}
    <p class="note">Coût dans le budget d'équipe : <b>${costOf(n)}</b> (fixe, quel que soit le niveau).</p></div>`;
}
function bindUpgrade(m, n) {
  let pick = null; const go = $('#evGo', m);
  const prev = t => { const add = t ? RACE.TUNES[t].s : {}; const r = rcard(n);
    m.querySelectorAll('.evs').forEach(e => { const k = e.dataset.k, d = add[k] || 0; e.querySelector('.b2').style.width = d / 1.2 + '%'; e.querySelector('.pv').textContent = d ? '+' + d : ''; e.classList.toggle('pre', !!d); }); };
  m.querySelectorAll('[data-tune]').forEach(b => b.onclick = () => {
    pick = b.dataset.tune; m.querySelectorAll('[data-tune]').forEach(x => x.setAttribute('aria-pressed', x === b)); prev(pick);
    const u = upgCost(n), ok = u && owned(n) - 1 >= u.d && st.points >= u.p;
    go.disabled = !ok; go.textContent = ok ? `Faire évoluer · ${RACE.TUNES[pick].nm}` : 'Ressources insuffisantes'; sfx('flip');
  });
  if (go) go.onclick = () => {
    const u = upgCost(n); if (!pick || !u || owned(n) - 1 < u.d || st.points < u.p) return;
    st.coll[n] -= u.d; st.points -= u.p; st.tunes = st.tunes || {}; st.tunes[n] = tunesOf(n).concat([pick]);
    track('upg'); spAdd(15); save(); hdr(); sfx('rare'); toast(`${byId[n].name} passe au niveau ${lvOf(n)} !`); m.remove(); cardModal(n, 'evo');
  };
}

/* ---------- La Course : préparation de l'équipe ---------- */
const RPOW = { balade: 0.9, run: 1.15, legende: 1.3 };
let rsel = [];
const isLegN = x => isUlt(x) || x === COLLECTOR || (byId[x] && byId[x].rar === 'Légendaire');
const teamBan = (t, n) => { const c = byId[n]; if (!c) return ''; if (n === 0 && t.some(x => byId[x] && byId[x].cl > 5)) return 'Clans 1 à 5 seulement'; if (n === QUEEN && t.some(x => byId[x] && byId[x].cl >= 1 && byId[x].cl <= 5)) return 'Clans 6 à 10 seulement'; if (c.cl > 5 && t.includes(0)) return 'Pas avec The King'; if (c.cl >= 1 && c.cl <= 5 && t.includes(QUEEN)) return 'Pas avec The Queen'; return ''; };
const teamOk = t => t.every(n => !teamBan(t.filter(x => x !== n), n));
const used$ = a => a.reduce((s, n) => s + costOf(n), 0);
let poolCl = 0, poolSort = 'pow', rselInit = false;
const LVINFO = { balade: { d: 'Facile', r: '+10 pts · 20 XP', ic: '<path d="M8 21 11 3M16 21 13 3"/><path d="M12 7v2M12 12v2M12 17v2"/>' }, run: { d: 'Moyen', r: '+20 pts · 40 XP', ic: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/>' }, legende: { d: 'Difficile', r: '+40 pts · 60 XP', ic: '<path d="m3 8 4 4 5-7 5 7 4-4-2 11H5z"/><path d="M5 19h14"/>' } };
function viewCombat() {
  const R = pendingRoute, B$ = budget();
  let pool = playable().sort((a, b) => rk(b.n) - rk(a.n) || tot(b) - tot(a));
  if (!rsel.length) rsel = (st.teams.race || []).filter(n => owned(n));
  rsel = rsel.filter(n => owned(n)).slice(0, 5);
  if (used$(rsel) > B$ || !teamOk(rsel)) rsel = [];
  if (!rsel.length && !rselInit && pool.length >= 5) rsel = autoRaceTeam();
  rselInit = true;
  const u = used$(rsel), left = B$ - u, full = rsel.length === 5;
  const view$ = pool.filter(c => !poolCl || c.cl === poolCl || (poolCl === 99 && !clanCard(c.n)));
  if (poolSort === 'cost') view$.sort((a, b) => costOf(a.n) - costOf(b.n) || tot(b) - tot(a)); else if (poolSort === 'lvl') view$.sort((a, b) => lvOf(b.n) - lvOf(a.n) || tot(b) - tot(a));
  const legIn = rsel.some(isLegN);
  const lvlCard = k => `<button class="dif ${clvl === k ? 'on' : ''}" data-l="${k}" aria-pressed="${clvl === k}"><span class="dic"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${LVINFO[k].ic}</svg></span><b>${LVL[k].nm}</b><small>${LVINFO[k].d}</small><em>${LVINFO[k].r}</em></button>`;
  $('#main').innerHTML = `<section class="view crs">
    <div class="pmode" role="radiogroup" aria-label="Mode de course">${[['classic', '🏍️', 'Classique', 'Tu composes, tu regardes'], ['pilot', '🏁', 'Pilote', 'Départ + nitro · +25 % de gains']].map(([k, i, t, d]) => `<button data-pm="${k}" role="radio" aria-checked="${(st.pmode || 'classic') === k}"><span>${i}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div>
    ${R ? `<div class="rbanner"><img src="img/m${R.cl}.webp" alt=""><div><b>${R.king === 'q' ? 'Le défi de la Queen' : R.king ? 'Le défi du King' : `Route du clan ${esc(CLANS[R.cl].nm)} · étape ${R.s + 1}${R.s === 5 ? ' (boss)' : ''}`}</b><span class="note">5 épreuves · ordinateur ${LVL[R.st.lvl].nm}</span></div><button class="chip" id="rCancel" style="min-height:40px">Annuler</button></div>`
    : `<div class="crhead"><img src="img/m9.webp" alt=""><div><h1>Course</h1><p class="note">5 épreuves face à un adversaire : 3 gagnées = victoire, et des cartes à retourner.</p></div></div>
    <button class="routeCta" id="goRoute"><img src="img/m0.webp" alt=""><div><b>Route des Clans</b><span>5 routes, 30 étapes, des boss et The King au bout.</span></div><span class="chip">${routeStars()} ★</span></button>
    ${bossHTML()}
    <h2 class="sh step"><span>1</span>Choisis la difficulté</h2>
    <div class="difs ${MPON() ? 'four' : ''}">${Object.keys(LVL).map(lvlCard).join('')}${MPON() ? `<button class="dif ami ${clvl === 'ami' ? 'on' : ''}" data-l="ami" aria-pressed="${clvl === 'ami'}"><span class="dic"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 19a5 5 0 0 1 10 0M11 19a5 5 0 0 1 10 0"/></svg></span><b>Amis</b><small>Défi</small><em>+25 pts · 40 XP</em>${mpTodo() ? `<i class="nbdg">${mpTodo()}</i>` : ''}</button>` : ''}</div>
    ${MPON() && clvl === 'ami' ? amiPanel() : ''}`}
    <h2 class="sh step"><span>${R ? 1 : MPON() && clvl === 'ami' ? 3 : 2}</span>${MPON() && clvl === 'ami' && !R ? 'Ton équipe pour les défis' : 'Compose ton équipe'}</h2>
    ${steamsHTML()}
    <div class="teambar" id="teambar">
      <div class="tbslots">${[0, 1, 2, 3, 4].map(i => { const n = rsel[i]; return n !== undefined
        ? `<button class="tslot on" data-s="${i}" aria-label="Retirer ${esc(byId[n].name)}" style="--rc:${RCOL[byId[n].rar]}"><img src="${img(n)}" alt=""><i class="tx">✕</i><small>${costOf(n)}</small></button>`
        : `<button class="tslot" data-e="${i}" aria-label="Ajouter un pilote"><b>+</b><small>Pilote ${i + 1}</small></button>`; }).join('')}</div>
      <div class="tbbud"><div class="tbl"><b>${rsel.length}/5 pilotes</b><span class="${left < 0 ? 'bad' : ''}">Budget ${u} / ${B$}${left >= 0 ? ` · reste ${left}` : ''}</span></div><div class="evb"><i style="width:${Math.min(100, u / B$ * 100)}%;${u > B$ ? 'background:var(--bad)' : ''}"></i></div></div>
      <div class="tbacts"><button class="btn ghost" id="auto" ${pool.length >= 5 ? '' : 'disabled'}>Équipe conseillée</button>${!R && MPON() && clvl === 'ami' ? `<button class="btn red" id="goAmi" ${full && u <= B$ ? '' : 'disabled'}>${full ? 'Choisis un ami ↑' : `Encore ${5 - rsel.length} pilote${5 - rsel.length > 1 ? 's' : ''}`}</button>` : `<button class="btn red" id="go" ${full && u <= B$ ? '' : 'disabled'}>${full ? 'En piste !' : `Encore ${5 - rsel.length} pilote${5 - rsel.length > 1 ? 's' : ''}`}</button>`}</div>
    </div>
    <p class="phint">${full ? 'Équipe complète ! Touche une carte de ton équipe pour la retirer, ou lance la course.' : '▼ Touche les cartes ci-dessous pour les ajouter à ton équipe'}</p>
    <div class="pooltools">
      <div class="seg">${[[0, 'Tous']].concat(CLS.map(i => [i, CLANS[i].nm.split(' ')[0]])).concat([[99, 'Ultimes']]).map(([k, l]) => `<button data-pc="${k}" aria-pressed="${poolCl === k}">${l}</button>`).join('')}</div>
      <label class="csort">Trier <select id="pSort"><option value="pow" ${poolSort === 'pow' ? 'selected' : ''}>par force</option><option value="cost" ${poolSort === 'cost' ? 'selected' : ''}>par coût</option><option value="lvl" ${poolSort === 'lvl' ? 'selected' : ''}>par niveau</option></select></label>
    </div>
    <div class="binder" id="pool"><div class="grid pgrid">${view$.map((c, i) => { const lv = lvOf(c.n), sel = rsel.indexOf(c.n), cost = costOf(c.n);
      const why = sel >= 0 ? '' : full ? 'Équipe pleine' : isLegN(c.n) && legIn ? '1 seule Légendaire' : teamBan(rsel, c.n) || (cost > left ? 'Trop cher' : '');
      return `<button class="pc ${sel >= 0 ? 'sel' : ''} ${why ? 'no' : ''}" data-p="${c.n}" style="--rc:${RCOL[c.rar]};--i:${Math.min(i, 24)}" aria-label="${esc(c.name)}, coût ${cost}${sel >= 0 ? ', dans ton équipe' : ''}"><img loading="lazy" src="${img(c.n)}" alt=""><span class="cost">${cost}</span>${lv > 1 ? `<span class="lvb">★${lv}</span>` : ''}${sel >= 0 ? `<span class="pin">${sel + 1}</span>` : ''}${why ? `<span class="why">${why}</span>` : ''}</button>`; }).join('')}</div></div>
    <p class="note" style="margin-top:12px">Coût par rareté : Commune 3 · Rare 5 · Épique 8 · Ultra Rare 12 · Légendaire 18 · The Collector 20 · Ultimes 25. Une seule Légendaire ou Ultime par équipe ; The King court avec les clans 1 à 5, The Queen avec les clans 6 à 10. Le budget monte avec ton niveau de pilote (${pilotLv()}).</p>
  </section>`;
  const M = $('#main');
  const gr = $('#goRoute'); if (gr) gr.onclick = () => route('route');
  const rc = $('#rCancel'); if (rc) rc.onclick = () => { pendingRoute = null; route('route'); };
  M.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { clvl = b.dataset.l; keepY(viewCombat); });
  M.querySelectorAll('[data-pc]').forEach(b => b.onclick = () => { poolCl = +b.dataset.pc; keepY(viewCombat); });
  $('#pSort').onchange = e => { poolSort = e.target.value; keepY(viewCombat); };
  M.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const i = +b.dataset.s; if (rsel[i] !== undefined) { rsel.splice(i, 1); sfx('flip'); keepY(viewCombat); } });
  M.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const p = $('#pool'); if (p) scrollTo({ top: p.getBoundingClientRect().top + scrollY - ($('#teambar').offsetHeight + 70), behavior: 'smooth' }); p.classList.remove('flash'); void p.offsetWidth; p.classList.add('flash'); });
  M.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    const n = +b.dataset.p, i = rsel.indexOf(n);
    if (i >= 0) rsel.splice(i, 1);
    else {
      if (rsel.length >= 5) return toast('Équipe pleine : retire d\'abord un pilote en touchant sa carte en haut.');
      if (isLegN(n) && rsel.some(isLegN)) return toast('Une seule Légendaire ou Ultime par équipe.');
      const tb = teamBan(rsel, n); if (tb) return toast(n === 0 || n === QUEEN ? `${byId[n].name} : ${tb.toLowerCase()}.` : `${tb} : The King court avec les clans 1 à 5, The Queen avec les clans 6 à 10.`);
      if (used$(rsel) + costOf(n) > B$) return toast(`Trop cher : il reste ${B$ - used$(rsel)} points de budget.`);
      rsel.push(n);
    }
    sfx('flip'); keepY(viewCombat);
    const nb = $('#teambar'); if (nb && i < 0) { nb.classList.remove('bump2'); void nb.offsetWidth; nb.classList.add('bump2'); }
  });
  const au = $('#auto'); if (au) au.onclick = () => { rsel = autoRaceTeam(); sfx('flip'); keepY(viewCombat); };
  M.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { const t = (st.teams.saved || [])[+b.dataset.st]; if (!t) return; const ok = t.t.filter(n => owned(n)); rsel = ok.slice(0, 5); if (ok.length < t.t.length) toast('Certaines cartes ne sont plus dans ta collection'); sfx('flip'); keepY(viewCombat); });
  const sv = $('#stSave'); if (sv) sv.onclick = () => teamsModal();
  const bg = $('#bossGo'); if (bg) bg.onclick = bossGo;
  M.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => { st.pmode = b.dataset.pm; save(); sfx('flip'); if (st.pmode === 'pilot' && !st.pmHelp) { st.pmHelp = 1; save(); pilotHelp(); } keepY(viewCombat); });
  if (MPON() && clvl === 'ami' && !R) bindAmi(M, full && u <= B$);
  const ga = $('#goAmi'); if (ga) ga.onclick = () => { const p = $('#amiP'); if (p) scrollTo({ top: p.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }); };
  const go = $('#go'); if (go) go.onclick = () => {
    st.teams.race = rsel.slice(); save();
    if (R) { pendingRoute = null; startMatch(rsel.slice(), { cl: R.cl, team: R.st.team, lv: R.st.lv || 1 }, { kind: 'route', lvl: R.st.lvl, r: R.cl, s: R.s, king: R.king }); }
    else startMatch(rsel.slice(), null, { kind: 'free', lvl: clvl });
  };
  if (window.PLUS) PLUS.combatHook();
}
function keepY(fn) { const y = scrollY; fn(); const m = $('#main>.view'); if (m) m.style.animation = 'none'; scrollTo(0, y); }
function autoRaceTeam() {
  const P = playable().map(c => c.n), B$ = budget(); let best = [], bv = -1;
  const score = t => t.reduce((s, n) => { const r = rcard(n); return s + r.P + r.V + r.D + r.I + r.M; }, 0);
  for (let k = 0; k < 1500; k++) {
    const t = P.slice().sort(() => Math.random() - .5).slice(0, 5);
    if (t.length < 5 || used$(t) > B$ || t.filter(isLegN).length > 1 || !teamOk(t)) continue;
    const v = score(t); if (v > bv) { bv = v; best = t; }
  }
  return best;
}
function raceOpp(team, lvl) {
  const target = used$(team) * RPOW[lvl];
  const cl = rand(CLS); const pool = CARDS.filter(c => c.cl === cl);
  let best = null, bd = 1e9;
  for (let k = 0; k < 600; k++) { const t = pool.slice().sort(() => Math.random() - .5).slice(0, 5); if (t.filter(c => c.rar === 'Légendaire').length > 1) continue; const d = Math.abs(t.reduce((s, c) => s + RACE.COST[c.rar], 0) - target); if (d < bd) { bd = d; best = t; } }
  const avgLv = Math.round(team.reduce((s, n) => s + lvOf(n), 0) / team.length);
  return { cl, team: best.map(c => c.n), lv: Math.min(5, avgLv + (lvl === 'legende' ? 1 : 0)) };
}
const aiRacer = (n, lv) => { const tk = Object.keys(RACE.TUNES); return RACE.racer(byId[n], Array.from({ length: Math.max(0, lv - 1) }, (_, i) => tk[(n + i) % 3])); };

/* ---------- La Course : la grille ---------- */
let MT = null, MCTX = null, mSel = null, TU = null;
const fmtT = t => t >= 60 ? `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}` : t.toFixed(2).replace('.', ',') + ' s';
const wTxt = ev => Object.keys(ev.w).map(k => `${SN[k]} ${Math.round(ev.w[k] * 100)} %`).join(' · ');
async function startMatch(team, opp, ctx) {
  if (ctx.kind === 'free' || ctx.kind === 'route') ctx.pilot = st.pmode === 'pilot' && !ctx.drag;
  MCTX = ctx; const lvl = ctx.lvl || 'run';
  const o = opp || raceOpp(team, lvl);
  MT = new RACE.Match(team.map(n => ctx.flat ? aiRacer(n, 1) : rcard(n)), o.team.map(n => aiRacer(n, o.lv || 1)), { lvl, rng: ctx.rng });
  MT.oppCl = o.cl; MT.oppLv = o.lv || 1; mSel = null;
  if (ctx.drag && DRAGEV[ctx.drag]) { const dv = DRAGEV[ctx.drag]; MT.evs = [dv, dv, dv, dv, dv]; MT.opp = shuffleIds(MT.theirs); }
  TU = ctx.kind === 'tuto' ? { step: 0 } : null;
  const ar = document.createElement('div'); ar.className = 'arena grid5'; ar.id = 'arena';
  ar.innerHTML = `<div class="abar"><b class="slab" style="color:var(--gold2)">La grille</b><span class="score"><span>Toi</span><b id="sc0">0</b><i>–</i><b id="sc1">0</b><img src="img/m${o.cl || 0}.webp" alt=""></span><span class="sp"></span><button class="chip" id="quit" style="min-height:40px">Abandonner</button></div>
    <p class="note gtip" id="gtip">Touche un de tes pilotes en bas, puis l'épreuve où tu veux l'envoyer.</p>
    <ol class="rows" id="rows"></ol>
    <div class="hand" id="hand"></div>
    <div class="goRow"><span class="note" id="pred"></span>${ctx.kind === 'route' && (st.rloss || {})[ctx.king === 'q' ? 'queen' : ctx.king ? 'king' : rKey(ctx.r, ctx.s)] >= 3 ? '<button class="chip hintb" id="hintB">💡 Placement conseillé</button>' : ''}<button class="btn red" id="goB" disabled>Lancer la course</button></div>`;
  document.body.appendChild(ar);
  const hb = $('#hintB', ar); if (hb) hb.onclick = () => { const pl = RACE.bestPlacement(MT.mine, MT.evs, 0, Math.random); pl.forEach((r, i) => MT.slot[i] = MT.mine.indexOf(r)); mSel = null; sfx('flip'); drawGrid(); };
  $('#quit').onclick = () => { if ($('#quit').dataset.c) { coachOff(); ar.remove(); MT = null; route(MCTX.kind === 'route' ? 'route' : MCTX.kind === 'tuto' ? 'garage' : 'combat'); } else { $('#quit').dataset.c = 1; $('#quit').textContent = 'Confirmer l\'abandon'; } };
  $('#goB').onclick = runMatch;
  drawGrid(); sfx('rev');
  if (TU) { await coach({ el: '#rows', title: 'La grille', text: 'Voici les 5 épreuves. Chacune fait compter 2 ou 3 stats, indiquées en pourcentage. À droite, le pilote adverse déjà placé : tu sais exactement contre qui tu cours.', pos: 'bot' });
    coach({ el: '#hand', title: 'Place tes pilotes', text: 'Touche un de tes pilotes, puis l\'épreuve où tu l\'envoies. Chaque pilote ne court qu\'une fois.', wait: 1, pos: 'top' }); }
}
function cmpCls(d) { return d > 2 ? 'good' : d < -2 ? 'bad' : 'even'; }
function drawGrid() {
  if (!MT || !$('#arena')) return;
  const live = !!MT.res.length;
  $('#rows').innerHTML = MT.evs.map((ev, i) => { const k = MT.slot[i], a = k !== null ? MT.mine[k] : null, b = MT.hidden ? null : MT.opp[i];
    const pa = a ? Math.round(RACE.perf(a, ev)) : null, pb = b ? Math.round(RACE.perf(b, ev)) : null; const d = a && b ? RACE.perf(a, ev) - RACE.perf(b, ev) : 0;
    return `<li class="row ${a ? 'set' : ''} ${mSel !== null && !live ? 'pick' : ''}" data-r="${i}">
      <button class="me" data-r="${i}" aria-label="Épreuve ${i + 1}">${a ? `<img src="${img(a.n)}" alt=""><span class="nm">${esc(a.c.name)}</span>${a.lv > 1 ? `<span class="lvb">★${a.lv}</span>` : ''}` : '<span class="ph">Placer un pilote</span>'}</button>
      <div class="ev"><div class="evbg">${SCENES.scene(ev.sc)}</div><b>${esc(ev.nm)}</b><div class="sfs">${ev.ic.map(SCENES.icon).join('')}</div>${SCENES.outline(ev.pth, 'mini')}<small class="w">${wTxt(ev)}</small>
        ${MT.hidden ? (a ? `<div class="cmp"><i>ta perf.</i><span>${pa}</span></div>` : '<div class="cmp"><i>adversaire</i><span>?</span></div>') : a ? `<div class="cmp ${cmpCls(d)}"><span>${pa}</span><i>contre</i><span>${pb}</span></div>` : `<div class="cmp"><i>adversaire</i><span>${pb}</span></div>`}
        <div class="lanes"><div class="pb pm"><i></i><em></em></div><div class="pb po"><i></i><em></em></div></div><div class="verdict"></div></div>
      ${b ? `<div class="op"><img src="${img(b.n)}" alt=""><span class="nm">${esc(b.c.name)}</span>${b.lv > 1 ? `<span class="lvb">★${b.lv}</span>` : ''}</div>` : '<div class="op hid"><span class="q">?</span><span class="nm">Secret</span></div>'}</li>`; }).join('');
  const placed = new Set(MT.slot.filter(x => x !== null));
  $('#hand').innerHTML = MT.mine.map((r, k) => `<button class="hc ${placed.has(k) ? 'used' : ''} ${mSel === k ? 'on' : ''}" data-k="${k}" ${live ? 'disabled' : ''}><img src="${img(r.n)}" alt=""><small>${esc(r.c.name)}</small>${r.lv > 1 ? `<span class="lvb">★${r.lv}</span>` : ''}</button>`).join('');
  $('#hand').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = +b.dataset.k; if (MT.res.length || MT.locked) return;
    const at = MT.slot.indexOf(k); if (at >= 0 && mSel !== k) { mSel = k; } else mSel = mSel === k ? null : k; drawGrid(); sfx('flip'); });
  $('#rows').querySelectorAll('button.me').forEach(b => b.onclick = () => { if (MT.res.length || MT.locked) return; const i = +b.dataset.r;
    if (mSel === null) { if (MT.slot[i] !== null) { mSel = MT.slot[i]; MT.slot[i] = null; drawGrid(); } return; }
    const prev = MT.slot.indexOf(mSel); if (prev >= 0) MT.slot[prev] = MT.slot[i]; else if (MT.slot[i] !== null) { /* l'ancien repart dans la main */ }
    MT.slot[i] = mSel; mSel = null; drawGrid(); sfx('swish');
    if (TU && TU.step === 0) { TU.step = 1; coach({ el: `.row[data-r="${i}"] .cmp`, title: 'Le duel', text: 'Ce chiffre, c\'est la performance de ton pilote sur cette épreuve, contre celle de l\'adversaire. Vert : tu es favori. Rouge : tu es outsider. Astuce : tu peux sacrifier une épreuve perdue d\'avance pour gagner les autres.', wait: 1, pos: i > 2 ? 'top' : 'bot' }); }
  });
  $('#rows').querySelectorAll('.row').forEach(li => li.addEventListener('click', e => { if (e.target.closest('button.me')) return; const b = li.querySelector('button.me'); if (mSel !== null && b) b.click(); }));
  const ready = MT.ready(); const gb = $('#goB'); gb.disabled = !ready || live;
  const fav = MT.hidden ? 0 : MT.evs.reduce((s, ev, i) => s + (MT.slot[i] !== null && RACE.perf(MT.mine[MT.slot[i]], ev) > RACE.perf(MT.opp[i], ev) ? 1 : 0), 0);
  $('#pred').textContent = live ? '' : ready ? (MT.hidden ? 'Placement prêt : valide-le' : `Favori sur ${fav} épreuve${fav > 1 ? 's' : ''} sur 5`) : `${placed.size} / 5 placés`;
  $('#gtip').textContent = mSel !== null ? `${MT.mine[mSel].c.name} : touche l'épreuve où l'envoyer.` : 'Touche un de tes pilotes en bas, puis l\'épreuve où tu veux l\'envoyer.';
  if (TU && ready && TU.step < 2) { TU.step = 2; coach({ el: '#goB', title: 'Prêt ?', text: 'Tout le monde est sur la grille. Lance la course !', wait: 1, pos: 'top' }); }
}
/* ---------- mode Pilote : feux de départ, nitro, réflexes de l'ordinateur ---------- */
const AIREF = { balade: [0.05, 0.45], run: [0.25, 0.7], legende: [0.5, 0.95] };
function pilotOf(r) {
  if (!MCTX) return null;
  if (MCTX.kind === 'ami') { const c = r.ch; return c ? { replay: 1, me: c.me, op: c.op, opN: 0.3 + ((c.op.n * 1000) % 7) / 40 } : null; }
  if (!MCTX.pilot) return null;
  const L = AIREF[MCTX.lvl] || AIREF.run, tot = L[0] + Math.random() * (L[1] - L[0]);
  return { live: 1, I: r.a.I, M: r.a.M, aiS: tot * 0.45, aiN: tot * 0.55, opN: 0.3 + Math.random() * 0.15 };
}
function aiNitro() { const L = AIREF[(MCTX && MCTX.lvl) || 'run']; return (L[0] + Math.random() * (L[1] - L[0])) * 0.55; }
function applyB(r, times, k, b, what) { if (!b) return; times[k] = Math.max(1, times[k] - b); }
const fmtB = b => (b >= 0 ? '−' : '+') + Math.abs(b).toFixed(2).replace('.', ',') + ' s';
function qteFlash(host, txt, cls) { const f = document.createElement('div'); f.className = 'qflash ' + (cls || ''); f.innerHTML = txt; host.appendChild(f); setTimeout(() => f.remove(), 1500); }
/* les feux : 3 rouges, puis le vert après un délai au hasard ; on touche l'écran au vert */
function startLights(d, pil, r, opt = {}) {
  return new Promise(done => {
    const host = opt.host || d.querySelector('#d3v') || d; const o = document.createElement('div'); o.className = 'lights';
    o.innerHTML = `<div class="lamps"><i></i><i></i><i></i><i class="g"></i></div><p>${pil.replay ? 'Départ' : 'Touche l\'écran au feu vert !'}</p>`; host.appendChild(o);
    const L = o.querySelectorAll('i'); let green = 0, fin = false, tm = [];
    const W = 0.2 + Math.max(0, ((pil.I || 80) - 80)) * 0.002;
    const end = (me, label, cls) => { if (fin) return; fin = true; tm.forEach(clearTimeout); document.removeEventListener('pointerdown', tap, true);
      if (!pil.replay) qteFlash(host, `${label}<b>${fmtB(me)}</b>`, cls); setTimeout(() => o.remove(), 350); o.classList.add('out');
      done({ me, op: pil.replay ? pil.op.s : pil.aiS }); };
    const tap = e => { if (fin || pil.replay) return; e.preventDefault(); e.stopPropagation();
      if (!green) { sfx('lose'); return end(-0.3, 'FAUX DÉPART', 'bad'); }
      const rt = (performance.now() - green) / 1000;
      if (rt < W) { sfx('rare'); if (navigator.vibrate) try { navigator.vibrate(30); } catch (x) {} end(0.45, 'DÉPART PARFAIT !', 'top'); }
      else if (rt < W + 0.15) end(0.25, 'BON DÉPART', 'good'); else if (rt < 0.6) end(0.1, 'DÉPART CORRECT', ''); else end(0, 'TROP LENT', 'bad'); };
    if (!pil.replay) document.addEventListener('pointerdown', tap, true);
    [0, 1, 2].forEach(k => tm.push(setTimeout(() => { L[k].classList.add('on'); sfx('flip'); }, 500 + k * 550)));
    const gAt = 500 + 3 * 550 + 900 + Math.random() * 1500;
    tm.push(setTimeout(() => { [0, 1, 2].forEach(k => L[k].classList.remove('on')); L[3].classList.add('on'); green = performance.now(); sfx('rev');
      if (pil.replay) end(pil.me.s, '', ''); }, gAt));
    tm.push(setTimeout(() => end(0, 'TROP LENT', 'bad'), gAt + 1500));
  });
}
/* le nitro : un curseur va et vient, on touche quand il est dans la zone verte */
function nitroQTE(d, pil, r, opt = {}) {
  return new Promise(done => {
    const host = opt.host || d.querySelector('#d3v') || d;
    if (pil.replay) { const b = pil.me.n; if (b > 0) qteFlash(host, `NITRO<b>${fmtB(b)}</b>`, 'good'); return done(b); }
    const g = Math.min(0.3, 0.12 + Math.max(0, (pil.M || 80) - 80) * 0.004), c0 = 0.3 + Math.random() * 0.4;
    const o = document.createElement('div'); o.className = 'nqte';
    o.innerHTML = `<div class="nbar"><span class="no" style="left:${(c0 - g * 1.9) * 100}%;width:${g * 3.8 * 100}%"></span><span class="ng" style="left:${(c0 - g / 2) * 100}%;width:${g * 100}%"></span><i class="ncur"></i></div><button class="nbtn">NITRO</button>`;
    host.appendChild(o); const cur = o.querySelector('.ncur'); const t0 = performance.now(); let fin = false, x = 0;
    const loop = now => { if (fin) return; const t = (now - t0) / 1000; x = 0.5 - 0.5 * Math.cos(t * Math.PI * 1.7); cur.style.left = (x * 100) + '%'; if (t > 2.6) return end(); requestAnimationFrame(loop); };
    const end = hit => { if (fin) return; fin = true; document.removeEventListener('pointerdown', tap, true); o.classList.add('out'); setTimeout(() => o.remove(), 300);
      let b = 0, lab = 'NITRO RATÉ', cls = 'bad';
      if (hit) { const dd = Math.abs(x - c0); if (dd <= g / 2) { b = 0.55; lab = 'NITRO PARFAIT !'; cls = 'top'; } else if (dd <= g * 1.9) { b = 0.28; lab = 'NITRO'; cls = 'good'; } }
      qteFlash(host, `${lab}${b ? `<b>${fmtB(b)}</b>` : ''}`, cls); if (b && navigator.vibrate) try { navigator.vibrate(b > 0.5 ? 50 : 20); } catch (x2) {}
      done(b); };
    const tap = e => { e.preventDefault(); e.stopPropagation(); end(true); };
    document.addEventListener('pointerdown', tap, true); requestAnimationFrame(loop);
  });
}
/* tour de chauffe des défis en mode Pilote : 5 départs et 5 nitros, enregistrés */
function chauffe(racers, evs) {
  return new Promise(done => {
    const m = document.createElement('div'); m.className = 'modal chauffe';
    m.innerHTML = `<div class="box" style="grid-template-columns:1fr;max-width:520px"><div class="info"><h2>🏁 Tour de chauffe</h2><p class="note">Défi en mode Pilote : pour chacune des 5 épreuves, un départ puis un nitro. Tes réflexes sont enregistrés et comptent dans la course.</p>
      <div class="chs">${evs.map((ev, i) => `<span data-i="${i}">${i + 1}</span>`).join('')}</div><div class="chost" id="chH"></div>
      <div class="acts"><button class="btn red" id="chGo">C'est parti</button><button class="btn ghost" id="chX">Annuler</button></div></div></div>`;
    document.body.appendChild(m); const H = $('#chH', m), out = [];
    $('#chX', m).onclick = () => { m.remove(); done(null); };
    $('#chGo', m).onclick = async () => { $('#chGo', m).remove(); $('#chX', m).remove();
      for (let i = 0; i < 5; i++) { const r = racers[i]; const dots = m.querySelectorAll('.chs span'); dots[i].classList.add('cur');
        H.innerHTML = `<div class="chc"><img src="img/s/${pad(r.n)}.webp" alt=""><b>${esc(evs[i].nm)}</b><small>${esc(r.c.name)}</small></div>`;
        const pil = { live: 1, I: r.I, M: r.M, aiS: 0 };
        const a = await startLights(null, pil, null, { host: H }); await pause(700);
        const n = await nitroQTE(null, pil, null, { host: H }); await pause(600);
        out.push({ s: Math.round(a.me * 100) / 100, n: Math.round(n * 100) / 100 }); dots[i].classList.remove('cur'); dots[i].classList.add('ok'); }
      m.remove(); done(out); };
  });
}
/* ---------- le boss du jour : le même pour tout le monde ---------- */
function bossToday() {
  const d = today(); let h = 2166136261; for (const ch of d) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const cl = CLS[h % CLS.length], P = CARDS.filter(c => c.cl === cl), by = r => P.filter(c => c.rar === r).sort((a, b) => tot(b) - tot(a));
  const team = [by('Légendaire')[0], ...by('Ultra Rare').slice(0, 2), ...by('Épique').slice(0, 2)].filter(Boolean).map(c => c.n);
  const lv = 3 + (h >> 4) % 3;
  return { d, cl, team, lv, seed: h, leader: team[0] };
}
function bossHTML() {
  const B = bossToday(), S = st.boss && st.boss.d === B.d ? st.boss : { tries: 0, best: null }, left = Math.max(0, 3 - S.tries), c = byId[B.leader];
  return `<div class="bossd" style="--c:${CLANS[B.cl].c}"><img src="${img(B.leader, 1)}" alt=""><div><small>👹 Boss du jour · clan ${esc(CLANS[B.cl].nm)} · niveau ${B.lv}</small><b>${esc(c.name)} et sa bande</b>
    <span>${S.best !== null ? `Ton record : ${S.best >= 0 ? '+' : ''}${S.best.toFixed(2).replace('.', ',')} s · ` : ''}${left} essai${left > 1 ? 's' : ''} restant${left > 1 ? 's' : ''} aujourd'hui</span></div>
    <button class="btn red sm" id="bossGo" ${left ? '' : 'disabled'}>${left ? 'Affronter' : 'Demain !'}</button></div>`;
}
function bossGo() {
  const B = bossToday(), S = st.boss && st.boss.d === B.d ? st.boss : { tries: 0 };
  if (S.tries >= 3) return toast('Plus d\'essai aujourd\'hui : reviens demain');
  if (rsel.length !== 5) return toast('Compose d\'abord ton équipe de 5 pilotes ci-dessous');
  st.teams.race = rsel.slice(); save();
  startMatch(rsel.slice(), { cl: B.cl, team: B.team, lv: B.lv }, { kind: 'boss', lvl: 'legende', rng: mulberry(B.seed) });
}
function steamsHTML() {
  const L = st.teams.saved || [];
  return `<div class="steams"><span>Mes équipes</span>${L.map((t, i) => `<button class="chip ${t.t.length === rsel.length && t.t.every(n => rsel.includes(n)) ? 'on' : ''}" data-st="${i}">${esc(t.nm)}</button>`).join('')}<button class="chip add" id="stSave">${L.length ? '⚙' : '＋ Enregistrer cette équipe'}</button></div>`;
}
function teamsModal() {
  st.teams.saved = st.teams.saved || []; const L = st.teams.saved; const m = document.createElement('div'); m.className = 'modal';
  const draw = () => { m.innerHTML = `<div class="box" style="grid-template-columns:1fr;max-width:520px"><div class="info"><h2>Mes équipes</h2><p class="note">Jusqu'à 4 équipes enregistrées. Touche une équipe sur la page Course pour la charger.</p>
    <div class="stl">${L.map((t, i) => `<div class="str"><input data-rn="${i}" value="${esc(t.nm)}" maxlength="20"><div class="stc">${t.t.map(n => `<img src="${img(n)}" alt="">`).join('')}</div><button class="btn ghost sm" data-rp="${i}" ${rsel.length === 5 ? '' : 'disabled'}>Remplacer</button><button class="btn ghost sm" data-rm="${i}">✕</button></div>`).join('') || '<p class="note">Aucune équipe pour l\'instant.</p>'}</div>
    <div class="acts">${L.length < 4 ? `<button class="btn" id="stAdd" ${rsel.length === 5 ? '' : 'disabled'}>＋ Enregistrer l'équipe actuelle</button>` : ''}<button class="btn ghost" id="cls">Fermer</button></div>${rsel.length === 5 ? '' : '<p class="note">Compose d\'abord une équipe de 5 pilotes.</p>'}</div></div>`;
    m.querySelectorAll('[data-rn]').forEach(inp => inp.onchange = () => { L[+inp.dataset.rn].nm = inp.value.trim() || `Équipe ${+inp.dataset.rn + 1}`; save(); });
    m.querySelectorAll('[data-rp]').forEach(b => b.onclick = () => { L[+b.dataset.rp].t = rsel.slice(); save(); toast('Équipe remplacée'); draw(); });
    m.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { L.splice(+b.dataset.rm, 1); save(); draw(); });
    const ad = $('#stAdd', m); if (ad) ad.onclick = () => { L.push({ nm: `Équipe ${L.length + 1}`, t: rsel.slice() }); save(); toast('Équipe enregistrée'); draw(); };
  };
  draw(); document.body.appendChild(m); m.addEventListener('click', e => { if (e.target === m || e.target.id === 'cls') { m.remove(); keepY(viewCombat); } });
}
function pilotHelp() {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box" style="grid-template-columns:1fr;max-width:480px"><div class="info"><h2>🏁 Mode Pilote</h2>
    <ol class="phelp"><li><b>Départ</b> : trois feux rouges, puis le vert. Touche l'écran dès qu'il s'allume. Départ parfait : −0,45 s. Trop tôt : faux départ, +0,30 s.</li>
    <li><b>Nitro</b> : en pleine course, un curseur va et vient. Touche quand il est dans la zone verte : −0,55 s.</li>
    <li>L'<b>Instinct</b> de ton pilote élargit la fenêtre du départ parfait, sa <b>Maîtrise</b> élargit la zone verte.</li>
    <li>L'ordinateur a aussi ses réflexes. En échange, tes gains sont augmentés de 25 %.</li></ol>
    <div class="acts"><button class="btn" id="cls">Compris</button></div></div></div>`;
  document.body.appendChild(m); m.onclick = e => { if (e.target === m || e.target.id === 'cls') m.remove(); };
}
/* le podium de fin de course */
function podiumHTML(w) {
  if (!MT || !MT.res || !MT.res.length) return '';
  const wonR = MT.res.filter(r => r.w === 0).sort((a, b) => b.gap - a.gap), mvp = (wonR[0] || MT.res.slice().sort((a, b) => a.gap - b.gap)[0]).a;
  return `<div class="podium ${w === 0 ? 'win' : 'lose'}">${w === 0 ? '<div class="confe" aria-hidden="true">' + Array.from({ length: 28 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 7) * 0.15}s;--c:${['#ff4f6a', '#ffd23e', '#3dc4ff', '#7dff5a', '#fff', '#b48cff'][i % 6]}"></i>`).join('') + '</div>' : ''}
    <div class="pstep"><img src="${img(mvp.n, 1)}" alt="${esc(mvp.c.name)}"><small>${w === 0 ? 'Pilote du match' : 'Meilleur pilote'}</small><b>${esc(mvp.c.name)}</b></div>
    <div class="pblk"><span>1</span></div>
    <div class="precap">${MT.res.map((r, i) => `<span class="${r.w === 0 ? 'ok' : 'ko'}" title="${esc(r.ev.nm)}">${i + 1}<b>${r.w === 0 ? '✓' : '✗'}</b><small>${r.gap.toFixed(2).replace('.', ',')}</small></span>`).join('')}</div>
    ${w === 0 ? '<div class="stamp">VICTOIRE</div>' : ''}</div>`;
}
/* son moteur : fabriqué par l'appli selon la marque, le moteur et le type de chaque moto */
const ENGD = '0:V2:cu,1:V2:cu,2:V2:cu,3:V2:to,4:V2:ro,5:V2:cu,6:V2:cu,7:V2:to,8:V2:cu,9:V2:cu,10:V2:to,11:V2:vi,12:V2:cu,13:V2:to,14:V2:to,15:V2:cu,16:V2:sc,17:V2:cu,18:V2:sc,19:V2:to,20:V2:dr,21:V2:cu,22:V2:cu,23:V2:cu,24:V2:cu,25:V2:cu,26:V2:cu,27:V2:to,28:V2:to,29:V2:to,30:V2:to,31:V2:to,32:V2:tr,33:V2:cu,34:V2:cu,35:V2:dr,36:V2:cu,37:V2:cu,38:V2:cu,39:V2:cu,40:V2:vi,41:S1:ro,42:V2:ro,43:V2:ro,44:S1:cr,45:V2:ro,46:V2:cu,47:V2:sp,48:V2:ro,49:V2:tr,50:V2:ro,51:V2:sp,52:V2:ro,53:V2:co,54:T4:co,55:V2:cu,56:V2:co,57:V2:to,58:V2:cu,59:V2:ro,60:V2:ro,61:L2:sc,62:L2:ro,63:L2:sp,64:V4:tr,65:L2:dr,66:L2:tr,67:L2:sm,68:L2:sc,69:V4:ro,70:L2:cu,71:L2:vi,72:L2:vi,73:L2:vi,74:L2:vi,75:L2:sp,76:L2:vi,77:L2:tr,78:L2:sc,79:V4:co,80:V4:co,81:S1:vi,82:S1:vi,83:S1:cu,84:S1:ro,85:S1:sc,86:S1:tr,87:P2:ro,88:P2:ro,89:P2:cu,90:P2:cu,91:P2:sc,92:S1:ro,93:S1:tr,94:S1:cr,95:S1:ro,96:S1:cu,97:E:el,98:P2:vi,99:S1:vi,100:P2:vi,101:P2:ro,102:P2:vi,103:S1:tr,104:I4:sp,105:P2:tr,106:P2:cu,107:I4:ro,108:P2:sp,109:P2:cu,110:V2:to,111:T3t:vi,112:I4:vi,113:P2:tr,114:C4:ro,115:V2:cu,116:I4:to,117:S1:cr,118:I4:to,119:I4:sp,120:C4:co,121:S1:tr,122:B2:tr,123:B2:cu,124:P2:ro,125:B2:cu,126:I6:to,127:I4:ro,128:S1:ro,129:B2:ro,130:B2:tr,131:B2:vi,132:I4:vi,133:B2:vi,134:B2:cr,135:B2:to,136:B2:vi,137:E:sk,138:B2:vi,139:B2:sp,140:I4:co,141:S1:tr,142:S1:tr,143:T1:cr,144:I4:ro,145:P2:ro,146:V2:cu,147:P2:tr,148:V4:to,149:T3:sp,150:P2:sk,151:S1:cr,152:S1:vi,153:V4:dr,154:V2:cu,155:S1:vi,156:T2:vi,157:T3:to,158:I4:to,159:X4:ro,160:X4:co,161:P2:vi,162:S1:ro,163:S1:sc,164:T3:ro,165:T3:ro,166:P2:cu,167:P2:cu,168:T3:tr,169:P2:cu,170:P2:vi,171:T3:sp,172:P2:ro,173:T3:tr,174:P2:sc,175:T3:vi,176:T3:tr,177:P2:ro,178:T3:sp,179:P2:sc,180:T3:dr,181:S1:ro,182:S1:mm,183:P2:cu,184:V2:cu,185:P2:tr,186:P2:ro,187:V4:cu,188:T3:sp,189:V2:cu,190:V2:to,191:V2:cu,192:S1:tr,193:I4:dr,194:S1:sk,195:I4:sp,196:P2:to,197:S1:mm,198:P2:ro,199:P2:tr,200:V4:co,201:I4:sp,202:V2:cu';
const ENG = {}; ENGD.split(',').forEach(x => { const [n, f, t] = x.split(':'); ENG[n] = { f, t }; });
const EFAM = { // cylindres, temps, irrégularité, timbre
  V2: { cyl: 2, irr: 0.75, wave: 'sawtooth', lp: 0.9 }, L2: { cyl: 2, irr: 0.45, wave: 'sawtooth', lp: 1.2 }, V4: { cyl: 4, irr: 0.35, wave: 'sawtooth', lp: 1.3 },
  P2: { cyl: 2, irr: 0.15, wave: 'sawtooth', lp: 1.1 }, B2: { cyl: 2, irr: 0.25, wave: 'triangle', lp: 0.9 }, S1: { cyl: 1, irr: 0.2, wave: 'square', lp: 0.8 },
  T3: { cyl: 3, irr: 0.2, wave: 'sawtooth', lp: 1.5 }, I4: { cyl: 4, irr: 0.05, wave: 'sawtooth', lp: 1.9 }, X4: { cyl: 4, irr: 0.5, wave: 'sawtooth', lp: 1.6 },
  C4: { cyl: 4, irr: 0.05, wave: 'sawtooth', lp: 1.9, whine: 1 }, I6: { cyl: 6, irr: 0.02, wave: 'triangle', lp: 1.4 },
  T1: { cyl: 1, st2: 1, irr: 0.1, wave: 'square', lp: 1.8, noise: 0.5 }, T2: { cyl: 2, st2: 1, irr: 0.1, wave: 'square', lp: 1.8, noise: 0.45 }, T3t: { cyl: 3, st2: 1, irr: 0.1, wave: 'square', lp: 2, noise: 0.4 }, T4: { cyl: 4, st2: 1, irr: 0.05, wave: 'square', lp: 2.2, noise: 0.4 },
  E: { elec: 1 } };
const ETYPE = { // ralenti, régime max (tr/min), filtre, volume
  cu: [900, 5200, 700, 1], to: [900, 6000, 1000, 0.9], ro: [1200, 9500, 1700, 1], sp: [1500, 13000, 2600, 1], co: [1800, 15000, 3400, 1.1], tr: [1100, 8500, 1400, 0.95],
  cr: [1500, 11000, 2200, 1], sc: [1100, 8000, 1500, 1], sm: [1400, 10500, 2300, 1], vi: [850, 6000, 900, 0.85], dr: [1000, 9000, 1200, 1.15], sk: [1500, 8000, 1500, 0.6], mm: [1800, 9500, 2200, 0.6], el: [0, 12000, 3000, 0.6] };
let ENGV = null;
function engVoice(n, vol) {
  const a = AC, e = ENG[n] || { f: 'P2', t: 'ro' }, F = EFAM[e.f] || EFAM.P2, T = ETYPE[e.t] || ETYPE.ro;
  const out = a.createGain(); out.gain.value = 0; out.connect(MG);
  const v = { e, F, T, out, vol: vol * T[3], nodes: [] };
  if (F.elec) { const o = a.createOscillator(), o2 = a.createOscillator(), g2 = a.createGain(); o.type = 'sine'; o2.type = 'triangle'; g2.gain.value = 0.3; o.connect(out); o2.connect(g2).connect(out); o.start(); o2.start(); v.osc = o; v.osc2 = o2; v.nodes.push(o, o2); return v; }
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 5; lp.connect(out);
  const am = a.createGain(); am.gain.value = 1; am.connect(lp);
  const o = a.createOscillator(); o.type = F.wave; o.connect(am); o.start();
  const sub = a.createOscillator(), sg = a.createGain(); sub.type = 'sine'; sg.gain.value = 0.6; sub.connect(sg).connect(lp); sub.start();
  const lfo = a.createOscillator(), lg = a.createGain(); lfo.type = 'square'; lg.gain.value = F.irr * 0.8; lfo.connect(lg).connect(am.gain); lfo.start();
  v.osc = o; v.sub = sub; v.lfo = lfo; v.lp = lp; v.nodes.push(o, sub, lfo);
  if (NB) { const ns = a.createBufferSource(), bp = a.createBiquadFilter(), ng = a.createGain(); ns.buffer = NB; ns.loop = true; bp.type = 'bandpass'; bp.Q.value = 0.8; ng.gain.value = (F.noise || 0.12) * 0.5; ns.connect(bp).connect(ng).connect(out); ns.start(); v.nb = bp; v.nodes.push(ns); }
  if (F.whine) { const w = a.createOscillator(), wg = a.createGain(); w.type = 'sine'; wg.gain.value = 0.08; w.connect(wg).connect(out); w.start(); v.whine = w; v.nodes.push(w); }
  return v;
}
function engSet(v, x, gas) { // x : 0 (ralenti) à 1 (régime max)
  const a = AC, t = a.currentTime, T = v.T, F = v.F, rpm = T[0] + (T[1] - T[0]) * x;
  if (F.elec) { v.osc.frequency.setTargetAtTime(120 + rpm / 14, t, 0.05); v.osc2.frequency.setTargetAtTime(240 + rpm / 7, t, 0.05); v.out.gain.setTargetAtTime(v.vol * 0.12 * (0.25 + x), t, 0.08); return; }
  const fire = rpm / 60 * F.cyl / (F.st2 ? 1 : 2);
  v.osc.frequency.setTargetAtTime(fire, t, 0.03); v.sub.frequency.setTargetAtTime(fire / 2, t, 0.03); v.lfo.frequency.setTargetAtTime(rpm / 120, t, 0.03);
  v.lp.frequency.setTargetAtTime(T[2] * F.lp * (0.6 + x * 1.2 + gas * 0.4), t, 0.05);
  if (v.nb) v.nb.frequency.setTargetAtTime(400 + rpm / 4, t, 0.05);
  if (v.whine) v.whine.frequency.setTargetAtTime(fire * 6, t, 0.05);
  v.out.gain.setTargetAtTime(v.vol * 0.16 * (0.45 + 0.55 * gas) * (0.6 + 0.4 * x), t, 0.06);
}
engineStart = r => { engineStop(); if (!sndOn() || !ac()) return; try { if (!NB) { NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const dd = NB.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1; } ENGV = { a: engVoice(r.a.n, 1), b: engVoice(r.b.n, 0.35), t0: AC.currentTime, ua: 0, ub: 0 }; engSet(ENGV.a, 0.05, 0.3); engSet(ENGV.b, 0.05, 0.3); } catch (e) { ENGV = null; } };
engineTick = (ua, ub) => { if (!ENGV) return; try {
  for (const [k, u] of [['a', ua], ['b', ub]]) { const v = ENGV[k], pu = ENGV['u' + k]; ENGV['u' + k] = u;
    if (u <= 0) { engSet(v, 0.06 + Math.max(0, Math.sin(AC.currentTime * 3)) * 0.12, 0.35); continue; } // ralenti, petits coups de gaz
    if (u >= 1) { engSet(v, 0.05, 0.15); continue; }
    const g = u * 5.2, x = 0.3 + 0.68 * (g - Math.floor(g)); engSet(v, Math.min(1, x), 1); } } catch (e) {} };
engineStop = () => { if (!ENGV) return; const V = ENGV; ENGV = null; try { const t = AC.currentTime; for (const v of [V.a, V.b]) { v.out.gain.setTargetAtTime(0, t, 0.15); setTimeout(() => { v.nodes.forEach(n => { try { n.stop(); } catch (e) {} }); v.out.disconnect(); }, 900); } } catch (e) {} };
/* qualité graphique */
window.BDGFX = () => { const q = (st && st.gfx) || 'auto'; if (q !== 'auto') return q; if (st && st.gfxAuto) return st.gfxAuto; const mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4; return mem >= 4 && cores >= 6 ? 'haute' : 'eco'; };
async function runMatch() {
  if (!MT || !MT.ready() || MT.res.length) return;
  coachOff(); mSel = null;
  const res = MT.run(); drawGrid(); $('#goB').disabled = true; $('#gtip').textContent = 'Course en cours…';
  const sc = [0, 0];
  for (let i = 0; i < res.length; i++) {
    const r = res[i]; await duel(r, i, sc);
    const li = $(`.row[data-r="${i}"]`); if (li) { li.classList.add(r.w === 0 ? 'won' : 'lost'); li.querySelector('.verdict').textContent = `${r.w === 0 ? 'Gagné' : 'Perdu'} de ${r.gap.toFixed(2).replace('.', ',')} s`; }
    if (r.w === 0) { track('manche'); if (r.gap >= 1) track('big'); }
  }
  MT.wins = res.filter(r => r.w === 0).length; MT.winner = MT.wins >= 3 ? 0 : 1;
  matchFinish();
}
/* la 3D (three.js, ~0,7 Mo) n'est chargée qu'au besoin, puis gardée en mémoire */
let L3D = null;
function load3D() {
  if (window.R3D) return Promise.resolve(true); if (L3D) return L3D;
  const one = src => new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = ko; document.head.appendChild(sc); });
  L3D = one('lib/three.min.js').then(() => one('lib/post.js').catch(() => {})).then(() => one('race3d.js')).then(() => true).catch(() => { L3D = null; return false; });
  return L3D;
}
setTimeout(() => { const go = () => load3D(); if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 8000 }); else go(); }, 4000);
async function duel(r, i, sc) {
  if (!(r.ev && r.ev.drag)) await load3D();
  if (r.ev && r.ev.drag) return duelDrag(r, i, sc);
  return (window.R3D && R3D.ok() ? duel3d(r, i, sc) : duel2d(r, i, sc)).catch(() => duel2d(r, i, sc));
}
function duelShell(r, i, sc, three) {
  const ev = r.ev, a = r.a, b = r.b;
  const d = document.createElement('div'); d.className = 'duel' + (three ? ' d3on' : ''); d.style.setProperty('--cc', b.c.cl ? CLANS[b.c.cl].c : 'var(--gold)');
  const card = (x, side) => `<figure class="dc ${side}"><div class="dimg"><img src="${img(x.n, 1)}" alt="${esc(x.c.name)}">${x.lv > 1 ? `<span class="lvb">★${x.lv}</span>` : ''}</div><figcaption><b>${esc(x.c.name)}</b><span>Perf. ${Math.round(RACE.perf(x, ev))}</span><span class="dab">${RACE.FAMS[RACE.abFam(x.c)].ic} ${RACE.FAMS[RACE.abFam(x.c)].nm}</span></figcaption><div class="dt">0,00 s</div></figure>`;
  const top = `<div class="dtop"><small>Épreuve ${i + 1} / 5</small><b>${esc(ev.nm)}</b><div class="sfs">${ev.ic.map(SCENES.icon).join('')}</div><small class="w">${wTxt(ev)}</small></div>`;
  d.innerHTML = three ? `<div class="d3v" id="d3v">${top}<div class="d3mini">${SCENES.outline(ev.pth)}<span class="dot dme"></span><span class="dot dop"></span></div></div>
      <div class="dcards">${card(a, 'me')}<div class="vs">VS</div>${card(b, 'op')}</div><div class="dres" id="dres"></div>
      <div class="dfoot"><span class="dscore">Toi <b>${sc[0]}</b> – <b>${sc[1]}</b></span><button class="btn ghost" id="dnext" hidden>Suivant</button></div>`
    : `<div class="dbg">${SCENES.scene(ev.sc)}</div><div class="dshade"></div>${top}
      <div class="dmap">${SCENES.outline(ev.pth)}<span class="dot dme"></span><span class="dot dop"></span></div>
      <div class="dcards">${card(a, 'me')}<div class="vs">VS</div>${card(b, 'op')}</div><div class="dres" id="dres"></div>
      <div class="dfoot"><span class="dscore">Toi <b>${sc[0]}</b> – <b>${sc[1]}</b></span><button class="btn ghost" id="dnext" hidden>Suivant</button></div>`;
  $('#arena').appendChild(d); return d;
}
function duelEnd(d, r, i, sc, cleanup) {
  return new Promise(done => {
    const win = r.w === 0; sc[win ? 0 : 1]++;
    d.querySelector('.dc.me').classList.add(win ? 'win' : 'lose'); d.querySelector('.dc.op').classList.add(win ? 'lose' : 'win');
    d.querySelector('.dscore').innerHTML = `Toi <b>${sc[0]}</b> – <b>${sc[1]}</b>`; $('#sc0').textContent = sc[0]; $('#sc1').textContent = sc[1];
    const res2 = d.querySelector('#dres'); res2.className = 'dres on ' + (win ? 'good' : 'bad'); res2.innerHTML = `<b>${win ? 'GAGNÉ' : 'PERDU'}</b><span>${win ? '−' : '+'}${r.gap.toFixed(3).replace('.', ',')} s</span>`;
    sfx(win ? 'rare' : 'lose');
    const nx = d.querySelector('#dnext'); nx.hidden = false; nx.textContent = i < 4 ? 'Épreuve suivante' : 'Résultat';
    let gone = false; const close = () => { if (gone) return; gone = true; d.classList.add('out'); setTimeout(() => { if (cleanup) cleanup(); d.remove(); done(); }, 250); };
    nx.onclick = close; d.addEventListener('click', e => { if (e.target.closest('.dres') || e.target === nx) close(); });
    setTimeout(close, 2800 / spd());
  });
}
const miniPlace = (d, f) => { const path = d.querySelector('.tr-fg'); if (!path) return; const L = path.getTotalLength(); d.querySelectorAll('.dot').forEach((el, k) => { const p = path.getPointAtLength(L * f[k]); el.style.left = (p.x / 200 * 100) + '%'; el.style.top = (p.y / 80 * 100) + '%'; }); };
/* capacités en course : déclenchements automatiques pendant la manche */
function abOn() { return !(MCTX && MCTX.kind === 'ami'); }
function abSt() { if (!MT) return RACE.abState(); return MT.abSt || (MT.abSt = RACE.abState()); }
function abShow(host, r, o) {
  if (!host || (!o.lbl && !o.s)) return; const R = [r.a, r.b], src = o.src == null ? o.k : o.src, side = src < 0 ? o.k : src, x = R[side];
  const head = src < 0 ? '🐺 MEUTE' : `${RACE.FAMS[RACE.abFam(x.c)].ic} ${esc(x.c.ab)}`;
  const who = o.k === 0 ? 'toi' : esc(R[o.k].c.name);
  const v = o.s ? `<em>${who} ${o.s > 0 ? '−' : '+'}${Math.abs(o.s).toFixed(2).replace('.', ',')} s</em>` : '';
  const el = document.createElement('div'); el.className = 'abfl ' + (side === 0 ? 'me' : 'op') + (o.s < 0 ? ' neg' : '');
  el.innerHTML = `<small>${side === 0 ? 'Ton pilote · ' + esc(x.c.name) : esc(x.c.name)}</small><b>${head}</b><span>${esc(o.lbl)}${v}</span>`;
  host.appendChild(el); setTimeout(() => el.classList.add('out'), 1700); setTimeout(() => el.remove(), 2100);
}
async function duel3d(r, i, sc) {
  const d = duelShell(r, i, sc, true); sfx('rev'); engineStart(r);
  const view = d.querySelector('#d3v'); const R = new R3D.Race3D(view);
  view.insertBefore(R.r.domElement, view.firstChild);
  R.build(r.ev, `img/s/${pad(r.a.n)}.webp`, `img/s/${pad(r.b.n)}.webp`, views4(r.a.n), views4(r.b.n));
  const pil = pilotOf(r), times = [r.ta, r.tb], fast = Math.min(r.ta, r.tb), base = pil ? 5600 : 4300 / spd();
  const durOf = k => base * Math.max(0.75, Math.min(1.32, times[k] / fast));
  const tEls = d.querySelectorAll('.dt');
  miniPlace(d, [0, 0]);
  let gate = null, nitroDone = false, oppN = false;
  if (pil) gate = startLights(d, pil, r).then(res => { applyB(r, times, 0, res.me, 'start'); applyB(r, times, 1, res.op, 'start'); R.retime(0, durOf(0)); R.retime(1, durOf(1)); });
  const photo = Math.abs(r.ta - r.tb) < 0.2;
  const AB = abOn() ? { st: abSt(), plan: RACE.abPlan(r.a, r.b), started: 0 } : null;
  const abFire = outs => { outs.forEach((o, j) => setTimeout(() => abShow(view, r, o), j * 260)); outs.forEach(o => { if (o.s > 0) R.boost(o.k); }); R.retime(0, durOf(0)); R.retime(1, durOf(1)); if (outs.some(o => o.s)) sfx('rev'); };
  await R.run(durOf(0), durOf(1), (t, ua, ub, P) => {
    if (AB && t > 0) { if (!AB.started) { AB.started = 1; const m = RACE.meuteStart([r.a, r.b], times, AB.st); if (m.length) abFire(m); }
      while (AB.plan.length && P[AB.plan[0].k] >= AB.plan[0].at) { const e = AB.plan.shift(); abFire(RACE.abResolve(e, [r.a, r.b], times, AB.st, r.ev.id)); } }
    for (let k = 0; k < 2; k++) tEls[k].textContent = fmtT(times[k] * P[k]); miniPlace(d, [ua, ub]); engineTick(ua, ub, R.spd || 0);
    if (pil && !nitroDone && P[0] > 0.28) { nitroDone = true; nitroQTE(d, pil, r).then(b => { if (R.P[0] >= 0.97) b = 0; applyB(r, times, 0, b, 'nitro'); if (b > 0) { R.boost(0); sfx('rev'); } R.retime(0, durOf(0)); }); }
    if (pil && !oppN && P[1] > pil.opN) { oppN = true; const b = pil.op ? pil.op.n : aiNitro(); applyB(r, times, 1, b, 'nitro'); if (b > 0) R.boost(1); R.retime(1, durOf(1)); }
    if (R.slow && !d.querySelector('.photo')) { const p = document.createElement('div'); p.className = 'photo'; p.textContent = 'PHOTO FINISH'; view.appendChild(p); }
  }, { gate, photo });
  engineStop();
  if (st && (st.gfx || 'auto') === 'auto' && !st.gfxAuto && R._fn > 60 && R._fs / R._fn > 0.045) { st.gfxAuto = 'eco'; save(); toast('Graphismes passés en mode Économie pour des courses plus fluides'); }
  r.ta = times[0]; r.tb = times[1]; r.w = r.ta <= r.tb ? 0 : 1; r.gap = Math.abs(r.ta - r.tb);
  for (let k = 0; k < 2; k++) tEls[k].textContent = fmtT(times[k]);
  await duelEnd(d, r, i, sc, () => R.destroy());
}
async function duel2d(r, i, sc) {
  const old = $('#arena .duel'); if (old) old.remove();
  const d = duelShell(r, i, sc, false); sfx('rev');
  await pause(650);
  const pil = pilotOf(r);
  if (pil) { const tt = [r.ta, r.tb]; const st0 = await startLights(d, pil, r); applyB(r, tt, 0, st0.me, 'start'); applyB(r, tt, 1, st0.op, 'start');
    const nb = await nitroQTE(d, pil, r); applyB(r, tt, 0, nb, 'nitro'); applyB(r, tt, 1, pil.op ? pil.op.n : aiNitro(), 'nitro');
    r.ta = tt[0]; r.tb = tt[1]; r.w = r.ta <= r.tb ? 0 : 1; r.gap = Math.abs(r.ta - r.tb); }
  if (abOn()) { const tt = [r.ta, r.tb]; const lg = RACE.abAll([r.a, r.b], tt, abSt(), r.ev.id); r.ta = tt[0]; r.tb = tt[1]; r.w = r.ta <= r.tb ? 0 : 1; r.gap = Math.abs(r.ta - r.tb);
    for (let j = 0; j < lg.length; j++) { abShow(d, r, lg[j]); await pause(420); } }
  const times = [r.ta, r.tb], fast = Math.min(r.ta, r.tb), base = 2300 / spd();
  const dur = times.map(t => base * Math.min(1.3, t / fast)); const tEls = d.querySelectorAll('.dt'); const start = performance.now();
  await new Promise(res => { const step = now => { let fin = 0; const f = [0, 0];
    for (let k = 0; k < 2; k++) { const x = Math.min(1, (now - start) / dur[k]); f[k] = 1 - Math.pow(1 - x, 2.2); tEls[k].textContent = fmtT(times[k] * x); if (x >= 1) fin++; }
    miniPlace(d, f); if (fin < 2 && !RM) requestAnimationFrame(step); else { miniPlace(d, [1, 1]); for (let k = 0; k < 2; k++) tEls[k].textContent = fmtT(times[k]); res(); } }; requestAnimationFrame(step); });
  await duelEnd(d, r, i, sc);
}
function rewardPool(lvl) {
  const t = { balade: { Commune: 60, Rare: 35, 'Épique': 5 }, run: { Commune: 45, Rare: 40, 'Épique': 12, 'Ultra Rare': 3 }, legende: { Commune: 25, Rare: 45, 'Épique': 22, 'Ultra Rare': 7, 'Légendaire': 1 } }[lvl] || { Commune: 50, Rare: 40, 'Épique': 10 };
  return Array.from({ length: 9 }, () => rand(POOL[pickRar(t)]));
}
function matchFinish() {
  if (MCTX && MCTX.kind === 'ami') return amiFinish();
  const P0 = st.points, X0 = st.xp || 0;
  const w = MT.winner, wins = MT.wins; const ar = $('#arena'); if (!ar) return;
  const rew = []; let starsTxt = ''; const stars = w === 0 ? wins - 2 : 0; let picks = stars;
  if (MCTX.kind !== 'tuto') track('fight');
  if (MCTX.kind === 'tuto') { const first = !st.tuto; st.tuto = 1; if (first) st.bonus++; rew.push(first ? 'Tutoriel terminé · +1 booster offert' : 'Tutoriel terminé'); picks = Math.max(1, picks); }
  else if (MCTX.kind === 'boss') {
    const B = bossToday(), sc = Math.round(MT.res.reduce((a, r) => a + (r.tb - r.ta), 0) * 100) / 100;
    st.boss = st.boss && st.boss.d === B.d ? st.boss : { d: B.d, tries: 0, best: null, won: 0 };
    st.boss.tries++; const rec = st.boss.best === null || sc > st.boss.best; if (rec) st.boss.best = sc;
    if (w === 0) { st.stats.w++; track('win'); st.points += 40; rew.push('+40 points'); if (!st.boss.won) { st.boss.won = 1; st.bonus++; rew.push('1re victoire contre le boss du jour : +1 booster'); } } else { st.stats.l++; st.points += 10; rew.push('+10 points'); }
    addXp(w === 0 ? 60 : 20); rew.push(`+${w === 0 ? 60 : 20} XP`);
    rew.push(`Score : ${sc >= 0 ? '+' : ''}${sc.toFixed(2).replace('.', ',')} s${rec ? ' · nouveau record !' : ''}`); statPush(true);
  }
  else if (MCTX.kind === 'route') {
    st.route = st.route || {}; const key = MCTX.king === 'q' ? 'queen' : MCTX.king ? 'king' : rKey(MCTX.r, MCTX.s); const sg = MCTX.king === 'q' ? queenStage() : MCTX.king ? kingStage() : routeStages(MCTX.r)[MCTX.s];
    const old = st.route[key] || 0;
    st.rloss = st.rloss || {};
    if (w === 0) { st.stats.w++; track('win'); track('route'); delete st.rloss[key]; } else { st.stats.l++; st.rloss[key] = (st.rloss[key] || 0) + 1; if (st.rloss[key] === 3) rew.push('💡 Coup de pouce débloqué pour cette étape'); }
    if (stars > old) {
      if (!old) { const bo = MCTX.king ? 5 : sg.boss ? 2 : MCTX.s === 2 ? 1 : 0; if (bo) { st.bonus += bo; rew.push(`+${bo} booster${bo > 1 ? 's' : ''}`); } else { st.points += 20; rew.push('+20 points'); } }
      st.points += 10 * (stars - old); rew.push(`+${10 * (stars - old)} points d'étoiles`); st.route[key] = stars;
    }
    addXp(w === 0 ? 40 + stars * 10 : 15); rew.push(`+${w === 0 ? 40 + stars * 10 : 15} XP`);
  } else {
    const L = MCTX.lvl || 'run';
    if (w === 0) { st.stats.w++; track('win'); const p = L === 'balade' ? 10 : L === 'run' ? 20 : 40; st.points += p; rew.push(`+${p} points`); }
    else { st.stats.l++; st.points += 5; rew.push('+5 points'); }
    const xp = w === 0 ? (L === 'legende' ? 60 : L === 'run' ? 40 : 20) : 15; addXp(xp); rew.push(`+${xp} XP`);
  }
  if (w === 0 && wins === 5) track('sweep');
  if (MCTX.kind !== 'tuto') {
    st.rbd = st.rbd || '';
    if (w === 0) {
      if (wins === 5) st.stats.sweeps = (st.stats.sweeps || 0) + 1;
      st.streak = (st.streak || 0) + 1; st.stats.best = Math.max(st.stats.best || 0, st.streak);
      if (st.rbd !== today()) { st.rbd = today(); st.points += 30; rew.push('1re victoire du jour : +30 points'); }
      if (wins === 5) { st.points += 20; rew.push('Grand chelem 5-0 : +20 points'); }
      if (st.streak >= 3) { const b = Math.min(50, 10 * (st.streak - 2)); st.points += b; rew.push(`Série de ${st.streak} victoires : +${b} points`); }
    } else st.streak = 0;
  }
  if (MCTX.pilot && MCTX.kind !== 'tuto') { const dp = Math.round((st.points - P0) * 0.25), dx = Math.round((st.xp - X0) * 0.25); if (dp > 0) st.points += dp; if (dx > 0) addXp(dx); if (dp || dx) rew.push(`🏁 Bonus Pilote : +${dp} points · +${dx} XP`); }
  if (w === 0) starsTxt = `<div class="bigstars">${[0, 1, 2].map(i => `<span class="${i < stars ? 'on' : ''}" style="--d:${i * 250}ms">★</span>`).join('')}</div>`;
  save(); hdr(); sfx(w === 0 ? 'win' : 'lose');
  if (window.PLUS) PLUS.histPush(w, wins);
  const e = document.createElement('div'); e.className = 'end' + (w === 1 ? ' lose' : '');
  const lvlP = MCTX.kind === 'route' ? (MCTX.lvl || 'run') : MCTX.kind === 'tuto' ? 'balade' : (MCTX.lvl || 'run');
  const cards = picks ? rewardPool(lvlP) : [];
  e.innerHTML = `<div class="endin">${podiumHTML(w)}<h2>${w === 0 ? 'Victoire !' : 'Défaite'}</h2>${starsTxt}<p class="note">${wins} épreuve${wins > 1 ? 's' : ''} gagnée${wins > 1 ? 's' : ''} sur 5</p>
    <div class="rews">${rew.map(r => `<span>${esc(r)}</span>`).join('')}</div>
    ${picks ? `<p class="pickt" id="pickt">Retourne ${picks} carte${picks > 1 ? 's' : ''} : elle${picks > 1 ? 's' : ''} rejoin${picks > 1 ? 'nent' : 't'} ta collection</p>
    <div class="pickg">${cards.map((n, i) => `<button class="pk" data-i="${i}"><div class="flip"><img src="${back(n)}" alt="Carte cachée"><img class="fc" src="${img(n)}" alt="${esc(byId[n].name)}"></div></button>`).join('')}</div>` : '<p class="note">Gagne au moins 3 épreuves pour retourner des cartes.</p>'}
    <div class="acts" style="justify-content:center" id="eActs" ${picks ? 'hidden' : ''}>${MCTX.kind === 'tuto' ? '<button class="btn" id="eT">Continuer la visite</button>' : `<button class="btn red" id="eR">${MCTX.kind === 'route' ? (w === 0 ? 'Route des Clans' : 'Réessayer') : MCTX.kind === 'boss' ? 'Réessayer' : 'Revanche'}</button><button class="btn ghost" id="eQ">Retour</button>`}</div></div>`;
  ar.appendChild(e);
  if (window.PLUS) PLUS.endHook(e, w, wins);
  let left = picks;
  e.querySelectorAll('.pk').forEach(b => b.onclick = () => {
    if (!left || b.classList.contains('open')) return; left--; const n = cards[+b.dataset.i];
    b.classList.add('open', 'mine'); const isNew = !owned(n); st.coll[n] = owned(n) + 1; save(); sfx(rk(n) >= 2 ? 'rare' : 'flip');
    if (isNew) b.insertAdjacentHTML('beforeend', '<span class="new">NOUVEAU</span>');
    $('#pickt', e).textContent = left ? `Encore ${left} carte${left > 1 ? 's' : ''} à retourner` : 'Voilà ce que tu as gagné. Les autres cartes étaient :';
    if (!left) { setTimeout(() => { e.querySelectorAll('.pk:not(.open)').forEach(x => x.classList.add('open', 'other')); $('#eActs', e).hidden = false; }, 500); }
  });
  const ctx = MCTX, team = MT.mine.map(r => r.n), opp = { cl: MT.oppCl, team: MT.theirs.map(r => r.n), lv: MT.oppLv };
  const out = v => { ar.remove(); MT = null; route(v); };
  const eT = $('#eT', e); if (eT) eT.onclick = () => { out('garage'); navTour(); };
  const eQ = $('#eQ', e); if (eQ) eQ.onclick = () => out(ctx.kind === 'route' ? 'route' : 'combat');
  const eR = $('#eR', e); if (eR) eR.onclick = () => { if (ctx.kind === 'route' && w === 0) return out('route'); if (ctx.kind === 'boss') { ar.remove(); MT = null; route('combat'); return bossGo(); } ar.remove(); MT = null; startMatch(team, ctx.kind === 'route' ? opp : null, ctx); };
  if (TU) coach({ el: '.pickg', title: 'Tes récompenses', text: 'Comme dans les jeux de cartes de course : selon tes victoires, tu retournes 1 à 3 cartes face cachée. Elles rejoignent ta collection, et leurs doublons servent à faire monter tes cartes de niveau.', pos: 'top' });
}

/* ---------- Combat tactique : préparation ---------- */
let cmode = 'duel', cclan = 0, sel = [], carc = true, clvl = 'balade', pendingRoute = null;
const LVL = { balade: { nm: 'Balade', noise: 16, ab: 0.6, pow: 0.9, rew: '+10 points' }, run: { nm: 'Run', noise: 3, ab: 1, pow: 1, rew: '+1 booster · +20 points' }, legende: { nm: 'Légende', noise: 0, ab: 1, pow: 1.08, rew: '+1 booster · +40 points' } };
function viewTactique() {
  const R = null;
  if (R) { cmode = 'duel'; carc = true; }
  if (!carc && cmode === 'duel') cmode = 'classic';
  const counts = {}; for (const c of playable()) if (c.cl) counts[c.cl] = (counts[c.cl] || 0) + 1;
  const need = R ? R.st.team.length : cmode === 'classic' ? 5 : 3;
  const tkey = cmode + need;
  const hasKing = owned(0) > 0;
  const okClan = cl => (!R || cl !== R.cl) && (counts[cl] || 0) + (hasKing ? 1 : 0) >= need && (counts[cl] || 0) >= need - (hasKing ? 1 : 0);
  if (!cclan || !okClan(cclan)) { cclan = [1, 2, 3, 4, 5].find(okClan) || 0; sel = (st.teams[tkey + cclan] || []).filter(n => owned(n)); }
  sel = sel.filter(n => owned(n)).slice(0, need);
  const pool = cclan ? playable().filter(c => c.cl === cclan || (c.n === 0)).sort((a, b) => rk(b.n) - rk(a.n) || tot(b) - tot(a)) : [];
  const slots = Array.from({ length: need }, (_, i) => sel[i]);
  const miss = cl => Math.max(0, need - (counts[cl] || 0) - (hasKing ? 1 : 0));
  $('#main').innerHTML = `<section class="view">
    ${R ? `<div class="rbanner"><img src="img/m${R.cl}.webp" alt=""><div><b>${R.king ? 'Le défi du King' : `Route du clan ${esc(CLANS[R.cl].nm)} · étape ${R.s + 1}${R.s === 5 ? ' (boss)' : ''}`}</b><span class="note">Duel à ${R.st.team.length} pilotes · niveau ${LVL[R.st.lvl].nm} · ton clan doit être différent</span></div><button class="chip" id="rCancel" style="min-height:40px">Annuler</button></div>` : `
    <button class="routeCta" id="goRoute"><img src="img/m0.webp" alt=""><div><b>Route des Clans</b><span>5 routes, 30 étapes, des boss et The King au bout. Gagne des étoiles et des boosters.</span></div><span class="chip">${routeStars()} ★</span></button>
    <h2 style="font-size:24px;margin-top:22px">Combat libre</h2>
    <div class="mode" style="margin-top:10px"><button data-a="1" aria-pressed="${carc}"><b>Arcade</b><small class="note">50 PV, Nitro, changements au stand. Rapide et nerveux.</small></button>
      <button data-a="0" aria-pressed="${!carc}"><b>Règles officielles</b><small class="note">100 PV, règles v1 du livret, comme le jeu physique.</small></button></div>
    <div class="mode m3" style="margin-top:10px">${carc ? `<button data-m="duel" aria-pressed="${cmode === 'duel'}"><b>Duel</b><small class="note">1 contre 1 façon Pokémon, 2 pilotes au stand</small></button>` : ''}<button data-m="classic" aria-pressed="${cmode === 'classic'}"><b>Convoi</b><small class="note">5 pilotes : 3 en piste, 2 au stand</small></button>
      <button data-m="quick" aria-pressed="${cmode === 'quick'}"><b>Convoi rapide</b><small class="note">3 pilotes en piste, sans stand</small></button></div>
    ${carc ? `<p class="note cyc">Avantage de clan en Arcade : +25 % de dégâts contre le clan suivant. ${[1, 2, 3, 4, 5, 1].map(i => `<img src="img/m${i}.webp" alt="${CLANS[i].nm}" title="${CLANS[i].nm}">`).join('<b>▶</b>')}</p>` : ''}
    <div class="tabs" style="margin-top:10px">${Object.keys(LVL).map(k => `<button data-l="${k}" aria-pressed="${clvl === k}">${LVL[k].nm} · <small>${LVL[k].rew}</small></button>`).join('')}</div>`}
    <h2 style="font-size:22px;margin-top:18px">Ton clan</h2>
    <div class="tabs" style="margin-top:8px">${[1, 2, 3, 4, 5].map(i => `<button data-c="${i}" aria-pressed="${cclan === i}" ${okClan(i) ? '' : 'disabled style="opacity:.45"'} title="${R && i === R.cl ? 'Clan adverse' : miss(i) ? `Il te manque ${miss(i)} carte${miss(i) > 1 ? 's' : ''}` : ''}"><img src="img/m${i}.webp" alt="">${CLANS[i].nm} · ${R && i === R.cl ? 'adversaire' : miss(i) ? `manque ${miss(i)}` : counts[i] || 0}</button>`).join('')}</div>
    ${cclan ? `<h2 style="font-size:22px;margin-top:18px">Ton équipe</h2><p class="note">Touche tes cartes dans l'ordre : ${cmode === 'duel' ? 'la première entre en piste, les autres attendent au stand' : cmode === 'quick' ? 'les 3 pilotes en piste' : 'les 3 premières vont en piste, les 2 suivantes au stand'}.${hasKing ? ' The King peut remplacer la Légendaire du clan.' : ''}</p>
      <div class="slots ${need === 3 ? 'q' : ''}">${slots.map((n, i) => { const lb = cmode === 'duel' ? (i ? 'Stand ' + i : 'Piste') : i < 3 ? 'Piste ' + (i + 1) : 'Stand ' + (i - 2); return `<button class="slot" data-s="${i}">${n !== undefined ? `<img src="${img(n)}" alt=""><small>${lb}</small>` : lb}</button>`; }).join('')}</div>
      <div class="acts"><button class="btn red" id="go" ${sel.length === need ? '' : 'disabled'}>Lancer le combat</button><button class="btn ghost" id="auto">Équipe conseillée</button></div>
      <div class="grid">${pool.map(c => `<button class="cd ${sel.includes(c.n) ? 'sel' : ''}" data-p="${c.n}" aria-label="${esc(c.name)}"><img loading="lazy" src="${img(c.n)}" alt=""></button>`).join('')}</div>`
      : `<p class="note" style="margin-top:12px">Il te faut au moins ${need} cartes d'un même clan${R ? ' différent du clan adverse' : ''}. Ouvre des boosters pour compléter tes clans.</p>`}
  </section>`;
  const M = $('#main');
  const gr = $('#goRoute'); if (gr) gr.onclick = () => route('route');
  const rc = $('#rCancel'); if (rc) rc.onclick = () => { pendingRoute = null; route('route'); };
  M.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { carc = b.dataset.a === '1'; viewTactique(); });
  M.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { clvl = b.dataset.l; viewTactique(); });
  M.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { cmode = b.dataset.m; const nd = cmode === 'classic' ? 5 : 3; sel = (st.teams[cmode + nd + cclan] || []).filter(n => owned(n)); viewTactique(); });
  M.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { if (b.disabled) return; cclan = +b.dataset.c; sel = (st.teams[tkey + cclan] || []).filter(n => owned(n)); viewTactique(); });
  M.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const i = +b.dataset.s; if (sel[i] !== undefined) { sel.splice(i, 1); viewTactique(); } });
  M.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    const n = +b.dataset.p; const i = sel.indexOf(n);
    if (i >= 0) sel.splice(i, 1);
    else if (sel.length < need) {
      const isLeg = x => x === 0 || byId[x].rar === 'Légendaire';
      if (isLeg(n) && sel.some(isLeg)) return toast('Une seule carte Légendaire ou Ultime par équipe.');
      sel.push(n);
    }
    viewTactique();
  });
  const au = $('#auto'); if (au) au.onclick = () => {
    const ps = pool.map(c => c.n); let pick = ps.filter(n => n !== 0).slice(0, need);
    if (ps.includes(0)) { const li = pick.findIndex(x => byId[x].rar === 'Légendaire'); if (li >= 0) pick[li] = 0; else if (pick.length >= need) pick[need - 1] = 0; else pick.push(0); }
    // les plus solides en piste, les autres au stand
    pick.sort((a, b) => tot(byId[b]) - tot(byId[a])); sel = pick.slice(0, need); viewTactique(); };
  const go = $('#go'); if (go) go.onclick = () => {
    st.teams[tkey + cclan] = sel.slice(); save();
    if (R) { pendingRoute = null; startBattle(sel.slice(), 'duel', { cl: R.cl, team: R.st.team }, { kind: 'route', arcade: true, lvl: R.st.lvl, r: R.cl, s: R.s, king: R.king }); }
    else startBattle(sel.slice(), cmode, null, { kind: 'free', arcade: carc, lvl: clvl });
  };
}
function aiTeam(playerTeam, fmt, pow = 1) {
  const myClan = byId[playerTeam.find(n => n !== 0) || playerTeam[0]].cl;
  const cl = rand([1, 2, 3, 4, 5].filter(x => x !== myClan));
  const pool = CARDS.filter(c => c.cl === cl); const need = playerTeam.length;
  const target = playerTeam.reduce((s, n) => s + tot(byId[n]), 0) * pow;
  let best = null, bd = 1e9;
  for (let k = 0; k < 400; k++) {
    const t = pool.slice().sort(() => Math.random() - .5).slice(0, need);
    const d = Math.abs(t.reduce((s, c) => s + tot(c), 0) - target);
    if (d < bd) { bd = d; best = t; }
  }
  best.sort((a, b) => tot(b) - tot(a));
  if (fmt === 'classic') { const t = best; best = [t[0], t[2], t[3], t[1], t[4]]; }
  return { cl, team: best.map(c => c.n) };
}

/* ---------- Route des Clans ---------- */
/* équipe de l'ordinateur adaptée au niveau de pilote : meilleure équipe du clan dans un budget (sac à dos exact) */
const RFAC = [0.75, 0.75, 0.84, 0.87, 0.9, 0.98], RLVO = [-1, -1, 0, 0, 0, 0], RLVL = ['balade', 'balade', 'run', 'run', 'legende', 'legende'];
const rCardLv = P => Math.min(5, 1 + Math.floor((P - 1) / 5));
function dpTeam(pool, k, budget) {
  budget = Math.floor(budget); const NEG = -1e9; let D = Array.from({ length: k + 1 }, () => new Array(budget + 1).fill(NEG)); D[0][0] = 0; const keep = [];
  pool.forEach(c => { const w = RACE.COST[c.rar], v = tot(c), N = D.map(r => r.slice()), K = new Set();
    for (let j = 1; j <= k; j++) for (let b = w; b <= budget; b++) if (D[j - 1][b - w] > NEG && D[j - 1][b - w] + v > N[j][b]) { N[j][b] = D[j - 1][b - w] + v; K.add(j * 1000 + b); }
    keep.push(K); D = N; });
  let bb = -1, bv = NEG; for (let b = 0; b <= budget; b++) if (D[k][b] > bv) { bv = D[k][b]; bb = b; } if (bb < 0) return null;
  const out = []; let j = k, b = bb; for (let i = pool.length - 1; i >= 0 && j > 0; i--) if (keep[i].has(j * 1000 + b)) { out.push(pool[i]); b -= RACE.COST[pool[i].rar]; j--; }
  return out.length === k ? out : null;
}
const RSC = {};
function routeStages(cl) {
  const P = pilotLv(), ck = cl + ':' + P; if (RSC[ck]) return RSC[ck];
  const pool = CARDS.filter(c => c.cl === cl).sort((a, b) => a.n - b.n), B = RACE.budgetFor(P);
  return RSC[ck] = RFAC.map((f, i) => { let t = dpTeam(pool, 5, B * f);
    if (!t) t = pool.slice().sort((a, b) => RACE.COST[a.rar] - RACE.COST[b.rar] || tot(a) - tot(b)).slice(0, 5);
    t.sort((a, b) => tot(b) - tot(a)); const lv = Math.max(1, Math.min(5, rCardLv(P) + RLVO[i]));
    return { lvl: RLVL[i], lv, team: t.map(c => c.n), boss: i === 5 ? 1 : 0, ada: 1 }; });
}
function kingStage() {
  const team = [0].concat([1, 2, 3, 4, 5].map(cl => CARDS.filter(c => c.cl === cl && c.rar === 'Ultra Rare').sort((a, b) => tot(b) - tot(a))[0].n)).slice(0, 5);
  return { lvl: 'legende', lv: 5, team, boss: 1 };
}
function queenStage() {
  const team = [QUEEN].concat([6, 7, 8, 9, 10].map(cl => CARDS.filter(c => c.cl === cl && c.rar === 'Ultra Rare').sort((a, b) => tot(b) - tot(a))[0].n)).slice(0, 5);
  return { lvl: 'legende', lv: 5, team, boss: 1 };
}
const rKey = (cl, s) => cl + '-' + s;
function routeStars() { let n = 0; for (const k in (st.route || {})) n += st.route[k]; return n; }
const clanLeg = cl => (CARDS.find(c => c.cl === cl && c.rar === 'Légendaire') || {}).n;
function viewRoute() {
  st.route = st.route || {};
  const R = st.route, bossOk = cl => !!R[rKey(cl, 5)];
  const groups = [{ cls: [1, 2, 3, 4, 5], key: 'king', n: 0, nm: 'The King', m: 'm0', lab: 'Clans 001 à 005', d: 'k' }, { cls: [6, 7, 8, 9, 10], key: 'queen', n: QUEEN, nm: 'The Queen', m: 'mq', lab: 'Clans 006 à 010', d: 'q' }];
  const tot = CLS.reduce((a, cl) => a + routeStages(cl).reduce((b, _, i) => b + (R[rKey(cl, i)] || 0), 0), 0) + (R.king || 0) + (R.queen || 0);
  const MAX = CLS.length * 18 + 6, routesDone = CLS.filter(bossOk).length;
  const starTxt = d => '★'.repeat(d) + '☆'.repeat(3 - d);
  const clanCard = cl => {
    const S = routeStages(cl), stars = S.reduce((a, _, i) => a + (R[rKey(cl, i)] || 0), 0);
    const nxt = S.findIndex((_, i) => !R[rKey(cl, i)]), allDone = nxt < 0, perfect = stars === 18;
    const redo = allDone && !perfect ? S.findIndex((_, i) => (R[rKey(cl, i)] || 0) < 3) : -1;
    const go = allDone ? redo : nxt;
    return `<article class="rcl ${allDone ? 'fini' : ''}" style="--cc:${CLANS[cl].c}">
      <header><span class="rmed" style="--p:${stars / 18 * 100}%"><img src="img/m${cl}.webp" alt=""></span>
        <div><small>Clan ${String(cl).padStart(3, '0')}</small><b>${esc(CLANS[cl].nm)}</b><span>${esc(CLANS[cl].moto)}</span></div>
        <em><b>${stars}</b>/18 ★</em></header>
      <ol class="road">${S.map((sg, i) => { const done = R[rKey(cl, i)] || 0, open = i === 0 || R[rKey(cl, i - 1)];
        return `<li class="${done ? 'done' : open ? 'open' : 'lock'} ${sg.boss ? 'boss' : ''} ${i === nxt ? 'next' : ''}"><button class="rnode" data-r="${cl}" data-s="${i}" ${open ? '' : 'disabled'} aria-label="Étape ${i + 1}${sg.boss ? ', boss' : ''}${done ? ', ' + done + ' étoiles' : open ? '' : ', verrouillée'}">${sg.boss ? `<img src="${img(clanLeg(cl))}" alt="">` : `<b>${i + 1}</b>`}${!open ? '<i class="lk">🔒</i>' : ''}</button><small>${done ? starTxt(done) : open ? LVL[sg.lvl].nm : sg.boss ? 'Boss' : ''}</small></li>`; }).join('')}</ol>
      <footer>${go >= 0 ? `<span>${allDone ? 'Route terminée · il manque des étoiles' : `Prochaine : <b>étape ${go + 1}${S[go].boss ? ' · Boss' : ''}</b> · ${LVL[S[go].lvl].nm}`}</span><button class="btn ${allDone ? 'ghost' : ''} sm" data-r="${cl}" data-s="${go}">${allDone ? 'Rejouer' : 'Continuer ▸'}</button>` : '<span class="ok">✔ Route parfaite · 18 étoiles</span>'}</footer>
    </article>`;
  };
  const bossCard = g => {
    const beaten = g.cls.filter(bossOk).length, open = beaten === g.cls.length, done = R[g.key] || 0;
    return `<article class="rboss ${open ? 'open' : 'lock'} ${done ? 'done' : ''}">
      <div class="rbc"><img src="${img(g.n, 1)}" alt="${g.nm}">${open ? '<i class="foil sp"></i>' : '<i class="lk">🔒</i>'}</div>
      <div class="rbi"><small>Défi final · ${g.lab}</small><h3>${g.nm}</h3>
        <p>${done ? `Défi relevé ! ${starTxt(done)}` : open ? `${g.nm} t'attend, entouré${g.key === 'queen' ? 'e' : ''} des meilleurs Ultra Rares des ${g.lab.toLowerCase()}.` : `Bats les 5 boss pour ${g.key === 'queen' ? 'la' : 'le'} débloquer.`}</p>
        <div class="pips">${g.cls.map(cl => `<span class="${bossOk(cl) ? 'on' : ''}" style="--cc:${CLANS[cl].c}" title="${esc(CLANS[cl].nm)}"><img src="img/m${cl}.webp" alt=""></span>`).join('')}<b>${beaten}/5 boss</b></div>
        ${open ? `<button class="btn ${done ? 'ghost' : 'red'}" data-${g.d}="1">${done ? 'Rejouer' : `Affronter ${g.nm}`}</button>` : ''}</div>
    </article>`;
  };
  $('#main').innerHTML = `<section class="view rte">
    <div class="rhero"><span class="rring" style="--p:${tot / MAX * 100}%"><img src="img/m0.webp" alt=""></span>
      <div><h1>Route des Clans</h1><p class="note">Une route par clan, 6 courses de plus en plus dures jusqu'à sa Légendaire. Gagne 3, 4 ou 5 épreuves pour 1, 2 ou 3 étoiles.</p>
      <div class="rstats"><span><b>${tot}</b>/${MAX} ★</span><span><b>${routesDone}</b>/10 routes</span><span><b>${(R.king ? 1 : 0) + (R.queen ? 1 : 0)}</b>/2 Ultimes</span></div></div></div>
    ${groups.map(g => `<h2 class="sh rsh">${g.lab} <small>· vers ${g.nm}</small></h2><div class="rgrid">${g.cls.map(clanCard).join('')}</div>${bossCard(g)}`).join('')}
  </section>`;
  $('#main').querySelectorAll('[data-r]').forEach(b => b.onclick = () => stageModal(+b.dataset.r, +b.dataset.s));
  const k = $('#main').querySelector('[data-k]'); if (k) k.onclick = () => stageModal(0, 0, true);
  const q = $('#main').querySelector('[data-q]'); if (q) q.onclick = () => stageModal(0, 0, 'q');
  if (window.PLUS) PLUS.routeHook();
}
function rTip(sg) {
  const best = playable().map(c => c.n).sort((a, b) => tot(byId[b]) - tot(byId[a])).slice(0, 5), low = best.filter(n => lvOf(n) < sg.lv).length;
  if (low >= 2) return `${low} de tes meilleurs pilotes sont sous le niveau de l'adversaire (★${sg.lv}). Passe-les à l'Atelier : chaque niveau ajoute +8 points de stats.`;
  return 'Regarde les stats qui comptent sur chaque épreuve : envoie chaque pilote là où il bat le plus nettement son adversaire, et sacrifie l\'épreuve la plus déséquilibrée.';
}
function stageModal(cl, s, king) {
  const Q = king === 'q'; const sg = Q ? queenStage() : king ? kingStage() : routeStages(cl)[s]; const key = Q ? 'queen' : king ? 'king' : rKey(cl, s);
  const done = (st.route || {})[key] || 0;
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box" style="grid-template-columns:1fr"><div class="info">
    <h2>${Q ? 'Le défi de la Queen' : king ? 'Le défi du King' : `Étape ${s + 1}${sg.boss ? ' · Boss' : ''}`}</h2><div class="sub">${Q ? 'Clans 6 à 10' : king ? 'Clans 1 à 5' : 'Clan ' + esc(CLANS[cl].nm)} · 5 épreuves · pilotes ★${sg.lv} · ordinateur ${LVL[sg.lvl].nm}</div>
    ${sg.ada ? `<p class="rada">🎯 Équipe adaptée à ton niveau de pilote (niv. ${pilotLv()}) · <b>conseillé : tes pilotes en ★${Math.min(5, sg.lv + (sg.boss ? 1 : 0))}</b></p>` : `<p class="rada">👑 Défi fixe, le plus dur du jeu · <b>conseillé : niveau ${Q ? 25 : 20} et pilotes ★5</b></p>`}
    ${(st.rloss || {})[key] >= 3 ? `<div class="rhelp"><b>💡 Coup de pouce</b><p>${esc(rTip(sg))}</p><small>Le bouton « Placement conseillé » est activé pour cette étape.</small></div>` : ''}
    <div class="slots ${sg.team.length === 3 ? 'q' : ''}">${sg.team.map(n => `<div class="slot"><img src="${img(n)}" alt="${esc(byId[n].name)}"></div>`).join('')}</div>
    <ul class="stars"><li class="${done >= 1 ? 'on' : ''}">★ Gagner 3 épreuves</li><li class="${done >= 2 ? 'on' : ''}">★ Gagner 4 épreuves</li><li class="${done >= 3 ? 'on' : ''}">★ Gagner les 5 épreuves</li></ul>
    <p class="note">${done ? 'Chaque nouvelle étoile : +10 points.' : `Première victoire : ${king ? '+5 boosters' : sg.boss ? '+2 boosters' : s === 2 ? '+1 booster' : '+20 points'}, puis +10 points par étoile.`}</p>
    <div class="acts"><button class="btn red" id="sgGo">Choisir mon équipe</button><button class="btn ghost" id="cls">Fermer</button></div></div></div>`;
  document.body.appendChild(m);
  m.onclick = e => { if (e.target === m || e.target.id === 'cls') m.remove(); };
  $('#sgGo', m).onclick = () => { m.remove(); pendingRoute = { cl: Q ? 'q' : king ? 0 : cl, s: king ? 5 : s, st: sg, king }; cclan = 0; route('combat'); };
}

/* ---------- missions du jour et niveau de pilote ---------- */
const MISS = [
  { id: 'win2', t: 'Gagne 2 courses', k: 'win', n: 2 },
  { id: 'pack1', t: 'Ouvre 1 booster', k: 'pack', n: 1 },
  { id: 'upg1', t: 'Fais monter une carte de niveau', k: 'upg', n: 1 },
  { id: 'man8', t: 'Gagne 8 épreuves', k: 'manche', n: 8 },
  { id: 'route1', t: 'Gagne une étape de la Route des Clans', k: 'route', n: 1 },
  { id: 'sweep1', t: 'Gagne les 5 épreuves d\'une course', k: 'sweep', n: 1 },
  { id: 'big1', t: 'Gagne une épreuve avec plus d\'une seconde d\'avance', k: 'big', n: 1 },
  { id: 'fight3', t: 'Fais 3 courses', k: 'fight', n: 3 },
];
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
function daily() {
  const d = today();
  if (!st.daily || st.daily.d !== d || !Array.isArray(st.daily.ids) || st.daily.ids.some(id => !MISS.find(m => m.id === id))) {
    let seed = [...d].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7);
    const ids = MISS.map(m => m.id).sort(() => { seed = seed * 1103515245 + 12345 >>> 0; return (seed % 3) - 1; }).slice(0, 3);
    st.daily = { d, ids, p: {}, got: {}, bonus: 0 };
  }
  return st.daily;
}
function track(k, n = 1) {
  const D = daily(); for (const id of D.ids) { const m = MISS.find(x => x.id === id); if (m && m.k === k) D.p[id] = Math.min(m.n, (D.p[id] || 0) + n); }
}
const lvlOf = xp => 1 + Math.floor(Math.sqrt((xp || 0) / 60));
function addXp(n) { spAdd(n); const before = lvlOf(st.xp); st.xp = (st.xp || 0) + n; const after = lvlOf(st.xp); if (after > before) { st.bonus += after - before; setTimeout(() => toast(`Niveau de pilote ${after} ! +1 booster`), 400); } }
function missionsHTML() {
  const D = daily(); const all = D.ids.every(id => D.got[id]);
  const lv = lvlOf(st.xp), cur = 60 * (lv - 1) ** 2, nxt = 60 * lv ** 2;
  return `<div class="tiles" style="margin-top:0"><div class="tile"><b>Niveau ${lv}</b><span>Pilote · ${st.xp || 0} XP</span><div class="bar"><i style="width:${Math.round(((st.xp || 0) - cur) / (nxt - cur) * 100)}%"></i></div><span>${nxt - (st.xp || 0)} XP avant le niveau ${lv + 1} (+1 booster)</span></div></div>
  <div class="miss">${D.ids.map(id => { const m = MISS.find(x => x.id === id); const p = D.p[id] || 0; const ok = p >= m.n;
    return `<div class="mi ${D.got[id] ? 'got' : ''}"><div><b>${esc(m.t)}</b><div class="bar"><i style="width:${p / m.n * 100}%"></i></div><small>${p} / ${m.n}</small></div>${D.got[id] ? '<span class="chip">Reçu</span>' : `<button class="btn ${ok ? '' : 'ghost'}" data-claim="${id}" ${ok ? '' : 'disabled'}>+15 pts · +30 XP</button>`}</div>`; }).join('')}
    <div class="mi"><div><b>Les 3 missions du jour</b><small>Bonus : 1 booster</small></div>${D.bonus ? '<span class="chip">Reçu</span>' : `<button class="btn ${all ? '' : 'ghost'}" data-claim="all" ${all ? '' : 'disabled'}>+1 booster</button>`}</div></div>`;
}
function bindMissions(rootEl) {
  rootEl.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => {
    const D = daily();
    if (b.dataset.claim === 'all') { D.bonus = 1; st.bonus++; toast('+1 booster'); }
    else { D.got[b.dataset.claim] = 1; st.points += 15; addXp(30); toast('+15 points · +30 XP'); }
    save(); route(view);
  });
}

/* ---------- sons (créés par l'appli) ---------- */
let AC = null, NB = null, MG = null;
const sndOn = () => st && st.sound !== 0;
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); MG = AC.createGain(); MG.gain.value = 0.55; const cp = AC.createDynamicsCompressor(); MG.connect(cp).connect(AC.destination); } catch (e) { return null; } }
  if (AC.state === 'suspended') AC.resume().catch(() => {}); return AC;
}
function tone(type, f0, f1, dur, vol, dl = 0) {
  const a = AC, t = a.currentTime + dl, o = a.createOscillator(), g = a.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(MG); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol, f0, f1, dl = 0) {
  const a = AC, t = a.currentTime + dl;
  if (!NB) { NB = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const sr = a.createBufferSource(); sr.buffer = NB; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.1;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  sr.connect(f).connect(g).connect(MG); sr.start(t); sr.stop(t + dur + 0.05);
}
const SFX = {
  rev() { tone('sawtooth', 50, 150, 0.35, 0.2); tone('sawtooth', 150, 85, 0.45, 0.16, 0.33); tone('square', 100, 300, 0.33, 0.05); noise(0.7, 0.08, 200, 120); },
  swish() { noise(0.16, 0.25, 700, 3200); },
  hit() { noise(0.12, 0.5, 1800, 350); tone('sine', 150, 50, 0.16, 0.45); },
  crit() { noise(0.28, 0.65, 3200, 300); tone('square', 240, 60, 0.3, 0.22); tone('sine', 95, 38, 0.4, 0.55); },
  ko() { tone('sawtooth', 320, 40, 0.85, 0.18); noise(0.55, 0.25, 900, 90, 0.1); },
  heal() { [660, 880, 1320].forEach((f, i) => tone('sine', f, f, 0.2, 0.12, i * 0.08)); },
  miss() { noise(0.22, 0.18, 2800, 6500); },
  ab() { noise(0.55, 0.32, 300, 4200); tone('sawtooth', 70, 260, 0.55, 0.12); },
  nitro() { tone('sawtooth', 90, 760, 0.5, 0.16); noise(0.45, 0.22, 500, 6500); },
  tear() { noise(0.38, 0.45, 1100, 5200); },
  flip() { noise(0.05, 0.3, 4200, 1800); },
  rare() { [784, 988, 1175, 1568].forEach((f, i) => tone('triangle', f, f, 0.28, 0.12, i * 0.07)); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone('square', f, f, 0.24, 0.09, i * 0.13)); },
  lose() { [392, 330, 262].forEach((f, i) => tone('triangle', f, f * 0.97, 0.38, 0.12, i * 0.2)); },
};
function sfx(k) { if (!sndOn() || !ac()) return; try { SFX[k](); } catch (e) {} }

/* ---------- Combat : arène 2.5D ---------- */
let B = null, waitInput = null, pend = null, CTX = null, nodes = new Map(), BS = { ab: 0, nitro: 0, crit: 0 };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const spd = () => st.speed || 1;
const pause = ms => sleep(ms / spd());
const anim = (el, kf, ms, o = {}) => (!el || RM) ? Promise.resolve() : el.animate(kf, Object.assign({ duration: ms / spd(), easing: 'cubic-bezier(.3,.7,.3,1)' }, o)).finished.catch(() => {});
async function startBattle(team, fmt, opp, ctx) {
  const quick = fmt === 'quick', duel = fmt === 'duel';
  CTX = ctx || { kind: 'free', arcade: true, lvl: 'run' };
  const L = LVL[CTX.lvl || 'run'];
  const ai = opp || aiTeam(team, fmt, L.pow);
  B = new Battle(byId, team, ai.team, { quick, duel, arcade: CTX.arcade, aiNoise: L.noise, aiAb: L.ab }); B.fmt = fmt;
  B.oppCl = ai.cl; nodes = new Map(); BS = { ab: 0, nitro: 0, crit: 0 };
  T = null;
  if (CTX.kind === 'tuto') { B.tuto = true; for (const f of B.side[1].all) f.hp = 35; T = { gate: null, seen: new Set(), n: 0 }; }
  const ar = document.createElement('div'); ar.className = 'arena' + (duel ? ' duel' : ''); ar.id = 'arena';
  ar.style.setProperty('--cc', ai.cl ? CLANS[ai.cl].c : 'var(--gold)');
  ar.innerHTML = `<div class="abar"><b class="slab" style="color:var(--gold2)">Tour <span id="tn">1</span><small style="font-family:'Barlow Condensed';color:var(--mute)"> / 20</small></b>
      <span class="chip mchip">${CTX.arcade ? 'Arcade' : 'Officiel'}${CTX.lvl ? ' · ' + LVL[CTX.lvl].nm : ''}</span><span class="sp"></span>
      <button class="chip" id="spdB" style="min-height:40px" aria-pressed="${spd() > 1}">×${spd() > 1 ? 2 : 1}</button><button class="chip" id="logB" style="min-height:40px">Journal</button><button class="chip" id="quit" style="min-height:40px">Abandonner</button></div>
    <div class="stage3" id="stage"><div class="floor"></div><div class="nitro foe" id="n1" ${CTX.arcade ? '' : 'hidden'}><b class="tr"><i></i></b></div>
      <div class="plates foe" id="p1"></div><div class="bench foe" id="b1"></div><div class="frow back" id="r1"></div><div class="frow front" id="r0"></div><div class="plates me" id="p0"></div><div class="fxl" id="fxl"></div></div>
    <div class="mid"><div class="ord" id="ord"></div><div class="lg1" id="lg1"></div></div>
    <div class="hud"><div class="hudtop"><div class="bench" id="b0"></div><div class="nitro" id="n0" ${CTX.arcade ? '' : 'hidden'}><span>Nitro</span><b class="tr"><i></i></b></div></div><div class="panel" id="panel"></div></div>`;
  document.body.appendChild(ar);
  $('#quit').onclick = () => { if ($('#quit').dataset.c) { coachOff(); if (B.tuto) { $('#arena').remove(); B = null; T = null; route('garage'); return; } B.over = true; B.winner = 1; B.say('Abandon.', 'end'); finish(); } else { $('#quit').dataset.c = 1; $('#quit').textContent = 'Confirmer l\'abandon'; } };
  $('#logB').onclick = showLog;
  $('#spdB').onclick = () => { st.speed = spd() > 1 ? 1 : 2; save(); $('#spdB').textContent = '×' + st.speed; $('#spdB').setAttribute('aria-pressed', st.speed > 1); };
  const splash = document.createElement('div'); splash.className = 'end vs';
  splash.innerHTML = `<div class="vsin"><img src="img/m${ai.cl || 0}.webp" alt=""><h2 style="font-size:clamp(30px,7vw,48px)">${ai.cl ? `Clan ${pad(ai.cl)}<br>${esc(CLANS[ai.cl].nm)}` : 'The King'}</h2><p class="note">${CTX.kind === 'tuto' ? 'Combat d\'entraînement' : CTX.kind === 'route' ? 'Route des Clans' : 'L\'ordinateur relève le défi'}</p></div>`;
  ar.appendChild(splash); render(); sfx('rev'); await sleep(1500); splash.remove();
  if (T) await tutoStart();
  loop();
}
function fxChips(f) {
  const out = []; for (const x of f.fx) { if (x.delay || !x.lbl) continue; out.push(`<i class="${x.neg ? 'n' : ''}">${esc(x.lbl)}</i>`); }
  return out.slice(0, 2).join('') + (out.length > 2 ? `<i>+${out.length - 2}</i>` : '');
}
function makeNode(f) {
  const el = document.createElement('div'); el.className = 'ft'; el.dataset.u = f.uid;
  const pl = document.createElement('div'); pl.className = 'plate'; pl.dataset.u = f.uid;
  pl.innerHTML = '<div class="nm"><b></b><span></span></div><div class="hp"><i></i></div><div class="fxs"></div>'; el._pl = pl;
  pl.addEventListener('click', e => onFtClick({ currentTarget: el }));
  el.innerHTML = `
    <div class="spr"><div class="pad"></div><div class="mir"><img src="img/s/${pad(f.c.n)}.webp" alt="${esc(f.c.name)}" draggable="false" style="animation-delay:-${(f.uid * 0.37) % 2.4}s"></div><span class="cdb"></span></div>`;
  let lp = 0;
  el.addEventListener('pointerdown', () => { lp = setTimeout(() => { lp = -1; fighterInfo(B.find(+el.dataset.u)); }, 480); });
  el.addEventListener('pointerup', () => { if (lp > 0) clearTimeout(lp); });
  el.addEventListener('pointerleave', () => { if (lp > 0) clearTimeout(lp); });
  el.addEventListener('click', e => { if (lp === -1) { lp = 0; return; } onFtClick(e); });
  el.addEventListener('contextmenu', e => e.preventDefault());
  return el;
}
function upd(el, f) {
  const max = B.maxHp, p = Math.round(f.hp / max * 100);
  const P = el._pl;
  P.querySelector('.nm b').textContent = f.c.name; P.querySelector('.nm span').textContent = f.hp;
  const hp = P.querySelector('.hp'); hp.className = 'hp ' + (p <= 30 ? 'low' : p <= 60 ? 'mid' : ''); hp.firstChild.style.width = p + '%';
  P.querySelector('.fxs').innerHTML = fxChips(f);
  const ab = AB[f.c.n]; const cd = el.querySelector('.cdb'); cd.className = 'cdb'; cd.textContent = '';
  if (ab && !ab.passive && !f.ko) { const s = B.abilityState(f); if (s.ok) { cd.textContent = 'Cap. prête'; cd.classList.add('ok'); } else if (f.cd > 0) cd.textContent = 'Cap. ' + f.cd; else if (ab.once && f.once.ab) cd.textContent = 'Cap. utilisée'; }
  el.classList.toggle('ko', f.ko); el.classList.toggle('act', B.cur === f); P.classList.toggle('ko', f.ko); P.classList.toggle('act', B.cur === f);
}
function render() {
  if (!B || !$('#arena')) return;
  $('#tn').textContent = Math.max(1, B.turn);
  for (const s of [0, 1]) {
    const row = $('#r' + s); const want = B.side[s].track;
    const strip = $('#p' + s);
    want.forEach((f, i) => { let el = nodes.get(f.uid); if (!el) { el = makeNode(f); nodes.set(f.uid, el); } if (row.children[i] !== el) row.insertBefore(el, row.children[i] || null); if (strip.children[i] !== el._pl) strip.insertBefore(el._pl, strip.children[i] || null); upd(el, f); });
    while (row.children.length > want.length) row.lastChild.remove();
    while (strip.children.length > want.length) strip.lastChild.remove();
    const bn = B.side[s].all.filter(f => !B.side[s].track.includes(f));
    $('#b' + s).innerHTML = B.quick ? '' : `<small>${s ? 'Stand' : 'Stand'}</small>${bn.map(f => `<img class="${f.ko ? 'ko' : ''}" src="${img(f.c.n)}" alt="${esc(f.c.name)}" title="${esc(f.c.name)} · ${f.hp} PV">`).join('') || '<small>vide</small>'}`;
  }
  for (const s of [0, 1]) { const n = $('#n' + s); if (n) { n.querySelector('i').style.width = B.nitro[s] + '%'; n.classList.toggle('full', B.nitro[s] >= 100); } }
  const q = [B.cur].concat(B.queue).filter(f => f && !f.ko);
  $('#ord').innerHTML = q.length ? '<small class="note">Ordre</small>' + q.map((f, i) => `<img class="${i === 0 && B.cur ? 'now' : ''}" src="${img(f.c.n)}" alt="${esc(f.c.name)}" title="${esc(f.c.name)}" style="--c:${f.side ? '#ff5a5f' : 'var(--good)'}">`).join('') : '';
  $('#lg1').innerHTML = B.log.filter(x => x.k !== 'turn').slice(-2).map(x => `<div>${esc(x.txt)}</div>`).join('');
}
const sprOf = f => { const el = nodes.get(f.uid); return el && el.querySelector('.spr'); };
async function lunge(a, t) {
  const A = sprOf(a), Tg = t && sprOf(t); if (!A || !Tg) return;
  sfx('swish'); const ra = A.getBoundingClientRect(), rt = Tg.getBoundingClientRect();
  const dx = (rt.left + rt.width / 2 - ra.left - ra.width / 2) * 0.55, dy = (rt.top + rt.height / 2 - ra.top - ra.height / 2) * 0.55;
  await anim(A, [{ transform: 'none' }, { transform: `translate(${-dx * 0.08}px,${-dy * 0.08}px) scale(.96)` }, { transform: `translate(${dx}px,${dy}px) scale(1.08)` }], 330);
  A._back = () => anim(A, [{ transform: `translate(${dx}px,${dy}px) scale(1.08)` }, { transform: 'none' }], 280);
}
async function cutIn(f) {
  const c = document.createElement('div'); c.className = 'cutin ' + (f.side ? 'foe' : '');
  c.style.setProperty('--cc', CLANS[f.c.cl] ? CLANS[f.c.cl].c : 'var(--gold2)');
  c.innerHTML = `<div class="band"><img src="img/s/${pad(f.c.n)}.webp" alt=""><div><small>${esc(f.c.name)}</small><b>${esc(f.c.ab)}</b></div></div>`;
  $('#arena').appendChild(c); sfx('ab'); setTimeout(() => sfx('rev'), 120); await pause(950); c.classList.add('out'); await pause(220); c.remove();
}
function flush() {
  const evs = B.ev.splice(0); const jobs = [];
  if (T) for (const e of evs) { const f = B.find(e.uid); if (e.type === 'crit') T.ev = T.ev || 'crit'; if (e.type === 'ko' && f) T.ko = f; if (e.type === 'fx' && e.val) T.fx = 1; }
  for (const e of evs) {
    const f = B.find(e.uid); const el = nodes.get(e.uid); if (!el || !f) continue;
    const sp = el.querySelector('.spr');
    if ({ dmg: 1, crit: 1, ko: 1, heal: 1, miss: 1 }[e.type]) sfx(e.type === 'dmg' ? 'hit' : e.type);
    if (e.type === 'crit' && f.side === 1) track('crit');
    if (e.type === 'dmg' || e.type === 'crit') { jobs.push(anim(sp, [{ transform: 'none', filter: 'none' }, { transform: 'translateX(-9px) rotate(-3deg)', filter: 'brightness(2) sepia(1) hue-rotate(-40deg) saturate(5)' }, { transform: 'translateX(7px)' }, { transform: 'none', filter: 'none' }], 380));
      if (e.type === 'crit') { const s = $('#stage'); jobs.push(anim(s, [{ transform: 'none' }, { transform: 'translate(4px,-3px)' }, { transform: 'translate(-4px,2px)' }, { transform: 'none' }], 260)); } }
    if (e.type === 'heal') jobs.push(anim(sp, [{ filter: 'none' }, { filter: 'drop-shadow(0 0 18px #5fd38a) brightness(1.3)' }, { filter: 'none' }], 600));
    if (e.type === 'ko') { el.classList.add('falling'); jobs.push(anim(sp, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(10%) rotate(-18deg)', opacity: .9, offset: .4 }, { transform: 'translateY(40%) rotate(-35deg) scale(.8)', opacity: 0 }], 750, { fill: 'forwards' }));
      if (navigator.vibrate) try { navigator.vibrate(60); } catch (x) {} }
    if (e.type === 'fx' || e.type === 'ko') continue;
    const p = document.createElement('span'); p.className = 'pop ' + (e.type === 'ab' ? 'ab' : e.type);
    p.textContent = e.type === 'heal' ? '+' + e.val : e.type === 'miss' || e.type === 'ab' ? e.val : '−' + e.val;
    el.appendChild(p); setTimeout(() => p.remove(), 1150 / spd());
  }
  return Promise.all(jobs);
}
async function doAct(f, a) {
  const t = a.t ? B.find(a.t) : null;
  if (a.nitro) { sfx('nitro'); if (f.side === 0) { BS.nitro++; track('nitro'); } const n = $('#n' + f.side); anim(n, [{ filter: 'none' }, { filter: 'brightness(2.2)' }, { filter: 'none' }], 500); }
  if (a.type === 'ability') { if (f.side === 0) { BS.ab++; track('ab'); } await cutIn(f); }
  const tgt = a.type === 'basic' ? t : (a.type === 'ability' && AB[f.c.n].attack && AB[f.c.n].tg === 'enemy' ? t : null);
  if (tgt) await lunge(f, tgt);
  B.act(f, a);
  const A = sprOf(f); const back = A && A._back; if (A) A._back = null;
  await Promise.all([flush(), back ? back() : null]);
  render();
}
async function loop() {
  while (B && !B.over) {
    B.startTurn(); render(); await pause(300);
    let f;
    while ((f = B.next()) && !B.over) {
      render(); await flush();
      if (f.side === 1) { await pause(550); await doAct(f, T ? tutoAI(f) : B.aiChoose(f)); }
      else { if (T) await tutoTurn(f); const a = await askPlayer(f); if (!B || B.over) break; await doAct(f, a); }
      B.cur = null; render(); await pause(f.side === 1 ? 420 : 300);
      if (T && f.side === 0) await tutoAfter(f);
      if (T) await tutoEvents();
    }
    render(); await flush();
    if (!B || B.over) break;
    B.endTurn(); render(); await flush(); if (T) await tutoEvents();
    while (B.needReplace && B.needReplace.length) await askReplace(B.needReplace[0]);
    await pause(250);
  }
  if (B) finish();
}
/* choix du joueur */
function askPlayer(f) { return new Promise(res => { waitInput = res; pend = { f, mode: null, nitro: null }; drawPanel(); }); }
function drawPanel() {
  const { f } = pend; const P = $('#panel');
  const ab = AB[f.c.n]; const canB = B.canBasic(f) && B.basicTargets(f).length;
  let s = B.abilityState(f);
  if (pend.nitro === 'reload') { const sv = f.cd; f.cd = 0; s = B.abilityState(f); f.cd = sv; }
  const nit = B.canNitro(0), sw = B.canSwap(f);
  P.innerHTML = `<div class="who"><img src="${img(f.c.n)}" alt=""> À <b>${esc(f.c.name)}</b> de jouer${pend.mode ? ' · choisis une cible' : canB ? ' · touche un adversaire pour attaquer' : ''}</div>
    <div class="opts">
    <button class="op ${pend.mode === 'basic' ? 'on' : ''}" id="oB" ${canB ? '' : 'disabled'}><b>Attaque${pend.nitro === 'turbo' ? ' Turbo ×2' : ''}</b><small>${canB ? 'Dégâts selon Puissance et Défense' : 'Interdite ce tour'}</small></button>
    <button class="op abl ${pend.mode === 'ab' || pend.mode === 'ab2' ? 'on' : ''}" id="oA" ${s.ok ? '' : 'disabled'}><b>${esc(f.c.ab)}</b><small>${s.ok ? esc(f.c.txt) : esc(s.why)}</small></button>
    ${nit ? `<button class="op nit ${pend.nitro ? 'on' : ''}" id="oN"><b>Nitro${pend.nitro ? ' : ' + (pend.nitro === 'turbo' ? 'Turbo' : 'Recharge') : ''}</b><small>${pend.nitro ? 'Touche encore pour changer' : 'Jauge pleine ! Turbo ×2 ou recharge'}</small></button>` : ''}
    ${sw ? `<button class="op" id="oS"><b>Stand</b><small>Faire entrer un pilote du stand</small></button>` : ''}
    <button class="op" id="oP"><b>Passer</b><small>${f.c.n === 43 ? 'Temps Mort : récupère des PV' : 'Ne rien faire'}</small></button></div>`;
  if (T && T.gate) { if (T.gate !== 'basic') $('#oB').disabled = true; if (T.gate !== 'ability') $('#oA').disabled = true; $('#oP').disabled = true; }
  $('#oB').onclick = () => { pend.mode = 'basic'; drawPanel(); if (T && T.gate === 'basic') coach({ el: '#r1', text: 'Touche un adversaire. Le chiffre ≈ indique les dégâts prévus : 10 + (Puissance − Défense) ÷ 5, jamais moins de 5. Astuce : la prochaine fois, touche directement l\'adversaire.', wait: 1 }); };
  $('#oA').onclick = () => {
    if (ab.tg === 'none') return done({ type: 'ability' });
    if ((ab.tg === 'ally' || ab.tg === 'ally+enemy') && B.abilityTargets(f).some(x => !nodes.has(x.uid) || !B.side[x.side].track.includes(x))) return allyPick(f, ab);
    pend.mode = 'ab'; drawPanel();
    if (T && T.gate === 'ability') coach({ el: ab.tg === 'enemy' ? '#r1' : '#r0', text: ab.tg === 'enemy' ? 'Touche l\'adversaire visé par la capacité.' : 'Touche l\'allié qui en profite.', wait: 1 });
  };
  const oN = $('#oN'); if (oN) oN.onclick = () => { const can = ab && !ab.passive && f.cd > 0 && !(ab.once && f.once.ab);
    pend.nitro = !pend.nitro ? (can ? 'reload' : 'turbo') : pend.nitro === 'reload' ? 'turbo' : pend.nitro === 'turbo' && can ? null : null; pend.mode = null; drawPanel(); };
  const oS = $('#oS'); if (oS) oS.onclick = () => benchPick(f);
  $('#oP').onclick = () => done({ type: 'pass' });
  reMark();
}
function allyPick(f, ab) {
  const list = B.abilityTargets(f); const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div style="display:grid;gap:14px;justify-items:center;text-align:center"><h2 style="color:var(--gold2)">${esc(f.c.ab)}</h2><p class="note">Choisis le coéquipier qui ${ab.tg === 'ally+enemy' ? 'attaque' : 'en profite'}.</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">${list.map(x => `<button class="cd" data-a="${x.uid}" style="width:150px"><img src="${img(x.c.n, 1)}" alt="${esc(x.c.name)}"><span class="qty">${x.hp} PV</span></button>`).join('')}</div><button class="btn ghost" id="cls">Annuler</button></div>`;
  document.body.appendChild(m); $('#cls', m).onclick = () => m.remove();
  m.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { m.remove(); const u = +b.dataset.a; coachOff();
    if (ab.tg === 'ally') return done({ type: 'ability', t: u, nitro: pend.nitro === 'reload' ? 'reload' : undefined });
    pend.t = u; pend.mode = 'ab2'; reMark(); $('.who').textContent = `Choisis l'adversaire que ${B.find(u).c.name} attaque`; });
}
function benchPick(f) {
  const S = B.side[0]; const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div style="display:grid;gap:14px;justify-items:center;text-align:center"><h2 style="color:var(--gold2)">Qui entre en piste ?</h2><p class="note">${esc(f.c.name)} rentre au stand (ses malus disparaissent). Le remplaçant jouera au prochain tour.</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">${S.bench.map((x, i) => x.ko ? '' : `<button class="cd" data-b="${i}" style="width:150px"><img src="${img(x.c.n, 1)}" alt="${esc(x.c.name)}"><span class="qty">${x.hp} PV</span></button>`).join('')}</div><button class="btn ghost" id="cls">Annuler</button></div>`;
  document.body.appendChild(m);
  $('#cls', m).onclick = () => m.remove();
  m.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { m.remove(); done({ type: 'swap', b: +b.dataset.b }); });
}
function reMark() {
  if (!pend) return; const { f } = pend; const ab = AB[f.c.n];
  let list = [], cls = 'tg', est = false;
  if (pend.mode === 'ab') { list = B.abilityTargets(f); cls = ab.tg === 'enemy' ? 'tg' : 'tga'; }
  else if (pend.mode === 'ab2') list = B.basicTargets(B.find(pend.t)).filter(x => x.side !== f.side);
  else if (B.canBasic(f) && !(T && T.gate === 'ability')) { list = B.basicTargets(f); est = true; }
  markTargets(list, cls, est);
}
function markTargets(list, cls, est) {
  nodes.forEach(el => { el.classList.remove('tg', 'tga'); el._pl.classList.remove('tg', 'tga'); const e = el.querySelector('.est'); if (e) e.remove(); });
  for (const t of list) { const el = nodes.get(t.uid); if (!el) continue; el.classList.add(cls); el._pl.classList.add(cls);
    if (est) { let d = Math.round(B.basicDmg(pend.f, t) * (pend.nitro === 'turbo' ? 2 : 1)); const x = document.createElement('div'); x.className = 'est' + (d >= t.hp ? ' kill' : ''); x.textContent = (d >= t.hp ? 'K.-O. ≈' + d : '≈' + d) + (B.adv(pend.f, t) ? ' ▲' : ''); el.querySelector('.spr').appendChild(x); } }
}
function onFtClick(e) {
  const el = e.currentTarget; const u = +el.dataset.u;
  if (pend && (el.classList.contains('tg') || el.classList.contains('tga'))) {
    const f = pend.f, ab = AB[f.c.n], nz = pend.nitro;
    if (!pend.mode || pend.mode === 'basic') return done({ type: 'basic', t: u, nitro: nz === 'turbo' ? 'turbo' : undefined });
    if (pend.mode === 'ab' && ab.tg === 'ally+enemy') { pend.t = u; pend.mode = 'ab2'; reMark(); $('.who').textContent = `Choisis l'adversaire que ${B.find(u).c.name} attaque`; return; }
    if (pend.mode === 'ab') return done({ type: 'ability', t: u, nitro: nz === 'reload' ? 'reload' : undefined });
    if (pend.mode === 'ab2') return done({ type: 'ability', t: pend.t, t2: u, nitro: nz === 'reload' ? 'reload' : undefined });
  }
  const f = B.find(u); if (f) fighterInfo(f);
}
function done(a) {
  if (pend && pend.nitro && !a.nitro && a.type === 'ability' && pend.nitro === 'reload') a.nitro = 'reload';
  const r = waitInput; waitInput = null; pend = null; $('#panel').innerHTML = ''; nodes.forEach(el => { el.classList.remove('tg', 'tga'); el._pl.classList.remove('tg', 'tga'); const x = el.querySelector('.est'); if (x) x.remove(); }); if (r) r(a);
}
function fighterInfo(f) {
  if (!f) return;
  const m = document.createElement('div'); m.className = 'modal';
  const sv = k => { const v = B.stat(f, k); return `<div><b style="color:${v > f.c[k] ? 'var(--good)' : v < f.c[k] ? 'var(--bad)' : 'inherit'}">${v}</b>${SN[k]}</div>`; };
  m.innerHTML = `<div class="box"><img src="${img(f.c.n, 1)}" alt="${esc(f.c.name)}" style="width:100%;border-radius:12px"><div class="info"><h2>${esc(f.c.name)}</h2><div class="sub">${f.hp} / ${B.maxHp} PV · ${f.side ? 'adversaire' : 'ton équipe'}</div>
    <div class="stats">${['P', 'V', 'D', 'I', 'M'].map(sv).join('')}</div><div class="abx"><b>${esc(f.c.ab)}</b><br>${esc(f.c.txt)}</div>
    <p class="note">${f.fx.filter(x => x.lbl).map(x => esc(x.lbl) + (x.delay ? ' (au prochain tour)' : x.t !== Infinity ? ` · ${x.t} tour${x.t > 1 ? 's' : ''}` : '')).join(' · ') || 'Aucun effet en cours.'}</p>
    <div class="acts"><button class="btn ghost" id="cls">Fermer</button></div></div></div>`;
  document.body.appendChild(m); m.onclick = e => { if (e.target === m || e.target.id === 'cls') m.remove(); };
}
function askReplace(slot) {
  return new Promise(res => {
    const S = B.side[0]; const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div style="display:grid;gap:14px;justify-items:center;text-align:center"><h2 style="color:var(--gold2)">Qui entre en piste ?</h2><p class="note">${esc(S.track[slot].c.name)} est K.-O. Choisis un pilote du stand.</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">${S.bench.map((f, i) => `<button class="cd" data-b="${i}" style="width:150px"><img src="${img(f.c.n, 1)}" alt="${esc(f.c.name)}"><span class="qty">${f.hp} PV</span></button>`).join('')}</div></div>`;
    document.body.appendChild(m);
    m.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { B.replace(0, slot, +b.dataset.b); m.remove(); render(); res(); });
  });
}
function showLog() {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div style="width:min(100%,640px)"><h2 style="color:var(--gold2)">Journal du combat</h2><div class="loglist">${B.log.map(x => `<div class="${x.k}">${esc(x.txt)}</div>`).join('')}</div><div class="acts"><button class="btn ghost" id="cls">Fermer</button></div></div>`;
  document.body.appendChild(m); const ll = $('.loglist', m); ll.scrollTop = ll.scrollHeight;
  m.onclick = e => { if (e.target === m || e.target.id === 'cls') m.remove(); };
}
function finish() {
  const w = B.winner; const ar = $('#arena'); if (!ar || ar.dataset.fin) return; ar.dataset.fin = 1;
  if (waitInput) done({ type: 'pass' });
  coachOff();
  const koFoe = B.side[1].all.filter(f => f.ko).length, koMine = B.side[0].all.filter(f => f.ko).length;
  const rew = []; let starsTxt = '';
  if (CTX.kind !== 'tuto') { track('fight'); track('ko', koFoe); }
  if (B.tuto) { const first = !st.tuto; st.tuto = 1; if (first) st.bonus++; rew.push(first ? 'Tutoriel terminé · +1 booster offert' : 'Tutoriel terminé'); }
  else if (CTX.kind === 'route') {
    st.route = st.route || {}; const key = CTX.king ? 'king' : rKey(CTX.r, CTX.s); const sg = CTX.king ? kingStage() : routeStages(CTX.r)[CTX.s];
    const stars = w === 0 ? 1 + (koMine === 0 ? 1 : 0) + (B.turn <= sg.turns ? 1 : 0) : 0;
    const old = st.route[key] || 0;
    st.rloss = st.rloss || {};
    if (w === 0) { st.stats.w++; track('win'); track('route'); delete st.rloss[key]; } else { st.stats.l++; st.rloss[key] = (st.rloss[key] || 0) + 1; if (st.rloss[key] === 3) rew.push('💡 Coup de pouce débloqué pour cette étape'); }
    if (stars > old) {
      if (!old) { const bo = CTX.king ? 5 : sg.boss ? 2 : CTX.s === 2 ? 1 : 0; if (bo) { st.bonus += bo; rew.push(`+${bo} booster${bo > 1 ? 's' : ''}`); } else { st.points += 20; rew.push('+20 points'); } }
      st.points += 10 * (stars - old); rew.push(`+${10 * (stars - old)} points d'étoiles`); st.route[key] = stars;
    }
    starsTxt = `<div class="bigstars">${[0, 1, 2].map(i => `<span class="${i < stars ? 'on' : ''}" style="--d:${i * 250}ms">★</span>`).join('')}</div>`;
    addXp(w === 0 ? 40 + stars * 10 : 15); rew.push(`+${w === 0 ? 40 + stars * 10 : 15} XP`);
  } else {
    const L = CTX.lvl || 'run';
    if (w === 0) { st.stats.w++; track('win'); if (L === 'balade') st.points += 10; else { st.bonus++; st.points += L === 'legende' ? 40 : 20; } rew.push(LVL[L].rew); }
    else if (w === 1) { st.stats.l++; st.points += 5; rew.push('+5 points'); }
    else { st.stats.d++; st.points += 10; rew.push('+10 points'); }
    const xp = w === 0 ? (L === 'legende' ? 60 : L === 'run' ? 40 : 20) : 15; addXp(xp); rew.push(`+${xp} XP`);
  }
  save(); hdr(); sfx(w === 0 ? 'win' : 'lose');
  const lastEnd = B.log.filter(x => x.k === 'end').map(x => x.txt).join(' ');
  const e = document.createElement('div'); e.className = 'end' + (w === 1 ? ' lose' : '');
  e.innerHTML = `<div style="display:grid;gap:14px;justify-items:center"><h2>${w === 0 ? 'Victoire !' : w === 1 ? 'Défaite' : 'Match nul'}</h2>${starsTxt}<p class="note">${esc(lastEnd)} · ${B.turn} tour${B.turn > 1 ? 's' : ''} · ${koFoe} K.-O. infligé${koFoe > 1 ? 's' : ''}</p>
    <p style="font-weight:800;color:var(--gold2);font-size:20px">${rew.map(esc).join(' · ')}</p>
    <div class="acts" style="justify-content:center">${B.tuto ? '<button class="btn" id="eT">Continuer la visite</button>' : `${st.bonus > 0 && w === 0 ? '<button class="btn" id="eP">Ouvrir un booster</button>' : ''}<button class="btn red" id="eR">${CTX.kind === 'route' ? (w === 0 ? 'Route des Clans' : 'Réessayer') : 'Rejouer'}</button><button class="btn ghost" id="eQ">Retour</button>`}</div></div>`;
  ar.appendChild(e);
  const out = v => { ar.remove(); B = null; route(v); };
  if (B.tuto) { $('#eT', e).onclick = () => { out('garage'); navTour(); }; return; }
  const ctx = CTX, team = B.side[0].all.map(f => f.c.n), fmt = B.fmt, opp = { cl: B.oppCl, team: B.side[1].all.map(f => f.c.n) };
  $('#eQ', e).onclick = () => out(ctx.kind === 'route' ? 'route' : 'combat');
  $('#eR', e).onclick = () => { if (ctx.kind === 'route' && w === 0) return out('route'); ar.remove(); B = null; startBattle(team, fmt, ctx.kind === 'route' ? opp : null, ctx); };
  const eP = $('#eP', e); if (eP) eP.onclick = () => { out('boosters'); openPack(); };
}

/* ---------- tutoriel interactif ---------- */
let T = null;
function coachOff() { document.querySelectorAll('.coach').forEach(x => x.remove()); document.querySelectorAll('.spot').forEach(x => x.classList.remove('spot')); }
function coach(o) {
  coachOff();
  const el = o.el ? (typeof o.el === 'string' ? $(o.el) : o.el) : null;
  if (el) el.classList.add('spot');
  const r = el ? el.getBoundingClientRect() : null;
  const top = o.pos ? o.pos === 'top' : (r ? r.top + r.height / 2 > innerHeight * 0.5 : false);
  const d = document.createElement('div'); d.className = 'coach ' + (top ? 'top' : 'bot'); d.setAttribute('role', 'status'); if (o.wait) d.style.pointerEvents = 'none';
  d.innerHTML = `<img src="img/m9.webp" alt=""><div><b>${esc(o.title || 'Gratzob')}</b><p>${esc(o.text)}</p>${o.wait ? '' : `<div class="cacts">${o.skip ? '<button class="btn ghost" data-k="skip">Passer le tutoriel</button>' : ''}<button class="btn" data-k="ok">${esc(o.btn || 'Suivant')}</button></div>`}</div>`;
  document.body.appendChild(d);
  if (o.wait) return Promise.resolve();
  return new Promise(res => d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { coachOff(); res(b.dataset.k); }));
}
function offerTuto() {
  coach({ title: 'Bienvenue au club !', text: 'Je te montre comment jouer avec une petite course d\'entraînement. Ça prend 3 minutes, et tu gagnes un booster à la fin.', btn: 'C\'est parti', skip: 1, pos: 'bot' })
    .then(k => { if (k === 'ok') startTuto(); });
}
function startTuto() {
  const team = autoRaceTeam(); if (team.length < 5) return toast('Il te faut 5 cartes.');
  const cl = byId[team[0]].cl % 5 + 1; const P = CARDS.filter(c => c.cl === cl).sort((a, b) => tot(a) - tot(b));
  startMatch(team, { cl, team: P.slice(0, 5).map(c => c.n), lv: 1 }, { kind: 'tuto', lvl: 'balade' });
}
function startTutoDuel() {
  const mine = playable().filter(c => c.cl && AB[c.n] && !AB[c.n].passive).sort((a, b) => rk(b.n) - rk(a.n) || tot(b) - tot(a));
  let team = mine.slice(0, 3).map(c => c.n);
  if (team.length < 3) team = team.concat(playable().filter(c => !team.includes(c.n)).map(c => c.n)).slice(0, 3);
  const myCl = byId[team[0]].cl, cl = myCl % 5 + 1;
  const foes = CARDS.filter(c => c.cl === cl && c.rar === 'Commune').map(c => c.n);
  startBattle(team, 'duel', { cl, team: foes }, { kind: 'tuto', arcade: true, lvl: 'balade' });
}
async function tutoStart() {
  await coach({ el: '#r1', title: 'Tes adversaires', text: 'En face, le pilote adverse, et ses 2 coéquipiers qui attendent au stand. Pour l\'entraînement, ils ne commencent qu\'avec 35 PV.' });
  await coach({ el: '#r0', title: 'Ton équipe', text: 'Au premier plan, ton pilote : c\'est un duel, 1 contre 1, comme dans Pokémon. Tes 2 autres pilotes attendent au stand. En Arcade, chacun a 50 PV : c\'est la barre verte. Un pilote à 0 PV est K.-O. Appui long sur un pilote : sa fiche complète.' });
}
async function tutoTurn(f) {
  T.n++;
  if (T.n === 1) {
    render(); await coach({ el: '#ord', title: 'L\'ordre de jeu', text: 'À chaque tour, tous les pilotes jouent une fois, du plus rapide au plus lent selon leur Vitesse. En cas d\'égalité, l\'Instinct départage. Ce bandeau montre qui joue ensuite.' });
    T.gate = 'basic';
    coach({ el: '#panel', pos: 'top', title: 'À toi !', text: `C'est au tour de ${f.c.name}, la carte dorée. Chaque pilote fait UNE action : attaque de base OU capacité spéciale. Commence par « Attaque de base ».`, wait: 1 });
    return;
  }
  if (!T.abDone && B.abilityState(f).ok && (AB[f.c.n].tg === 'enemy' || AB[f.c.n].tg === 'none')) {
    T.gate = 'ability'; T.abDone = 1;
    coach({ el: '#panel', pos: 'top', title: 'La capacité spéciale', text: `Le bouton doré, c'est la capacité de ${f.c.name} : ${f.c.ab}. Son texte est celui de la carte, et c'est lui qui fait foi. Utilise-la maintenant.`, wait: 1 });
    return;
  }
  T.gate = null;
  if (T.abDone && !T.free) { T.free = 1; await coach({ el: '#panel', title: 'À toi de jouer', text: 'Finis le combat comme tu veux. Le bouton Stand fait entrer un coéquipier, mais ça prend ton action. Le ▲ sur les dégâts prévus signale un avantage de clan : +25 % de dégâts. La jauge Nitro, une fois pleine, double une attaque ou recharge une capacité.' }); }
}
async function tutoAfter(f) {
  if (T.n === 1 && !T.after1) { T.after1 = 1; T.gate = null; render();
    await coach({ el: '#r1', title: 'Touché !', text: 'Les dégâts s\'affichent sur la carte et la barre de PV baisse. Chaque attaque de base peut aussi faire un coup critique (dégâts × 1,5) : plus l\'Instinct est haut, plus c\'est fréquent.' }); return; }
  if (T.abDone === 1) { T.abDone = 2; T.gate = null; render();
    await coach({ el: $(`.ft[data-u="${f.uid}"]`), title: 'La recharge', text: 'Après usage, la capacité doit se recharger selon la Maîtrise : 90 et plus = 1 tour d\'attente, 80 à 89 = 2 tours, 79 et moins = 3 tours. Le badge « Cap. » sur la carte te dit quand elle revient.' }); return; }
  if (T.n >= 4 && !T.abDone) T.abDone = 2;
}
async function tutoEvents() {
  if (T.ev === 'crit' && !T.seen.has('crit')) { T.seen.add('crit'); T.ev = null; await coach({ title: 'Coup critique !', text: 'Chance de critique = (Instinct − 60) ÷ 2 %. Un pilote à 90 d\'Instinct en fait un sur six à peu près.', pos: 'top' }); }
  if (T.fx && !T.seen.has('fx')) { T.seen.add('fx'); await coach({ title: 'Les effets en cours', text: 'Les pastilles sur les cartes montrent les effets actifs : en vert les bonus, en rouge les malus. « Pendant 2 tours » = le tour en cours et le suivant.', pos: 'top' }); }
  if (T.ko && !T.seen.has('ko')) { T.seen.add('ko'); await coach({ title: 'K.-O. !', text: 'Un pilote à 0 PV quitte la piste. En partie classique, un pilote de ton stand le remplace à la fin du tour. Tu gagnes quand les 5 pilotes adverses sont K.-O. ; après 20 tours, on compte les PV restants.', pos: 'top' }); }
}
function tutoAI(f) {
  const ts = B.basicTargets(f); if (!B.canBasic(f) || !ts.length) return { type: 'pass' };
  return { type: 'basic', t: ts.sort((a, b) => b.hp - a.hp)[0].uid };
}
async function navTour() {
  const nb = k => document.querySelector(`.nav [data-go="${k}"]`);
  await coach({ el: nb('boosters'), title: 'Les boosters', text: 'Un booster gratuit toutes les 12 heures (2 en stock au maximum), plus un à chaque victoire. Ton booster d\'entraînement t\'attend : ouvre-le !' });
  await coach({ el: nb('collection'), title: 'La collection', text: 'Les 106 cartes, rangées par clan. Les cartes qui te manquent sont assombries. Touche une carte pour la retourner et lire sa capacité.' });
  await coach({ el: '#hdrPts', title: 'Les points de garage', text: 'Recycle tes doublons en points, puis échange-les contre la carte précise qui te manque. The King et les cartes Hommage ne s\'obtiennent qu\'en booster.', pos: 'bot' });
  await coach({ el: nb('combat'), title: 'La Course', text: 'Lance des courses libres contre l\'ordinateur (commence en Balade), ou attaque la Route des Clans. Dans la collection, touche une carte pour la faire monter de niveau avec ses doublons. Bonne route, biker !', btn: 'Terminer' });
  route('boosters');
}

/* ---------- braises d'atelier (fond animé) ---------- */
(function embers() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); cv.id = 'embers'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
  const x = cv.getContext('2d'); let W = 0, H = 0, dpr = 1; const P = [];
  const size = () => { dpr = Math.min(1.5, devicePixelRatio || 1); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; };
  size(); addEventListener('resize', size);
  const spawn = (y) => ({ x: Math.random() * W, y: y ?? H + 10, vx: (Math.random() - .5) * .35 * dpr, vy: -(0.35 + Math.random() * 1.1) * dpr, r: (0.6 + Math.random() * 1.8) * dpr, life: 0, max: 380 + Math.random() * 420, ph: Math.random() * 6.28, hue: 22 + Math.random() * 26 });
  for (let i = 0; i < 46; i++) P.push(spawn(Math.random() * H));
  let last = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (document.hidden || t - last < 30) return; last = t;
    x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    for (const p of P) {
      p.life++; p.ph += .05; p.x += p.vx + Math.sin(p.ph) * .3 * dpr; p.y += p.vy;
      const a = Math.min(1, p.life / 40) * Math.max(0, 1 - p.life / p.max) * (.55 + .45 * Math.sin(p.ph * 3));
      if (a <= 0 || p.y < -20) { Object.assign(p, spawn()); continue; }
      const g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
      g.addColorStop(0, `hsla(${p.hue},100%,70%,${a})`); g.addColorStop(.25, `hsla(${p.hue},100%,55%,${a * .45})`); g.addColorStop(1, 'hsla(20,100%,50%,0)');
      x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, p.r * 5, 0, 6.283); x.fill();
    }
  }
  requestAnimationFrame(frame);
})();

/* ---------- repères de défilement ---------- */
(function scrollCues() {
  const prog = document.createElement('div'); prog.className = 'sprog'; prog.innerHTML = '<i></i>';
  const fade = document.createElement('div'); fade.className = 'sfade';
  const hint = document.createElement('button'); hint.className = 'shint'; hint.type = 'button';
  hint.innerHTML = '<span>Fais défiler</span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>';
  const up = document.createElement('button'); up.className = 'stop'; up.type = 'button'; up.setAttribute('aria-label', 'Revenir en haut');
  up.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="m6 15 6-6 6 6"/></svg>';
  document.body.append(fade, hint, up); (document.querySelector('.top') || document.body).appendChild(prog);
  hint.onclick = () => scrollBy({ top: innerHeight * .7, behavior: 'smooth' });
  up.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
  let raf = 0;
  const upd = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - innerHeight, y = scrollY;
    const scene = document.querySelector('.scene,.modal,.duel3d,.rscene');
    const more = max > 40 && y < max - 30 && !scene;
    prog.firstChild.style.width = max > 0 ? Math.min(100, y / max * 100) + '%' : '0';
    prog.classList.toggle('on', max > 40 && !scene);
    fade.classList.toggle('on', more);
    hint.classList.toggle('on', more && y < 120);
    up.classList.toggle('on', y > innerHeight * .9 && !scene);
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(upd); };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
  new MutationObserver(req).observe(document.body, { childList: true, subtree: true });
  window.scrollCue = req;
})();

/* ---------- vidéo d'intro à chaque ouverture ---------- */
(function intro() {
  const box = document.getElementById('intro'); if (!box) return;
  const v = document.getElementById('introV'), start = document.getElementById('iStart'), skip = document.getElementById('iSkip');
  let done = false;
  const finish = () => { if (done) return; done = true; box.classList.add('out'); try { v.pause(); } catch (e) {} setTimeout(() => { box.remove(); }, 650); };
  const go = () => {
    if (start.hidden) return; start.hidden = true; start.style.display = 'none';
    try { if (typeof ac === 'function') ac(); } catch (e) {}
    v.muted = false; v.currentTime = 0;
    const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(finish); });
    setTimeout(() => { skip.hidden = false; }, 800);
  };
  start.addEventListener('click', go); start.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  skip.addEventListener('click', e => { e.stopPropagation(); finish(); });
  v.addEventListener('ended', finish); v.addEventListener('error', () => { if (start.hidden) finish(); });
})();

/* ===== MODE DRAG : ligne droite 400 m / 1000 m, départ et passages de vitesse au bon moment ===== */
const DRAGEV = {
  d400: { id: 'd400', nm: 'Drag 400 m', w: { P: 0.45, V: 0.35, I: 0.1, M: 0.1 }, sf: 'Ligne droite', base: 10, sc: 'strip', pth: 'straight', ic: ['sec', 'bitume'], drag: 400 },
  d1000: { id: 'd1000', nm: 'Drag 1000 m', w: { V: 0.5, P: 0.3, I: 0.1, M: 0.1 }, sf: 'Ligne droite', base: 21, sc: 'strip', pth: 'straight', ic: ['sec', 'bitume'], drag: 1000 },
};
const DGEARS = { sp: 6, ro: 6, co: 6, sm: 6, dr: 6, to: 5, tr: 5, cr: 5, vi: 5, sk: 4, mm: 4, cu: 5, sc: 3, el: 3 };
const DAI = { balade: { rt: [0.32, 0.12], sh: [0.78, 0.1], late: 0.35 }, run: { rt: [0.22, 0.06], sh: [0.88, 0.05], late: 0.15 }, legende: { rt: [0.15, 0.03], sh: [0.92, 0.025], late: 0.05 } };
/* modèle physique d'une moto, à partir des statistiques imprimées (plus les réglages de l'Atelier) */
function dragCar(x) {
  const t = (ENG[x.n] || {}).t || 'ro', nG = DGEARS[t] || 5;
  const vmax = (175 + (x.V - 60) * 2.6 + (x.P - 60) * 0.6) / 3.6, a0 = 7 + (x.P - 60) * 0.09;
  const gtop = Array.from({ length: nG }, (_, g) => vmax * Math.pow((g + 1) / nG, 0.72));
  const zone = Math.min(0.2, 0.08 + Math.max(0, x.M - 60) * 0.002), win = 0.2 + Math.max(0, x.I - 80) * 0.002 + Math.max(0, 80 - x.I) * -0.002;
  return { x, nG, vmax, a0, gtop, z1: 0.975, z0: 0.975 - zone, win: Math.max(0.12, win), grip: 0.8 + Math.max(0, x.D - 60) * 0.006, type: t };
}
/* état de course d'une moto, avancé pas à pas */
function dragState(car) { return { car, d: 0, v: 0, g: 0, rpm: 0.12, t: 0, go: false, sh: 0, lim: 0, boost: 0, fin: 0, launch: 1 }; }
function dragStep(s, dt) {
  const c = s.car; if (s.fin) return; s.t += dt;
  if (!s.go) { s.rpm = 0.12 + Math.max(0, Math.sin(s.t * 9)) * 0.05; return; }
  const top = c.gtop[s.g]; s.rpm = Math.min(1.02, Math.max(0.12, s.v / top));
  let a = 0;
  if (s.sh > 0) { s.sh -= dt; a = -0.4; }
  else if (s.rpm >= 1) { s.lim += dt; a = -0.2; }
  else { const x = s.rpm, eff = 0.62 + 0.38 * Math.sin(Math.PI * Math.min(1, x * 0.95 + 0.05)); const gm = 1 - 0.5 * (s.g / c.nG); const aero = Math.max(0, 1 - Math.pow(s.v / c.vmax, 2));
    a = c.a0 * eff * gm * aero * (s.d < 30 ? c.grip * s.launch : 1) * (1 + s.boost); }
  if (s.boost > 0) s.boost = Math.max(0, s.boost - dt * 0.6);
  s.v = Math.max(0, s.v + a * dt); s.d += s.v * dt;
}
function dragShift(s) { // renvoie la qualité du passage
  const c = s.car; if (s.g >= c.nG - 1 || s.sh > 0 || !s.go) return null;
  const x = s.rpm; let q;
  if (x >= c.z0 && x <= c.z1 + 0.03) { q = 'parfait'; s.sh = 0.07; s.boost = 0.12; }
  else if (x > c.z1 + 0.03) { q = 'tard'; s.sh = 0.12; }
  else if (x >= c.z0 - 0.12) { q = 'tôt'; s.sh = 0.12; }
  else { q = 'trop tôt'; s.sh = 0.16; }
  s.g++; s.lim = 0; return q;
}
/* pilote automatique (ordinateur, fantôme) */
function dragAuto(s, prof, rng) {
  const c = s.car; if (!s.go || s.fin || s.g >= c.nG - 1 || s.sh > 0) return;
  if (s.tgt === undefined) s.tgt = Math.min(1.02, prof.sh[0] + (rng() - 0.5) * 2 * prof.sh[1]);
  if (s.rpm >= s.tgt || (s.rpm >= 1 && s.lim > prof.late)) { dragShift(s); s.tgt = undefined; }
}
const gauss = (rng, m, sd) => m + (rng() + rng() + rng() - 1.5) * sd * 1.15;
/* simulation complète d'une moto automatique : renvoie son temps */
function dragSimTime(car, L, prof, seed) {
  const rng = mulberry(seed), s = dragState(car), rt = Math.max(0.08, gauss(rng, prof.rt[0], prof.rt[1])); s.go = true; s.launch = rt < car.win ? 1.12 : 1;
  const dt = 1 / 120; while (s.d < L && s.t < 90) { dragAuto(s, prof, rng); dragStep(s, dt); } return s.t + rt;
}
/* rendu : vue de côté, deux couloirs, parallaxe */
function dragBg(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const hz = H * 0.52;
  const sky = g.createLinearGradient(0, 0, 0, hz + 1); sky.addColorStop(0, '#1d2550'); sky.addColorStop(0.55, '#c9603a'); sky.addColorStop(1, '#ffb35a'); g.fillStyle = sky; g.fillRect(0, 0, W, hz);
  const sun = g.createRadialGradient(W * 0.72, hz - 20, 10, W * 0.72, hz - 20, W * 0.4); sun.addColorStop(0, '#fff3c4'); sun.addColorStop(0.25, '#ffcf7a88'); sun.addColorStop(1, '#ffcf7a00'); g.fillStyle = sun; g.fillRect(0, 0, W, hz);
  return c;
}
function dragCrowd(W, h) {
  const c = document.createElement('canvas'); c.width = W; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#2a1a14'; g.fillRect(0, 0, W, h);
  for (let i = 0; i < W * 1.4; i++) { g.fillStyle = ['#e8c07a', '#c84a3a', '#3a6ec8', '#f0e6d0', '#2b2b2b', '#f2b632'][i % 6]; g.beginPath(); g.arc(Math.random() * W, 6 + Math.random() * (h - 18), 2.4 + Math.random() * 2, 0, 7); g.fill(); }
  g.fillStyle = '#14100c'; g.fillRect(0, h - 10, W, 10);
  for (let x = 30; x < W; x += 220) { g.fillStyle = '#b5121b'; g.fillRect(x, 4, 96, 20); g.fillStyle = '#fff'; g.font = 'bold 13px Georgia'; g.fillText('BIKER DOGZ', x + 6, 19); }
  return c;
}
function dragSprite(n) { return new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = sideImg(n); }); }
const SHQ = { parfait: ['PASSAGE PARFAIT !', '#7dff9a'], 'tôt': ['Un peu tôt', '#ffd76a'], 'trop tôt': ['Trop tôt !', '#ff8f8f'], tard: ['Rupteur !', '#ff8f8f'] };
function gaugeArc(cx, cy, r, a0, a1) { const p = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)], [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; }
/* une manche de drag. opt : { me, op, ev, idx, sc, mode: 'live'|'solo'|'replay', prof, ghost: temps, times: [ta,tb] } */
function dragRun(opt) {
  return new Promise(async done => {
    const ev = opt.ev, L = ev.drag, A = dragCar(opt.me), B = opt.op ? dragCar(opt.op) : null, live = opt.mode !== 'replay';
    const rng = mulberry((Date.now() & 0xffff) + opt.idx * 977);
    const prof = opt.prof || DAI.run;
    // l'adversaire : simulé à part, puis rejoué à l'échelle de son temps (fantôme, ordinateur ou rediffusion)
    let tOp = null, tMeFixed = null;
    if (opt.mode === 'live' && B) tOp = opt.opT || dragSimTime(B, L, prof, (rng() * 1e9) | 0);
    const DST = { rt: null, ps: false, fs: false, sh: [] };
    if (opt.mode === 'solo' && opt.ghost) tOp = opt.ghost;
    if (opt.mode === 'replay') { tMeFixed = opt.times[0]; tOp = opt.times[1]; }
    const traceOf = (car, T) => { const s = dragState(car), r2 = mulberry(4242), pts = []; s.go = true; const dt = 1 / 60; while (s.d < L && s.t < 90) { dragAuto(s, DAI.legende, r2); dragStep(s, dt); pts.push([s.t, s.d, s.v, s.g, s.rpm]); } const k = T / s.t; return pts.map(p => [p[0] * k, p[1], p[2] / k, p[3], p[4]]); };
    let ABD = null;
    if (opt.mode === 'live' && B && tOp && abOn()) { const tm = [tOp, tOp]; const lg = RACE.abAll([opt.me, opt.op], tm, RACE.abState(), ev.id || 'drag'); ABD = { dMe: tm[0] - tOp, log: lg.map(o => Object.assign({ shown: 0 }, o)) }; tOp = tm[1]; }
    const trB = tOp && (B || opt.mode === 'solo') ? traceOf(B || A, tOp) : null, trA = tMeFixed ? traceOf(A, tMeFixed) : null;
    const at = (tr, t) => { if (!tr || t <= 0) return [0, 0, 0, 0.12]; let lo = 0, hi = tr.length - 1; if (t >= tr[hi][0]) return [L, tr[hi][2], tr[hi][3], 0.3]; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tr[m][0] < t) lo = m; else hi = m; } return [tr[lo][1], tr[lo][2], tr[lo][3], tr[lo][4]]; };
    const ar = $('#arena') || document.body;
    const d = document.createElement('div'); d.className = 'drag'; d.innerHTML = `
      <div class="dgtop"><div><small>${esc(ev.nm)}${opt.mode === 'solo' ? ' · contre la montre' : ''}</small><b>${opt.lab ? esc(opt.lab) : `Manche ${opt.idx + 1} / 5`}</b></div>${opt.lab ? '' : `<div class="dgsc">Toi <b>${opt.sc[0]}</b> – <b>${opt.sc[1]}</b></div>`}</div>
      <div class="dgdist"><small id="dgD">0 m / ${L} m</small><div class="tr"></div><span class="dgdot me" style="background-image:url(${img(opt.me.n)})"></span>${B || opt.ghost ? `<span class="dgdot dgop" style="background-image:url(${img((opt.op || opt.me).n)})"></span>` : ''}<span class="fl">🏁</span></div>
      <canvas class="dgcv"></canvas>
      <div class="dgtree" id="dgT"><i></i><i></i><i></i><i class="gr"></i></div>
      <div class="dgmsg" id="dgM"></div>
      <div class="dghud">
        <div class="dgrow"><div class="me"><img src="${img(opt.me.n)}" alt=""><div><b>${esc(opt.me.c.name)}</b><span>${A.nG} rapports${opt.me.lv > 1 ? ' · ★' + opt.me.lv : ''}</span></div></div>
          ${B ? `<div class="op"><div><b>${esc(opt.op.c.name)}</b><span id="dgOt">${opt.op.lv > 1 ? '★' + opt.op.lv : ''}</span></div><img src="${img(opt.op.n)}" alt=""></div>` : opt.ghost ? `<div class="op"><div><b>Temps à battre</b><span>${fmtT(opt.ghost)}</span></div></div>` : ''}</div>
        <div class="dgg"><svg viewBox="0 0 120 110" id="dgTach"></svg><svg viewBox="0 0 160 140" id="dgSpd"></svg><div class="dgear"><b id="dgG">N</b><small>RAPPORT / ${A.nG}</small></div></div>
        <button class="dgbtn" id="dgB" ${live ? '' : 'disabled'}>${live ? 'DÉPART<small>Touche au feu vert</small>' : 'REDIFFUSION'}</button>
        <div class="dgfoot" id="dgF">${live ? `Zone verte : ${Math.round(A.z0 * 100)} à ${Math.round(A.z1 * 100)} % du régime · fenêtre de départ ${Math.round(A.win * 1000)} ms` : 'Les courses de chacun, rejouées côte à côte'}</div>
      </div>`;
    ar.appendChild(d);
    const cv = d.querySelector('.dgcv'), g = cv.getContext('2d'); let W = 0, H = 0, DPR = Math.min(2, devicePixelRatio || 1);
    const fit = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0); bg = dragBg(W, H); crowd = dragCrowd(Math.ceil(W) + 240, 70); };
    let bg, crowd; fit();
    const [sA, sB] = await Promise.all([dragSprite(opt.me.n), dragSprite((opt.op || opt.me).n)]);
    // jauges
    const D = Math.PI / 180, ta0 = 150 * D, ta1 = 390 * D, tv = t => ta0 + (ta1 - ta0) * t, sa0 = 135 * D, sa1 = 405 * D, sv = t => sa0 + (sa1 - sa0) * t;
    const tach = d.querySelector('#dgTach'), spdG = d.querySelector('#dgSpd'), vmaxK = Math.max(200, Math.ceil(A.vmax * 3.6 / 40) * 40 + 40);
    tach.innerHTML = `<path d="${gaugeArc(60, 62, 46, ta0, ta1)}" stroke="#ffffff22" stroke-width="10" fill="none"/><path d="${gaugeArc(60, 62, 46, tv(A.z0 * 0.92), tv(A.z1 * 0.92))}" stroke="#3fff6a" stroke-width="10" fill="none"/><path d="${gaugeArc(60, 62, 46, tv(0.92), ta1)}" stroke="#e33" stroke-width="10" fill="none"/>`
      + Array.from({ length: 13 }, (_, i) => { const a = tv(i / 12), c = Math.cos(a), s = Math.sin(a); return `<line x1="${60 + c * 35}" y1="${62 + s * 35}" x2="${60 + c * 40}" y2="${62 + s * 40}" stroke="#fff" stroke-width="${i % 2 ? 1 : 2}"/>`; }).join('')
      + `<line id="tN" x1="60" y1="62" x2="60" y2="20" stroke="#ffd23a" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="62" r="5" fill="#ffd23a"/><text x="60" y="92" fill="#fff" font-size="10" text-anchor="middle" font-weight="800">tr/min</text>`;
    spdG.innerHTML = `<circle cx="80" cy="78" r="72" fill="#120d09" stroke="#f2b632" stroke-width="2"/><path d="${gaugeArc(80, 78, 64, sa0, sa1)}" stroke="#ffffff1c" stroke-width="9" fill="none"/><path id="sArc" d="" stroke="#f2b632" stroke-width="9" fill="none" stroke-linecap="round"/>`
      + Array.from({ length: 9 }, (_, i) => { const a = sv(i / 8), c = Math.cos(a), s = Math.sin(a); return `<line x1="${80 + c * 52}" y1="${78 + s * 52}" x2="${80 + c * 44}" y2="${78 + s * 44}" stroke="#fff" stroke-width="2"/>${i > 0 && i < 8 && i % 2 === 0 ? `<text x="${80 + c * 34}" y="${78 + s * 34 + 4}" fill="#d8cbb4" font-size="10" text-anchor="middle">${Math.round(vmaxK * i / 8)}</text>` : ''}`; }).join('')
      + `<line id="sN" x1="80" y1="78" x2="80" y2="22" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="80" cy="78" r="6" fill="#f2b632"/><text id="sV" x="80" y="112" fill="#fff" font-size="32" font-weight="900" text-anchor="middle">0</text><text x="80" y="126" fill="#f6dc8c" font-size="10" text-anchor="middle" font-weight="700">km/h</text>`;
    const tN = tach.querySelector('#tN'), sN = spdG.querySelector('#sN'), sV = spdG.querySelector('#sV'), sArc = spdG.querySelector('#sArc'), gEl = d.querySelector('#dgG');
    const setGauges = (rpm, v, gear) => { const a = tv(Math.min(1.02, rpm) * 0.92); tN.setAttribute('x2', 60 + Math.cos(a) * 42); tN.setAttribute('y2', 62 + Math.sin(a) * 42);
      const kmh = v * 3.6, f = Math.min(1, kmh / vmaxK), b = sv(f); sN.setAttribute('x2', 80 + Math.cos(b) * 56); sN.setAttribute('y2', 78 + Math.sin(b) * 56); sV.textContent = Math.round(kmh); sArc.setAttribute('d', f > 0.01 ? gaugeArc(80, 78, 64, sa0, b) : ''); gEl.textContent = gear; };
    const msgEl = d.querySelector('#dgM'); let msgT = 0; const msg = (t, col, sub) => { msgEl.innerHTML = `${t}${sub ? `<small>${sub}</small>` : ''}`; msgEl.style.color = col; msgEl.classList.remove('on'); void msgEl.offsetWidth; msgEl.classList.add('on'); msgT = performance.now(); };
    // état
    const fx = { punch: 0, bf: 0, flash: 0, smoke: [] };
    const sMe = dragState(A); let phase = 'lights', tGreen = 0, tStart = 0, rt = 0, falseSt = 0, finMe = 0, finOp = 0, cam = 0, last = performance.now(), off = 0;
    const tree = d.querySelectorAll('#dgT i'), btn = d.querySelector('#dgB');
    if (live) engineStart({ a: opt.me, b: B ? opt.op : opt.me }); else engineStart({ a: opt.me, b: B ? opt.op : opt.me });
    const lights = async () => { for (let i = 0; i < 3; i++) { await sleep(520); tree[i].classList.add('am'); sfx('tap'); } await sleep(700 + Math.random() * 1500); tree.forEach(x => x.classList.remove('am')); tree[3].classList.add('on'); tGreen = performance.now(); phase = 'race';
      if (!live) { sMe.go = true; return; } if (falseSt) return; btn.innerHTML = 'DÉPART !<small>Maintenant !</small>'; setTimeout(() => { if (!sMe.go) { sMe.go = true; sMe.t = 0; rt = (performance.now() - tGreen) / 1000; msg('Départ en retard', '#ffd76a', `+${rt.toFixed(2).replace('.', ',')} s`); setBtn(); } }, 1200); };
    const setBtn = () => { btn.innerHTML = sMe.g >= A.nG - 1 ? 'DERNIER RAPPORT<small>Plein gaz jusqu\'à la ligne !</small>' : 'PASSER LA VITESSE ▲<small>Quand l\'aiguille est dans le vert</small>'; btn.classList.toggle('top', sMe.g >= A.nG - 1); };
    const press = () => { if (!live || finMe) return;
      if (phase === 'lights') { if (!falseSt) { falseSt = 1; msg('FAUX DÉPART', '#ff8f8f', '+0,5 s de pénalité'); sfx('lose'); btn.innerHTML = 'ATTENDS…<small>Pénalité</small>'; } return; }
      if (!sMe.go) { sMe.go = true; sMe.t = 0; rt = (performance.now() - tGreen) / 1000; if (falseSt) rt += 0.5; DST.rt = rt; DST.fs = !!falseSt; DST.ps = !falseSt && rt <= A.win;
        if (!falseSt && rt <= A.win) { sMe.launch = 1.12; fx.punch = 0.8; fx.flash = 0.25; msg('DÉPART PARFAIT !', '#7dff9a', `réaction ${Math.round(rt * 1000)} ms`); sfx('nitro'); } else if (!falseSt) msg(rt < 0.45 ? 'Bon départ' : 'Départ lent', rt < 0.45 ? '#fff' : '#ffd76a', `réaction ${Math.round(rt * 1000)} ms`);
        setBtn(); return; }
      const q = dragShift(sMe); if (q) { DST.sh.push(q); const [t, c] = SHQ[q]; msg(t, c, `${sMe.g + 1}e rapport`); fx.punch = q === 'parfait' ? 1 : 0.55; fx.bf = 1; fx.flash = q === 'parfait' ? 0.3 : 0.12; pop(); sfx(q === 'parfait' ? 'rev' : 'swish'); if (navigator.vibrate) try { navigator.vibrate(q === 'parfait' ? 25 : 60); } catch (e) {} setBtn(); } };
    btn.onpointerdown = e => { e.preventDefault(); press(); };
    const key = e => { if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); press(); } }; addEventListener('keydown', key);
    lights();
    const TS = 1.45; let tSim = 0, slow = 0;
    const pop = () => { if (sndOn() && ac()) try { noise(0.09, 0.5, 1600, 180); noise(0.06, 0.35, 900, 120, 0.07); } catch (e) {} };
    let wind = null; const windOn = () => { if (wind || !sndOn() || !ac() || !NB) return; try { const s = AC.createBufferSource(), bp = AC.createBiquadFilter(), gn = AC.createGain(); s.buffer = NB; s.loop = true; bp.type = 'bandpass'; bp.Q.value = 0.6; bp.frequency.value = 500; gn.gain.value = 0; s.connect(bp).connect(gn).connect(MG); s.start(); wind = { s, bp, gn }; } catch (e) {} };
    const windSet = sp => { if (!wind) return; try { const t = AC.currentTime; wind.gn.gain.setTargetAtTime(0.02 + sp * 0.22, t, 0.1); wind.bp.frequency.setTargetAtTime(400 + sp * 2200, t, 0.1); } catch (e) {} };
    const windOff = () => { if (!wind) return; try { wind.gn.gain.setTargetAtTime(0, AC.currentTime, 0.1); const w = wind; setTimeout(() => { try { w.s.stop(); } catch (e) {} }, 400); } catch (e) {} wind = null; };
    const poles = Array.from({ length: 40 }, (_, i) => ({ m: i * 13 + 6, k: i % 3 }));
    const draw = (meD, meV, opD, dt) => {
      const sp = Math.min(1, meV / 75), pxm = Math.max(9, W / 26); cam += (meD - cam) * Math.min(1, dt * 14);
      fx.punch = Math.max(0, fx.punch - dt * 3.2); fx.flash = Math.max(0, fx.flash - dt * 2.5); fx.bf = Math.max(0, fx.bf - dt * 6);
      const hz = H * 0.46, laneF = H * 0.97, laneB = H * 0.72, zoom = 1 - sp * 0.1 + fx.punch * 0.045, sh = (sp * sp * 3.2 + (sMe.rpm >= 1 && live ? 2.5 : 0) + fx.punch * 3) * (RM ? 0 : 1);
      g.save(); g.translate(W / 2 + (Math.random() - 0.5) * sh, H * 0.7 + (Math.random() - 0.5) * sh); g.rotate(-sp * 0.012); g.scale(zoom, zoom); g.translate(-W / 2, -H * 0.7);
      g.drawImage(bg, -W * 0.1, -H * 0.1, W * 1.2, H * 1.2);
      // tribunes, étirées par la vitesse
      const cw = crowd.width; off = (cam * pxm * 0.3) % (cw - W - 40);
      for (let k = 0; k < (sp > 0.25 ? 4 : 1); k++) { g.globalAlpha = k ? 0.22 : 1; g.drawImage(crowd, -off - 20 - k * sp * 26, hz - 60, cw + 40, 70); } g.globalAlpha = 1;
      // piste et coutures du bitume
      const tr = g.createLinearGradient(0, hz, 0, H * 1.1); tr.addColorStop(0, '#2b2b2e'); tr.addColorStop(1, '#151517'); g.fillStyle = tr; g.fillRect(-W * 0.1, hz + 10, W * 1.2, H);
      g.fillStyle = '#d9d4c8'; g.fillRect(-W * 0.1, hz + 8, W * 1.2, 4); g.fillStyle = '#9a9a9a'; g.fillRect(-W * 0.1, laneB + (laneF - laneB) * 0.42, W * 1.2, 5);
      const x0 = W * 0.42 + fx.punch * W * 0.07; g.font = 'bold 13px system-ui';
      for (let m = 0; m <= L; m += 5) { const x = x0 + (m - cam) * pxm; if (x < -60 || x > W + 60) continue; g.fillStyle = m % 50 === 0 ? (m === 0 ? '#fff' : '#ffffff66') : '#ffffff10'; g.fillRect(x, hz + 12, m % 50 === 0 ? 3 : 2 + sp * 30, H); if (m % 50 === 0 && m > 0 && m < L) { g.fillStyle = '#ffffffbb'; g.fillText(m + ' m', x + 5, hz + 28); } }
      const xf = x0 + (L - cam) * pxm; if (xf < W + 80) { for (let y = hz + 12; y < H * 1.1; y += 12) for (let k = 0; k < 3; k++) { g.fillStyle = ((y / 12 | 0) + k) % 2 ? '#fff' : '#111'; g.fillRect(xf + k * 10, y, 10, 12); } }
      // plots au bord du couloir du fond
      for (let m = 4; m < L + 40; m += 8) { const x = x0 + (m - cam) * pxm; if (x < -30 || x > W + 30) continue; g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(x, hz + 22); g.lineTo(x + 7, hz + 22); g.lineTo(x + 3.5, hz + 8); g.fill(); }
      // traînées de vent et débris
      for (let i = 0; i < 34; i++) { const y = hz + 16 + ((i * 53) % (H - hz - 10)), x = ((i * 137 - cam * pxm * 1.8) % (W + 400) + W + 400) % (W + 400) - 200; g.strokeStyle = `rgba(255,255,255,${0.04 + sp * 0.22})`; g.lineWidth = 1 + (i % 3); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + sp * 260, y); g.stroke(); }
      if (sp > 0.2) for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(200,190,170,${0.3 * sp})`; g.fillRect(Math.random() * W, laneB + Math.random() * (H - laneB), 2 + sp * 18, 2); }
      const rider = (im, xpos, yb, h, v, ghost, mine) => { if (!im) return; const w = h * im.width / im.height, x = Math.max(-w * 0.3, Math.min(W - w * 0.7, xpos - w * 0.5)), vib = mine && v > 1 ? (Math.random() - 0.5) * (1 + sp * 2.5) : 0;
        if (v > 3) { for (let k = 4; k > 0; k--) { g.globalAlpha = 0.07 * k * Math.min(1, v / 35) * (ghost ? 0.5 : 1); g.drawImage(im, x - k * 16 * Math.min(1, v / 45), yb - h + vib, w, h); } }
        g.globalAlpha = ghost ? 0.55 : 1; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x + w * 0.5, yb - 3, w * 0.45, 7, 0, 0, 7); g.fill();
        const wh = mine && sMe.go && sMe.d < 25 && sMe.launch > 1 ? -0.13 * (1 - sMe.d / 25) : mine && sMe.go && sMe.d < 12 ? -0.05 : 0;
        g.save(); g.translate(x + w * 0.85, yb + vib); g.rotate(wh); g.drawImage(im, -w * 0.85, -h, w, h); g.restore(); g.globalAlpha = 1;
        if (mine && fx.bf > 0) { const fx0 = x + w * 0.02, fy = yb - h * 0.3; const fl = g.createRadialGradient(fx0, fy, 2, fx0, fy, 46 * fx.bf + 10); fl.addColorStop(0, '#fff6c8'); fl.addColorStop(0.3, '#ff9a2a'); fl.addColorStop(1, '#ff3a0000'); g.fillStyle = fl; g.beginPath(); g.ellipse(fx0 - 20, fy, 60 * fx.bf + 10, 18 * fx.bf + 5, 0, 0, 7); g.fill(); }
        else if (v > 8 && !ghost) { const fl = g.createRadialGradient(x + w * 0.05, yb - h * 0.25, 2, x + w * 0.05, yb - h * 0.25, 44); fl.addColorStop(0, '#bfe8ff'); fl.addColorStop(0.35, '#4aa3ffaa'); fl.addColorStop(1, '#4aa3ff00'); g.fillStyle = fl; g.fillRect(x - 56, yb - h * 0.25 - 36, 100, 72); }
        if (mine) { // fumée de burnout pendant les feux et au départ
          if ((phase === 'lights' && live) || (sMe.go && sMe.d < 30)) for (let k = 0; k < 2; k++) fx.smoke.push({ x: x + w * 0.12, y: yb - 10, r: 10, a: 0.55, vx: -40 - Math.random() * 60 - v * 20, vy: -10 - Math.random() * 20 });
          fx.smoke = fx.smoke.filter(s => (s.a -= dt * 0.7) > 0); for (const s of fx.smoke) { s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 60; g.fillStyle = `rgba(225,220,210,${s.a})`; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); } } };
      if (trB) { const xo = x0 + (opD - cam) * pxm; rider(sB, xo, laneB, H * 0.3, opV, opt.mode === 'solo', false); }
      rider(sA, x0 + (meD - cam) * pxm, laneF, H * 0.42, meV, false, true);
      // poteaux au premier plan, qui passent en flash
      for (const p of poles) { const x = x0 + (p.m - cam) * pxm * 1.9; if (x < -60 || x > W + 60) continue; const pw = 16 + sp * 40; const gr = g.createLinearGradient(x, 0, x + pw, 0); gr.addColorStop(0, '#0000'); gr.addColorStop(0.5, p.k ? '#1a1410ee' : '#b5121bdd'); gr.addColorStop(1, '#0000'); g.fillStyle = gr; g.fillRect(x, -H * 0.1, pw, H * 1.2); }
      g.restore();
      // effet tunnel et éclair
      if (sp > 0.15) { const vg = g.createRadialGradient(W / 2, H * 0.6, Math.min(W, H) * (0.55 - sp * 0.2), W / 2, H * 0.6, Math.max(W, H) * 0.75); vg.addColorStop(0, '#0000'); vg.addColorStop(1, `rgba(0,0,0,${0.15 + sp * 0.45})`); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
      if (fx.flash > 0) { g.fillStyle = `rgba(255,255,255,${fx.flash})`; g.fillRect(0, 0, W, H); }
      if (slow) { g.fillStyle = '#000a'; g.fillRect(0, H * 0.06, W, 34); g.fillStyle = '#f6dc8c'; g.font = 'bold 20px Georgia'; g.textAlign = 'center'; g.fillText('PHOTO FINISH', W / 2, H * 0.06 + 24); g.textAlign = 'left'; }
      d.classList.toggle('redl', live && sMe.rpm >= 1 && sMe.go && !finMe);
      sV.setAttribute('transform', meV * 3.6 > 160 && !RM ? `translate(${((Math.random() - 0.5) * sp * 2.4).toFixed(1)} ${((Math.random() - 0.5) * sp * 2.4).toFixed(1)})` : '');
    };
    let opV = 0;
    const loop = now => {
      const rdt = Math.min(0.05, (now - last) / 1000); last = now;
      const ts = TS * (slow ? 0.3 : 1), dt = rdt * ts; if (phase === 'race') tSim += dt;
      // moi
      let meD, meV, meG, meR;
      if (live) { if (phase === 'race' && sMe.go && !finMe) { for (let k = 0; k < 4; k++) dragStep(sMe, dt / 4); if (sMe.d >= L) { finMe = Math.max(1, sMe.t + rt + (ABD ? ABD.dMe : 0)); sMe.fin = 1; } } else if (!sMe.go) dragStep(sMe, rdt);
        meD = Math.min(L, sMe.d); meV = sMe.v; meG = sMe.go ? sMe.g + 1 : 'N'; meR = Math.min(1.03, sMe.rpm + (sMe.go ? (Math.random() - 0.5) * 0.012 : 0));
        if (sMe.rpm >= 1 && sMe.lim > 0.6 && sMe.g < A.nG - 1) { dragShift(sMe); DST.sh.push('tard'); fx.bf = 1; pop(); msg('Rupteur !', '#ff8f8f', 'Passage automatique'); setBtn(); } }
      else { const p = at(trA, phase === 'race' ? tSim : 0); meD = p[0]; meV = p[1]; meG = phase === 'race' ? p[2] + 1 : 'N'; meR = p[3]; if (phase === 'race' && p[2] !== lastG) { if (lastG >= 0 && p[2] > lastG) { fx.bf = 1; fx.punch = 0.6; pop(); } lastG = p[2]; } if (tSim >= tMeFixed && !finMe) finMe = tMeFixed; }
      if (ABD && phase === 'race') for (const o of ABD.log) if (!o.shown && meD / L >= Math.min(0.92, o.at || 0.02)) { o.shown = 1; abShow(d, { a: opt.me, b: opt.op }, o); if (o.s > 0 && o.k === 0) sMe.boost = Math.max(sMe.boost, 0.25); }
      // adversaire
      let opD = 0; if (trB) { const p = at(trB, phase === 'race' ? tSim : 0); opD = p[0]; opV = p[1]; if (tOp && tSim >= tOp && !finOp) { finOp = tOp; sfx('swish'); } }
      // ralenti photo-finish
      if (trB && !slow && phase === 'race' && meD > L - 30 && opD > L - 30 && Math.abs(meD - opD) < 6 && !finMe && !finOp) slow = 1;
      if (slow && (finMe || meD >= L) && (finOp || opD >= L)) slow = 0;
      setGauges(meR, meV, meG);
      d.querySelector('#dgD').textContent = `${Math.round(meD)} m / ${L} m`;
      d.querySelector('.dgdot.me').style.left = `calc(${meD / L * 100}% - 9px)`; const od = d.querySelector('.dgdot.dgop'); if (od) od.style.left = `calc(${opD / L * 100}% - 9px)`;
      if (phase === 'race') windOn(); windSet(Math.min(1, meV / 75));
      if (ENGV) { try { engSet(ENGV.a, Math.min(1, Math.max(0.05, meR)), phase === 'race' && !finMe ? 1 : live && phase === 'lights' ? 0.8 : 0.3); engSet(ENGV.b, trB ? Math.min(1, 0.3 + 0.68 * ((opV / ((B || A).vmax)) * 5 % 1)) : 0.05, trB && !finOp ? 1 : 0.2); } catch (e) {} }
      draw(meD, meV, opD, rdt);
      if (msgT && now - msgT > 1300) { msgEl.classList.remove('on'); msgT = 0; }
      const allDone = finMe && (!trB || finOp || tSim > (tOp || 0) + 0.1);
      if (!allDone) return requestAnimationFrame(loop);
      removeEventListener('keydown', key); engineStop(); windOff();
      if (live) try { dragAfter(opt, A, B, finMe, tOp, DST); } catch (e) {}
      setTimeout(() => { done({ tMe: finMe, tOp: tOp, el: d, stats: DST }); }, 300);
    };
    let lastG = -1;
    requestAnimationFrame(loop);
  });
}
/* manche intégrée à une course en 5 épreuves (ordinateur ou défi ami rejoué) */
async function duelDrag(r, i, sc) {
  const replay = !!(r.ch && r.ch.drag);
  const lvl = (MCTX && MCTX.lvl) || 'run';
  const res = await dragRun({ me: r.a, op: r.b, ev: r.ev, idx: i, sc, mode: replay ? 'replay' : 'live', prof: DAI[lvl] || DAI.run, times: replay ? [r.ta, r.tb] : null });
  if (!replay) { r.ta = res.tMe; r.tb = res.tOp; st.dragBest = st.dragBest || {}; const k = r.ev.id, ms = Math.round(r.ta * 1000); if (!st.dragBest[k] || ms < st.dragBest[k]) st.dragBest[k] = ms; save(); }
  r.w = r.ta <= r.tb ? 0 : 1; r.gap = Math.abs(r.ta - r.tb);
  const d = res.el; d.querySelector('#dgB').style.visibility = 'hidden'; d.querySelector('.dghud').insertAdjacentHTML('beforeend', `<div class="dgres ${r.w === 0 ? 'good' : 'bad'}"><b>${r.w === 0 ? 'GAGNÉ' : 'PERDU'}</b><span>${fmtT(r.ta)} contre ${fmtT(r.tb)}</span><button class="btn ghost" id="dgN">${i < 4 ? 'Manche suivante' : 'Résultat'}</button></div>`);
  sc[r.w === 0 ? 0 : 1]++; const s0 = $('#sc0'), s1 = $('#sc1'); if (s0) { s0.textContent = sc[0]; s1.textContent = sc[1]; }
  sfx(r.w === 0 ? 'rare' : 'lose');
  await new Promise(ok => { let gone = false; const close = () => { if (gone) return; gone = true; d.classList.add('out'); setTimeout(() => { d.remove(); ok(); }, 250); }; d.querySelector('#dgN').onclick = close; d.querySelector('#dgB').onclick = null; setTimeout(close, 6000); });
}
/* défi drag : après le placement, chacun fait ses 5 manches contre la montre (ou contre le fantôme de l'ami) */
async function dragSolo(racers, evs, ghosts) {
  const out = [], sc = [0, 0];
  for (let i = 0; i < 5; i++) {
    const res = await dragRun({ me: racers[i], op: null, ev: evs[i], idx: i, sc, mode: 'solo', ghost: ghosts ? ghosts[i] / 1000 : null });
    out.push(Math.round(res.tMe * 1000)); st.dragBest = st.dragBest || {}; if (!st.dragBest[evs[i].id] || out[i] < st.dragBest[evs[i].id]) st.dragBest[evs[i].id] = out[i];
    if (ghosts) { if (res.tMe <= ghosts[i] / 1000) sc[0]++; else sc[1]++; }
    const d = res.el; d.querySelector('#dgB').style.visibility = 'hidden'; d.querySelector('.dghud').insertAdjacentHTML('beforeend', `<div class="dgres ${!ghosts || res.tMe <= ghosts[i] / 1000 ? 'good' : 'bad'}"><b>${fmtT(res.tMe)}</b><span>${ghosts ? (res.tMe <= ghosts[i] / 1000 ? 'Plus rapide que ton ami' : 'Plus lent que ton ami') : 'Temps enregistré'}</span><button class="btn ghost" id="dgN">${i < 4 ? 'Manche suivante' : 'Envoyer mes temps'}</button></div>`);
    await new Promise(ok => { let gone = false; const close = () => { if (gone) return; gone = true; d.remove(); ok(); }; d.querySelector('#dgN').onclick = close; setTimeout(close, 7000); });
  }
  save(); return out;
}
/* lancement depuis la page Course */
function dragModal() {
  if (rsel.length !== 5) { toast('Compose d\'abord ton équipe de 5 pilotes (plus bas sur la page)'); return; }
  let L = st.dragL || 'd400', who = 'cpu', lvl = clvl === 'ami' ? 'run' : clvl; const amis = MPON() ? Object.entries(st.amis || {}) : [];
  const m = document.createElement('div'); m.className = 'modal';
  const draw = () => { const B = st.dragBest || {};
    m.innerHTML = `<div class="box" style="grid-template-columns:1fr;max-width:520px"><div class="info"><h2>🏁 Drag</h2><div class="sub">5 manches en ligne droite · ton équipe actuelle · tu fais le départ et les passages de vitesse</div>
      <p class="note">Distance</p><div class="seg">${[['d400', '400 m', 'sprint'], ['d1000', '1000 m', 'plus de rapports']].map(([k, a, b]) => `<button data-l="${k}" aria-pressed="${L === k}">${a}<small> ${b}${B[k] ? ' · record ' + fmtT(B[k] / 1000) : ''}</small></button>`).join('')}</div>
      <p class="note">Adversaire</p><div class="seg">${[['balade', 'Balade'], ['run', 'Run'], ['legende', 'Légende']].map(([k, a]) => `<button data-v="${k}" aria-pressed="${who === 'cpu' && lvl === k}">${a}</button>`).join('')}</div>
      ${amis.length ? `<p class="note">ou défie un ami (il court contre tes temps)</p><div class="tami">${amis.map(([u, f]) => `<button class="chip ${who === u ? 'on' : ''}" data-f="${u}">${esc(f.nom || 'Ami')}</button>`).join('')}</div>` : ''}
      <div class="acts"><button class="btn red" id="dgGo">${who === 'cpu' ? 'Lancer la course' : 'Envoyer le défi'}</button><button class="btn ghost" id="cls">Annuler</button></div></div></div>`;
    m.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { L = b.dataset.l; st.dragL = L; draw(); });
    m.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { lvl = b.dataset.v; who = 'cpu'; draw(); });
    m.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { who = b.dataset.f; draw(); });
    $('#dgGo', m).onclick = async () => { const g = $('#dgGo', m); g.disabled = true; st.teams.race = rsel.slice(); save();
      if (who === 'cpu') { m.remove(); startMatch(rsel.slice(), null, { kind: 'free', lvl, drag: L }); return; }
      const f = st.amis[who] || {}; try { const ev = [L, L, L, L, L]; const id = await window.BDMP.create(fbUser, MP.me, { uid: who, nom: f.nom }, ev, 'drag'); m.remove();
        defiPlace({ id, a: fbUser.uid, b: who, an: MP.me.nom, bn: f.nom, ev, fa: false, fb: false, mode: 'drag' }); } catch (e) { g.disabled = false; toast('Envoi impossible (réseau ?)'); } };
  };
  draw(); document.body.appendChild(m); m.addEventListener('click', e => { if (e.target === m || e.target.id === 'cls') m.remove(); });
}

/* =========================================================
   LES NUITS DU DRAG : histoire, défi du jour, défis d'adresse, records
   ========================================================= */
const DL = [
  { id: 'am', nm: 'Amateur', sub: 'Les recrues du port', prof: 'balade', blv: 1, riders: [
    { n: 141, L: 'd400', t: 'Mes lunettes en os me protègent de la neige. Ce soir, elles vont surtout me protéger de ta poussière.' },
    { n: 142, L: 'd400', t: 'Garde ta chapka bien vissée : à mon départ, ça souffle comme un blizzard.' },
    { n: 162, L: 'd400', t: 'Je joue à contre-temps… mais au feu vert, je suis toujours pile à l\'heure.' },
    { n: 104, L: 'd400', t: 'Mes mains sont bandées pour frapper juste. Au départ aussi, je frappe juste.' },
    { n: 169, L: 'd400', t: 'Tu m\'entendras arriver. Le problème, c\'est que tu m\'entendras aussi partir devant.' },
    { n: 180, L: 'd400', boss: 1, t: 'Sur mon quai, les basses s\'arrêtent quand je démarre. Ce soir, c\'est toi qui vas écouter.' }] },
  { id: 'pro', nm: 'Pro', sub: 'La piste de l\'aéroport', prof: 'run', blv: 2, riders: [
    { n: 172, L: 'd400', t: 'Un sound clash ou un drag, c\'est pareil : celui qui fait le plus de bruit gagne.' },
    { n: 152, L: 'd400', t: 'Le point de non-retour ? C\'est là que ça devient amusant. Allume tes phares, moi j\'ai ma lampe frontale.' },
    { n: 80, L: 'd400', t: 'Je ne cours plus que pour les grandes occasions. Estime-toi honoré… et garde tes distances avec mon manteau.' },
    { n: 119, L: 'd1000', t: 'Plus je vais vite, plus ça brûle. Sur 1000 mètres, j\'ai tout le temps de chauffer.' },
    { n: 153, L: 'd1000', t: 'Ma VMAX démarre comme une avalanche. Accroche-toi à ton guidon.' },
    { n: 120, L: 'd1000', boss: 1, t: 'J\'ai gagné ma dernière course sans regarder derrière moi. Je n\'ai pas l\'intention de commencer ce soir.' }] },
  { id: 'leg', nm: 'Légende', sub: 'La ligne droite des chefs', prof: 'legende', blv: 4, riders: [
    { n: 139, L: 'd1000', t: 'Je veille à ce que personne ne reste en arrière. Ce soir, je ferai une exception pour toi.' },
    { n: 40, L: 'd1000', t: 'Je n\'élève jamais la voix. Mon moteur s\'en charge pour moi.' },
    { n: 60, L: 'd1000', t: 'Regarde bien ma cape rouge. C\'est tout ce que tu vas voir de moi.' },
    { n: 140, L: 'd1000', t: 'Tout est réglé au millimètre. Il ne reste plus qu\'à te le prouver.' },
    { n: 160, L: 'd1000', t: 'La nuit, on suit mon étoile. Ce soir, tu ne verras que mon feu arrière.' },
    { n: 'KQ', L: 'd1000', boss: 1, t: '' }] },
];
const KQLINE = { 0: 'Cinq clans. Une seule légende. Montre-moi pourquoi tu mériterais ma couronne.', [QUEEN]: 'Cinq clans. Une seule reine. Incline-toi… ou dépasse-moi.' };
const dlKQ = () => (st.starter || 1) >= 6 ? QUEEN : 0;
const dlN = r => r.n === 'KQ' ? dlKQ() : r.n;
const dlSt = () => { st.dlg = st.dlg || { b: {} }; st.dlg.b = st.dlg.b || {}; return st.dlg; };
const dlKey = (d, i) => DL[d].id + '-' + i;
const dlOpen = d => d === 0 || !!dlSt().b[dlKey(d - 1, 5)];
const dlAvail = (d, i) => dlOpen(d) && (i === 0 || !!dlSt().b[dlKey(d, i - 1)]);
const dlLv = (d, i) => Math.min(5, DL[d].blv + (i >= 3 ? 1 : 0) + (i === 5 ? 1 : 0));
const DLT = [[12.6, 12.4, 12.2, 12.0, 11.8, 11.5], [11.4, 11.2, 11.0, 20.6, 20.3, 19.9], [19.7, 19.6, 19.5, 19.4, 19.3, 19.15]];
function dlTime(d, i) { return DLT[d][i] + (mulberry(7919 * (d + 1) + 131 * i)() - 0.5) * 0.06; }
const DSK = [
  { id: 'ps', ic: '🚦', nm: 'Départ parfait', d: 'Réussis un départ dans la fenêtre parfaite', p: 30 },
  { id: 'cp', ic: '✨', nm: 'Course parfaite', d: 'Départ parfait et tous les passages de vitesse parfaits dans la même course', p: 80 },
  { id: 'dv', ic: '🐢', nm: 'David contre Goliath', d: 'Gagne contre une moto plus rapide que la tienne', p: 60 },
  { id: 's4', ic: '⏱️', nm: 'Moins de 10,5 s', d: 'Termine un 400 m en moins de 10,5 secondes', p: 60 },
  { id: 's10', ic: '🚀', nm: 'Moins de 21 s', d: 'Termine un 1000 m en moins de 21 secondes', p: 80 },
  { id: 'cm', ic: '🎯', nm: 'Petite moto, gros chrono', d: 'Gagne une course de Drag avec une carte Commune', p: 50 },
];
function dragTitles() { const b = dlSt().b, k = (st.dsk || {}); return [['Recrue du Drag', !!b[dlKey(0, 5)]], ['Pro du Drag', !!b[dlKey(1, 5)]], ['Roi du quart de mile', !!b[dlKey(2, 5)]], ['Main en or', !!k.cp]]; }
/* après chaque course jouée à la main : records par moto, défis d'adresse */
function dragAfter(opt, A, B, tMe, tOp, S) {
  if (!tMe) return; const n = opt.me.n, ev = opt.ev.id, ms = Math.round(tMe * 1000);
  st.drec = st.drec || {}; const R = st.drec[n] = st.drec[n] || {}; const newRec = !R[ev] || ms < R[ev]; if (newRec) R[ev] = ms;
  st.dragBest = st.dragBest || {}; if (!st.dragBest[ev] || ms < st.dragBest[ev]) st.dragBest[ev] = ms;
  const win = tOp ? tMe <= tOp : null, K = st.dsk = st.dsk || {}, got = [];
  const ok = id => { if (!K[id]) { K[id] = Date.now(); const x = DSK.find(y => y.id === id); st.points += x.p; got.push(x); } };
  if (S.ps) ok('ps');
  if (S.ps && S.sh.length >= A.nG - 1 && S.sh.every(q => q === 'parfait')) ok('cp');
  if (win && B && dragCar(opt.op).vmax > A.vmax + 0.5) ok('dv');
  if (ev === 'd400' && tMe < 10.5) ok('s4'); if (ev === 'd1000' && tMe < 21) ok('s10');
  if (win && opt.me.c && opt.me.c.rar === 'Commune') ok('cm');
  save(); hdr();
  got.forEach((x, i) => setTimeout(() => { toast(`${x.ic} Défi réussi : ${x.nm} (+${x.p} points)`); sfx('rare'); }, 1400 + i * 2700));
  if (newRec) setTimeout(() => toast(`🏁 Nouveau record pour ${opt.me.c.name} : ${fmtT(tMe)}`), 700);
}
/* choix du pilote */
const dragScore = n => { const c = byId[n] || cardOf(n); return c ? c.V * 0.5 + c.P * 0.45 + c.I * 0.05 : 0; };
function dragPick(title, filter, cb) {
  const ids = ownedSet().map(nk).filter(n => gxRiderOk(n) && (!filter || filter(n))).sort((a, b) => dragScore(b) - dragScore(a));
  const m = document.createElement('div'); m.className = 'modal dpick';
  if (!ids.length) { toast('Aucun pilote de ta collection ne peut faire cette course'); return; }
  m.innerHTML = `<div class="box"><h2>${esc(title)}</h2><p class="note">Les plus rapides en ligne droite en premier. Ton record s'affiche sous chaque pilote.</p>
    <div class="dpg">${ids.map(n => { const c = cardOf(n), r = (st.drec || {})[n] || {}; return `<button data-n="${n}"><img src="${img(n)}" alt=""><b>${esc(c.name)}</b><small>P${c.P} · V${c.V}</small><em>${r.d400 ? '400 : ' + fmtT(r.d400 / 1000) : ''}${r.d1000 ? '<br>1000 : ' + fmtT(r.d1000 / 1000) : ''}</em></button>`; }).join('')}</div>
    <div class="acts" style="justify-content:center"><button class="btn ghost" id="dpX">Annuler</button></div></div>`;
  document.body.appendChild(m); m.addEventListener('click', e => { if (e.target === m) m.remove(); }); $('#dpX', m).onclick = () => m.remove();
  m.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { m.remove(); cb(nk(b.dataset.n)); });
}
/* écran d'accueil du Drag */
function dragHub() {
  const m = document.createElement('div'); m.className = 'modal dhub';
  const b = dlSt().b, done = Object.keys(b).length, D = dayDef(), dd = st.dday && st.dday.d === today() ? st.dday : null, K = st.dsk || {};
  m.innerHTML = `<div class="box"><h2>🏁 Drag</h2><p class="note">Ligne droite, départ au feu vert et vitesses à la main.</p>
    <button class="dhb story" id="dhS"><span>🌙</span><div><b>Les Nuits du Drag</b><small>L'histoire · ${done} / 18 courses gagnées${b[dlKey(2, 5)] ? ' · terminée !' : ''}</small></div></button>
    <button class="dhb day" id="dhD"><span>📅</span><div><b>Défi du jour</b><small>${esc(D.txt)} · ${D.L === 'd400' ? '400 m' : '1000 m'}${dd ? ' · ton temps : ' + fmtT(dd.t / 1000) : ''}</small></div></button>
    <button class="dhb" id="dhF"><span>🏎️</span><div><b>Course libre</b><small>5 manches avec ton équipe, contre l'ordinateur ou un ami</small></div></button>
    <button class="dhb" id="dhK"><span>🎯</span><div><b>Défis d'adresse et records</b><small>${DSK.filter(x => K[x.id]).length} / ${DSK.length} défis réussis</small></div></button>
    <div class="acts" style="justify-content:center"><button class="btn ghost" id="dhX">Fermer</button></div></div>`;
  document.body.appendChild(m); const close = () => m.remove(); m.addEventListener('click', e => { if (e.target === m) close(); }); $('#dhX', m).onclick = close;
  $('#dhS', m).onclick = () => { close(); dlModal(); }; $('#dhD', m).onclick = () => { close(); dayModal(); };
  $('#dhF', m).onclick = () => { close(); dragModal(); }; $('#dhK', m).onclick = () => { close(); dskModal(); };
}
/* la ligue */
function dlModal(focus) {
  const m = document.createElement('div'); m.className = 'modal dleague'; const b = dlSt().b;
  m.innerHTML = `<div class="box"><div class="dlhd"><h2>🌙 Les Nuits du Drag</h2><p>Une ligue clandestine de courses en ligne droite, la nuit, sur une vieille piste d'aéroport abandonnée. Personne ne te connaît encore. Bats les 5 pilotes de chaque division, puis son boss, pour monter jusqu'à la Légende.</p></div>
    ${DL.map((D, d) => `<section class="dldiv ${dlOpen(d) ? '' : 'lock'}"><h3><span>${d + 1}</span>${D.nm}<small>${esc(D.sub)}</small>${b[dlKey(d, 5)] ? '<em>✔ Terminée</em>' : ''}</h3>
      ${dlOpen(d) ? `<div class="dlrow">${D.riders.map((r, i) => { const n = dlN(r), k = dlKey(d, i), ok = b[k], av = dlAvail(d, i);
        return `<button class="dlr ${r.boss ? 'boss' : ''} ${ok ? 'won' : ''} ${av ? '' : 'lock'}" data-dl="${d}:${i}" ${av ? '' : 'disabled'}><img src="${img(n)}" alt=""><b>${esc(cardOf(n).name)}</b><small>${r.boss ? 'BOSS · ' : ''}${r.L === 'd400' ? '400 m' : '1000 m'}</small>${ok ? `<em>✔ ${fmtT(ok / 1000)}</em>` : av ? '<em class="go">À battre</em>' : '<em>🔒</em>'}</button>`; }).join('')}</div>` : `<p class="note">🔒 Bats le boss de la division ${d} pour débloquer celle-ci.</p>`}</section>`).join('')}
    <p class="note">Récompenses : +30 points par pilote battu la première fois, +1 booster et +100 points par boss, un titre de profil par division.</p>
    <div class="acts" style="justify-content:center"><button class="btn ghost" id="dlX">Fermer</button></div></div>`;
  document.body.appendChild(m); const close = () => m.remove(); m.addEventListener('click', e => { if (e.target === m) close(); }); $('#dlX', m).onclick = close;
  m.querySelectorAll('[data-dl]').forEach(x => x.onclick = () => { const [d, i] = x.dataset.dl.split(':').map(Number); close(); dlIntro(d, i); });
}
function dlIntro(d, i) {
  const D = DL[d], r = D.riders[i], n = dlN(r), c = cardOf(n), tOp = dlTime(d, i), line = r.n === 'KQ' ? KQLINE[n] : r.t, best = dlSt().b[dlKey(d, i)];
  const m = document.createElement('div'); m.className = 'modal dlintro';
  m.innerHTML = `<div class="box"><small class="dlk">${D.nm} · ${r.boss ? 'BOSS' : 'Pilote ' + (i + 1) + ' / 5'} · ${r.L === 'd400' ? '400 m' : '1000 m'}</small>
    <img class="dlc" src="${img(n, 1)}" alt="${esc(c.name)}"><h2>${esc(c.name)}</h2><blockquote>« ${esc(line)} »</blockquote>
    <div class="dlt"><span>Temps à battre</span><b>${fmtT(tOp)}</b>${best ? `<small>Ton meilleur : ${fmtT(best / 1000)}</small>` : ''}</div>
    <div class="acts" style="justify-content:center"><button class="btn red" id="dlGo">Choisir mon pilote</button><button class="btn ghost" id="dlB">Retour</button></div></div>`;
  document.body.appendChild(m); const close = () => m.remove(); $('#dlB', m).onclick = () => { close(); dlModal(); };
  $('#dlGo', m).onclick = () => dragPick(`Qui affronte ${c.name} ?`, null, my => { close(); dlRace(d, i, my, tOp); });
}
async function dlRace(d, i, my, tOp) {
  const D = DL[d], r = D.riders[i], n = dlN(r), A = rcard(my), B = aiRacer(n, dlLv(d, i));
  const res = await dragRun({ me: A, op: B, ev: DRAGEV[r.L], idx: 0, sc: [0, 0], mode: 'live', prof: DAI[D.prof], opT: tOp, lab: `${D.nm} · ${cardOf(n).name}` });
  const win = res.tMe <= tOp, k = dlKey(d, i), G = dlSt(), first = win && !G.b[k], rew = [];
  if (win) { const ms = Math.round(res.tMe * 1000); if (!G.b[k] || ms < G.b[k]) G.b[k] = ms; }
  if (first) { st.points += 30; addXp(25); rew.push('+30 points', '+25 XP'); if (r.boss) { st.bonus = (st.bonus || 0) + 1; st.points += 100; rew.push('+1 booster', '+100 points'); rew.push(`Titre : ${['Recrue du Drag', 'Pro du Drag', 'Roi du quart de mile'][d]}`); } }
  save(); hdr(); sfx(win ? 'win' : 'lose');
  const el = res.el; el.querySelector('#dgB').style.visibility = 'hidden';
  const nextOk = win && (i < 5 ? true : d < 2);
  el.querySelector('.dghud').insertAdjacentHTML('beforeend', `<div class="dgres ${win ? 'good' : 'bad'}"><b>${win ? (r.boss ? 'BOSS BATTU !' : 'GAGNÉ') : 'PERDU'}</b><span>${fmtT(res.tMe)} contre ${fmtT(tOp)}</span>
    ${win && r.boss ? `<p class="dlsay">${esc(r.n === 'KQ' ? (n === 0 ? 'Le King retire ses gants : « Tu as gagné le droit de rouler à mes côtés. »' : 'La Queen incline la tête : « Les cinq clans connaîtront ton nom. »') : d === 0 ? 'Emperor baisse le volume. La piste de l\'aéroport t\'ouvre ses portes.' : 'Shogun s\'incline. La ligne droite des chefs t\'attend.')}</p>` : !win ? `<p class="dlsay">${res.stats && res.stats.fs ? 'Faux départ… ' : ''}${res.stats && !res.stats.ps ? 'Essaie de partir pile au feu vert. ' : ''}Passe tes vitesses quand l'aiguille est dans le vert.</p>` : ''}
    ${rew.length ? `<div class="rews">${rew.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
    <div class="acts" style="justify-content:center">${win ? '' : '<button class="btn red" id="dlR">Rejouer</button>'}${nextOk ? '<button class="btn red" id="dlN">Course suivante</button>' : ''}<button class="btn ghost" id="dlQ">La ligue</button></div></div>`);
  const out = () => el.remove();
  el.querySelector('#dlQ').onclick = () => { out(); dlModal(); };
  const rr = el.querySelector('#dlR'); if (rr) rr.onclick = () => { out(); dlRace(d, i, my, tOp); };
  const nx = el.querySelector('#dlN'); if (nx) nx.onclick = () => { out(); i < 5 ? dlIntro(d, i + 1) : dlIntro(d + 1, 0); };
}
/* défi du jour : la même course pour tout le monde */
function dayDef() {
  const t = today(), rng = mulberry([...t].reduce((a, ch) => a * 31 + ch.charCodeAt(0) | 0, 7)), L = rng() < 0.5 ? 'd400' : 'd1000', k = Math.floor(rng() * 4), cl = 1 + Math.floor(rng() * 10), rar = ['Commune', 'Rare', 'Épique'][Math.floor(rng() * 3)];
  const def = [{ txt: `avec une carte ${rar}`, f: n => cardOf(n).rar === rar }, { txt: `avec un pilote du clan ${CLANS[cl].nm}`, f: n => cardOf(n).cl === cl }, { txt: 'avec le pilote de ton choix', f: null }, { txt: `avec une moto ${CLANS[cl].moto}`, f: n => cardOf(n).cl === cl }][k];
  const ref = def.f ? CARDS.filter(c => c.n >= 1 && c.n <= 200 && def.f(c.n)).sort((a, b) => dragScore(b.n) - dragScore(a.n))[2] || CARDS[5] : byId[100];
  const goal = dragSimTime(dragCar(aiRacer(ref.n, 2)), DRAGEV[L].drag, DAI.run, 99);
  return { d: t, L, txt: def.txt, f: def.f, goal };
}
function dayModal() {
  const D = dayDef(), me = st.dday && st.dday.d === D.d ? st.dday : null;
  const m = document.createElement('div'); m.className = 'modal dday';
  m.innerHTML = `<div class="box"><h2>📅 Défi du jour</h2><p class="sub">La même course pour tous les joueurs aujourd'hui</p>
    <div class="ddc"><b>${D.L === 'd400' ? '400 m' : '1000 m'}</b><span>${esc(D.txt)}</span></div>
    <div class="dlt"><span>Objectif</span><b>${fmtT(D.goal)}</b><small>Bats-le une fois aujourd'hui : +50 points et +30 XP</small></div>
    ${me ? `<p class="note">Ton meilleur temps aujourd'hui : <b>${fmtT(me.t / 1000)}</b> avec ${esc(cardOf(me.n).name)}${me.ok ? ' · objectif atteint ✔' : ''}</p>` : '<p class="note">Essais illimités : seul ton meilleur temps compte.</p>'}
    <div class="acts" style="justify-content:center"><button class="btn red" id="ddGo">Choisir mon pilote</button>${MPON() ? '<button class="btn ghost" id="ddLb">Classement du jour</button>' : ''}<button class="btn ghost" id="ddX">Fermer</button></div></div>`;
  document.body.appendChild(m); const close = () => m.remove(); m.addEventListener('click', e => { if (e.target === m) close(); }); $('#ddX', m).onclick = close;
  const lb = $('#ddLb', m); if (lb) lb.onclick = () => { close(); window.LBK = 'dd'; lbModal(); };
  $('#ddGo', m).onclick = () => dragPick('Défi du jour : ' + D.txt, D.f, my => { close(); dayRace(D, my); });
}
async function dayRace(D, my) {
  const A = rcard(my);
  const res = await dragRun({ me: A, op: null, ev: DRAGEV[D.L], idx: 0, sc: [0, 0], mode: 'solo', ghost: D.goal, lab: 'Défi du jour · ' + D.txt });
  const ms = Math.round(res.tMe * 1000), old = st.dday && st.dday.d === D.d ? st.dday : null, rew = [];
  const best = !old || ms < old.t, hit = res.tMe <= D.goal, first = hit && !(old && old.ok);
  st.dday = { d: D.d, t: best ? ms : old.t, n: best ? my : old.n, ok: (old && old.ok) || hit };
  if (first) { st.points += 50; addXp(30); rew.push('+50 points', '+30 XP'); }
  save(); hdr(); sfx(hit ? 'win' : 'lose');
  const el = res.el; el.querySelector('#dgB').style.visibility = 'hidden';
  el.querySelector('.dghud').insertAdjacentHTML('beforeend', `<div class="dgres ${hit ? 'good' : 'bad'}"><b>${fmtT(res.tMe)}</b><span>${hit ? 'Objectif battu !' : 'Objectif : ' + fmtT(D.goal)}${best && old ? ' · nouveau meilleur temps du jour' : ''}</span>
    ${rew.length ? `<div class="rews">${rew.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
    <div class="acts" style="justify-content:center"><button class="btn red" id="ddR">Réessayer</button>${MPON() ? '<button class="btn ghost" id="ddL">Classement</button>' : ''}<button class="btn ghost" id="ddQ">Fermer</button></div></div>`);
  const out = () => el.remove();
  el.querySelector('#ddR').onclick = () => { out(); dayRace(D, my); }; el.querySelector('#ddQ').onclick = out;
  const l = el.querySelector('#ddL'); if (l) l.onclick = () => { out(); window.LBK = 'dd'; lbModal(); };
  statPush(true);
}
/* défis d'adresse et records */
function dskModal() {
  const K = st.dsk || {}, R = st.drec || {};
  const recs = Object.keys(R).map(nk).filter(n => cardOf(n)).sort((a, b) => (R[a].d400 || 1e9) - (R[b].d400 || 1e9)).slice(0, 12);
  const m = document.createElement('div'); m.className = 'modal dsk';
  m.innerHTML = `<div class="box"><h2>🎯 Défis d'adresse</h2><div class="dskl">${DSK.map(x => `<div class="${K[x.id] ? 'ok' : ''}"><span>${x.ic}</span><div><b>${x.nm}</b><small>${x.d}</small></div><em>${K[x.id] ? '✔' : '+' + x.p}</em></div>`).join('')}</div>
    <h2 style="margin-top:16px">🏁 Records par moto</h2>${recs.length ? `<div class="dskr">${recs.map(n => `<div><img src="${img(n)}" alt=""><b>${esc(cardOf(n).name)}</b><small>${R[n].d400 ? '400 m : ' + fmtT(R[n].d400 / 1000) : ''}${R[n].d400 && R[n].d1000 ? '<br>' : ''}${R[n].d1000 ? '1000 m : ' + fmtT(R[n].d1000 / 1000) : ''}</small></div>`).join('')}</div>` : '<p class="note">Fais ta première course de Drag pour enregistrer un record.</p>'}
    <div class="acts" style="justify-content:center"><button class="btn ghost" id="dkX">Fermer</button></div></div>`;
  document.body.appendChild(m); m.addEventListener('click', e => { if (e.target === m || e.target.id === 'dkX') m.remove(); });
}

/* ===== NOUVEAUTÉS (aide de jeu, décors, Draft…) ===== */
/* BIKER DOGZ — nouveautés : aide de jeu sur table, collection physique, décors du garage, récompenses de clan,
   histoire des clans, mode Draft, partage en image, rareté réelle, historique des courses.
   Chargé après app.js : utilise ses variables globales (st, byId, CARDS, CLANS…). */
(function () {
'use strict';
const P = window.PLUS = {};
const mk = (html, cls = '') => { const m = document.createElement('div'); m.className = 'modal ' + cls; m.innerHTML = html; document.body.appendChild(m); m.addEventListener('click', e => { if (e.target === m || e.target.closest('.xcls')) m.remove(); }); return m; };
const box = (title, sub, body, wide) => `<div class="box pbox ${wide ? 'wide' : ''}" style="grid-template-columns:1fr"><div class="info"><h2>${title}</h2>${sub ? `<div class="sub">${sub}</div>` : ''}${body}<div class="acts"><button class="btn ghost xcls">Fermer</button></div></div></div>`;
const clanOf = n => (byId[n] || {}).cl;
const clanCards = cl => CARDS.filter(c => c.cl === cl).sort((a, b) => a.n - b.n);
const nm = n => esc((cardOf(n) || {}).name || '');
const fmtS = t => t >= 60 ? `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}` : t.toFixed(2).replace('.', ',') + ' s';

/* =========================================================
   1. DÉCORS DU GARAGE + POSTERS
   ========================================================= */
const DECO = [
  { id: 'n-rose', cat: 'neon', v: '#ff2e88', nm: 'Néon rose', p: 100 }, { id: 'n-bleu', cat: 'neon', v: '#2ec8ff', nm: 'Néon bleu', p: 100 },
  { id: 'n-vert', cat: 'neon', v: '#39ff88', nm: 'Néon vert', p: 100 }, { id: 'n-or', cat: 'neon', v: '#ffc83a', nm: 'Néon or', p: 150 }, { id: 'n-rouge', cat: 'neon', v: '#ff3b3b', nm: 'Néon rouge', p: 150 },
  { id: 's-beton', cat: 'sol', v: 'beton', nm: 'Béton brut', p: 0, sw: '#5b5a58' }, { id: 's-damier', cat: 'sol', v: 'damier', nm: 'Damier de course', p: 200, sw: 'repeating-conic-gradient(#eee 0 25%,#111 0 50%) 0 0/12px 12px' },
  { id: 's-resine', cat: 'sol', v: 'resine', nm: 'Résine noire brillante', p: 250, sw: '#1b1d22' }, { id: 's-bois', cat: 'sol', v: 'bois', nm: 'Parquet d\'atelier', p: 200, sw: '#6b4325' },
  { id: 'm-briques', cat: 'mur', v: 'briques', nm: 'Briques', p: 0, sw: '#7a3e2c' }, { id: 'm-beton', cat: 'mur', v: 'beton', nm: 'Béton ciré', p: 250, sw: '#8d8983' }, { id: 'm-tole', cat: 'mur', v: 'tole', nm: 'Tôle ondulée', p: 300, sw: 'repeating-linear-gradient(90deg,#4c555e 0 4px,#8b949e 4px 8px)' },
  { id: 'a-chaude', cat: 'amb', v: 'chaude', nm: 'Lumière chaude', p: 150, sw: '#ffa850' }, { id: 'a-froide', cat: 'amb', v: 'froide', nm: 'Lumière froide', p: 150, sw: '#7fb0ff' },
  { id: 'a-rgb', cat: 'amb', v: 'rgb', nm: 'Éclairage RGB', p: 400, sw: 'linear-gradient(90deg,#f33,#ff3,#3f3,#3ff,#33f,#f3f)' },
  { id: 'e-all', cat: 'ens', v: 'all', nm: 'Enseigne de clan (au choix)', p: 600 },
];
const CATS = [['neon', 'Enseigne néon'], ['amb', 'Ambiance'], ['ens', 'Emblème de clan']];
P.posterPick = () => posterModal(() => { if (view === 'garage') route('garage'); });
P.refund = () => { const D = dst(); if (D.rb) return 0; const v = DECO.filter(x => (x.cat === 'sol' || x.cat === 'mur') && x.p && D.own[x.id]).reduce((a, x) => a + x.p, 0); D.rb = 1; if (v) { st.points += v; } save(); return v; };
const dst = () => { st.deco = st.deco || { own: {}, sel: {} }; st.deco.own = st.deco.own || {}; st.deco.sel = st.deco.sel || {}; return st.deco; };
P.deco = () => { const D = dst(), s = D.sel, o = {}; if (s.neon) o.neon = (DECO.find(x => x.id === s.neon) || {}).v; if (s.sol) o.sol = (DECO.find(x => x.id === s.sol) || {}).v; if (s.mur) o.mur = (DECO.find(x => x.id === s.mur) || {}).v; if (s.amb) o.amb = (DECO.find(x => x.id === s.amb) || {}).v; if (s.ens) o.ens = s.ens; return o; };
P.posters = () => { const p = (st.posters || []).filter(n => owned(n)); return p.length ? p.map(n => n) : null; };
const ensClans = () => { const D = dst(); return CLS.filter(cl => D.own['e-all'] || (st.clanW || {})[cl]); };
function decoModal() {
  const m = mk('', 'deco');
  const draw = () => {
    const D = dst();
    m.innerHTML = box('🎨 Décorer le garage', `Tes points : <b>${st.points}</b> · un décor acheté reste à toi pour toujours`, CATS.map(([cat, lab]) => {
      if (cat === 'ens') { const cls = ensClans(); return `<h3 class="dh">${lab}</h3><p class="note">Un grand emblème doré au mur. Gratuit pour chaque clan que tu as complété, ou débloque-les tous.</p>
        <div class="dgrid">${D.own['e-all'] ? '' : `<button class="dit" data-buy="e-all"><i class="dsw" style="background:radial-gradient(#f2b632,#6b4a12)"></i><b>Tous les emblèmes</b><span>600 pts</span></button>`}
        <button class="dit ${!D.sel.ens ? 'on' : ''}" data-ens="0"><i class="dsw" style="background:#222"></i><b>Aucun</b><span>${!D.sel.ens ? 'Équipé' : 'Choisir'}</span></button>
        ${cls.map(cl => `<button class="dit ${D.sel.ens === cl ? 'on' : ''}" data-ens="${cl}"><img class="dsw" src="img/m${cl}.webp" alt=""><b>${esc(CLANS[cl].nm)}</b><span>${D.sel.ens === cl ? 'Équipé' : 'Choisir'}</span></button>`).join('')}</div>`; }
      const items = DECO.filter(x => x.cat === cat);
      return `<h3 class="dh">${lab}</h3><div class="dgrid">${cat === 'neon' || cat === 'amb' ? `<button class="dit ${!D.sel[cat] ? 'on' : ''}" data-eq="${cat}:"><i class="dsw" style="background:#222"></i><b>${cat === 'neon' ? (pilotLv() >= 10 ? 'Néon rose (niv. 10)' : 'Aucun') : 'Normale'}</b><span>${!D.sel[cat] ? 'Équipé' : 'Choisir'}</span></button>` : ''}
        ${items.map(x => { const own = !x.p || D.own[x.id], on = D.sel[cat] === x.id || (!D.sel[cat] && !x.p);
          return `<button class="dit ${on ? 'on' : ''} ${own ? '' : 'buy'}" ${own ? `data-eq="${cat}:${x.id}"` : `data-buy="${x.id}"`}><i class="dsw" style="background:${x.sw || x.v};${cat === 'neon' ? `box-shadow:0 0 14px ${x.v}` : ''}"></i><b>${x.nm}</b><span>${on ? 'Équipé' : own ? 'Choisir' : x.p + ' pts'}</span></button>`; }).join('')}</div>`;
    }).join('') + `<h3 class="dh">Posters au mur</h3><p class="note">Choisis les 3 cartes affichées en posters.</p><button class="btn ghost" id="dPost">🖼️ Choisir mes posters</button>`, 1);
    m.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { const x = DECO.find(d => d.id === b.dataset.buy); if (st.points < x.p) { toast(`Il te manque ${x.p - st.points} points`); return; }
      if (b.dataset.c !== '1') { b.dataset.c = '1'; b.querySelector('span').textContent = `Acheter ${x.p} pts ?`; return; }
      st.points -= x.p; D.own[x.id] = 1; if (x.cat !== 'ens') D.sel[x.cat] = x.id; save(); hdr(); sfx('rare'); toast(`${x.nm} : à toi !`); draw(); });
    m.querySelectorAll('[data-eq]').forEach(b => b.onclick = () => { const [cat, id] = b.dataset.eq.split(':'); if (id) D.sel[cat] = id; else delete D.sel[cat]; save(); sfx('flip'); draw(); });
    m.querySelectorAll('[data-ens]').forEach(b => b.onclick = () => { const cl = +b.dataset.ens; if (cl) D.sel.ens = cl; else delete D.sel.ens; save(); sfx('flip'); draw(); });
    m.querySelector('#dPost').onclick = () => posterModal(draw);
  };
  draw();
  const obs = new MutationObserver(() => { if (!m.isConnected) { obs.disconnect(); if (view === 'garage') route('garage'); } }); obs.observe(document.body, { childList: true });
}
function posterModal(after) {
  const ids = ALLIDS().filter(n => owned(n) && n !== COLLECTOR).sort((a, b) => rk(b) - rk(a)); let sel = (st.posters || []).filter(n => owned(n)).slice(0, 3);
  const m = mk('', 'post');
  const draw = () => { m.innerHTML = box('🖼️ Mes posters', `${sel.length}/3 choisis · touche une carte pour l'ajouter ou la retirer`, `<div class="ppk">${ids.map(n => `<button data-p="${n}" class="${sel.includes(n) ? 'on' : ''}"><img src="${img(n)}" alt="" loading="lazy">${sel.includes(n) ? `<em>${sel.indexOf(n) + 1}</em>` : ''}</button>`).join('')}</div>
    <div class="acts"><button class="btn" id="pOk">Valider</button><button class="btn ghost" id="pRaz">Automatique</button></div>`);
    m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const n = nk(b.dataset.p); const i = sel.indexOf(n); if (i >= 0) sel.splice(i, 1); else if (sel.length < 3) sel.push(n); else toast('3 posters maximum'); draw(); });
    m.querySelector('#pOk').onclick = () => { st.posters = sel.slice(); save(); m.remove(); toast('Posters accrochés'); after && after(); };
    m.querySelector('#pRaz').onclick = () => { st.posters = []; save(); m.remove(); toast('Posters automatiques'); after && after(); };
  }; draw();
}

/* =========================================================
   2. RÉCOMPENSES DE CLAN (clan complet)
   ========================================================= */
const clanDone = cl => clanCards(cl).every(c => owned(c.n));
const clanTodo = () => CLS.filter(cl => clanDone(cl) && !(st.clanW || {})[cl]);
function claimClan(cl) {
  st.clanW = st.clanW || {}; if (st.clanW[cl] || !clanDone(cl)) return;
  st.clanW[cl] = Date.now(); st.bonus = (st.bonus || 0) + 2; st.points += 100;
  st.frames = st.frames || []; const f = 'Clan ' + pad(cl); if (!st.frames.includes(f)) st.frames.push(f);
  save(); hdr(); sfx('rare'); try { SND.boom(); } catch (e) {}
  mk(box(`🏆 Clan ${esc(CLANS[cl].nm)} complet !`, 'Les 20 pilotes du clan sont dans ta collection', `<div class="cwin"><img src="img/m${cl}.webp" alt=""></div>
    <div class="rews"><span>+2 boosters</span><span>+100 points</span><span>Cadre « ${f} »</span><span>Titre « Roi des ${esc(CLANS[cl].nm)} »</span><span>Emblème du clan pour le garage</span></div>`));
}
P.titles = () => { const T = [];
  const ph = Object.keys(st.phys || {}).length; T.push(['Collectionneur en vrai', ph >= 50], ['Stratège du Draft', (st.draftW || 0) >= 10], ['Tous clans réunis', CLS.every(cl => (st.clanW || {})[cl])]); return T; };

/* =========================================================
   3. COLLECTION PHYSIQUE
   ========================================================= */
const phys = n => (st.phys || {})[n] || 0;
function physSet(n, v) { st.phys = st.phys || {}; if (v > 0) st.phys[n] = Math.min(9, v); else delete st.phys[n]; save(); }
function physModal(cl0) {
  let cl = cl0 || 1; const m = mk('', 'phys');
  const groups = CLS.map(c => [c, CLANS[c].nm]).concat([['u', 'Spéciales']]);
  const list = c => (c === 'u' ? [0, QUEEN, COLLECTOR].concat(HIDS) : clanCards(c).map(x => x.n)).filter(k => cardOf(k)).map(k => ({ k, c: cardOf(k) }));
  const draw = () => {
    const all = CLS.reduce((a, c) => a + clanCards(c).filter(x => phys(x.n)).length, 0);
    const L = list(cl), have = L.filter(x => phys(x.k)).length;
    m.innerHTML = box('📦 Ma collection physique', `<b>${all}</b>/200 cartes de clan en vrai · touche une carte pour la cocher`, `
      <div class="seg phseg">${groups.map(([c, l]) => { const h = c === 'u' ? '' : clanCards(c).filter(x => phys(x.n)).length; return `<button data-c="${c}" aria-pressed="${String(c) === String(cl)}">${esc(l)}${c === 'u' ? '' : ` <small>${h}/20</small>`}</button>`; }).join('')}</div>
      <p class="note">${cl === 'u' ? 'Ultimes, Collector et cartes Hommage' : `Clan ${pad(cl)} · ${have}/20 en vrai · ${L.filter(x => owned(x.k)).length}/20 dans l'appli`}</p>
      <div class="phg">${L.map(({ k, c: x }) => { const q = phys(k);
        return `<button data-ph="${k}" class="${q ? 'on' : ''}"><img src="${img(k)}" alt="" loading="lazy"><span>${x.num ? esc(x.num) : typeof k === 'number' ? 'N°' + pad(k) : ''} ${esc(x.name || '')}</span>${q ? `<em>✔${q > 1 ? ' ×' + q : ''}</em>` : ''}${owned(k) ? '' : '<i title="Pas encore dans l\'appli">appli ✗</i>'}</button>`; }).join('')}</div>
      <p class="note">Appui long sur une carte cochée : ajoute un exemplaire.</p>`, 1);
    m.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cl = b.dataset.c === 'u' ? 'u' : +b.dataset.c; draw(); });
    m.querySelectorAll('[data-ph]').forEach(b => { const k = nk(b.dataset.ph); let lt = null;
      b.onpointerdown = () => { lt = setTimeout(() => { lt = 'L'; physSet(k, phys(k) + 1); sfx('flip'); draw(); }, 550); };
      b.onpointerup = b.onpointerleave = () => { if (lt && lt !== 'L') clearTimeout(lt); };
      b.onclick = () => { if (lt === 'L') { lt = null; return; } physSet(k, phys(k) ? 0 : 1); sfx('flip'); draw(); }; });
  };
  draw();
}

/* =========================================================
   4. RARETÉ RÉELLE (tous les joueurs)
   ========================================================= */
let RARE = null, RARE_T = 0;
async function rareData() {
  if (RARE && Date.now() - RARE_T < 6e5) return RARE;
  if (!MPON() || !window.BDMP || !BDMP.allOwn) return null;
  try { const list = await BDMP.allOwn(); RARE = { n: list.length, own: list.map(x => x.own || '') }; RARE_T = Date.now(); } catch (e) { return null; }
  return RARE;
}
async function rareLine(el, n) {
  const R = await rareData(); if (!R || !el.isConnected) return; const i = ALLIDS().indexOf(n); if (i < 0) return;
  let k = R.own.filter(h => bitsHas(h, i)).length; if (owned(n) && !R.own.length) k = 1;
  const pct = R.n ? Math.round(k / R.n * 100) : 0;
  el.innerHTML = `<span class="rr ${pct <= 10 ? 'top' : ''}">👥 Possédée par <b>${k}</b> joueur${k > 1 ? 's' : ''} sur ${R.n}${pct <= 10 && k ? ' · très rare' : ''}</span>`;
}

/* =========================================================
   5. PARTAGE EN IMAGE
   ========================================================= */
const loadImg = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
async function shareCanvas(cv, name, text) {
  const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.9)); const file = new File([blob], name, { type: 'image/jpeg' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'BIKER DOGZ', text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const url = URL.createObjectURL(blob); const m = mk(box('📤 Ton image', 'Appui long sur l\'image pour l\'enregistrer ou la partager', `<img class="shimg" src="${url}" alt=""><div class="acts"><a class="btn" href="${url}" download="${name}">Télécharger</a></div>`));
  const o = new MutationObserver(() => { if (!m.isConnected) { o.disconnect(); URL.revokeObjectURL(url); } }); o.observe(document.body, { childList: true });
}
function bgFrame(g, W, H) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1c130c'); gr.addColorStop(1, '#070504'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const rg = g.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H * 0.45, W * 0.75); rg.addColorStop(0, 'rgba(242,182,50,.28)'); rg.addColorStop(1, 'rgba(242,182,50,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#c9962a'; g.lineWidth = 6; g.strokeRect(24, 24, W - 48, H - 48); g.strokeStyle = 'rgba(242,182,50,.35)'; g.lineWidth = 2; g.strokeRect(40, 40, W - 80, H - 80);
}
const myNom = () => { try { return (MP && MP.me && MP.me.nom) || ''; } catch (e) { return ''; } };
const who = () => myNom() || 'Un pilote';
async function shareCard(n) {
  const c = cardOf(n), W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); bgFrame(g, W, H);
  try { const lg = await loadImg('img/logo.webp'); g.drawImage(lg, W / 2 - 200, 60, 400, 196); } catch (e) {}
  try { const ci = await loadImg(img(n, 1)); const ch = 800, cw = ch * ci.width / ci.height; g.shadowColor = 'rgba(242,182,50,.7)'; g.shadowBlur = 60; g.drawImage(ci, W / 2 - cw / 2, 290, cw, ch); g.shadowBlur = 0; } catch (e) {}
  g.textAlign = 'center'; g.fillStyle = '#f6dc8c'; g.font = 'bold 62px Georgia, serif'; g.fillText(c.name || '', W / 2, 1170);
  g.fillStyle = '#d8cbb4'; g.font = '34px Georgia, serif'; g.fillText(`${c.num ? c.num : 'N°' + pad(n)} · ${c.rar || ''}`, W / 2, 1222);
  g.fillStyle = '#a8977a'; g.font = 'italic 30px Georgia, serif'; g.fillText(`${who()} l'a dans sa collection`, W / 2, 1275);
  shareCanvas(cv, `biker-dogz-${typeof n === 'number' ? pad(n) : n}.jpg`, `${c.name} (${c.rar}) dans ma collection BIKER DOGZ !`);
}
async function shareRace(w, wins) {
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); bgFrame(g, W, H);
  try { const lg = await loadImg('img/logo.webp'); g.drawImage(lg, W / 2 - 170, 56, 340, 167); } catch (e) {}
  g.textAlign = 'center'; g.fillStyle = w === 0 ? '#f6dc8c' : '#e2a0a0'; g.font = 'bold 92px Georgia, serif'; g.fillText(w === 0 ? 'VICTOIRE' : 'DÉFAITE', W / 2, 320);
  g.fillStyle = '#fff'; g.font = 'bold 64px Georgia, serif'; g.fillText(`${wins} – ${5 - wins}`, W / 2, 400);
  const res = (MT && MT.res) || []; const y0 = 450, rh = 150;
  for (let i = 0; i < res.length; i++) { const r = res[i], y = y0 + i * rh;
    g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(70, y, W - 140, rh - 14);
    try { const a = await loadImg(img(r.a.n)), b = await loadImg(img(r.b.n)); g.drawImage(a, 86, y + 8, 90, 120); g.drawImage(b, W - 176, y + 8, 90, 120); } catch (e) {}
    g.fillStyle = '#d8cbb4'; g.font = '28px Georgia, serif'; g.fillText(r.ev.nm, W / 2, y + 44);
    g.font = 'bold 34px Georgia, serif'; g.fillStyle = r.w === 0 ? '#7dff9a' : '#fff'; g.textAlign = 'right'; g.fillText(fmtS(r.ta), W / 2 - 30, y + 100);
    g.fillStyle = r.w === 1 ? '#ff8f8f' : '#fff'; g.textAlign = 'left'; g.fillText(fmtS(r.tb), W / 2 + 30, y + 100); g.textAlign = 'center'; g.fillStyle = '#a8977a'; g.fillText('vs', W / 2, y + 100); }
  g.fillStyle = '#a8977a'; g.font = 'italic 30px Georgia, serif'; g.fillText(`Course de ${who()} sur BIKER DOGZ`, W / 2, H - 70);
  shareCanvas(cv, 'biker-dogz-course.jpg', w === 0 ? `Victoire ${wins}-${5 - wins} sur BIKER DOGZ !` : 'Course BIKER DOGZ');
}

/* =========================================================
   6. HISTOIRE DES CLANS
   ========================================================= */
const CH = ['Les origines', 'Le territoire', 'Les rivaux', 'L\'épreuve', 'Le bras droit', 'La légende'];
const STORY = {
  1: ['Les Bull Terriers sont nés dans les stations-service abandonnées de la vieille route. Une seule loi, celle de Phoenix, et au-dessus de lui la couronne du King. Le reste, ce sont des Julian qui démarrent au premier coup de kick.',
    'Leur territoire, ce sont les lignes droites brûlées par le soleil. Tequila, Rusty et Wild y font leurs premiers runs, phares éteints, pour apprendre à sentir la route.',
    'Outlaw et Bandit ont longtemps roulé seuls. C\'est Rocket qui les a convaincus qu\'une meute file plus vite qu\'un loup solitaire.',
    'Pour porter les couleurs du clan, il faut tenir tête à Thunder sur trois virages sans lâcher la poignée. Beaucoup ont essayé. Peu ont réussi.',
    'Indiana et Vixen veillent sur la meute. Lui connaît chaque piste du désert, elle repère un piège à des kilomètres.',
    'On raconte que Phoenix a fini sa première course en flammes, et qu\'il est reparti dans la nuit. Depuis, aucun Bull Terrier n\'abandonne, et Phoenix ne s\'incline que devant le King.'],
  2: ['Les Cane Corso roulent comme ils ont toujours vécu : en légion. Leurs Mercer & Kessler avancent en formation serrée, chrome contre chrome.',
    'Ils tiennent les grandes avenues et les ponts d\'acier. Brutus, Diesel et Goliath gardent l\'entrée de la ville comme des sentinelles.',
    'Valkyrie et Havoc ont fait du clan une machine de guerre sur bitume. Ici, chaque pilote connaît sa place dans la colonne.',
    'Le baptême se fait sur la grande ligne droite : tenir l\'aspiration de Kaiser jusqu\'au bout, sans jamais le doubler. Le respect avant la vitesse.',
    'Reine et Juggernaut sont les bras droits d\'Imperator : elle décide de la manœuvre, il l\'exécute. À eux deux, ils ont ramené le clan au sommet après des années dans l\'ombre.',
    'Imperator n\'élève jamais la voix. Quand son moteur gronde au bout du boulevard, toute la ville sait qui commande. Seul le King peut lui donner un ordre.'],
  3: ['Les American Staff ont grandi dans les orages. Leurs Calder rugissent quand le tonnerre éclate, comme pour lui répondre.',
    'Leur terrain, ce sont les routes de crête balayées par le vent. Flint, Jett et Mako y apprennent à rouler quand le ciel se déchire.',
    'Juno et Raptor ont fondé la tradition : on ne fuit pas la tempête, on court devant elle.',
    'Pour être accepté, il faut finir la descente de Brimstone sous la pluie sans poser le pied. Banshee chronomètre, et il ne pardonne rien.',
    'Tempest et Stratos sont les deux faces de l\'orage : l\'un frappe comme la foudre, l\'autre plane au-dessus de la mêlée.',
    'Ares est le dieu de cette route. Quand il prend le départ, même la pluie semble attendre son signal. Lui-même n\'attend que celui du King.'],
  4: ['Les Dobermann roulent en Castellani et en costume. Élégance, précision, discrétion : un clan né dans les ruelles de la vieille Italie.',
    'Ils règnent sur les cols en lacets, là où chaque virage se négocie au millimètre. Vesper, Nero et Dante y ont gravé leurs premières traces.',
    'Tempra et Belladonna ont imposé leur règle : on ne gagne pas en criant, on gagne en sortant du virage avant les autres.',
    'L\'épreuve d\'entrée est un seul virage, la nuit, devant Isolde. Elle juge la trajectoire, pas le chrono.',
    'Seraph et Vortex sont les ombres du parrain. On ne les voit jamais arriver, on les voit seulement repartir.',
    'Cesare ne court plus que pour les grandes occasions. Ce soir-là, toute la famille se tait pour écouter sa Castellani. Le parrain n\'a qu\'un seul maître : le King.'],
  5: ['Les Bouledogues anglais roulent en Ashby & Crane, thé dans la sacoche et moustache impeccable. Les gentlemen de la route.',
    'Leur domaine, ce sont les routes de campagne humides et les pavés des vieux bourgs. Puck, Wilbur et Hamish y paradent le dimanche.',
    'Tilda et Rupert ont fondé le club dans l\'arrière-salle d\'un pub. Le règlement tient sur une seule ligne : on salue toujours son adversaire.',
    'Pour obtenir l\'écusson, il faut boucler le tour du comté sous la pluie, sans une tache sur la veste. Prudence vérifie.',
    'Wallace et Sterling sont les piliers du club : l\'un pour la stratégie, l\'autre pour le panache.',
    'Kingsley a fait la course du siècle sans jamais froisser sa tunique de garde royal. Depuis, c\'est lui qu\'on appelle le Roi de la lande, mais il répond toujours qu\'il n\'y a qu\'un seul roi : le King.'],
  6: ['Les Chow-Chow viennent des montagnes de l\'Est, où l\'on apprend la patience avant la vitesse. Leurs Tsurugi filent comme des lames.',
    'Ils gardent les routes de montagne entre les temples. Tankard, Bixby et Jagger y montent la garde au lever du soleil.',
    'Kaida et Ayame ont transmis le code du clan : rester calme quand tout va trop vite.',
    'L\'épreuve se court à l\'aube, entre les cerisiers. Dreadnought attend au dernier lacet : personne ne passe sans son accord.',
    'Sovereign et Caldera, le souverain et le volcan. L\'un réfléchit, l\'autre explose, et ensemble ils ne perdent presque jamais.',
    'Shogun a gagné sa dernière course sans regarder une seule fois derrière lui. Ses adversaires, eux, n\'ont vu que son feu arrière. Shogun ne s\'incline que devant la Queen.'],
  7: ['Les Bergers allemands roulent en Falkenrad avec la rigueur d\'une horloge. Chaque départ est préparé, chaque réglage noté.',
    'Leur territoire, ce sont les autoroutes sans limite et les forêts noires. Falk, Ansel et Rurik y patrouillent à vitesse constante.',
    'Greta et Volker ont écrit le premier carnet de route du clan. On y apprend tout, du pneu à la trajectoire.',
    'L\'examen d\'entrée se passe devant Sigrid, chronomètre en main : trois tours identiques au dixième près.',
    'Wotan et Reinhardt dirigent l\'escadron. Le premier trace la route, le second s\'assure que personne ne reste en arrière.',
    'Alaric a mené la meute sur toutes les routes d\'Europe. On dit qu\'il n\'a jamais raté un départ, et qu\'il ne prend ses ordres que de la Queen.'],
  8: ['Les Huskys viennent du Grand Nord. Leurs Kaamos démarrent par moins trente degrés, et c\'est là qu\'ils sont les plus heureux.',
    'Ils tracent leurs pistes sur la glace et la neige. Kiska, Tundra et Aput y apprennent à glisser sans jamais tomber.',
    'Iska et Aurore ont uni les meutes dispersées. Depuis, le clan court ensemble, comme un traîneau.',
    'Pour rejoindre le clan, il faut traverser le lac gelé de nuit, guidé seulement par les étoiles. Boreal attend sur l\'autre rive.',
    'Sval et Yukon sont les éclaireurs. Ils sentent la tempête arriver bien avant qu\'elle ne frappe.',
    'Arcturus porte le nom de l\'étoile qui guide les voyageurs du Nord. Quand il est en tête, la meute ne se perd jamais. Au-dessus de lui, il n\'y a que la Queen.'],
  9: ['Les Rottweilers roulent en Dubplate au rythme des basses. Leur clan est né autour d\'un sound system, un soir d\'été.',
    'Ils tiennent les quais du port et les rues qui vibrent la nuit. Zion, Solaro et Pimento y lancent les premières courses.',
    'Selector et Amara ont fait du clan une famille. Ici, on court pour la musique autant que pour la victoire.',
    'L\'épreuve se fait au son : finir la course avant la fin du morceau de Bassline. Pas une seconde de plus.',
    'Majesty et Zuri, la force tranquille et l\'étincelle. Leur duo fait danser tout le port.',
    'Emperor n\'a jamais perdu une course sur son quai. Quand il démarre, les basses s\'arrêtent pour l\'écouter. Il ne baisse le volume que pour la Queen.'],
  10: ['Les Shar-Peï roulent en JG Moto, entre néons et vieilles ruelles. Un clan né dans le bruit des grandes villes de l\'Est.',
    'Leur terrain, ce sont les toits, les marchés de nuit et les tunnels éclairés. Lian, Bao et Xun connaissent chaque raccourci.',
    'Nuo et Shen ont mis de l\'ordre dans les bandes rivales. Le clan a une seule règle : rester ensemble.',
    'Pour être accepté, il faut traverser le marché de nuit en pleine heure d\'affluence sans toucher un seul étal. Su observe depuis les toits.',
    'Mo et Wei sont les deux mains du clan : l\'une protège, l\'autre frappe.',
    'Jun parle peu et roule vite. Dans toute la ville, on dit qu\'il est la seule légende à n\'avoir jamais été rattrapée. Il a pourtant prêté serment à une seule personne : la Queen.'],
};
P.story = cl => storyModal(cl); P.shareCard = n => shareCard(n);
function storyModal(cl) {
  const R = st.route || {}; const S = STORY[cl] || [];
  mk(box(`📖 L'histoire des ${esc(CLANS[cl].nm)}`, `Clan ${pad(cl)} · chaque étape gagnée de la Route débloque un chapitre`, `<div class="story" style="--cc:${CLANS[cl].c}"><img class="sme" src="img/m${cl}.webp" alt="">
    ${S.map((t, i) => { const ok = R[rKey(cl, i)]; return `<article class="${ok ? '' : 'lock'}"><h3><span>${i + 1}</span>${CH[i]}</h3>${ok ? `<p>${esc(t)}</p>` : `<p class="note">🔒 Gagne l'étape ${i + 1}${i === 5 ? ' (boss)' : ''} pour lire ce chapitre.</p>`}</article>`; }).join('')}</div>`));
}

/* =========================================================
   7. MODE DRAFT
   ========================================================= */
function draftGo() {
  const pool = CARDS.filter(c => c.n >= 1 && c.n <= 200 && owned(c.n));
  if (pool.length < 8) { toast('Il te faut au moins 8 pilotes de clan pour un Draft'); return; }
  const team = []; let round = 0, offer = [];
  const m = mk('', 'draft');
  const deal = () => { const left = pool.filter(c => !team.includes(c.n)); offer = left.sort(() => Math.random() - 0.5).slice(0, 3).map(c => c.n); };
  const draw = () => {
    m.innerHTML = box(`🎴 Draft · pioche ${round + 1}/5`, 'Choisis 1 pilote parmi 3. Tous les pilotes roulent en ★1, l\'ordinateur pioche à égalité.', `
      <div class="dteam">${[0, 1, 2, 3, 4].map(i => team[i] !== undefined ? `<img src="${img(team[i])}" alt="">` : '<span></span>').join('')}</div>
      <div class="doffer">${offer.map(n => `<button data-d="${n}"><img src="${img(n, 1)}" alt=""><b>${nm(n)}</b><small style="color:${RCOL[byId[n].rar]}">${byId[n].rar}</small><small>P${byId[n].P} V${byId[n].V} D${byId[n].D} I${byId[n].I} M${byId[n].M}</small></button>`).join('')}</div>`);
    m.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { team.push(+b.dataset.d); sfx('flip'); round++;
      if (round < 5) { deal(); draw(); return; }
      m.remove();
      const used = new Set(team), opp = team.map(n => { const r = byId[n].rar; const c = CARDS.filter(x => x.n >= 1 && x.n <= 200 && x.rar === r && !used.has(x.n)).sort(() => Math.random() - 0.5)[0]; used.add(c.n); return c.n; });
      startMatch(team.slice(), { cl: byId[opp[0]].cl, team: opp, lv: 1 }, { kind: 'draft', lvl: 'run', flat: 1 }); });
  };
  deal(); draw();
}

/* =========================================================
   8. HISTORIQUE DES COURSES
   ========================================================= */
const KIND = { free: 'Course libre', route: 'Route des Clans', boss: 'Boss du jour', ami: 'Défi ami', draft: 'Draft', tuto: 'Tutoriel' };
P.histPush = (w, wins) => {
  try { if (!MT || !MT.res || !MCTX || MCTX.kind === 'tuto') return;
    st.hist = st.hist || [];
    st.hist.unshift({ t: Date.now(), k: MCTX.kind, l: MCTX.lvl || '', pm: MCTX.pilot ? 1 : 0, w, s: wins, cl: MT.oppCl || 0, r: MT.res.map(x => [x.ev.id, x.a.n, x.a.lv || 1, x.b.n, x.b.lv || 1, Math.round(x.ta * 100), Math.round(x.tb * 100)]) });
    st.hist.length = Math.min(st.hist.length, 20);
    if (MCTX.kind === 'draft' && w === 0) st.draftW = (st.draftW || 0) + 1;
    save();
  } catch (e) {}
};
function histModal() {
  const H = st.hist || [], EV = {}; RACE.EVENTS.forEach(e => EV[e.id] = e.nm);
  const m = mk(box('🕘 Historique des courses', H.length ? `Tes ${H.length} dernière${H.length > 1 ? 's' : ''} course${H.length > 1 ? 's' : ''}` : 'Aucune course enregistrée pour l\'instant', `<div class="hist">${H.map((h, i) => {
    const d = new Date(h.t), when = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    return `<details class="${h.w === 0 ? 'win' : 'loss'}"><summary><b>${h.w === 0 ? 'Victoire' : 'Défaite'} ${h.s}–${5 - h.s}</b><span>${KIND[h.k] || h.k}${h.pm ? ' · Pilote' : ''}</span><small>${when}</small>${h.cl ? `<img src="img/m${h.cl}.webp" alt="">` : ''}</summary>
      <ol>${h.r.map(r => `<li class="${r[5] <= r[6] ? 'w' : 'l'}"><img src="${img(r[1])}" alt=""><div><em>${esc(EV[r[0]] || r[0])}</em><span><b>${fmtS(r[5] / 100)}</b> vs ${fmtS(r[6] / 100)}</span><small>${nm(r[1])}${r[2] > 1 ? ' ★' + r[2] : ''} contre ${nm(r[3])}${r[4] > 1 ? ' ★' + r[4] : ''}</small></div><img src="${img(r[3])}" alt=""></li>`).join('')}</ol></details>`; }).join('')}</div>`, 1));
  return m;
}

/* =========================================================
   9. AIDE DE JEU SUR TABLE (partie avec les vraies cartes)
   ========================================================= */
const TK = 'bd_table';
let TB = null; try { TB = JSON.parse(localStorage.getItem(TK) || 'null'); } catch (e) { TB = null; }
const tsave = () => { try { localStorage.setItem(TK, JSON.stringify(TB)); } catch (e) {} };
const tnew = () => ({ ph: 'setup', mode: 'normal', libre: 0, p: [{ nom: myNom() || 'Joueur 1', cl: 1, pick: [] }, { nom: 'Joueur 2', cl: 2, pick: [] }], cur: 0, turn: 1, log: [] });
const need = () => TB.mode === 'rapide' ? 3 : 5;
const ultFor = cl => cl >= 6 ? QUEEN : 0;
const allowed = (pl, n) => { const c = byId[n]; if (!c) return false; if (TB.libre) { const t = pl.pick.map(x => byId[x]); if (c.rar === 'Légendaire' || isUlt(n)) { if (t.some(x => x.rar === 'Légendaire' || isUlt(x.n))) return false; } if (c.rar === 'Ultra Rare' && t.filter(x => x.rar === 'Ultra Rare').length >= 2) return false; } return true; };
function viewTable() {
  if (!TB) TB = tnew();
  if (TB.ph === 'setup') return tSetup();
  return tPlay();
}
function tSetup() {
  const pl = TB.p[TB.cur], N = need(), other = TB.p[1 - TB.cur];
  const L = clanCards(pl.cl).concat([byId[ultFor(pl.cl)]]).filter(Boolean);
  $('#main').innerHTML = `<section class="view tbl">
    <div class="thd"><button class="chip" id="tBack">‹ Garage</button><h1>🎲 Aide de jeu</h1><button class="chip" id="tRules">📘 Règles</button></div>
    <p class="note">Pour jouer avec les vraies cartes : l'appli compte les PV, la recharge des capacités, les tours et lance les dés.</p>
    <div class="seg"><button data-md="normal" aria-pressed="${TB.mode === 'normal'}">Partie normale <small>5 pilotes · 3 en piste</small></button><button data-md="rapide" aria-pressed="${TB.mode === 'rapide'}">Partie rapide <small>3 pilotes, sans stand</small></button></div>
    <label class="tlib"><input type="checkbox" id="tLib" ${TB.libre ? 'checked' : ''}> Variante libre (clans mélangés, max 1 Légendaire/Ultime et 2 Ultra Rares)</label>
    <div class="seg tpl">${TB.p.map((p, i) => `<button data-pl="${i}" aria-pressed="${TB.cur === i}"><b>${esc(p.nom)}</b><small>${p.pick.length}/${N} pilotes</small></button>`).join('')}</div>
    <div class="tname"><input id="tNom" maxlength="20" value="${esc(pl.nom)}" aria-label="Nom du joueur"></div>
    <div class="cclans tcl">${CLS.map(cl => `<button data-cl="${cl}" aria-pressed="${pl.cl === cl}" style="--cc:${CLANS[cl].c}" ${!TB.libre && other.pick.length && clanOf(other.pick.find(n => n !== 0 && n !== QUEEN)) === cl ? 'disabled' : ''}><img src="img/m${cl}.webp" alt=""><small>${esc(CLANS[cl].nm)}</small></button>`).join('')}</div>
    <div class="tsel">${[...Array(N)].map((_, i) => { const n = pl.pick[i]; return `<button data-un="${i}" class="${n !== undefined ? 'on' : ''}">${n !== undefined ? `<img src="${img(n)}" alt="">` : ''}<small>${i < 3 ? 'Piste' : 'Stand'} ${i < 3 ? i + 1 : i - 2}</small></button>`; }).join('')}</div>
    <div class="grid tgrid">${L.map(c => { const on = pl.pick.includes(c.n); return `<button class="tc ${on ? 'on' : ''}" data-tp="${c.n}" ${!on && (pl.pick.length >= N || !allowed(pl, c.n)) ? 'disabled' : ''}><img src="${img(c.n)}" alt="" loading="lazy"><span>${esc(c.name)}</span></button>`; }).join('')}</div>
    <div class="acts" style="justify-content:center"><button class="btn red" id="tGo" ${TB.p.every(p => p.pick.length === N) ? '' : 'disabled'}>Commencer la partie</button><button class="btn ghost" id="tRaz">Réinitialiser</button></div>
  </section>`;
  const re = () => { tsave(); tSetup(); };
  $('#tBack').onclick = () => route('garage'); $('#tRules').onclick = rulesModal;
  $('#main').querySelectorAll('[data-md]').forEach(b => b.onclick = () => { TB.mode = b.dataset.md; TB.p.forEach(p => p.pick = p.pick.slice(0, need())); re(); });
  $('#tLib').onchange = e => { TB.libre = e.target.checked ? 1 : 0; TB.p.forEach(p => p.pick = []); re(); };
  $('#main').querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { TB.cur = +b.dataset.pl; re(); });
  $('#tNom').onchange = e => { pl.nom = e.target.value.trim() || ('Joueur ' + (TB.cur + 1)); re(); };
  $('#main').querySelectorAll('[data-cl]').forEach(b => b.onclick = () => { pl.cl = +b.dataset.cl; if (!TB.libre) pl.pick = []; re(); });
  $('#main').querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { const n = +b.dataset.tp, i = pl.pick.indexOf(n); if (i >= 0) pl.pick.splice(i, 1); else if (pl.pick.length < need()) pl.pick.push(n); sfx('flip'); re(); });
  $('#main').querySelectorAll('[data-un]').forEach(b => b.onclick = () => { const i = +b.dataset.un; if (pl.pick[i] !== undefined) { pl.pick.splice(i, 1); re(); } });
  $('#tRaz').onclick = () => { TB = tnew(); re(); };
  $('#tGo').onclick = () => { const N = need();
    TB.t = TB.p.map(p => p.pick.map((n, i) => ({ n, pv: 100, cd: 0, used: 0, ko: 0, at: i < 3 ? 'piste' : 'stand' })));
    TB.ph = 'play'; TB.turn = 1; TB.log = []; TB.done = null; tsave(); sfx('rev'); tPlay(); };
}
function tAb(n) { const ab = AB[n] || {}; return ab; }
function tRecharge(n) { const ab = tAb(n), c = byId[n]; if (ab.passive) return null; if (ab.once) return 'once'; if (ab.cd) return ab.cd; return waitFor(c.M); }
function tCheckEnd() {
  const out = TB.t.map(team => team.every(x => x.ko));
  if (out[0] || out[1]) { TB.done = { w: out[0] && out[1] ? -1 : out[0] ? 1 : 0, why: 'K.-O.' }; return; }
}
function tPlay() {
  const T = TB.t, piste = T.map(team => team.filter(x => x.at === 'piste'));
  const order = piste.flatMap((team, k) => team.filter(x => !x.ko).map(x => ({ x, k, c: byId[x.n] }))).sort((a, b) => b.c.V - a.c.V || b.c.I - a.c.I);
  const pvTot = k => T[k].reduce((a, x) => a + (x.ko ? 0 : x.pv), 0);
  const tile = (x, k, i) => { const c = byId[x.n], rc = tRecharge(x.n), ab = tAb(x.n);
    const capState = rc === null ? '<span class="tcap auto">Capacité automatique</span>' : rc === 'once' ? (x.used ? '<span class="tcap off">Capacité utilisée</span>' : `<button class="tcap" data-cap="${k}:${i}">Capacité (1 fois)</button>`) : x.cd > 0 ? `<span class="tcap off">Dispo au tour ${TB.turn + x.cd}</span>` : `<button class="tcap" data-cap="${k}:${i}">Utiliser la capacité</button>`;
    return `<div class="tt ${x.ko ? 'ko' : ''}" data-k="${k}" data-i="${i}"><img src="${img(x.n)}" alt="" data-zoom="${x.n}"><div class="tti"><b>${esc(c.name)}</b><small>P${c.P} V${c.V} D${c.D} I${c.I} M${c.M}</small>
      <div class="pvb"><i style="width:${x.pv}%;background:${x.pv > 50 ? '#3fcf6a' : x.pv > 25 ? '#f2b632' : '#e34b4b'}"></i><span>${x.ko ? 'K.-O.' : x.pv + ' PV'}</span></div>
      ${x.ko ? (T[k].some(y => y.at === 'stand' && !y.ko) ? `<button class="chip sub" data-rep="${k}:${i}">Remplacer par un pilote du stand</button>` : '') : `<div class="pvbtn">${[-10, -5, -1, 1, 5, 10].map(v => `<button data-pv="${k}:${i}:${v}">${v > 0 ? '+' : ''}${v}</button>`).join('')}<button data-pvx="${k}:${i}">±…</button></div>${capState}`}
      <details class="abd"><summary>${esc(c.ab || 'Capacité')}</summary><p>${esc(c.txt || '')}</p><p class="abr">En course : ${esc(RACE.abText(c))}</p></details></div></div>`; };
  const stand = k => T[k].map((x, i) => ({ x, i })).filter(o => o.x.at === 'stand');
  $('#main').innerHTML = `<section class="view tbl play">
    <div class="thd"><button class="chip" id="tBack">‹ Garage</button><h1>Tour <b>${TB.turn}</b><small>/20</small></h1><button class="chip" id="tRules">📘 Règles</button></div>
    ${TB.done ? `<div class="tend"><h2>${TB.done.w < 0 ? 'Match nul' : '🏆 ' + esc(TB.p[TB.done.w].nom) + ' gagne !'}</h2><p class="note">${TB.done.why}</p><div class="acts" style="justify-content:center"><button class="btn red" id="tAgain">Revanche (mêmes équipes)</button><button class="btn ghost" id="tNew">Nouvelle partie</button></div></div>` : ''}
    <div class="torder"><small>Ordre de jeu (Vitesse imprimée)</small><div>${order.map((o, j) => `<span class="p${o.k}"><em>${j + 1}</em>${esc(o.c.name)} <small>${o.c.V}</small></span>`).join('')}</div></div>
    <div class="tcols">${[0, 1].map(k => `<div class="tcol p${k}"><h3>${esc(TB.p[k].nom)} <small>${pvTot(k)} PV au total</small></h3>${T[k].map((x, i) => x.at === 'piste' ? tile(x, k, i) : '').join('')}
      ${stand(k).length ? `<div class="tstand"><small>Au stand</small>${stand(k).map(o => `<span class="${o.x.ko ? 'ko' : ''}">${o.x.ko ? 'K.-O.' : '🂠 Caché'}</span>`).join('')}</div>` : ''}</div>`).join('')}</div>
    <div class="ttools"><button class="btn" id="tDice">🎲 Dé 1-100</button><button class="btn" id="tDmg">⚔️ Attaque</button><button class="btn red" id="tNext" ${TB.done ? 'disabled' : ''}>Tour suivant ▸</button></div>
    <div class="acts" style="justify-content:center"><button class="btn ghost" id="tUndo" ${TB.log.length ? '' : 'disabled'}>↶ Annuler la dernière action</button><button class="btn ghost" id="tQuit">Abandonner la partie</button></div>
  </section>`;
  const snap = () => { TB.log.push(JSON.stringify({ t: TB.t, turn: TB.turn, done: TB.done })); if (TB.log.length > 30) TB.log.shift(); };
  const re = () => { tCheckEnd(); tsave(); tPlay(); };
  const setPv = (k, i, v) => { const x = T[k][i]; snap(); x.pv = Math.max(0, Math.min(100, x.pv + v)); if (x.pv === 0) { x.ko = 1; sfx('ko'); } else sfx('hit'); re(); };
  $('#tBack').onclick = () => route('garage'); $('#tRules').onclick = rulesModal;
  $('#main').querySelectorAll('[data-pv]').forEach(b => b.onclick = () => { const [k, i, v] = b.dataset.pv.split(':').map(Number); setPv(k, i, v); });
  $('#main').querySelectorAll('[data-pvx]').forEach(b => b.onclick = () => { const [k, i] = b.dataset.pvx.split(':').map(Number); const v = prompt('Points de vie à retirer (nombre) ou à ajouter (+nombre) :', '');
    if (v === null || v.trim() === '') return; const s = v.trim(), num = parseInt(s.replace('+', ''), 10); if (isNaN(num)) return; setPv(k, i, s.startsWith('+') ? num : -Math.abs(num)); });
  $('#main').querySelectorAll('[data-cap]').forEach(b => b.onclick = () => { const [k, i] = b.dataset.cap.split(':').map(Number), x = T[k][i], rc = tRecharge(x.n); snap(); if (rc === 'once') x.used = 1; else x.cd = rc + 1; sfx('ab'); re(); });
  $('#main').querySelectorAll('[data-rep]').forEach(b => b.onclick = () => { const [k, i] = b.dataset.rep.split(':').map(Number); const S = stand(k).filter(o => !o.x.ko);
    const m = mk(box('Qui entre en piste ?', 'Le pilote du stand arrive avec 100 PV', `<div class="doffer">${S.map(o => `<button data-sw="${o.i}"><img src="${img(o.x.n)}" alt=""><b>${nm(o.x.n)}</b></button>`).join('')}</div>`));
    m.querySelectorAll('[data-sw]').forEach(c => c.onclick = () => { snap(); const j = +c.dataset.sw; T[k][j].at = 'piste'; T[k][j].pv = 100; T[k][i].at = 'out'; m.remove(); sfx('rev'); re(); }); });
  $('#main').querySelectorAll('[data-zoom]').forEach(im => im.onclick = () => cardModal(+im.dataset.zoom));
  $('#tNext').onclick = () => { snap(); TB.t.forEach(team => team.forEach(x => { if (x.cd > 0) x.cd--; }));
    if (TB.turn >= 20) { const a = pvTot(0) + stand(0).reduce((s, o) => s + (o.x.ko ? 0 : o.x.pv), 0), b = pvTot(1) + stand(1).reduce((s, o) => s + (o.x.ko ? 0 : o.x.pv), 0);
      TB.done = { w: a === b ? -1 : a > b ? 0 : 1, why: `Fin des 20 tours · ${a} PV contre ${b} PV (piste + stand)` }; }
    else TB.turn++; sfx('rev'); re(); };
  $('#tUndo').onclick = () => { const L = TB.log.pop(); if (!L) return; const o = JSON.parse(L); TB.t = o.t; TB.turn = o.turn; TB.done = o.done; tsave(); tPlay(); };
  $('#tQuit').onclick = () => { if ($('#tQuit').dataset.c) { TB.ph = 'setup'; tsave(); tSetup(); } else { $('#tQuit').dataset.c = 1; $('#tQuit').textContent = 'Confirmer l\'abandon'; } };
  const ag = $('#tAgain'); if (ag) ag.onclick = () => { TB.t = TB.p.map(p => p.pick.map((n, i) => ({ n, pv: 100, cd: 0, used: 0, ko: 0, at: i < 3 ? 'piste' : 'stand' }))); TB.turn = 1; TB.done = null; TB.log = []; tsave(); tPlay(); };
  const nw = $('#tNew'); if (nw) nw.onclick = () => { TB.ph = 'setup'; TB.p.forEach(p => p.pick = []); tsave(); tSetup(); };
  $('#tDice').onclick = diceModal;
  $('#tDmg').onclick = () => dmgModal(setPv);
}
function diceModal() {
  const m = mk(box('🎲 Dé 1 à 100', 'Comme les 2 dés à 10 faces : si le résultat est inférieur ou égal à la chance, l\'effet réussit', `<div class="dice"><b id="dv">?</b></div><label class="dch">Chance de réussite : <input id="dCh" type="number" min="0" max="100" placeholder="%"></label><p class="note" id="dRes"></p><div class="acts"><button class="btn red" id="dRoll">Lancer</button></div>`));
  m.querySelector('#dRoll').onclick = () => { const el = m.querySelector('#dv'); let k = 0; sfx('flip');
    const it = setInterval(() => { el.textContent = 1 + Math.floor(Math.random() * 100); if (++k > 12) { clearInterval(it); const v = 1 + Math.floor(Math.random() * 100); el.textContent = v; const ch = parseInt(m.querySelector('#dCh').value, 10);
      m.querySelector('#dRes').innerHTML = isNaN(ch) ? '' : v <= ch ? `<b style="color:#7dff9a">Réussi</b> (${v} ≤ ${ch})` : `<b style="color:#ff8f8f">Raté</b> (${v} > ${ch})`; sfx(v <= ch ? 'crit' : 'miss'); } }, 55); };
}
function dmgModal(setPv) {
  const T = TB.t, live = k => T[k].map((x, i) => ({ x, i, k })).filter(o => o.x.at === 'piste' && !o.x.ko);
  let A = null, D = null; const m = mk('', 'dmg');
  const draw = () => {
    const a = A && byId[A.x.n], d = D && byId[D.x.n];
    const base = a && d ? Math.max(5, Math.round(10 + (a.P - d.D) / 5 + 1e-9)) : null, crit = a ? Math.max(0, Math.round((a.I - 60) / 2)) : null;
    m.innerHTML = box('⚔️ Attaque de base', 'Dégâts = 10 + (Puissance − Défense) ÷ 5, minimum 5 · critique : (Instinct − 60) ÷ 2 %', `
      <p class="note">1. Qui attaque ?</p><div class="pick2">${[0, 1].flatMap(k => live(k)).map(o => `<button data-a="${o.k}:${o.i}" class="p${o.k} ${A && A.k === o.k && A.i === o.i ? 'on' : ''}"><img src="${img(o.x.n)}" alt=""><small>${nm(o.x.n)}</small></button>`).join('')}</div>
      ${A ? `<p class="note">2. Quelle cible ?</p><div class="pick2">${live(1 - A.k).map(o => `<button data-t="${o.k}:${o.i}" class="p${o.k} ${D && D.k === o.k && D.i === o.i ? 'on' : ''}"><img src="${img(o.x.n)}" alt=""><small>${nm(o.x.n)} · ${o.x.pv} PV</small></button>`).join('')}</div>` : ''}
      ${base !== null ? `<div class="dmgr"><span>Dégâts normaux <b>${base}</b></span><span>Critique (${crit} %) <b>${Math.round(base * 1.5)}</b></span></div>
        <p class="note" id="cRes"></p>
        <div class="acts"><button class="btn red" id="hRoll">🎲 Lancer pour le critique et appliquer</button><button class="btn" id="hN">Appliquer ${base}</button><button class="btn" id="hC">Appliquer ${Math.round(base * 1.5)} (critique)</button></div>` : ''}`);
    m.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const [k, i] = b.dataset.a.split(':').map(Number); A = { k, i, x: T[k][i] }; D = null; draw(); });
    m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const [k, i] = b.dataset.t.split(':').map(Number); D = { k, i, x: T[k][i] }; draw(); });
    const ap = v => { m.remove(); setPv(D.k, D.i, -v); toast(`${nm(D.x.n)} perd ${v} PV`); };
    const hN = m.querySelector('#hN'); if (hN) { hN.onclick = () => ap(base); m.querySelector('#hC').onclick = () => ap(Math.round(base * 1.5));
      m.querySelector('#hRoll').onclick = () => { const v = 1 + Math.floor(Math.random() * 100), ok = v <= crit; m.querySelector('#cRes').innerHTML = `Dé : <b>${v}</b> · ${ok ? '<b style="color:#7dff9a">COUP CRITIQUE !</b>' : 'pas de critique'}`; sfx(ok ? 'crit' : 'hit'); setTimeout(() => ap(ok ? Math.round(base * 1.5) : base), 900); }; }
  };
  draw();
}
function rulesModal() {
  mk(box('📘 Règles en bref', 'Livret de règles v1 · le texte d\'une carte l\'emporte toujours sur le livret', `<div class="rules">
    <h3>Mise en place</h3><p>Chaque joueur choisit un clan différent et 5 pilotes de ce clan : 3 en piste face visible, 2 au stand face cachée. Tous commencent à 100 PV (jamais plus). The King joue avec les clans 001 à 005, The Queen avec les clans 006 à 010.</p>
    <h3>Un tour</h3><p>Tous les pilotes en piste jouent par Vitesse décroissante (bonus et malus compris ; égalité : le plus fort en Instinct, puis un dé). Chacun fait UNE action : une attaque de base sur un adversaire en piste, ou sa capacité spéciale si elle est disponible.</p>
    <h3>Recharge de la capacité</h3><p>Maîtrise 90+ : 1 tour d'attente · 80 à 89 : 2 tours · 79 et moins : 3 tours. Si la carte donne sa propre limite, c'est la carte qui compte. Les capacités « Lorsque… », « Si… est mis K.-O. », « La première fois que… » se déclenchent seules.</p>
    <h3>Dégâts</h3><p>Attaque de base : 10 + (Puissance − Défense de la cible) ÷ 5, arrondi, minimum 5. Coup critique : (Instinct − 60) ÷ 2 % de chance, dégâts × 1,5. Les dégâts écrits sur une carte sont fixes : pas de Défense, pas de critique.</p>
    <h3>Tirages</h3><p>Pour toute chance en %, lance les 2 dés à 10 faces (dizaines + unités, 00 = 100) : réussi si le résultat est inférieur ou égal à la chance.</p>
    <h3>K.-O. et fin</h3><p>À 0 PV, le pilote quitte la piste ; en fin de tour, il est remplacé par un pilote du stand (100 PV). On gagne quand les 5 pilotes adverses sont K.-O. Après 20 tours, le plus haut total de PV restants (piste + stand) l'emporte.</p>
    <h3>Effets</h3><p>« Pendant 2 tours » = le tour où l'effet est lancé et le suivant. Des capacités différentes se cumulent, la même relancée repart simplement. Une statistique ne descend jamais sous 1.</p></div>`, 1));
}
P.views = { table: viewTable };

/* =========================================================
   HOOKS appelés par app.js
   ========================================================= */
P.garageHook = () => {
  const anchor = $('#gx') || $('#g3d') || $('#main .ggrid') || $('#main section'); if (!anchor) return;
  const row = document.createElement('div'); row.className = 'erow plusrow';
  const todo = clanTodo().length;
  row.innerHTML = `<button class="eb" id="pDeco"><span class="pic">🎨</span><b>Décorer</b><span>Néon, ambiance, emblème, posters</span></button>
    <button class="eb" id="pPhys"><span class="pic">📦</span><b>Collection en vrai</b><span>${Object.keys(st.phys || {}).length} carte${Object.keys(st.phys || {}).length > 1 ? 's' : ''} cochée${Object.keys(st.phys || {}).length > 1 ? 's' : ''}</span></button>
    ${todo ? `<button class="eb hot" id="pClan"><span class="pic">🏆</span><b>Clan complet !</b><span>Récompense à réclamer</span><em class="badge">${todo}</em></button>` : ''}`;
  anchor.insertAdjacentElement('afterend', row);
  $('#pDeco').onclick = decoModal; $('#pPhys').onclick = () => physModal();
  const pc = $('#pClan'); if (pc) pc.onclick = () => { route('collection'); };
};
P.collHook = () => {
  const sec = $('#main section'); if (!sec) return;
  const todo = clanTodo(), done = Object.keys(st.clanW || {}).map(Number);
  const box2 = document.createElement('div'); box2.className = 'clanrw';
  box2.innerHTML = `${todo.map(cl => `<div class="crw hot" style="--cc:${CLANS[cl].c}"><img src="img/m${cl}.webp" alt=""><div><b>Clan ${esc(CLANS[cl].nm)} complet !</b><span>+2 boosters · +100 points · cadre · emblème du garage</span></div><button class="btn red sm" data-claim="${cl}">Réclamer</button></div>`).join('')}
    <div class="crw"><span class="pic">🏅</span><div><b>Clans complétés : ${done.length}/10</b><span>Réunis les 20 pilotes d'un clan pour gagner sa récompense</span></div><button class="btn ghost sm" id="cPhys">📦 En vrai</button></div>`;
  const h = sec.querySelector('h1, .hero, .chead'); (h ? h : sec.firstElementChild).insertAdjacentElement('afterend', box2);
  box2.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => { claimClan(+b.dataset.claim); viewCollection(); });
  $('#cPhys').onclick = () => physModal();
};
P.cardHook = (m, n) => {
  const info = m.querySelector('.info'); if (!info) return;
  const bar = document.createElement('div'); bar.className = 'plusbar';
  const isClan = typeof n === 'number';
  bar.innerHTML = `${owned(n) ? '<button class="chip" data-sh="1">📤 Partager</button>' : ''}${isClan ? `<button class="chip phb ${phys(n) ? 'on' : ''}" data-phy="1">📦 ${phys(n) ? `En vrai ✔${phys(n) > 1 ? ' ×' + phys(n) : ''}` : 'Je l\'ai en vrai ?'}</button>` : ''}<div class="rrw"></div>`;
  const sub = info.querySelector('.sub'); (sub || info.firstElementChild).insertAdjacentElement('afterend', bar);
  const sh = bar.querySelector('[data-sh]'); if (sh) sh.onclick = () => shareCard(n);
  const ph = bar.querySelector('[data-phy]'); if (ph) ph.onclick = () => { physSet(n, phys(n) ? 0 : 1); ph.classList.toggle('on', !!phys(n)); ph.textContent = phys(n) ? '📦 En vrai ✔' : '📦 Je l\'ai en vrai ?'; sfx('flip'); };
  if (isClan || isHom(n)) rareLine(bar.querySelector('.rrw'), n);
};
P.combatHook = () => {
  if (pendingRoute) return;
  const sec = $('#main section'); if (!sec) return;
  const anchor = sec.querySelector('.bossd') || sec.querySelector('.pmode'); if (!anchor) return;
  const d = document.createElement('div'); d.className = 'erow plusrow';
  d.innerHTML = `<button class="eb" id="pDraft"><span class="pic">🎴</span><b>Mode Draft</b><span>5 pilotes piochés au hasard · tout le monde en ★1${st.draftW ? ' · ' + st.draftW + ' victoire' + (st.draftW > 1 ? 's' : '') : ''}</span></button>
    <button class="eb hot" id="pDrag"><span class="pic">🏁</span><b>Drag</b><span>400 m ou 1000 m · départ et vitesses à la main</span></button>
    <button class="eb" id="pHist"><span class="pic">🕘</span><b>Historique</b><span>${(st.hist || []).length} course${(st.hist || []).length > 1 ? 's' : ''} enregistrée${(st.hist || []).length > 1 ? 's' : ''}</span></button>`;
  anchor.insertAdjacentElement('afterend', d);
  $('#pDraft').onclick = draftGo; $('#pHist').onclick = histModal; $('#pDrag').onclick = dragHub;
};
P.routeHook = () => {
  $('#main').querySelectorAll('.rcl').forEach(a => { const b0 = a.querySelector('[data-r]'); if (!b0) return; const cl = +b0.dataset.r, R = st.route || {};
    const n = [0, 1, 2, 3, 4, 5].filter(i => R[rKey(cl, i)]).length; const f = a.querySelector('footer'); if (!f) return;
    const b = document.createElement('button'); b.className = 'chip story-b'; b.innerHTML = `📖 Histoire <small>${n}/6</small>`; b.onclick = e => { e.stopPropagation(); storyModal(cl); }; f.insertAdjacentElement('beforebegin', b); });
};
P.endHook = (e, w, wins) => {
  const acts = e.querySelector('#eActs'); if (!acts) return;
  const b = document.createElement('button'); b.className = 'btn ghost'; b.textContent = '📤 Partager'; b.onclick = () => shareRace(w, wins); acts.appendChild(b);
  if (MCTX && MCTX.kind === 'draft') { const r = e.querySelector('#eR'); if (r) { r.textContent = 'Nouveau Draft'; r.onclick = () => { const ar = $('#arena'); if (ar) ar.remove(); MT = null; route('combat'); draftGo(); }; } }
};
})();

/* =========================================================
   FICHE PILOTE & MOTO
   ========================================================= */
function ficheModal(n) {
  const c = cardOf(n), F = (window.FICHES || {})[n]; if (!c || !F) return;
  const isU = n === 0 || n === QUEEN, cl = c.cl;
  const sup = isU ? '' : cl <= 5 ? 'Chef suprême : The King (N°000) · clans 001 à 005' : 'Chef suprême : The Queen (N°000-II) · clans 006 à 010';
  const med = n === QUEEN ? 'img/mq.webp' : `img/m${cl}.webp`;
  const V = views4(n), VO = ['r', 'f', 'l', 'b'], VN = { r: 'Profil D', f: 'Face', l: 'Profil G', b: 'Arrière' };
  const num = n === 0 ? 'N°000' : n === QUEEN ? 'N°000-II' : 'N°' + pad(n);
  const clanTxt = isU ? 'Ultime 1/1' : `Clan ${pad(cl)} · ${esc(CLANS[cl].nm)}`;
  const m = document.createElement('div'); m.className = 'modal fiche'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Fiche Pilote et moto');
  m.innerHTML = `<div class="box"><div class="fhd"><b>📜 Fiche Pilote &amp; moto</b><button class="fx" aria-label="Fermer">✕</button></div>
    <img class="fcard" src="${img(n, 1)}" alt="${esc(c.name)}">
    <h2 class="fnm">${esc(c.name)}</h2>
    <div class="ftags"><span class="r" style="background:${RCOL[c.rar] || 'var(--gold)'}">★ ${esc(c.rar)}</span><span>${num}</span>${isU ? '<span>Pièce unique 1/1</span>' : `<span>${clanTxt}</span>`}</div>
    <div class="frole"><img src="${med}" alt=""><div><b>${/Chef|Cheffe/.test(F.r) ? '👑 ' : ''}${esc(F.r)}</b>${sup ? `<small>${sup}</small>` : ''}</div></div>
    <section class="fsec"><h3>🐾 Le pilote</h3><p>${esc(F.p)}</p></section>
    <section class="fsec"><h3>🏍️ La moto</h3><div class="fmn">${esc(c.moto)} · ${esc(c.col)}</div>
      <div class="fstage" id="fst"><i class="fsh"></i><img id="fvi" src="${V ? V.r : sideImg(n)}" alt="${esc(c.moto)}">${V ? '<span class="frot">⟳ rotation auto · glisse pour tourner</span>' : ''}</div>
      ${V ? `<div class="fth">${VO.map((k, i) => `<button data-v="${k}" class="${i ? '' : 'on'}"><img src="${V[k]}" alt="">${VN[k]}</button>`).join('')}</div>` : ''}
      <p>${esc(F.m)}</p>
      ${(() => { const r = (st.drec || {})[n]; return r ? `<div class="frec">🏁 Records Drag ${r.d400 ? `<span>400 m <b>${fmtT(r.d400 / 1000)}</b></span>` : ''}${r.d1000 ? `<span>1000 m <b>${fmtT(r.d1000 / 1000)}</b></span>` : ''}</div>` : ''; })()}
      <button class="fsnd" id="fsnd">🔊 <span>Écouter le moteur</span><i></i><em>▶</em></button></section>
    <section class="fsec fab"><b>⚡ ${esc(c.ab)}</b> — ${esc(c.txt)}<div class="abr">En course : ${esc(RACE.abText(c))}</div></section>
    <div class="ffoot">${isU ? '' : '<button class="btn ghost" id="fsto">📖 Histoire</button>'}<button class="btn ghost" id="fsha">📤 Partager</button></div></div>`;
  document.body.appendChild(m);
  let tm = 0, vi = 0, snd = null, sndT = 0;
  const setV = i => { if (!V) return; vi = (i + 4) % 4; $('#fvi', m).src = V[VO[vi]]; m.querySelectorAll('[data-v]').forEach((b, j) => b.classList.toggle('on', j === vi)); };
  const auto = () => { clearInterval(tm); if (V) tm = setInterval(() => setV(vi + 1), 1700); };
  auto();
  m.querySelectorAll('[data-v]').forEach((b, j) => b.onclick = () => { setV(j); auto(); });
  if (V) { const st0 = $('#fst', m); let x0 = null, acc = 0;
    st0.addEventListener('pointerdown', e => { x0 = e.clientX; acc = 0; clearInterval(tm); st0.setPointerCapture(e.pointerId); });
    st0.addEventListener('pointermove', e => { if (x0 === null) return; acc += e.clientX - x0; x0 = e.clientX; if (Math.abs(acc) > 40) { setV(vi + (acc < 0 ? 1 : -1)); acc = 0; } });
    const up = () => { if (x0 === null) return; x0 = null; auto(); }; st0.addEventListener('pointerup', up); st0.addEventListener('pointercancel', up); }
  const stopSnd = () => { clearTimeout(sndT); if (snd) { const v = snd; snd = null; try { v.out.gain.setTargetAtTime(0, AC.currentTime, 0.12); setTimeout(() => { v.nodes.forEach(x => { try { x.stop(); } catch (e) {} }); v.out.disconnect(); }, 700); } catch (e) {} } const b = $('#fsnd', m); if (b) b.classList.remove('on'); };
  $('#fsnd', m).onclick = () => {
    if (snd) { stopSnd(); return; }
    if (!sndOn()) { toast('Active le son en haut à droite pour écouter le moteur'); return; }
    if (!ac()) return;
    try { if (!NB) { NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const dd = NB.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1; }
      snd = engVoice(n, 1); const v = snd; $('#fsnd', m).classList.add('on');
      const seq = [[0, 0.06, 0.35], [900, 0.55, 1], [1500, 0.12, 0.3], [2200, 0.85, 1], [3000, 1, 1], [3500, 0.1, 0.25], [4300, 0.06, 0.3]];
      seq.forEach(([t, x, g]) => setTimeout(() => { if (snd === v) engSet(v, x, g); }, t));
      sndT = setTimeout(stopSnd, 5000);
    } catch (e) { snd = null; }
  };
  const close = () => { clearInterval(tm); stopSnd(); m.remove(); };
  m.addEventListener('click', e => { if (e.target === m) close(); });
  $('.fx', m).onclick = close;
  const so = $('#fsto', m); if (so) so.onclick = () => { close(); if (window.PLUS && PLUS.story) PLUS.story(cl); };
  $('#fsha', m).onclick = () => { if (window.PLUS && PLUS.shareCard) PLUS.shareCard(n); };
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape' && document.body.contains(m)) { close(); document.removeEventListener('keydown', k); } });
}

boot();
}
