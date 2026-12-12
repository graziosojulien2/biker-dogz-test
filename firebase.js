/* BIKER DOGZ — connexion Google + sauvegarde Firestore */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut, setPersistence, indexedDBLocalPersistence, browserLocalPersistence } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, getDoc, setDoc, serverTimestamp, collection, query, where, onSnapshot, writeBatch } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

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

/* ---------- multijoueur : profils, codes amis, défis ---------- */
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => 'BDZ-' + Array.from({ length: 4 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
window.BDMP = {
  async profile(u, niv) {
    const pr = doc(db, 'profils', u.uid); const s = await getDoc(pr); let code = s.exists() ? s.data().code : null;
    for (let i = 0; !code && i < 6; i++) { const c = newCode(); try { await setDoc(doc(db, 'codes', c), { uid: u.uid }); code = c; } catch (e) { if (i === 5) throw e; } }
    const nom = (u.displayName || 'Pilote').split(' ')[0];
    await setDoc(pr, { nom, code, niv: niv || 1, maj: serverTimestamp() });
    return { uid: u.uid, nom, code };
  },
  async lookup(code) {
    code = String(code || '').toUpperCase().replace(/\s+/g, ''); if (!/^BDZ-[A-Z0-9]{4}$/.test(code)) code = 'BDZ-' + code.replace(/^BDZ-?/, '');
    const c = await getDoc(doc(db, 'codes', code)); if (!c.exists()) return null;
    const p = await getDoc(doc(db, 'profils', c.data().uid)); return p.exists() ? { uid: c.data().uid, ...p.data() } : null;
  },
  async create(u, me, friend, ev) {
    const ref = doc(collection(db, 'defis'));
    await setDoc(ref, { a: u.uid, b: friend.uid, an: me.nom, bn: friend.nom, ev, seed: Math.floor(Math.random() * 2 ** 31), cree: Date.now(), fa: false, fb: false, vua: false, vub: false });
    return ref.id;
  },
  async place(u, d, team) {
    const side = d.a === u.uid ? 'a' : 'b'; const bt = writeBatch(db);
    bt.set(doc(db, 'defis', d.id, 'places', u.uid), { team });
    bt.update(doc(db, 'defis', d.id), { ['f' + side]: true });
    await bt.commit();
  },
  async places(d) {
    const [pa, pb] = await Promise.all([getDoc(doc(db, 'defis', d.id, 'places', d.a)), getDoc(doc(db, 'defis', d.id, 'places', d.b))]);
    return { a: pa.exists() ? pa.data().team : null, b: pb.exists() ? pb.data().team : null };
  },
  seen(u, d) { const side = d.a === u.uid ? 'a' : 'b'; return setDoc(doc(db, 'defis', d.id), { ['vu' + side]: true }, { merge: true }); },
  listen(u, cb) {
    const out = {}; let n = 0; const push = () => cb(Object.values(out));
    const h = s => { s.docChanges().forEach(ch => { if (ch.type === 'removed') delete out[ch.doc.id]; else out[ch.doc.id] = { id: ch.doc.id, ...ch.doc.data() }; }); push(); };
    const u1 = onSnapshot(query(collection(db, 'defis'), where('a', '==', u.uid)), h, () => {});
    const u2 = onSnapshot(query(collection(db, 'defis'), where('b', '==', u.uid)), h, () => {});
    return () => { u1(); u2(); };
  }
};
window.dispatchEvent(new Event('bdfb'));
