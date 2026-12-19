/* Console BIKER DOGZ — réservée à l'admin (l'accès est contrôlé par les règles Firebase) */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, collection, getDocs, doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const app = initializeApp({
  apiKey: "AIzaSyCeAKarwSysCco8oIZtwY5P16GIUlH7D90",
  authDomain: "biker-dogz.firebaseapp.com",
  projectId: "biker-dogz",
  storageBucket: "biker-dogz.firebasestorage.app",
  messagingSenderId: "1061105129602",
  appId: "1:1061105129602:web:7de7f9efac83786e0a7c9b"
});
const auth = getAuth(app); auth.languageCode = 'fr';
const db = getFirestore(app);
const provider = new GoogleAuthProvider(); provider.setCustomParameters({ prompt: 'select_account' });
getRedirectResult(auth).catch(() => {});

const TEST_LINK = 'https://play.google.com/apps/testing/fr.bikerdogz.app';
const PLAY_URL = 'https://play.google.com/console/u/2/developers/8811482089368060449/app/4972934044668928904/app-dashboard';
const TOTAL = 208;
const DAY = 864e5;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ms = t => t && t.toMillis ? t.toMillis() : (typeof t === 'number' ? t : 0);
const today = () => new Date(new Date().toDateString()).getTime();
const dstr = t => t ? new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const iso = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fromIso = s => s ? new Date(s + 'T00:00:00').getTime() : 0;
const ago = t => { if (!t) return 'jamais'; const d = (Date.now() - t) / 1000; return d < 120 ? 'à l\'instant' : d < 3600 ? `il y a ${Math.round(d / 60)} min` : d < 86400 ? `il y a ${Math.round(d / 3600)} h` : `il y a ${Math.round(d / 86400)} j`; };
const dleft = d => { const n = Math.round((fromIso(d) - today()) / DAY); return n < 0 ? `en retard de ${-n} j` : n === 0 ? 'aujourd\'hui' : `dans ${n} j`; };
const dbox = (d, cls = '') => { const t = fromIso(d), x = new Date(t); return `<span class="d ${cls}">${x.getDate()} ${x.toLocaleDateString('fr-FR', { month: 'short' })}<small>${x.getFullYear()}</small></span>`; };
const lvlOf = xp => 1 + Math.floor(Math.sqrt((xp || 0) / 60));
const uid36 = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const keyMail = e => String(e || '').trim().toLowerCase();
const isGmail = e => /@(gmail|googlemail)\.com$/i.test(e || '');
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
const copy = t => (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copié')).catch(() => prompt('À copier :', t));
/* Gmail s'ouvre avec le compte Google actif du navigateur : il faut être connecté à la boîte du jeu. */
const gmail = o => 'https://mail.google.com/mail/?view=cm&fs=1'
  + (o.to ? '&to=' + encodeURIComponent(o.to) : '') + (o.bcc ? '&bcc=' + encodeURIComponent(o.bcc) : '')
  + '&su=' + encodeURIComponent(o.su || '') + '&body=' + encodeURIComponent(o.body || '');
const INVITE_SU = '🏍️🐶 BIKER DOGZ est sur le Play Store en test !';
const INVITE_BODY = `🏍️🐶 BIKER DOGZ est sur le Play Store en test ! Sur ton téléphone Android, ouvre ce lien avec ton compte Gmail : ${TEST_LINK}\nAppuie sur « Devenir testeur », installe le jeu, et garde-le au moins 14 jours. Merci 🙏`;

const ETATS = { nouveau: 'Demande reçue', ajoute: 'Ajouté sur Google Play', invite: 'Invité', installe: 'Installé', refuse: 'Écarté' };
const RET_ETATS = { nouveau: 'Nouveau', encours: 'En cours', corrige: 'Corrigé', archive: 'Archivé' };
const TYPES = { bug: '🐞 Bug', idee: '💡 Idée', avis: '⭐ Avis' };
const PLAY_STEPS = [
  ['compte', 'Compte développeur créé et payé'],
  ['identite', 'Identité et téléphone validés'],
  ['fiche', 'Appli créée, fiche du store et questionnaires'],
  ['testFerme', 'Test fermé publié (lien d\'inscription actif)'],
  ['douze', 'Au moins 12 testeurs inscrits', true],
  ['quatorze', '14 jours de test avec 12 testeurs', true],
  ['demandeProd', 'Demande d\'accès en production envoyée'],
  ['prod', 'BIKER DOGZ publié pour tout le monde']
];
const DEF_ETAT = () => ({ steps: { compte: true, identite: true, fiche: true, testFerme: true }, inscritsPlay: 1, inscritsMaj: Date.now(), debutTest: '' });
const DEF_NOTES = () => ({
  echeances: [
    { id: 'e1', titre: 'Renouvellement du domaine bikerdogz.fr (OVHcloud)', date: '2029-12-16', note: 'Acheté pour 3 ans le 16 déc. 2026.', fait: false },
    { id: 'e2', titre: 'Faire le point sur les testeurs inscrits', date: iso(Date.now() + 7 * DAY), note: 'Objectif : 15 testeurs Android.', fait: false }
  ],
  journal: [
    { id: 'j1', date: '2026-12-12', texte: 'Appli en ligne avec connexion Google et sauvegarde Firebase.' },
    { id: 'j2', date: '2026-12-16', texte: 'Marques fictives, capacités en course, pseudo, nouvelle vidéo d\'intro. Domaine bikerdogz.fr branché.' },
    { id: 'j3', date: '2026-12-17', texte: 'Compte Google Play « Gratzob Games » validé. Appli envoyée pour examen, test fermé publié.' },
    { id: 'j4', date: '2026-12-19', texte: 'Invitations envoyées aux 7 premiers testeurs. Page « Devenir testeur » en ligne. Console créée.' }
  ]
});

const S = { tab: 'dash', loaded: false, joueurs: [], cand: [], retours: [], annonce: null, etat: null, notes: null, err: {}, tf: 'tous', rf: 'actifs', rt: 'tous', q: '' };

/* ---------- connexion : l'accès est vérifié par Firebase (lecture d'un document réservé à l'admin) ---------- */
const login = () => signInWithPopup(auth, provider).catch(e => {
  if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request', 'auth/web-storage-unsupported'].includes(e.code)) return signInWithRedirect(auth, provider);
  if (e.code !== 'auth/popup-closed-by-user') $('#gMsg').textContent = 'La connexion n\'a pas abouti. Réessaie.';
});
$('#gLogin').onclick = login;
$('#gOut').onclick = () => signOut(auth).then(login);
$('#out').onclick = e => { e.preventDefault(); signOut(auth); };
const gate = (msg, btn) => { $('#gate').hidden = false; $('#app').hidden = true; $('#gMsg').textContent = msg; $('#gLogin').hidden = btn !== 'login'; $('#gOut').hidden = btn !== 'swap'; };
onAuthStateChanged(auth, async u => {
  if (!u) return gate('Espace réservé à Gratzob. Connecte-toi avec ton compte Google.', 'login');
  gate('Vérification de l\'accès…');
  let etat;
  try { const s = await getDoc(doc(db, 'console', 'etat')); etat = s.exists() ? s.data() : null; }
  catch (e) { return gate(e && e.code === 'permission-denied' ? `Le compte ${u.email} n'a pas accès à la console.` : 'Impossible de joindre Firebase. Vérifie ta connexion.', 'swap'); }
  S.etat = etat ? { ...DEF_ETAT(), ...etat, steps: { ...DEF_ETAT().steps, ...(etat.steps || {}) } } : DEF_ETAT();
  $('#gate').hidden = true; $('#app').hidden = false;
  $('#meN').textContent = u.displayName || u.email;
  loadAll();
});

/* ---------- données ---------- */
async function safe(k, f) { try { S[k] = await f(); S.err[k] = ''; } catch (e) { S.err[k] = (e && e.code) || 'erreur'; } }
async function loadAll() {
  window.__lastLoad = Date.now();
  draw();
  await Promise.all([
    safe('joueurs', async () => (await getDocs(collection(db, 'joueurs'))).docs.map(d => { const x = d.data(); let s = null; try { s = JSON.parse(x.save); } catch (e) {} return { uid: d.id, nom: x.nom || '', email: x.email || '', maj: ms(x.maj), s }; })),
    safe('cand', async () => (await getDocs(collection(db, 'candidatures'))).docs.map(d => { const x = d.data(); return { id: d.id, email: x.email || '', nom: x.nom || '', etat: x.etat || 'nouveau', source: x.source || 'site', note: x.note || '', cree: ms(x.cree), maj: ms(x.maj) }; })),
    safe('retours', async () => (await getDocs(collection(db, 'retours'))).docs.map(d => { const x = d.data(); return { id: d.id, ...x, cree: ms(x.cree) }; })),
    safe('annonce', async () => { const s = await getDoc(doc(db, 'config', 'annonce')); return s.exists() ? s.data() : null; }),
    safe('notes', async () => { const s = await getDoc(doc(db, 'console', 'notes')); return s.exists() ? { echeances: [], journal: [], ...s.data() } : DEF_NOTES(); })
  ]);
  S.loaded = true;
  draw();
}
const saveEtat = () => setDoc(doc(db, 'console', 'etat'), S.etat).catch(() => toast('Enregistrement impossible'));
const saveNotes = () => setDoc(doc(db, 'console', 'notes'), S.notes).catch(() => toast('Enregistrement impossible'));
function testeurs() {
  const seen = new Map();
  for (const c of S.cand.slice().sort((a, b) => a.cree - b.cree)) { const k = keyMail(c.email); if (!k) continue; if (!seen.has(k)) seen.set(k, { ...c, dup: [] }); else seen.get(k).dup.push(c.id); }
  return [...seen.values()];
}
const errBox = k => S.err[k] ? `<div class="card"><p class="note">⚠️ Lecture impossible (${esc(S.err[k])}) : les règles de sécurité Firebase ne sont peut-être pas à jour.</p></div>` : '';
const fail = () => toast('Impossible (réseau ou règles Firebase)');

/* ---------- navigation ---------- */
const TABS = [['dash', '📊', 'Tableau de bord'], ['test', '📱', 'Testeurs'], ['joueurs', '🏍️', 'Joueurs'], ['retours', '💬', 'Retours'], ['annonce', '📣', 'Annonces'], ['ech', '📅', 'Échéances']];
const VIEWS = {};
function draw() {
  const badge = { test: testeurs().filter(t => t.etat === 'nouveau').length, retours: S.retours.filter(r => r.etat === 'nouveau').length };
  $('#nav').innerHTML = TABS.map(([k, i, l]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${i} ${l}${badge[k] ? `<span class="n">${badge[k]}</span>` : ''}</button>`).join('');
  $('#nav').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; draw(); scrollTo(0, 0); });
  if (!S.loaded) { $('#main').innerHTML = '<p class="empty">Chargement des données…</p>'; return; }
  const v = VIEWS[S.tab]; $('#main').innerHTML = v.html(); v.bind();
}
const go = (tab, extra) => { Object.assign(S, extra || {}); S.tab = tab; draw(); scrollTo(0, 0); };

/* ---------- tableau de bord ---------- */
function testInfo() {
  const e = S.etat, n = +e.inscritsPlay || 0, start = fromIso(e.debutTest);
  const jours = start ? Math.max(0, Math.floor((today() - start) / DAY)) : 0;
  return { n, start, jours, reste: Math.max(0, 14 - jours), douze: n >= 12, quatorze: !!start && jours >= 14 && n >= 12 };
}
VIEWS.dash = {
  html() {
    const J = S.joueurs, act = J.filter(p => Date.now() - p.maj < 7 * DAY).length, act1 = J.filter(p => Date.now() - p.maj < DAY).length;
    const T = testeurs(), cnt = k => T.filter(t => t.etat === k).length;
    const R = S.retours, rn = R.filter(r => r.etat === 'nouveau').length, rb = R.filter(r => r.type === 'bug' && ['nouveau', 'encours'].includes(r.etat)).length;
    const ti = testInfo(), e = S.etat, auto = { douze: ti.douze, quatorze: ti.quatorze };
    const done = PLAY_STEPS.filter(([k, , a]) => a ? auto[k] : e.steps[k]).length;
    const next = (S.notes?.echeances || []).filter(x => !x.fait).sort((a, b) => fromIso(a.date) - fromIso(b.date))[0];
    const a = S.annonce;
    return `<h2>Tableau de bord</h2><p class="sub">Tout BIKER DOGZ en un coup d'œil.</p>${errBox('joueurs')}
    <div class="grid">
      <div class="card"><h3>🏍️ Joueurs</h3><div class="big">${J.length}</div><p class="note">${act} actifs cette semaine · ${act1} aujourd'hui</p><div class="acts"><button class="btn ghost sm" data-go="joueurs">Voir les joueurs</button></div></div>
      <div class="card gold"><h3>📱 Testeurs Google Play</h3><div class="big">${ti.n}<small> / 12 inscrits</small></div><div class="bar"><i style="width:${Math.min(100, ti.n / 12 * 100)}%"></i></div>
        <div class="acts"><button class="btn ghost sm" data-ins="-1" aria-label="Retirer un">−</button><button class="btn ghost sm" data-ins="1" aria-label="Ajouter un">+</button><button class="btn ghost sm" id="insSet">Modifier</button></div>
        <p class="note">Chiffre à recopier depuis la Play Console (tableau de bord de l'appli). Mis à jour ${ago(e.inscritsMaj)}.</p></div>
      <div class="card"><h3>⏱️ Test de 14 jours</h3>${ti.start ? `<div class="big">${ti.jours}<small> / 14 jours</small></div><div class="bar"><i style="width:${Math.min(100, ti.jours / 14 * 100)}%"></i></div><p class="note">Commencé le ${dstr(ti.start)}${ti.quatorze ? ' · ✅ terminé : tu peux demander la production' : ` · encore ${ti.reste} jour${ti.reste > 1 ? 's' : ''}`}</p>` : '<p class="note">Le compteur démarre tout seul le jour où tu indiques 12 testeurs inscrits.</p>'}
        <label class="f" for="dTest">Date de début</label><input type="date" id="dTest" value="${esc(e.debutTest || '')}"></div>
      <div class="card"><h3>💬 Retours des joueurs</h3><div class="big">${rn}<small> nouveau${rn > 1 ? 'x' : ''}</small></div><p class="note">${rb} bug${rb > 1 ? 's' : ''} à traiter · ${R.length} au total</p><div class="acts"><button class="btn ghost sm" data-go="retours">Voir les retours</button></div></div>
    </div>
    <div class="two">
      <div class="card"><h3>🚀 Étapes Google Play <small class="note">(${done}/${PLAY_STEPS.length})</small></h3><ul class="steps">${PLAY_STEPS.map(([k, l, au]) => { const ok = au ? auto[k] : e.steps[k]; return `<li><button class="ck ${ok ? 'ok' : ''} ${au ? 'auto' : ''}" ${au ? 'disabled title="Calculé automatiquement"' : `data-step="${k}" title="Cocher / décocher"`}>${ok ? '✓' : ''}</button><span>${esc(l)}${au ? ' <small class="note">(auto)</small>' : ''}</span></li>`; }).join('')}</ul>
        <div class="acts"><a class="btn ghost sm" href="${PLAY_URL}" target="_blank" rel="noopener">Ouvrir la Play Console</a></div></div>
      <div>
        <div class="card"><h3>📱 Parcours des testeurs</h3><div class="chips" style="margin:0">${Object.entries(ETATS).map(([k, l]) => `<span class="chip" data-go="test" data-tf="${k}">${l}<b>${cnt(k)}</b></span>`).join('')}</div>
          ${cnt('nouveau') ? `<p class="note" style="margin-top:8px">👉 ${cnt('nouveau')} demande${cnt('nouveau') > 1 ? 's' : ''} à ajouter sur Google Play.</p>` : ''}${cnt('ajoute') ? `<p class="note">👉 ${cnt('ajoute')} testeur${cnt('ajoute') > 1 ? 's' : ''} à inviter par mail.</p>` : ''}</div>
        <div class="card"><h3>📣 Annonce dans le jeu</h3>${a && a.actif ? `<p><b>${esc(a.titre || 'Message de Gratzob')}</b> — ${esc((a.texte || '').slice(0, 120))}</p><p class="note">Affichée depuis le ${dstr(ms(a.maj))}</p>` : '<p class="note">Aucune annonce affichée.</p>'}<div class="acts"><button class="btn ghost sm" data-go="annonce">Gérer</button></div></div>
        <div class="card"><h3>📅 Prochaine échéance</h3>${next ? `<p><b>${esc(next.titre)}</b><br><span class="note">${dstr(fromIso(next.date))} · ${dleft(next.date)}</span></p>` : '<p class="note">Rien de prévu.</p>'}<div class="acts"><button class="btn ghost sm" data-go="ech">Toutes les échéances</button></div></div>
      </div>
    </div>
    <div class="card"><h3>🔗 Raccourcis</h3><div class="acts">
      <a class="btn ghost sm" href="${PLAY_URL}" target="_blank" rel="noopener">Play Console</a>
      <a class="btn ghost sm" href="https://console.firebase.google.com/project/biker-dogz/overview" target="_blank" rel="noopener">Firebase</a>
      <a class="btn ghost sm" href="https://mail.google.com/" target="_blank" rel="noopener">Gmail</a>
      <a class="btn ghost sm" href="https://www.ovh.com/manager/" target="_blank" rel="noopener">OVHcloud</a>
      <a class="btn ghost sm" href="../testeur.html" target="_blank">Page Devenir testeur</a>
      <a class="btn ghost sm" href="../" target="_blank">Le jeu</a></div></div>`;
  },
  bind() {
    const e = S.etat;
    document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go, b.dataset.tf ? { tf: b.dataset.tf } : null));
    document.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { e.steps[b.dataset.step] = !e.steps[b.dataset.step]; saveEtat(); draw(); });
    const setN = n => { e.inscritsPlay = Math.max(0, n | 0); e.inscritsMaj = Date.now(); if (e.inscritsPlay >= 12 && !e.debutTest) { e.debutTest = iso(Date.now()); toast('12 testeurs : le compteur des 14 jours démarre aujourd\'hui'); } saveEtat(); draw(); };
    document.querySelectorAll('[data-ins]').forEach(b => b.onclick = () => setN((+e.inscritsPlay || 0) + +b.dataset.ins));
    $('#insSet').onclick = () => { const v = prompt('Nombre de testeurs inscrits affiché dans la Play Console :', e.inscritsPlay); if (v !== null && v.trim() !== '' && !isNaN(+v)) setN(+v); };
    $('#dTest').onchange = ev => { e.debutTest = ev.target.value; saveEtat(); draw(); };
  }
};

/* ---------- testeurs ---------- */
async function setEtat(ids, etat) {
  for (const id of ids) { await updateDoc(doc(db, 'candidatures', id), { etat, maj: Date.now() }); const c = S.cand.find(x => x.id === id); if (c) { c.etat = etat; c.maj = Date.now(); } }
}
VIEWS.test = {
  html() {
    const T = testeurs(), list = T.filter(t => S.tf === 'tous' || t.etat === S.tf).sort((a, b) => (b.maj || b.cree) - (a.maj || a.cree));
    const n = k => T.filter(t => t.etat === k).length;
    const inv = T.filter(t => t.etat === 'ajoute').map(t => t.email).join(',');
    return `<h2>Testeurs Android</h2><p class="sub">Parcours : demande reçue → ajouté sur Google Play → invité → installé.</p>${errBox('cand')}
    <div class="two">
      <div class="card gold"><h3>1. Ajouter sur Google Play</h3><p class="note">${n('nouveau')} adresse${n('nouveau') > 1 ? 's' : ''} en attente. Copie-les et colle-les dans la Play Console (Tests fermés › Alpha › Testeurs › liste « Testeurs BIKER DOGZ »), ou demande à Claude de le faire.</p>
        <div class="acts"><button class="btn sm" id="cpNew" ${n('nouveau') ? '' : 'disabled'}>Copier les adresses</button><button class="btn ghost sm" id="mkAdd" ${n('nouveau') ? '' : 'disabled'}>Marquer comme ajoutées</button></div></div>
      <div class="card gold"><h3>2. Envoyer l'invitation</h3><p class="note">${n('ajoute')} testeur${n('ajoute') > 1 ? 's' : ''} à inviter. Le bouton ouvre Gmail avec le message prêt, tous en copie cachée. Vérifie que Gmail est ouvert sur la boîte du jeu avant d'envoyer.</p>
        <div class="acts">${n('ajoute') ? `<a class="btn sm" target="_blank" rel="noopener" href="${esc(gmail({ bcc: inv, su: INVITE_SU, body: INVITE_BODY }))}">Préparer le mail</a>` : '<button class="btn sm" disabled>Préparer le mail</button>'}<button class="btn ghost sm" id="mkInv" ${n('ajoute') ? '' : 'disabled'}>Marquer comme invités</button></div></div>
    </div>
    <div class="chips"><span class="chip ${S.tf === 'tous' ? 'on' : ''}" data-tf="tous">Tous<b>${T.length}</b></span>${Object.entries(ETATS).map(([k, l]) => `<span class="chip ${S.tf === k ? 'on' : ''}" data-tf="${k}">${l}<b>${n(k)}</b></span>`).join('')}</div>
    <div class="list">${list.map(t => `<div class="row t"><span class="av">${esc((t.nom || t.email || '?').slice(0, 1).toUpperCase())}</span>
      <div><b>${esc(t.nom || t.email.split('@')[0])}</b><small>${esc(t.email)} · ${t.source === 'site' ? 'via le site' : 'ajouté à la main'} · ${dstr(t.cree)}${t.note ? ' · ' + esc(t.note) : ''}</small>${isGmail(t.email) ? '' : '<small style="color:var(--gold2);display:block">⚠️ pas une adresse Gmail</small>'}</div>
      <div class="flex" style="flex-wrap:nowrap"><select data-et="${t.id}" style="min-width:150px" aria-label="État">${Object.entries(ETATS).map(([k, l]) => `<option value="${k}" ${t.etat === k ? 'selected' : ''}>${l}</option>`).join('')}</select><button class="btn ghost sm" data-cp="${esc(t.email)}" title="Copier l'adresse" style="flex:0 0 auto;min-width:0">⧉</button></div></div>`).join('') || '<p class="empty">Aucun testeur ici.</p>'}</div>
    <div class="card"><h3>➕ Ajouter des testeurs à la main</h3><p class="note">Pour ceux qui t'écrivent par message ou par mail. Une ou plusieurs adresses, séparées par des virgules ou des retours à la ligne.</p>
      <textarea id="addM" rows="3" placeholder="prenom.nom@gmail.com"></textarea>
      <div class="flex" style="margin-top:8px"><select id="addE" aria-label="État">${Object.entries(ETATS).filter(([k]) => k !== 'refuse').map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select><input type="text" id="addN" maxlength="80" placeholder="Note (facultatif)"><button class="btn" id="addB" style="flex:0 0 auto;min-width:0">Ajouter</button></div></div>
    <div class="card"><h3>✉️ Message d'invitation</h3><p class="note" style="white-space:pre-line">${esc(INVITE_BODY)}</p><div class="acts"><button class="btn ghost sm" id="cpInv">Copier le message</button><button class="btn ghost sm" id="cpLink">Copier le lien du test</button></div></div>`;
  },
  bind() {
    const T = testeurs();
    const ids = k => T.filter(t => t.etat === k).flatMap(t => [t.id, ...t.dup]);
    document.querySelectorAll('[data-tf]').forEach(b => b.onclick = () => { S.tf = b.dataset.tf; draw(); });
    document.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => copy(b.dataset.cp));
    document.querySelectorAll('[data-et]').forEach(s => s.onchange = async () => { const t = T.find(x => x.id === s.dataset.et); try { await setEtat([t.id, ...t.dup], s.value); toast('État mis à jour'); draw(); } catch (e) { fail(); } });
    $('#cpNew').onclick = () => copy(T.filter(t => t.etat === 'nouveau').map(t => t.email).join(', '));
    $('#mkAdd').onclick = async () => { try { await setEtat(ids('nouveau'), 'ajoute'); toast('Marquées comme ajoutées sur Google Play'); draw(); } catch (e) { fail(); } };
    $('#mkInv').onclick = async () => { try { await setEtat(ids('ajoute'), 'invite'); toast('Marqués comme invités'); draw(); } catch (e) { fail(); } };
    $('#cpInv').onclick = () => copy(INVITE_BODY);
    $('#cpLink').onclick = () => copy(TEST_LINK);
    $('#addB').onclick = async () => {
      const mails = [...new Set($('#addM').value.split(/[\s,;]+/).map(keyMail).filter(m => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(m)))];
      if (!mails.length) return toast('Aucune adresse valide');
      const have = new Set(T.map(t => keyMail(t.email))), add = mails.filter(m => !have.has(m));
      const etat = $('#addE').value, note = $('#addN').value.trim().slice(0, 80);
      try {
        for (const m of add) { const id = 'm-' + m.replace(/[^a-z0-9]/g, '_'); const o = { email: m, nom: '', android: true, cree: Date.now(), etat, source: 'manuel', note, maj: Date.now() }; await setDoc(doc(db, 'candidatures', id), o); S.cand.push({ id, ...o }); }
        toast(`${add.length} ajouté${add.length > 1 ? 's' : ''}${mails.length > add.length ? ` · ${mails.length - add.length} déjà dans la liste` : ''}`); draw();
      } catch (e) { fail(); }
    };
  }
};

/* ---------- joueurs ---------- */
function stats(p) { const s = p.s || {}; const cards = Object.keys(s.coll || {}).filter(k => s.coll[k] > 0).length + (s.hom || []).length + Object.values(s.homx || {}).reduce((a, x) => a + x.length, 0); return { niv: lvlOf(s.xp), pts: s.points || 0, cards, w: (s.stats || {}).w || 0, bo: ((s.free || {}).stock || 0) + (s.bonus || 0), pseudo: s.pseudo || '' }; }
VIEWS.joueurs = {
  html() {
    const q = S.q.toLowerCase(), J = S.joueurs.filter(p => !q || (p.nom + ' ' + p.email + ' ' + stats(p).pseudo).toLowerCase().includes(q)).sort((a, b) => b.maj - a.maj);
    return `<h2>Joueurs</h2><p class="sub">${S.joueurs.length} joueurs inscrits. Les cadeaux arrivent à leur prochaine ouverture du jeu.</p>${errBox('joueurs')}
    <input type="search" id="q" placeholder="Chercher un joueur (nom, pseudo ou e-mail)" value="${esc(S.q)}" style="margin-bottom:12px">
    <div class="list">${J.map(p => { const x = stats(p); return `<div class="row"><span class="av">${esc((x.pseudo || p.nom || p.email || '?').slice(0, 1).toUpperCase())}</span>
      <div><b>${esc(x.pseudo || p.nom || 'Sans nom')}${x.pseudo && p.nom ? ` <small>(${esc(p.nom)})</small>` : ''}</b><small>${esc(p.email)} · vu ${ago(p.maj)}</small><small style="display:block">Niv. ${x.niv} · ${x.pts} pts · ${x.bo} boosters · ${x.cards}/${TOTAL} cartes · ${x.w} victoires</small></div>
      <button class="btn sm" data-u="${p.uid}">Gérer</button></div>`; }).join('') || '<p class="empty">Aucun joueur trouvé.</p>'}</div>`;
  },
  bind() {
    const q = $('#q'); q.oninput = () => { S.q = q.value; const pos = q.selectionStart; draw(); const q2 = $('#q'); q2.focus(); q2.setSelectionRange(pos, pos); };
    document.querySelectorAll('[data-u]').forEach(b => b.onclick = () => joueurModal(S.joueurs.find(p => p.uid === b.dataset.u)));
  }
};
function joueurModal(p) {
  if (!p) return; const x = stats(p), nom = x.pseudo || p.nom || 'ce joueur';
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box"><h3>${esc(nom)}</h3><p class="note">${esc(p.email)} · Niv. ${x.niv} · ${x.cards}/${TOTAL} cartes</p>
    <label class="f">Offrir des boosters</label><div class="acts">${[1, 3, 5, 10].map(n => `<button class="btn ghost sm" data-k="booster" data-n="${n}">+${n}</button>`).join('')}</div>
    <label class="f">Offrir des points garage</label><div class="acts">${[200, 500, 1000, 2000].map(n => `<button class="btn ghost sm" data-k="points" data-n="${n}">+${n}</button>`).join('')}</div>
    <label class="f" for="gMsgT">Petit message (facultatif)</label><input type="text" id="gMsgT" maxlength="140" placeholder="Ex. : Merci d'avoir testé !">
    <label class="f">Remettre à zéro</label><p class="note">Efface toute la progression de ${esc(nom)}. Impossible à annuler.</p><button class="btn ghost sm" id="rz">Remettre à zéro…</button>
    <div class="acts"><a class="btn ghost sm" target="_blank" rel="noopener" href="${esc(gmail({ to: p.email, su: 'BIKER DOGZ', body: 'Salut ' + nom + ',\n\n' }))}">✉️ Écrire</a><button class="btn ghost sm" id="cls">Fermer</button></div></div>`;
  document.body.appendChild(m);
  const send = async (kind, n, label) => { try { await addDoc(collection(db, 'cadeaux'), { to: p.uid, kind, n, msg: $('#gMsgT', m).value.trim(), cree: Date.now() }); toast(`${label} envoyé à ${nom}`); m.remove(); } catch (e) { toast('Envoi impossible (réseau ou règles Firebase)'); } };
  m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const n = +b.dataset.n; send(b.dataset.k, n, b.dataset.k === 'booster' ? `+${n} booster${n > 1 ? 's' : ''}` : `+${n} points`); });
  const z = $('#rz', m); z.onclick = () => { if (!z.dataset.ok) { z.dataset.ok = 1; z.className = 'btn red sm'; z.textContent = `Confirmer : tout effacer pour ${nom}`; return; } send('reset', 0, 'Remise à zéro'); };
  m.onclick = e => { if (e.target === m || e.target.id === 'cls') m.remove(); };
}

/* ---------- retours ---------- */
function appareil(ua) { ua = String(ua || ''); if (!ua) return ''; const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : 'autre'; const nav = /; wv\)/.test(ua) ? 'appli Android' : /CriOS|Chrome/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : /Firefox/.test(ua) ? 'Firefox' : ''; return `Appareil : ${os}${nav ? ' · ' + nav : ''}`; }
VIEWS.retours = {
  html() {
    const R = S.retours.slice().sort((a, b) => b.cree - a.cree);
    const f = R.filter(r => (S.rf === 'tous' || (S.rf === 'actifs' ? ['nouveau', 'encours'].includes(r.etat) : r.etat === S.rf)) && (S.rt === 'tous' || r.type === S.rt));
    const n = k => R.filter(r => r.etat === k).length;
    return `<h2>Retours des joueurs</h2><p class="sub">Envoyés depuis le jeu avec le bouton « 💬 Signaler un bug ou une idée » (Garage › Mon compte).</p>${errBox('retours')}
    <div class="chips">${[['actifs', 'À traiter', n('nouveau') + n('encours')], ...Object.entries(RET_ETATS).map(([k, l]) => [k, l, n(k)]), ['tous', 'Tous', R.length]].map(([k, l, c]) => `<span class="chip ${S.rf === k ? 'on' : ''}" data-rf="${k}">${l}<b>${c}</b></span>`).join('')}</div>
    <div class="chips">${[['tous', 'Tous les types'], ...Object.entries(TYPES)].map(([k, l]) => `<span class="chip ${S.rt === k ? 'on' : ''}" data-rt="${k}">${l}</span>`).join('')}</div>
    ${f.map(r => `<div class="fb"><div class="flex" style="justify-content:space-between"><span style="flex:0 1 auto;min-width:0"><span class="tag t-${esc(r.type)}">${TYPES[r.type] || esc(r.type)}</span><span class="tag t-${esc(r.etat)}">${RET_ETATS[r.etat] || esc(r.etat)}</span></span><small class="note" style="flex:0 1 auto;min-width:0">${dstr(r.cree)} · ${ago(r.cree)}</small></div>
      <p>${esc(r.texte)}</p>
      <div class="meta">${esc(r.nom || 'Joueur')} · ${esc(r.email || '')}${r.ecran ? ' · écran : ' + esc(r.ecran) : ''}<br>${esc(appareil(r.appareil))}</div>
      <div class="acts">${Object.entries(RET_ETATS).filter(([k]) => k !== r.etat).map(([k, l]) => `<button class="btn ghost sm" data-re="${r.id}" data-v="${k}">${l}</button>`).join('')}${r.email ? `<a class="btn ghost sm" target="_blank" rel="noopener" href="${esc(gmail({ to: r.email, su: 'Ton message sur BIKER DOGZ', body: `Salut ${r.nom || ''},\n\nMerci pour ton message :\n« ${r.texte} »\n\n` }))}">✉️ Répondre</a>` : ''}<button class="btn ghost sm" data-rx="${r.id}" title="Supprimer">🗑</button></div></div>`).join('') || '<p class="empty">Rien à afficher ici.</p>'}`;
  },
  bind() {
    document.querySelectorAll('[data-rf]').forEach(b => b.onclick = () => { S.rf = b.dataset.rf; draw(); });
    document.querySelectorAll('[data-rt]').forEach(b => b.onclick = () => { S.rt = b.dataset.rt; draw(); });
    document.querySelectorAll('[data-re]').forEach(b => b.onclick = async () => { try { await updateDoc(doc(db, 'retours', b.dataset.re), { etat: b.dataset.v }); S.retours.find(r => r.id === b.dataset.re).etat = b.dataset.v; draw(); } catch (e) { fail(); } });
    document.querySelectorAll('[data-rx]').forEach(b => b.onclick = async () => { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Supprimer ?'; b.className = 'btn red sm'; return; } try { await deleteDoc(doc(db, 'retours', b.dataset.rx)); S.retours = S.retours.filter(r => r.id !== b.dataset.rx); toast('Supprimé'); draw(); } catch (e) { fail(); } });
  }
};

/* ---------- annonces ---------- */
VIEWS.annonce = {
  html() {
    const a = S.annonce || {};
    return `<h2>Annonce dans le jeu</h2><p class="sub">Un message affiché une fois à chaque joueur, à l'ouverture du jeu.</p>${errBox('annonce')}
    <div class="two"><div class="card">
      <label class="f" for="aT">Titre</label><input type="text" id="aT" maxlength="60" value="${esc(a.titre || '')}" placeholder="Ex. : Nouveau mode Drag !">
      <label class="f" for="aX">Message</label><textarea id="aX" rows="5" maxlength="600" placeholder="Ex. : Ce week-end, boosters gratuits doublés pour tout le monde !">${esc(a.texte || '')}</textarea>
      <p class="note">${a.actif ? `✅ Affichée depuis le ${dstr(ms(a.maj))}.` : 'Aucune annonce affichée pour l\'instant.'} Publier un message le montre à tous les joueurs, même à ceux qui ont vu le précédent.</p>
      <div class="acts"><button class="btn" id="aPub">📣 Publier dans le jeu</button>${a.actif ? '<button class="btn ghost" id="aOff">Retirer l\'annonce</button>' : ''}</div></div>
      <div><p class="note">Aperçu</p><div class="ann"><h3 id="pT">📣 ${esc(a.titre || 'Message de Gratzob')}</h3><p id="pX" style="white-space:pre-line">${esc(a.texte || 'Ton message apparaîtra ici.')}</p><span class="btn sm">C'est noté !</span></div></div></div>`;
  },
  bind() {
    const pv = () => { $('#pT').textContent = '📣 ' + ($('#aT').value.trim() || 'Message de Gratzob'); $('#pX').textContent = $('#aX').value.trim() || 'Ton message apparaîtra ici.'; };
    $('#aT').oninput = pv; $('#aX').oninput = pv;
    $('#aPub').onclick = async () => {
      const texte = $('#aX').value.trim(); if (texte.length < 3) return toast('Écris un message');
      const o = { titre: $('#aT').value.trim(), texte, actif: true, id: uid36(), maj: serverTimestamp() };
      try { await setDoc(doc(db, 'config', 'annonce'), o); S.annonce = { ...o, maj: Date.now() }; toast('Annonce publiée dans le jeu'); draw(); } catch (e) { toast('Publication impossible (réseau ou règles Firebase)'); }
    };
    const off = $('#aOff'); if (off) off.onclick = async () => { try { await updateDoc(doc(db, 'config', 'annonce'), { actif: false }); S.annonce.actif = false; toast('Annonce retirée'); draw(); } catch (e) { fail(); } };
  }
};

/* ---------- échéances et journal ---------- */
VIEWS.ech = {
  html() {
    const N = S.notes, E = N.echeances.slice().sort((a, b) => (a.fait - b.fait) || (fromIso(a.date) - fromIso(b.date)));
    const J = N.journal.slice().sort((a, b) => fromIso(b.date) - fromIso(a.date));
    return `<h2>Échéances et journal</h2><p class="sub">Les dates à ne pas rater et l'historique de BIKER DOGZ.</p>${errBox('notes')}
    <div class="two"><div>
      <h3>📅 Échéances</h3>
      <div class="list">${E.map(x => { const n = Math.round((fromIso(x.date) - today()) / DAY); const cls = x.fait ? 'done' : n < 0 ? 'late' : n <= 30 ? 'soon' : ''; return `<div class="row">${dbox(x.date, cls)}
        <div style="${x.fait ? 'opacity:.55;text-decoration:line-through' : ''}"><b>${esc(x.titre)}</b><small>${x.fait ? 'fait' : dleft(x.date)}${x.note ? ' · ' + esc(x.note) : ''}</small></div>
        <div class="flex" style="flex-wrap:nowrap"><button class="btn ghost sm" data-ef="${x.id}" title="${x.fait ? 'Remettre à faire' : 'Marquer comme fait'}" style="min-width:0">${x.fait ? '↺' : '✓'}</button><button class="btn ghost sm" data-ee="${x.id}" title="Modifier" style="min-width:0">✎</button></div></div>`; }).join('') || '<p class="empty">Aucune échéance.</p>'}</div>
      <div class="card"><h3>➕ Nouvelle échéance</h3><input type="text" id="eT" maxlength="100" placeholder="Ex. : Fin du test fermé"><div class="flex" style="margin-top:8px"><input type="date" id="eD"><input type="text" id="eN" maxlength="140" placeholder="Note (facultatif)"></div><div class="acts"><button class="btn" id="eAdd">Ajouter</button></div></div>
    </div><div>
      <h3>📓 Journal</h3>
      <div class="card"><textarea id="jX" rows="2" maxlength="300" placeholder="Ex. : Publication de la page Devenir testeur"></textarea><div class="flex" style="margin-top:8px"><input type="date" id="jD" value="${iso(Date.now())}"><button class="btn" id="jAdd" style="flex:0 0 auto;min-width:0">Noter</button></div></div>
      <div class="list">${J.map(x => `<div class="row">${dbox(x.date)}<div>${esc(x.texte)}</div><button class="btn ghost sm" data-jx="${x.id}" title="Supprimer">🗑</button></div>`).join('') || '<p class="empty">Journal vide.</p>'}</div>
    </div></div>`;
  },
  bind() {
    const N = S.notes;
    document.querySelectorAll('[data-ef]').forEach(b => b.onclick = () => { const x = N.echeances.find(e => e.id === b.dataset.ef); x.fait = !x.fait; saveNotes(); draw(); });
    document.querySelectorAll('[data-ee]').forEach(b => b.onclick = () => echModal(N.echeances.find(e => e.id === b.dataset.ee)));
    document.querySelectorAll('[data-jx]').forEach(b => b.onclick = () => { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Supprimer ?'; b.className = 'btn red sm'; return; } N.journal = N.journal.filter(j => j.id !== b.dataset.jx); saveNotes(); draw(); });
    $('#eAdd').onclick = () => { const t = $('#eT').value.trim(), d = $('#eD').value; if (!t || !d) return toast('Indique un titre et une date'); N.echeances.push({ id: uid36(), titre: t, date: d, note: $('#eN').value.trim(), fait: false }); saveNotes(); toast('Échéance ajoutée'); draw(); };
    $('#jAdd').onclick = () => { const t = $('#jX').value.trim(); if (!t) return toast('Écris quelque chose'); N.journal.push({ id: uid36(), date: $('#jD').value || iso(Date.now()), texte: t }); saveNotes(); draw(); };
  }
};
function echModal(x) {
  if (!x) return; const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box"><h3>Modifier l'échéance</h3><label class="f">Titre</label><input type="text" id="mT" maxlength="100" value="${esc(x.titre)}"><label class="f">Date</label><input type="date" id="mD" value="${esc(x.date)}"><label class="f">Note</label><input type="text" id="mN" maxlength="140" value="${esc(x.note || '')}">
    <div class="acts"><button class="btn" id="mS">Enregistrer</button><button class="btn ghost" id="cls">Annuler</button><button class="btn ghost" id="mX">Supprimer</button></div></div>`;
  document.body.appendChild(m);
  $('#mS', m).onclick = () => { x.titre = $('#mT', m).value.trim() || x.titre; x.date = $('#mD', m).value || x.date; x.note = $('#mN', m).value.trim(); saveNotes(); m.remove(); draw(); };
  const del = $('#mX', m); del.onclick = () => { if (!del.dataset.ok) { del.dataset.ok = 1; del.className = 'btn red'; del.textContent = 'Confirmer la suppression'; return; } S.notes.echeances = S.notes.echeances.filter(e => e.id !== x.id); saveNotes(); m.remove(); draw(); };
  m.onclick = e => { if (e.target === m || e.target.id === 'cls') m.remove(); };
}

window.addEventListener('focus', () => { if (!$('#app').hidden && Date.now() - (window.__lastLoad || 0) > 60000) loadAll(); });
