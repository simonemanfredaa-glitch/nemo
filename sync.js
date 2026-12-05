// NEMO · sincronizzazione con Firebase (login Google o email, viaggi condivisi)
// I viaggi stanno nella raccolta "trips"; ognuno ha l'elenco "members" (email) di chi può vederlo.
// Gli allegati (foto, PDF) per ora restano sul telefono: non vengono sincronizzati.

(function () {
'use strict';
const N = window.NEMO;
const { trip, migrate, render, closeSheet, sheet, sheetHead, val, esc, svg, toast, go, KEY, settings } = N;
const FB_CFG = {
  apiKey: 'AIzaSyCzBhD4Q8ZPQQVTBzP2zAc3BHWl4HTOIo4',
  authDomain: 'nemo-514823.firebaseapp.com',
  projectId: 'nemo-514823',
  storageBucket: 'nemo-514823.firebasestorage.app',
  messagingSenderId: '220104022760',
  appId: '1:220104022760:web:4d8bf423694487d0cfc75d',
};
const FB_V = '10.14.1';
const SHADOW_KEY = 'nemo.shadow';
const LISTS = ['items', 'notes', 'todos', 'settlements'];
const SCALARS = ['name', 'emoji', 'start', 'end', 'people', 'budget', 'members'];

const Sync = { fb: null, me: null, state: 'off', unsub: null, timer: null, err: '' };
let shadow = {};
try { shadow = JSON.parse(localStorage.getItem(SHADOW_KEY) || '{}'); } catch (e) { shadow = {}; }
const saveShadow = () => { try { localStorage.setItem(SHADOW_KEY, JSON.stringify(shadow)); } catch (e) {} };

const isDemo = (t) => t.demo || /esempio/i.test(t.name || '');
const clone = (o) => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
const byId = (arr) => { const m = new Map(); (arr || []).forEach((x, i) => m.set(x && x.id ? x.id : 'i' + i, x)); return m; };

// forma del viaggio salvata online: senza allegati e senza chat
function toCloud(t) {
  const c = { id: t.id };
  SCALARS.forEach((k) => { if (t[k] !== undefined) c[k] = clone(t[k]); });
  LISTS.forEach((k) => { c[k] = clone(t[k] || []); });
  c.items = c.items.map((i) => { const x = { ...i }; delete x.files; return x; });
  c.members = [...new Set((t.members || []).map((m) => String(m).toLowerCase()))];
  return c;
}

// unione a tre vie: base = ultima versione condivisa, a = locale, b = online
function merge3(base, a, b) {
  base = base || {}; const out = { id: a.id || b.id };
  SCALARS.forEach((k) => {
    const sa = JSON.stringify(a[k]), sb = JSON.stringify(base[k]);
    const v = sa !== sb && a[k] !== undefined ? a[k] : (b[k] !== undefined ? b[k] : a[k]);
    if (v !== undefined) out[k] = clone(v);
  });
  LISTS.forEach((k) => {
    const M0 = byId(base[k]), MA = byId(a[k]), MB = byId(b[k]), res = [];
    const ids = [...new Set([...MB.keys(), ...MA.keys()])];
    ids.forEach((id) => {
      const x0 = M0.get(id), xa = MA.get(id), xb = MB.get(id);
      const aChanged = JSON.stringify(xa) !== JSON.stringify(x0), bChanged = JSON.stringify(xb) !== JSON.stringify(x0);
      if (xa && xb) res.push(aChanged ? xa : xb);
      else if (xa && !xb) { if (!x0 || aChanged) res.push(xa); } // nuovo in locale, o modificato qui ma cancellato altrove
      else if (!xa && xb) { if (!x0 || bChanged) res.push(xb); }
    });
    out[k] = clone(res);
  });
  return out;
}

// applica una versione online al viaggio locale, tenendo allegati e chat del telefono
function applyToLocal(c) {
  let t = trip(c.id);
  const files = new Map(); if (t) (t.items || []).forEach((i) => { if (i.files && i.files.length) files.set(i.id, i.files); });
  const chat = t && t.chat;
  const fresh = migrate({ ...clone(c), items: (c.items || []).map((i) => ({ ...i, files: files.get(i.id) || [] })) });
  fresh.cloud = true; if (chat) fresh.chat = chat;
  if (t) { Object.keys(t).forEach((k) => delete t[k]); Object.assign(t, fresh); } else N.db.trips.push(fresh);
}

async function fbLoad() {
  if (Sync.fb) return Sync.fb;
  const base = `https://www.gstatic.com/firebasejs/${FB_V}/`;
  const [A, AU, FS] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
  const app = A.initializeApp(FB_CFG);
  let store;
  try { store = FS.initializeFirestore(app, { localCache: FS.persistentLocalCache({ tabManager: FS.persistentMultipleTabManager() }) }); }
  catch (e) { store = FS.getFirestore(app); }
  const auth = AU.getAuth(app);
  Sync.fb = { AU, FS, auth, store };
  AU.getRedirectResult(auth).catch((e) => { Sync.err = authMsg(e); render(); });
  AU.onAuthStateChanged(auth, (u) => {
    Sync.me = u && u.email ? { email: u.email.toLowerCase(), name: u.displayName || '', verified: !!u.emailVerified,
      google: u.providerData.some((p) => p.providerId === 'google.com') } : null;
    startListen(); render();
  });
  return Sync.fb;
}

function authMsg(e) {
  const c = (e && e.code) || '';
  if (c.includes('popup-closed') || c.includes('cancelled')) return '';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'Email o password non corretti.';
  if (c.includes('email-already-in-use')) return 'Questa email ha già un account: usa "Entra".';
  if (c.includes('weak-password')) return 'La password deve avere almeno 6 caratteri.';
  if (c.includes('admin-restricted') || c.includes('operation-not-allowed')) return 'La registrazione è disattivata su Firebase.';
  if (c.includes('popup-blocked') || c.includes('operation-not-supported')) return 'Il telefono ha bloccato la finestra di Google: riprova o entra con email.';
  if (c.includes('network')) return 'Nessuna connessione.';
  return 'Accesso non riuscito (' + (c || 'errore') + ').';
}

function startListen() {
  if (Sync.unsub) { Sync.unsub(); Sync.unsub = null; }
  const me = Sync.me;
  if (!me) { Sync.state = 'out'; return; }
  if (!me.verified && !me.google) { Sync.state = 'verify'; return; }
  Sync.state = 'syncing';
  const { FS, store } = Sync.fb;
  const q = FS.query(FS.collection(store, 'trips'), FS.where('members', 'array-contains', me.email));
  let first = true;
  Sync.unsub = FS.onSnapshot(q, (snap) => {
    let changed = false;
    snap.docChanges().forEach((ch) => {
      const id = ch.doc.id;
      if (ch.type === 'removed') { const t = trip(id); if (t && t.cloud) { N.db.trips = N.db.trips.filter((x) => x.id !== id); delete shadow[id]; changed = true; } return; }
      if (ch.doc.metadata.hasPendingWrites) return;
      const remote = ch.doc.data(), t = trip(id);
      if (!t) { applyToLocal(remote); shadow[id] = remote; changed = true; return; }
      const local = toCloud(t), merged = merge3(shadow[id], local, remote);
      shadow[id] = remote;
      if (JSON.stringify(merged) !== JSON.stringify(toCloud(t))) { applyToLocal(merged); changed = true; }
      if (JSON.stringify(merged) !== JSON.stringify(remote)) schedulePush();
    });
    if (first) { first = false; uploadLocal(); }
    Sync.state = 'on'; Sync.err = '';
    saveShadow();
    if (changed) { localSave(); if (!document.querySelector('#sheet:not([hidden])')) render(); }
  }, (e) => { Sync.state = 'error'; Sync.err = e.code === 'permission-denied' ? 'Il database non dà accesso: mancano le regole su Firebase.' : 'Sincronizzazione non riuscita (' + (e.code || e.message) + ').'; render(); });
}

// al primo accesso: i viaggi creati su questo telefono vengono portati online
function uploadLocal() {
  const me = Sync.me; if (!me) return;
  N.db.trips.forEach((t) => { if (!t.cloud && !isDemo(t)) { t.members = [...new Set([me.email, ...(t.members || [])])]; t.cloud = true; } });
  localSave(); schedulePush();
}

function localSave() { try { localStorage.setItem(KEY, JSON.stringify(N.db)); } catch (e) {} }

function schedulePush() { clearTimeout(Sync.timer); Sync.timer = setTimeout(pushAll, 700); }
async function pushAll() {
  if (!Sync.me || Sync.state === 'out' || Sync.state === 'verify' || !Sync.fb) return;
  const { FS, store } = Sync.fb;
  for (const t of N.db.trips) {
    if (!t.cloud || isDemo(t)) continue;
    if (!t.members || !t.members.length) t.members = [Sync.me.email];
    const local = toCloud(t);
    if (shadow[t.id] && JSON.stringify(local) === JSON.stringify(shadow[t.id])) continue;
    const ref = FS.doc(store, 'trips', t.id);
    try {
      if (navigator.onLine) {
        const merged = await FS.runTransaction(store, async (tx) => {
          const snap = await tx.get(ref);
          const m = snap.exists() ? merge3(shadow[t.id], local, snap.data()) : local;
          tx.set(ref, m); return m;
        });
        shadow[t.id] = merged;
        if (JSON.stringify(merged) !== JSON.stringify(local)) { applyToLocal(merged); localSave(); if (!document.querySelector('#sheet:not([hidden])')) render(); }
      } else { await FS.setDoc(ref, local); shadow[t.id] = local; }
    } catch (e) {
      if (e.code === 'permission-denied') { Sync.err = 'Non hai accesso a "' + t.name + '".'; }
      else { FS.setDoc(ref, local).catch(() => {}); }
    }
  }
  saveShadow();
}

async function cloudDelete(t) {
  if (!Sync.me || !t.cloud || !Sync.fb) return;
  const { FS, store } = Sync.fb, ref = FS.doc(store, 'trips', t.id);
  const others = (t.members || []).filter((m) => m !== Sync.me.email);
  try { if (others.length) await FS.updateDoc(ref, { members: others }); else await FS.deleteDoc(ref); } catch (e) {}
  delete shadow[t.id]; saveShadow();
}

// ---------- azioni chiamate dall'interfaccia
const SyncUI = {
  google: async () => {
    Sync.err = '';
    try { const { AU, auth } = await fbLoad(); await AU.signInWithPopup(auth, new AU.GoogleAuthProvider()); closeSheet(); toast('Accesso fatto: sincronizzo i viaggi'); }
    catch (e) {
      const c = (e && e.code) || '';
      if (c.includes('popup-blocked') || c.includes('operation-not-supported') || c.includes('web-storage')) {
        try { const { AU, auth } = Sync.fb; await AU.signInWithRedirect(auth, new AU.GoogleAuthProvider()); return; } catch (e2) { e = e2; }
      }
      Sync.err = authMsg(e); render(); if (document.querySelector('#sheet:not([hidden])')) settings();
    }
  },
  email: async (create) => {
    const em = val('f_lem'), pw = (document.getElementById('f_lpw') || {}).value || '';
    if (!em || !pw) return toast('Scrivi email e password');
    Sync.err = '';
    try {
      const { AU, auth } = await fbLoad();
      const r = create ? await AU.createUserWithEmailAndPassword(auth, em, pw) : await AU.signInWithEmailAndPassword(auth, em, pw);
      if (!r.user.emailVerified) { await AU.sendEmailVerification(r.user); toast('Ti ho mandato una email di conferma'); }
      closeSheet();
    } catch (e) { Sync.err = authMsg(e); loginForm(); }
  },
  recheck: async () => { const { auth } = Sync.fb; await auth.currentUser.reload(); await auth.currentUser.getIdToken(true);
    Sync.me.verified = auth.currentUser.emailVerified; startListen(); render(); if (!Sync.me.verified) toast('Email non ancora confermata'); },
  logout: async () => { if (!confirm('Uscire? I viaggi condivisi restano online e tornano quando rientri.')) return;
    const { AU, auth } = Sync.fb; if (Sync.unsub) Sync.unsub(); Sync.unsub = null;
    N.db.trips = N.db.trips.filter((t) => !t.cloud); shadow = {}; saveShadow(); localSave(); await AU.signOut(auth); closeSheet(); go('home'); },
};

function loginForm() {
  sheet(`${sheetHead('Accedi a NEMO', null)}
  <div class="small mut">Entrando, i viaggi si sincronizzano tra i vostri telefoni e il computer, e puoi condividerli con chi viaggia con te.</div>
  <button class="btn" onclick="SyncUI.google()">Entra con Google</button>
  ${Sync.err ? `<div class="small" style="color:var(--terra)">${esc(Sync.err)}</div>` : ''}
  <details class="card" style="padding:0 14px"><summary class="more-sum" style="min-height:46px;font-size:14px">Oppure con email e password</summary>
    <div class="col" style="gap:10px;padding-bottom:14px">
      <input id="f_lem" class="inp" type="email" placeholder="Email" autocomplete="email" autocapitalize="off">
      <input id="f_lpw" class="inp" type="password" placeholder="Password (almeno 6 caratteri)" autocomplete="current-password">
      <div class="grid2"><button class="btn" style="height:46px;font-size:15px" onclick="SyncUI.email(false)">Entra</button><button class="btn ghost" style="height:46px;font-size:15px" onclick="SyncUI.email(true)">Crea account</button></div>
    </div></details>`);
}

function syncBanner() {
  const s = Sync.state, me = Sync.me;
  if (s === 'off' || s === 'loading') return '';
  if (s === 'out') return `<button class="syncbar" onclick="A.login()">${svg('cloud', 20)}<span><b>Accedi per sincronizzare</b><br><span class="small">Viaggi condivisi con Fedra e sul computer</span></span>${svg('chev', 18)}</button>`;
  if (s === 'verify') return `<div class="syncbar warn">${svg('cloud', 20)}<span><b>Conferma la tua email</b><br><span class="small">Apri il link che ti abbiamo mandato a ${esc(me.email)}, poi tocca qui</span></span><button class="chip" onclick="SyncUI.recheck()">Fatto</button></div>`;
  if (s === 'error') return `<div class="syncbar warn">${svg('cloud', 20)}<span><b>Sincronizzazione ferma</b><br><span class="small">${esc(Sync.err)}</span></span></div>`;
  return '';
}

// avvio: carica Firebase in background (se offline, l'app funziona comunque con i dati del telefono)
Sync.state = 'loading';
fbLoad().catch(() => { Sync.state = 'off'; });
window.addEventListener('online', () => { if (Sync.fb) schedulePush(); else fbLoad().catch(() => { Sync.state = 'off'; }); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && Sync.fb && Sync.me) schedulePush(); });

Object.assign(window, { Sync, SyncUI, syncBanner, schedulePush, cloudDelete, loginForm });
})();
