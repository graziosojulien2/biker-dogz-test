/* BIKER DOGZ — connexion Google + sauvegarde Firestore */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut, setPersistence, indexedDBLocalPersistence, browserLocalPersistence } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, getDoc, getDocs, setDoc, addDoc, deleteDoc, updateDoc, serverTimestamp, collection, query, where, onSnapshot, writeBatch } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyCeAKarwSysCco8oIZtwY5P16GIUlH7D90",
  authDomain: "biker-dogz.firebaseapp.com",
  projectId: "biker-dogz",
  storageBucket: "biker-dogz.firebasestorage.app",
  messagingSenderId: "1061105129602",
  appId: "1:1061105129602:web:7de7f9efac83786e0a7c9b"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
auth.languageCode = 'fr';
setPersistence(auth, indexedDBLocalPersistence).catch(() => setPersistence(auth, browserLocalPersistence).catch(() => {}));
getRedirectResult(auth).catch(() => {});
const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });

const ref = u => doc(db, 'joueurs', u.uid);

window.BDFB = {
  onUser: cb => onAuthStateChanged(auth, cb),
  login: () => signInWithPopup(auth, provider).catch(e => {
    if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request', 'auth/web-storage-unsupported'].includes(e.code)) return signInWithRedirect(auth, provider);
    if (e.code === 'auth/popup-closed-by-user') return;
    throw e;
  }),
  logout: () => signOut(auth),
  load: async u => {
    const s = await getDoc(ref(u));
    if (!s.exists()) return null;
    const d = s.data();
    try { return JSON.parse(d.save); } catch (e) { return null; }
  },
  save: (u, st) => setDoc(ref(u), {
    save: JSON.stringify(st),
    nom: u.displayName || '',
    email: u.email || '',
    maj: serverTimestamp()
  })
};

/* ---------- admin : liste des joueurs et cadeaux ---------- */
const ADMIN = 'grazioso.julien@gmail.com';
window.BDADM = {
  isAdmin: u => !!u && u.email === ADMIN && u.emailVerified !== false,
  async players() {
    const qs = await getDocs(collection(db, 'joueurs'));
    return qs.docs.map(d => { const x = d.data(); let s = null; try { s = JSON.parse(x.save); } catch (e) {} return { uid: d.id, nom: x.nom || '', email: x.email || '', maj: x.maj && x.maj.toMillis ? x.maj.toMillis() : 0, s }; });
  },
  gift: (to, kind, n, msg) => addDoc(collection(db, 'cadeaux'), { to, kind, n: n | 0, msg: msg || '', cree: Date.now() }),
  gifts: (u, cb) => onSnapshot(query(collection(db, 'cadeaux'), where('to', '==', u.uid)), qs => cb(qs.docs.map(d => ({ id: d.id, ...d.data() }))), () => {}),
  done: id => deleteDoc(doc(db, 'cadeaux', id)),
  async candidatures() {
    const qs = await getDocs(collection(db, 'candidatures'));
    return qs.docs.map(d => { const x = d.data(); return { uid: d.id, email: x.email || '', nom: x.nom || '', etat: x.etat || 'nouveau', cree: x.cree && x.cree.toMillis ? x.cree.toMillis() : 0 }; });
  },
  candEtat: (uid, etat) => updateDoc(doc(db, 'candidatures', uid), { etat })
};

/* ---------- multijoueur : profils, codes amis, défis ---------- */
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => 'BDZ-' + Array.from({ length: 4 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
window.BDMP = {
  async profile(u, niv, pseudo) {
    const pr = doc(db, 'profils', u.uid); const s = await getDoc(pr); let code = s.exists() ? s.data().code : null;
    for (let i = 0; !code && i < 6; i++) { const c = newCode(); try { await setDoc(doc(db, 'codes', c), { uid: u.uid }); code = c; } catch (e) { if (i === 5) throw e; } }
    const nom = String(pseudo || (u.displayName || 'Pilote').split(' ')[0]).slice(0, 20);
    await setDoc(pr, { nom, code, niv: niv || 1, maj: serverTimestamp() });
    return { uid: u.uid, nom, code };
  },
  async claimPseudo(u, key, oldKey) {
    const r = doc(db, 'pseudos', key);
    try { const s = await getDoc(r); if (s.exists()) { if (s.data().uid !== u.uid) return 'taken'; }
      else await setDoc(r, { uid: u.uid }); }
    catch (e) { return e && e.code === 'permission-denied' ? 'norules' : 'net'; }
    if (oldKey && oldKey !== key) { try { await deleteDoc(doc(db, 'pseudos', oldKey)); } catch (e) {} }
    return 'ok';
  },
  async lookup(code) {
    code = String(code || '').toUpperCase().replace(/\s+/g, ''); if (!/^BDZ-[A-Z0-9]{4}$/.test(code)) code = 'BDZ-' + code.replace(/^BDZ-?/, '');
    const c = await getDoc(doc(db, 'codes', code)); if (!c.exists()) return null;
    const p = await getDoc(doc(db, 'profils', c.data().uid)); return p.exists() ? { uid: c.data().uid, ...p.data() } : null;
  },
  async create(u, me, friend, ev, mode, extra) {
    const ref = doc(collection(db, 'defis'));
    await setDoc(ref, { a: u.uid, b: friend.uid, an: me.nom, bn: friend.nom, ev, seed: Math.floor(Math.random() * 2 ** 31), cree: Date.now(), fa: false, fb: false, vua: false, vub: false, ...(mode ? { mode } : {}), ...(extra || {}) });
    return ref.id;
  },
  async place(u, d, team, ch) {
    const side = d.a === u.uid ? 'a' : 'b'; const bt = writeBatch(db);
    bt.set(doc(db, 'defis', d.id, 'places', u.uid), ch ? { team, ch } : { team });
    bt.update(doc(db, 'defis', d.id), { ['f' + side]: true });
    await bt.commit();
  },
  async places(d) {
    const [pa, pb] = await Promise.all([getDoc(doc(db, 'defis', d.id, 'places', d.a)), getDoc(doc(db, 'defis', d.id, 'places', d.b))]);
    return { a: pa.exists() ? pa.data().team : null, b: pb.exists() ? pb.data().team : null, cha: pa.exists() ? pa.data().ch || null : null, chb: pb.exists() ? pb.data().ch || null : null };
  },
  react(u, d, x) { const side = d.a === u.uid ? 'a' : 'b'; return setDoc(doc(db, 'defis', d.id), { ['x' + side]: String(x).slice(0, 30) }, { merge: true }); },
  seen(u, d) { const side = d.a === u.uid ? 'a' : 'b'; return setDoc(doc(db, 'defis', d.id), { ['vu' + side]: true }, { merge: true }); },
  listen(u, cb) {
    const out = {}; let n = 0; const push = () => cb(Object.values(out));
    const h = s => { s.docChanges().forEach(ch => { if (ch.type === 'removed') delete out[ch.doc.id]; else out[ch.doc.id] = { id: ch.doc.id, ...ch.doc.data() }; }); push(); };
    const u1 = onSnapshot(query(collection(db, 'defis'), where('a', '==', u.uid)), h, () => {});
    const u2 = onSnapshot(query(collection(db, 'defis'), where('b', '==', u.uid)), h, () => {});
    return () => { u1(); u2(); };
  },
  /* classement : chiffres publics du profil */
  stats: (u, d) => setDoc(doc(db, 'profils', u.uid), { ...d, maj: serverTimestamp() }, { merge: true }),
  async allOwn() { const qs = await getDocs(collection(db, 'profils')); return qs.docs.map(d => ({ uid: d.id, own: d.data().own || '' })); },
  async profiles(uids) { const r = await Promise.all(uids.map(id => getDoc(doc(db, 'profils', id)).catch(() => null))); return r.filter(x => x && x.exists()).map(x => ({ uid: x.id, ...x.data() })); },
  /* tournois entre amis */
  async tourCreate(data) { const r = await addDoc(collection(db, 'tournois'), data); return r.id; },
  tourSet: (id, key, val) => updateDoc(doc(db, 'tournois', id), { ['m.' + key]: val }),
  tourListen: (u, cb) => onSnapshot(query(collection(db, 'tournois'), where('j', 'array-contains', u.uid)), qs => cb(qs.docs.map(d => ({ id: d.id, ...d.data() }))), () => {}),
  /* échanges de cartes */
  async tradeCreate(u, me, f, ca, cb) { const r = await addDoc(collection(db, 'echanges'), { a: u.uid, b: f.uid, an: me.nom, bn: f.nom, ca, cb, etat: 'prop', ra: false, cree: Date.now() }); return r.id; },
  tradeSet: (id, patch) => updateDoc(doc(db, 'echanges', id), patch),
  tradeListen(u, cb) {
    const out = {}; const h = s => { s.docChanges().forEach(ch => { if (ch.type === 'removed') delete out[ch.doc.id]; else out[ch.doc.id] = { id: ch.doc.id, ...ch.doc.data() }; }); cb(Object.values(out)); };
    const u1 = onSnapshot(query(collection(db, 'echanges'), where('a', '==', u.uid)), h, () => {});
    const u2 = onSnapshot(query(collection(db, 'echanges'), where('b', '==', u.uid)), h, () => {});
    return () => { u1(); u2(); };
  }
};
/* ---------- retours des joueurs et annonces (console BIKER DOGZ) ---------- */
window.BDCOM = {
  feedback: (u, o) => addDoc(collection(db, 'retours'), {
    uid: u.uid, nom: String(o.nom || u.displayName || '').slice(0, 40), email: u.email || '',
    type: o.type, texte: String(o.texte || '').slice(0, 1500), ecran: String(o.ecran || '').slice(0, 30),
    appareil: String(navigator.userAgent || '').slice(0, 200), cree: serverTimestamp(), etat: 'nouveau'
  }),
  annonce: async () => { const s = await getDoc(doc(db, 'config', 'annonce')); return s.exists() ? s.data() : null; }
};
window.dispatchEvent(new Event('bdfb'));
