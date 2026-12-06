/* NEMO — prototipo. Dati salvati solo su questo telefono (localStorage). */
(function () {
'use strict';

// ---------- costanti
const KEY = 'nemo.v1';
const DEFAULT_PEOPLE = ['Simone', 'Fedra'];
const CATS = {
  Trasporti:  { bg: 'var(--c-tra)', s: 'var(--c-tra-s)', icon: 'plane' },
  Alloggio:   { bg: 'var(--c-all)', s: 'var(--c-all-s)', icon: 'bed' },
  Cibo:       { bg: 'var(--c-cib)', s: 'var(--c-cib-s)', icon: 'food' },
  Esperienze: { bg: 'var(--c-esp)', s: 'var(--c-esp-s)', icon: 'ticket' },
  Varie:      { bg: 'var(--c-var)', s: 'var(--c-var-s)', icon: 'bag' },
};
const CAT_NAMES = Object.keys(CATS);
const STATUS = [['da prenotare', 'Da prenotare'], ['prenotato', 'Prenotato'], ['pagato', 'Pagato']];
// fasce per le voci senza orario preciso
const SLOTS = [['mattina', 'Mattina', 8 * 60], ['pranzo', 'Pranzo', 12 * 60], ['pomeriggio', 'Pomeriggio', 14 * 60 + 30], ['sera', 'Sera', 19 * 60], ['giorno', 'Tutto il giorno', 0]];
const slotOf = (k) => SLOTS.find((x) => x[0] === k);
const TRANSPORT_TYPES = ['Volo', 'Treno', 'Traghetto', 'Bus', 'Auto a noleggio', 'Taxi / altro'];
const GG = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
const GGL = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
const MM = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const MML = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

// Campi specifici per categoria: [chiave, etichetta, tipo, segnaposto]
const FIELDS = {
  Trasporti: [['kind', 'Tipo', 'kind'], ['number', 'N° volo / treno', 'text', 'Es. W6 1234'], ['from', 'Da', 'text', 'Es. Milano MXP'], ['to', 'A', 'text', 'Es. Londra LTN'],
    ['date', 'Data partenza', 'date'], ['time', 'Ora partenza', 'time'], ['endDate', 'Data arrivo', 'date'], ['endTime', 'Ora arrivo', 'time'],
    ['company', 'Compagnia', 'text', 'Es. Wizz Air'], ['seats', 'Posti', 'text', 'Es. 12A, 12B'], ['baggage', 'Bagaglio incluso', 'text', 'Es. zaino + trolley 10 kg']],
  Alloggio: [['title', 'Nome', 'text', 'Es. Hotel Kindred'], ['date', 'Check-in', 'date'], ['endDate', 'Check-out', 'date'], ['time', 'Orario check-in', 'time'],
    ['cancel', 'Cancellazione entro', 'date'], ['address', 'Indirizzo', 'text', 'Per aprirlo in Maps'], ['host', 'Contatto host', 'text', 'Telefono o email']],
  Cibo: [['title', 'Ristorante / cosa', 'text', 'Es. Time Out Market, pranzo…'], ['date', 'Data', 'date'], ['time', 'Ora', 'time'], ['slot', 'Senza orario', 'slot'], ['guests', 'Persone', 'text', 'Es. 2'], ['phone', 'Telefono', 'tel', ''],
    ['address', 'Indirizzo', 'text', 'Per aprirlo in Maps']],
  Esperienze: [['title', 'Nome', 'text', 'Es. Museo, tour, concerto'], ['date', 'Data', 'date'], ['tickets', 'N° biglietti', 'text', 'Es. 2'], ['time', 'Ora inizio', 'time'], ['endTime', 'Ora fine', 'time'],
    ['slot', 'Senza orario', 'slot'], ['address', 'Punto d\'incontro', 'text', 'Per aprirlo in Maps']],
  Varie: [['title', 'Cosa', 'text', 'Es. SIM, souvenir, farmacia'], ['date', 'Data', 'date'], ['time', 'Ora (facoltativa)', 'time'], ['slot', 'Senza orario', 'slot']],
};

const ICONS = {
  plus: '<path d="M12 5v14M5 12h14"/>', cloud: '<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 9.2 4.4 4.4 0 0 0 7 18z"/>', send: '<path d="M4 12l16-8-6 16-2.5-6.5L4 12z"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>', back: '<path d="M15 6l-6 6 6 6"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  card: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  plane: '<path d="M2 16l20-6-3-3-7 3-5-4-2 1 3 5-4 1z"/><path d="M3 21h18"/>',
  bed: '<path d="M3 20V8l9-5 9 5v12"/><path d="M9 20v-6h6v6"/>',
  food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 2-3 5s1 4 3 4v9"/>',
  ticket: '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
  check: '<path d="M4 12l5 5L20 6"/>', chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', chev: '<path d="M9 6l6 6-6 6"/>', note: '<path d="M5 4h14v12l-4 4H5z"/><path d="M15 20v-4h4M8 9h8M8 13h5"/>',
  left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
};
const svg = (k, s = 22, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;

// ---------- utilità
const $ = (s) => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = (n) => (Number(n) || 0).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const eur0 = (n) => Math.round(Number(n) || 0).toLocaleString('it-IT') + ' €';
const numIn = (v) => { const s = String(v ?? '').replace('€', '').trim(); if (!s) return 0; return parseFloat(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s) || 0; };
const num = (v) => (typeof v === 'number' ? v : numIn(v));
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
const today = () => iso(new Date());
const fmtDay = (s) => { const d = parse(s); return `${GG[d.getDay()]} ${d.getDate()} ${MM[d.getMonth()]}`; };
const fmtRange = (a, b) => { const A = parse(a), B = parse(b);
  return A.getMonth() === B.getMonth() ? `${A.getDate()} – ${B.getDate()} ${MML[B.getMonth()]}` : `${A.getDate()} ${MM[A.getMonth()]} – ${B.getDate()} ${MM[B.getMonth()]}`; };
const tmin = (t) => { if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

// ---------- Google Maps
const GKEY = 'nemo.gkey';
const gkey = () => { try { return localStorage.getItem(GKEY) || ''; } catch (e) { return ''; } };
let mapsP = null;
function loadMaps() {
  if (!gkey()) return Promise.reject(new Error('nokey'));
  if (mapsP) return mapsP;
  mapsP = new Promise((res, rej) => {
    window.__nemoMaps = () => res(window.google);
    const sc = document.createElement('script');
    sc.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(gkey())}&loading=async&language=it&callback=__nemoMaps`;
    sc.async = true; sc.onerror = () => { mapsP = null; rej(new Error('load')); }; document.head.appendChild(sc);
  });
  return mapsP;
}
// quali campi cercano su Google, per categoria
const PLACE_FIELDS = {
  Trasporti: { from: 'station', to: 'station' },
  Alloggio: { title: 'name', address: 'addr' },
  Cibo: { title: 'name', address: 'addr' },
  Esperienze: { title: 'name', address: 'addr' },
};
const STATION_TYPES = ['airport', 'train_station', 'bus_station', 'transit_station', 'ferry_terminal'];
function gmapsUrl(f, label) {
  const q = f.address || label || '';
  return f.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}${f.placeId ? '&query_place_id=' + f.placeId : ''}`;
}
function gdirUrl(f, label) {
  const q = f.address || label || '';
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}${f.placeId ? '&destination_place_id=' + f.placeId : ''}`;
}
let pacTimer = null, pacToken = null, pacReq = 0;
function attachPlaces(blk) {
  if (!gkey() || !blk) return;
  const c = blk.dataset.cat, map = PLACE_FIELDS[c]; if (!map) return;
  Object.entries(map).forEach(([k, kind]) => {
    const inp = blk.querySelector(`[data-k="${k}"]`); if (!inp || inp.dataset.pac) return;
    inp.dataset.pac = '1'; inp.setAttribute('autocomplete', 'off');
    inp.closest('.field').classList.add('gfield');
    inp.placeholder = kind === 'station' ? 'Aeroporto, stazione…' : kind === 'name' ? 'Cerca il posto…' : 'Via o nome del posto…';
    const box = document.createElement('div'); box.className = 'pac'; box.hidden = true; inp.insertAdjacentElement('afterend', box);
    inp.addEventListener('input', () => { clearTimeout(pacTimer); const q = inp.value.trim();
      if (q.length < 3) { box.hidden = true; return; } pacTimer = setTimeout(() => pacSearch(inp, box, q, kind, blk), 250); });
    inp.addEventListener('blur', () => setTimeout(() => { box.hidden = true; }, 250));
  });
}
async function pacSearch(inp, box, q, kind, blk) {
  const my = ++pacReq;
  try {
    await loadMaps();
    const { AutocompleteSessionToken, AutocompleteSuggestion } = await google.maps.importLibrary('places');
    if (!pacToken) pacToken = new AutocompleteSessionToken();
    const req = { input: q, sessionToken: pacToken, language: 'it' };
    if (kind === 'station') req.includedPrimaryTypes = STATION_TYPES;
    const { suggestions } = await AutocompleteSuggestion.fetchAutocompleteSuggestions(req);
    if (my !== pacReq) return;
    const preds = suggestions.map((x) => x.placePrediction).filter(Boolean).slice(0, 5);
    if (!preds.length) { box.hidden = true; return; }
    box.innerHTML = preds.map((p, i) => `<button type="button" data-i="${i}"><b>${esc(p.mainText ? p.mainText.text : p.text.toString())}</b><span>${esc(p.secondaryText ? p.secondaryText.text : '')}</span></button>`).join('') + '<div class="pac-g">Google</div>';
    box.hidden = false;
    box.querySelectorAll('button').forEach((b) => b.addEventListener('mousedown', (ev) => { ev.preventDefault(); pacPick(preds[+b.dataset.i], inp, box, kind, blk); }));
  } catch (e) { box.hidden = true; if (e.message !== 'nokey') toast('Google Maps non risponde: controlla la chiave'); }
}
async function pacPick(pred, inp, box, kind, blk) {
  box.hidden = true;
  try {
    const place = pred.toPlace();
    await place.fetchFields({ fields: ['id', 'displayName', 'formattedAddress', 'location', 'nationalPhoneNumber', 'googleMapsURI'] });
    pacToken = null;
    const set = (k, v, force) => { const el = blk.querySelector(`[data-k="${k}"]`); if (el && v && (force || !el.value)) el.value = v; };
    if (kind === 'station') { inp.value = place.displayName || inp.value; return; }
    if (kind === 'name') { inp.value = place.displayName || inp.value; set('address', place.formattedAddress, true); }
    else { inp.value = place.formattedAddress || inp.value; set('title', place.displayName); }
    set('phone', place.nationalPhoneNumber);
    blk.dataset.placeId = place.id || ''; blk.dataset.mapsUrl = place.googleMapsURI || '';
    if (place.location) { blk.dataset.lat = place.location.lat(); blk.dataset.lng = place.location.lng(); }
  } catch (e) { toast('Non riesco a leggere il posto da Google'); }
}

// ---------- dati
let db;
function load() {
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
  if (!db || !Array.isArray(db.trips)) db = { trips: [demoTrip()] };
  db.trips.forEach(migrate); db.v = 3; save();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); if (typeof schedulePush === 'function' && Sync.me) schedulePush(); return true; }
  catch (e) { toast('Memoria del telefono piena: togli qualche allegato'); return false; }
}
const trip = (id) => db.trips.find((t) => t.id === id);
const fixSplit = (s) => (!s || s === '50/50' || s === 'all') ? 'all' : Array.isArray(s) ? s : [s];
function migrate(t) {
  t.people = t.people && t.people.length ? t.people : DEFAULT_PEOPLE.slice();
  t.items = t.items || []; t.budget = t.budget || {}; t.notes = t.notes || []; t.settlements = t.settlements || [];
  if (!t.todos) t.todos = (t.checklist || []).map((c) => ({ id: c.id || uid(), text: c.text, date: '', time: '', done: !!c.done }))
    .concat((t.ideas || []).map((x) => ({ id: x.id || uid(), text: x.title, date: x.date || '', time: x.time || '', done: !!x.done })));
  (t.expenses || []).forEach((e) => t.items.push({ id: e.id || uid(), cat: e.cat, title: e.desc || e.cat, price: e.amount, status: 'pagato', paidBy: e.paidBy, split: e.split, date: e.date, files: e.files || [], f: {} }));
  t.expenses = []; t.ideas = []; t.checklist = [];
  t.items.forEach((i) => { i.split = fixSplit(i.split); i.f = i.f || {}; ['address', 'cancel'].forEach((k) => { if (i[k] && !i.f[k]) i.f[k] = i[k]; });
    if (!t.people.includes(i.paidBy)) i.paidBy = t.people[0]; });
  return t;
}
function demoTrip() {
  const s = addDays(today(), -2), e = addDays(s, 4), d = (n) => addDays(s, n);
  const it = (o) => ({ id: uid(), status: 'pagato', paidBy: 'Simone', split: 'all', files: [], f: {}, ...o });
  return {
    id: uid(), name: 'Lisbona · esempio', start: s, end: e, people: DEFAULT_PEOPLE.slice(), demo: true,
    budget: { Trasporti: 300, Alloggio: 450, Cibo: 300, Esperienze: 150, Varie: 80 },
    items: [
      it({ cat: 'Trasporti', title: 'Volo MXP → LIS', date: d(0), time: '07:10', endTime: '09:00', price: 120, f: { kind: 'Volo', from: 'Milano MXP', to: 'Lisbona LIS', company: 'Compagnia esempio' } }),
      it({ cat: 'Alloggio', title: 'Casa do Bairro', date: d(0), endDate: d(4), time: '15:00', price: 420, paidBy: 'Fedra', f: { address: 'Bairro Alto, Lisbona' } }),
      it({ cat: 'Esperienze', title: 'Oceanario', date: d(2), time: '10:00', endTime: '12:00', price: 44, status: 'prenotato', f: { address: 'Parque das Nações', tickets: '2' } }),
      it({ cat: 'Esperienze', title: 'Serata di fado', date: d(2), time: '21:30', endTime: '23:00', price: 50, status: 'da prenotare', f: { address: 'Alfama' } }),
      it({ cat: 'Trasporti', title: 'Volo LIS → MXP', date: d(4), time: '19:40', endTime: '23:30', price: 110, paidBy: 'Fedra', f: { kind: 'Volo', from: 'Lisbona LIS', to: 'Milano MXP' } }),
      it({ cat: 'Cibo', title: 'Pasti', date: d(0), price: 48 }),
      it({ cat: 'Trasporti', title: 'Carta metro', date: d(0), price: 13, paidBy: 'Fedra', f: { kind: 'Taxi / altro' } }),
      it({ cat: 'Cibo', title: 'Pranzo', date: d(1), time: '13:00', endTime: '14:00', price: 36, paidBy: 'Fedra' }),
      it({ cat: 'Varie', title: 'Souvenir', date: d(1), price: 18, paidBy: 'Fedra', split: ['Fedra'] }),
      it({ cat: 'Cibo', title: 'Colazione', date: d(2), time: '08:30', endTime: '09:15', price: 9 }),
    ],
    notes: [{ id: uid(), text: 'Chiedere all\'host dove lasciare le valigie l\'ultimo giorno', date: d(2) }],
    todos: [{ id: uid(), text: 'Caricabatterie e power bank', date: '', time: '', done: false }, { id: uid(), text: 'Pastéis de Belém', date: '', time: '', done: false }],
  };
}

// ---------- calcoli
const isSpent = (i) => num(i.price) > 0 && i.status !== 'da prenotare';
const spent = (t) => t.items.filter(isSpent).reduce((a, i) => a + num(i.price), 0);
const budgetTot = (t) => CAT_NAMES.reduce((a, c) => a + num(t.budget?.[c]), 0);
const shareOf = (t, i) => (i.split === 'all' ? t.people : i.split.filter((p) => t.people.includes(p)));
function balance(t) {
  const b = {}; t.people.forEach((p) => { b[p] = 0; });
  t.items.filter(isSpent).forEach((i) => { const a = num(i.price); const sh = shareOf(t, i); if (b[i.paidBy] !== undefined) b[i.paidBy] += a;
    (sh.length ? sh : t.people).forEach((p) => { b[p] -= a / (sh.length || t.people.length); }); });
  (t.settlements || []).forEach((s) => { if (b[s.from] !== undefined) b[s.from] += s.amount; if (b[s.to] !== undefined) b[s.to] -= s.amount; });
  return b;
}
function transfers(t) { // chi deve dare a chi, con il minimo di passaggi
  const b = balance(t); const deb = [], cre = [];
  Object.entries(b).forEach(([p, v]) => { if (v < -0.005) deb.push([p, -v]); else if (v > 0.005) cre.push([p, v]); });
  const out = []; let i = 0, j = 0;
  while (i < deb.length && j < cre.length) { const x = Math.min(deb[i][1], cre[j][1]); out.push({ from: deb[i][0], to: cre[j][0], amount: x });
    deb[i][1] -= x; cre[j][1] -= x; if (deb[i][1] < 0.005) i++; if (cre[j][1] < 0.005) j++; }
  return out;
}
function phase(t) { const d = today(); return d < t.start ? 'futuro' : d > t.end ? 'passato' : 'corso'; }
const nDays = (t) => diffDays(t.start, t.end) + 1;
const pplLabel = (t) => (t.people.length === 2 ? 'in due' : t.people.length === 1 ? 'in totale' : `in ${t.people.length}`);
function staysOn(t, date) { return t.items.filter((i) => i.cat === 'Alloggio' && i.date <= date && (i.endDate || addDays(i.date, 1)) > date); }

// ---------- navigazione
const ui = { view: 'home', tripId: null, tab: 'viaggio', day: null, mode: 'giorno', pStart: null, spOrder: (() => { try { return localStorage.getItem('nemo.spOrder') || 'aggiunte'; } catch (e) { return 'aggiunte'; } })() };
function go(view, opts = {}) { Object.assign(ui, { view }, opts); window.scrollTo(0, 0); render(); }

function render() {
  const app = $('#app');
  if (ui.view === 'home') { document.body.classList.remove('fixedview'); app.innerHTML = vHome(); tabbar(false); return; }
  const t = trip(ui.tripId); if (!t) return go('home');
  const tabs = { viaggio: vViaggio, spese: vSpese, todo: vTodo, assistente: vAssist };
  const old = document.querySelector('.dayscroll'), keep = old && old.dataset.day === ui.day ? old.scrollTop : null;
  app.innerHTML = (tabs[ui.tab] || vViaggio)(t);
  document.body.classList.toggle('fixedview', !!document.querySelector('.dayscroll'));
  tabbar(true);
  const sc = document.querySelector('.dayscroll');
  if (sc) { attachDrag(sc); attachPlace(sc); }
  const rb = document.querySelector('.qroute[data-hold]'); if (rb) attachRouteBtn(rb);
  if (sc) {
    if (ui.scrollNow || keep === null) { const tg = sc.querySelector('[data-target]') || sc.querySelector('.nowline') || sc.querySelector('.timeline');
      if (tg) sc.scrollTop = Math.max(0, tg.offsetTop - 56); }
    else sc.scrollTop = keep;
  } else if (ui.scrollNow) { const tg = document.querySelector('[data-target]'); if (tg) window.scrollTo(0, Math.max(0, tg.getBoundingClientRect().top + window.scrollY - 220)); }
  ui.scrollNow = false;
}
function tabbar(show) {
  const nb = $('#tabbar'); nb.hidden = !show; document.body.classList.toggle('rail', !!show); if (!show) return;
  const T = [['viaggio', 'Viaggio', 'cal'], ['spese', 'Spese', 'card'], ['todo', 'To-do', 'check'], ['assistente', 'Assistente', 'chat']];
  nb.style.gridTemplateColumns = `repeat(${T.length},minmax(0,1fr))`;
  nb.innerHTML = T.map(([k, l, i]) => `<button class="${ui.tab === k ? 'on' : ''}" onclick="A.tab('${k}')">${svg(i)}${l}</button>`).join('');
}
const head = (right) => `<div class="top"><button class="iconbtn back" aria-label="Torna ai viaggi" onclick="A.home()">${svg('back')}</button>${right || ''}</div>`;
const plusBtn = (fn, label) => `<button class="plus" aria-label="${label}" onclick="${fn}">${svg('plus', 20, 2.2)}</button>`;
const tripHead = (t, sub, right) => `<div class="thead"><button class="iconbtn back" aria-label="Torna ai viaggi" onclick="A.home()">${svg('back')}</button>
  <div class="grow"><h1 class="ttl">${tname(t)}</h1><div class="tsub">${sub}</div></div>${right || ''}</div>`;
const tname = (t) => `${esc(t.name)}${t.emoji ? ' ' + t.emoji : ''}`;

// --- Home
function vHome() {
  const ts = db.trips.slice().sort((a, b) => a.start.localeCompare(b.start));
  const cur = ts.filter((t) => phase(t) === 'corso'), fut = ts.filter((t) => phase(t) === 'futuro'), past = ts.filter((t) => phase(t) === 'passato').reverse();
  let h = `<div class="top"><span class="brand">NEMO</span>${plusBtn('A.tripForm()', 'Nuovo viaggio')}</div>
  <h1 style="margin-top:6px;font-size:32px">I nostri <span class="hl">viaggi</span></h1>${typeof syncBanner === 'function' ? syncBanner() : ''}`;
  if (cur.length) h += `<div class="sec"><div class="lab">In corso</div>${cur.map(cardNow).join('')}</div>`;
  if (fut.length) h += `<div class="sec"><div class="lab">In arrivo</div>${fut.map(cardFut).join('')}</div>`;
  if (past.length) h += `<div class="sec"><div class="lab">Passati</div><div class="card list">${past.map((t) =>
    `<button class="between" style="width:100%;background:none;border:none;padding:13px 16px;text-align:left" onclick="A.open('${t.id}')"><span class="serif" style="font-size:17px">${tname(t)}</span><span class="small mut">${fmtRange(t.start, t.end)} · ${eur0(spent(t))}</span></button>`).join('')}</div></div>`;
  if (!db.trips.length) h += `<div class="sec"><div class="empty">Nessun viaggio. Tocca + per crearne uno.</div></div>`;
  h += `<div style="height:96px"></div><button class="gearbtn" aria-label="Backup e impostazioni" onclick="A.settings()">${svg('gear', 24)}</button>`;
  return h;
}
function cardNow(t) {
  const d = today(), n = diffDays(t.start, d) + 1, tot = nDays(t), st = staysOn(t, d)[0], bt = budgetTot(t);
  return `<div class="navy col" role="button" tabindex="0" style="gap:12px;cursor:pointer" onclick="A.open('${t.id}')">
    <div class="between" style="align-items:flex-start"><div><div class="serif" style="font-size:26px">${tname(t)}</div>
      <div class="small mut">giorno ${n} di ${tot}${st ? ' · stanotte: ' + esc(st.title) : ''}</div></div><span class="badge b-now">OGGI</span></div>
    <div style="display:grid;grid-template-columns:repeat(${tot},minmax(0,1fr));gap:3px">${Array.from({ length: tot }, (_, i) => `<span style="height:6px;border-radius:3px;background:${i + 1 < n ? '#F6F3EC' : i + 1 === n ? 'var(--hl)' : '#3E4A66'}"></span>`).join('')}</div>
    <div class="between small"><span><b>${eur(spent(t))}</b>${bt ? ' su ' + eur0(bt) : ''} · ${t.people.length} pers.</span><span class="row" style="gap:2px;font-weight:700">Apri ${svg('chev', 16)}</span></div></div>`;
}
function cardFut(t) {
  const g = diffDays(today(), t.start);
  return `<button class="card pad" style="width:100%;text-align:left;display:flex;justify-content:space-between;align-items:center;gap:12px" onclick="A.open('${t.id}')">
    <div><div class="serif" style="font-size:22px">${tname(t)}</div><div class="small mut">${fmtRange(t.start, t.end)} · ${t.people.join(', ')}</div>
    <div class="small" style="margin-top:6px"><b>${eur(spent(t))}</b> spesi${budgetTot(t) ? ' · budget ' + eur0(budgetTot(t)) : ''}</div></div>
    <div style="background:var(--ink);color:var(--paper);border-radius:12px;padding:8px 12px;text-align:center"><div class="serif" style="font-size:22px;line-height:1">${g}</div><div style="font-size:10px;letter-spacing:1px">${g === 1 ? 'GIORNO' : 'GIORNI'}</div></div></button>`;
}

// --- Viaggio
function vViaggio(t) {
  const d = today(), ph = phase(t);
  const sub = ph === 'corso' ? `Giorno <span class="hl"><b>${diffDays(t.start, d) + 1} di ${nDays(t)}</b></span>`
    : ph === 'futuro' ? `Mancano <span class="hl"><b>${diffDays(d, t.start)} giorni</b></span>` : 'Viaggio concluso';
  if (ui.mode !== 'periodo') ui.mode = 'giorno';
  let dsub = fmtRange(t.start, t.end) + (ph === 'corso' ? '' : ' · ' + sub);
  if (ui.mode === 'giorno') { if (!ui.day || ui.day < t.start || ui.day > t.end) ui.day = d >= t.start && d <= t.end ? d : t.start;
    const D = parse(ui.day); const g = GG[D.getDay()]; dsub = `${g.charAt(0).toUpperCase() + g.slice(1)} <span class="hl"><b>${D.getDate()} ${MML[D.getMonth()]}</b></span> · giorno ${diffDays(t.start, ui.day) + 1}/${nDays(t)}`; }
  const top = tripHead(t, dsub, `<button class="iconbtn" aria-label="Modifica viaggio" onclick="A.tripForm('${t.id}')">${svg('edit', 20)}</button>${plusBtn('A.entryForm()', 'Aggiungi voce')}`) + `
  <div class="seg slim" style="margin-top:8px"><button class="${ui.mode === 'giorno' ? 'on' : ''}" onclick="A.mode('giorno')">Giorno</button><button class="${ui.mode === 'periodo' ? 'on' : ''}" onclick="A.mode('periodo')">Più giorni</button></div>`;
  if (ui.mode === 'periodo') return top + vPeriod(t);
  const dv = vDay(t);
  return `<div class="fixtop">${top}${dv.fixed}</div><div class="dayscroll" data-day="${ui.day}" onscroll="A.dayScrolled(this)" ontouchstart="A.swS(event)" ontouchend="A.swE(event,'${t.id}')">${dv.scroll}</div>`;
}
function dayEntries(t, date) {
  const timed = [], untimed = [], allday = [], used = {};
  t.items.map((i, k) => [i, k]).filter(([i]) => i.cat !== 'Alloggio' && i.date === date).sort((p, q) => (p[0].order ?? p[1]) - (q[0].order ?? q[1])).forEach(([i]) => {
    const e = { kind: 'item', id: i.id, title: i.title, time: i.time, endTime: i.endTime, cat: i.cat, price: i.price, todo: i.status === 'da prenotare', paid: i.status === 'pagato' };
    if (i.time) timed.push(e);
    else if (i.slot === 'giorno') allday.push(e);
    else if (i.slot && slotOf(i.slot)) { const k = used[i.slot] = (used[i.slot] || 0) + 1, m = slotOf(i.slot)[2] + (k - 1) * 20;
      Object.assign(e, { slot: i.slot, time: `${pad(Math.floor(m / 60))}:${pad(m % 60)}`, endTime: '' }); timed.push(e); }
    else untimed.push(e);
  });
  (t.todos || []).filter((x) => x.date === date && x.time && !x.done).forEach((x) => timed.push({ kind: 'todo', id: x.id, title: x.text, time: x.time, cat: 'Varie', sub: 'to-do' }));
  timed.sort((a, b) => a.time.localeCompare(b.time));
  return { timed, untimed, allday };
}
// itinerario del giorno: link Google Maps salvato (appunto o voce "Itinerario…"), altrimenti percorso tra le tappe con indirizzo
const MAPS_RE = /https?:\/\/\S*(maps\.app\.goo\.gl|goo\.gl\/maps|google\.[a-z.]+\/maps)\S*/i;
const isRouteNote = (txt) => /itinerari|percorso/i.test(txt || '') && MAPS_RE.test(txt || '');
const routeNote = (t, day) => (t.notes || []).find((x) => x.date === day && (x.route || isRouteNote(x.text)));
function dayRoute(t, day) {
  const n = routeNote(t, day), nu = n && (n.text.match(/https?:\/\/\S+/) || [])[0];
  if (nu) return { url: nu, saved: true, name: n.text.replace(nu, '').replace(/[:\s·-]+$/, '').trim() };
  const it = t.items.find((i) => i.date === day && (i.route || /itinerari|percorso/i.test(i.title)) && (MAPS_RE.test(i.link || '') || MAPS_RE.test(i.note || '')));
  if (it) return { url: (MAPS_RE.test(it.link || '') ? it.link : it.note).match(MAPS_RE)[0], saved: true, itemId: it.id, name: it.title };
  const addr = (i) => (i.f && i.f.address) || '';
  const stops = t.items.filter((i) => i.cat !== 'Alloggio' && i.date === day && i.time && addr(i)).sort((a, b) => a.time.localeCompare(b.time)).map(addr);
  const home = staysOn(t, day).map(addr).find(Boolean) || t.items.filter((i) => i.cat === 'Alloggio' && i.endDate === day).map(addr).find(Boolean);
  const pts = [...(home ? [home] : []), ...stops].filter((x, k, a) => x && x !== a[k - 1]);
  if (pts.length < 2) return null;
  const q = encodeURIComponent, mid = pts.slice(1, -1).slice(0, 9);
  return { url: `https://www.google.com/maps/dir/?api=1&origin=${q(pts[0])}&destination=${q(pts[pts.length - 1])}${mid.length ? '&waypoints=' + mid.map(q).join('%7C') : ''}`, stops: pts.length };
}
const shortUrls = (txt) => esc(txt).replace(/https?:\/\/([^\s/]+)[^\s]*/g, (m, host) => `🔗 ${host.replace(/^www\./, '')}`);
function noteRow(n) {
  return `<button class="qnote" data-place="note:${n.id}" onclick="A.noteForm('${n.id}')"><span class="qn-dot"></span><span class="qn-txt">${shortUrls(n.text)}</span><span class="qn-go">Completa ›</span></button>`;
}
// spostare una voce nel calendario: tieni premuto e trascina (nella vista Giorno 1 px = 1 minuto)
const hhmm = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
function attachDrag(sc) {
  let st = null;
  sc.querySelectorAll('[data-drag]').forEach((el) => {
    el.addEventListener('touchstart', (ev) => { const p = ev.touches[0];
      st = { el, y0: p.clientY, x0: p.clientX, on: false, m: null };
      st.timer = setTimeout(() => { if (!st || st.el !== el) return; st.on = true; el.classList.add('dragging'); el.dataset.lbl = hhmm(+el.dataset.a); if (navigator.vibrate) navigator.vibrate(12); }, 420); }, { passive: true });
    el.addEventListener('touchmove', (ev) => { if (!st || st.el !== el) return; const p = ev.touches[0], dy = p.clientY - st.y0;
      if (!st.on) { if (Math.abs(dy) > 8 || Math.abs(p.clientX - st.x0) > 8) { clearTimeout(st.timer); st = null; } return; }
      ev.preventDefault();
      const m = Math.min(23 * 60 + 55, Math.max(0, Math.round((+el.dataset.a + dy) / 5) * 5)); st.m = m;
      el.style.transform = `translateY(${m - +el.dataset.a}px)`; el.dataset.lbl = hhmm(m); }, { passive: false });
    const end = (ev) => { if (!st || st.el !== el) return; clearTimeout(st.timer);
      if (st.on) { if (ev.cancelable) ev.preventDefault();
        const stop = (e) => { e.stopPropagation(); e.preventDefault(); }; window.addEventListener('click', stop, true); setTimeout(() => window.removeEventListener('click', stop, true), 450);
        if (st.m != null && st.m !== +el.dataset.a) moveEntry(el.dataset.drag, +el.dataset.a, +el.dataset.d, st.m); else { el.classList.remove('dragging'); el.style.transform = ''; } }
      st = null; };
    el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
  });
}
// righe senza orario e appunti: tieni premuto e trascina sul calendario per dare un orario
function attachPlace(sc) {
  let st = null, ghost = null;
  const clear = () => { if (ghost) ghost.remove(); ghost = null; if (st) st.el.classList.remove('lifted'); };
  sc.querySelectorAll('[data-place]').forEach((el) => {
    el.addEventListener('touchstart', (ev) => { const p = ev.touches[0]; st = { el, x0: p.clientX, y0: p.clientY, on: false, m: null };
      st.timer = setTimeout(() => { if (!st || st.el !== el) return; st.on = true; el.classList.add('lifted'); if (navigator.vibrate) navigator.vibrate(12);
        const r = el.getBoundingClientRect(); ghost = el.cloneNode(true); ghost.className = el.className.replace(' lifted', '') + ' dragghost'; ghost.removeAttribute('onclick');
        Object.assign(ghost.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', zIndex: 50, pointerEvents: 'none' }); document.body.appendChild(ghost); st.dy0 = st.y0 - r.top; }, 420); }, { passive: true });
    el.addEventListener('touchmove', (ev) => { if (!st || st.el !== el) return; const p = ev.touches[0];
      if (!st.on) { if (Math.abs(p.clientY - st.y0) > 8 || Math.abs(p.clientX - st.x0) > 8) { clearTimeout(st.timer); st = null; } return; }
      ev.preventDefault(); ghost.style.top = (p.clientY - st.dy0) + 'px';
      const tl = sc.querySelector('.timeline'), r = tl.getBoundingClientRect(), sr = sc.getBoundingClientRect();
      if (p.clientY > sr.bottom - 40) sc.scrollTop += 12; else if (p.clientY < sr.top + 30 && sc.scrollTop > 0) sc.scrollTop -= 12;
      const m = p.clientY - r.top >= 0 ? Math.min(23 * 60 + 55, +tl.dataset.h0 * 60 + Math.round((p.clientY - r.top) / 5) * 5) : null;
      st.m = m; ghost.dataset.lbl = m == null ? 'trascina sul calendario' : hhmm(m); }, { passive: false });
    const end = (ev) => { if (!st || st.el !== el) return; clearTimeout(st.timer);
      if (st.on) { if (ev.cancelable) ev.preventDefault(); const stop = (e) => { e.stopPropagation(); e.preventDefault(); };
        window.addEventListener('click', stop, true); setTimeout(() => window.removeEventListener('click', stop, true), 450);
        const ref = el.dataset.place, m = st.m; clear(); if (m != null) moveEntry(ref, null, 0, m); }
      st = null; };
    el.addEventListener('touchend', end); el.addEventListener('touchcancel', () => { clearTimeout(st && st.timer); clear(); st = null; });
  });
}
// pulsante Itinerario: tocco = apre Google Maps, tieni premuto = modifica (tollera piccoli movimenti del dito)
function attachRouteBtn(el) {
  let t0 = null, x0 = 0, y0 = 0, long = false;
  const start = (x, y) => { long = false; x0 = x; y0 = y; clearTimeout(t0);
    t0 = setTimeout(() => { long = true; el.classList.add('held'); if (navigator.vibrate) navigator.vibrate(12); }, 500); };
  const open = () => setTimeout(() => A.routeForm(el.dataset.day), 30);
  const move = (x, y) => { if (Math.abs(x - x0) > 12 || Math.abs(y - y0) > 12) clearTimeout(t0); };
  el.addEventListener('touchstart', (e) => { const p = e.touches[0]; start(p.clientX, p.clientY); }, { passive: true });
  el.addEventListener('touchmove', (e) => { const p = e.touches[0]; move(p.clientX, p.clientY); }, { passive: true });
  el.addEventListener('touchend', (e) => { clearTimeout(t0); el.classList.remove('held'); if (long) { e.preventDefault(); long = false; el.dataset.skip = Date.now(); open(); } });
  el.addEventListener('touchcancel', () => { clearTimeout(t0); el.classList.remove('held'); long = false; });
  el.addEventListener('mousedown', (e) => start(e.clientX, e.clientY));
  el.addEventListener('mouseup', () => { clearTimeout(t0); if (long) { long = false; el.dataset.skip = Date.now(); el.classList.remove('held'); open(); } });
  el.addEventListener('click', (e) => { e.preventDefault(); if (Date.now() - (+el.dataset.skip || 0) < 800) return; window.open(el.dataset.url, '_blank', 'noopener'); });
}
function moveEntry(ref, a, dur, m) {
  const t = trip(ui.tripId), [kind, id] = ref.split(':');
  const obj = kind === 'item' ? t.items.find((x) => x.id === id) : kind === 'note' ? (t.notes || []).find((x) => x.id === id) : (t.todos || []).find((x) => x.id === id);
  if (!obj) return; const before = { time: obj.time || '', endTime: obj.endTime || '', slot: obj.slot || '' };
  if (kind === 'item') { const it = obj;
    const keep = it.endTime && dur > 0 ? tmin(it.endTime) - tmin(it.time) : 0;
    it.time = hhmm(m); it.slot = ''; if (keep > 0) it.endTime = hhmm(Math.min(23 * 60 + 59, m + keep)); }
  else if (kind === 'note') { const n = (t.notes || []).find((x) => x.id === id); if (n) n.time = hhmm(m); }
  else if (kind === 'todo') { const x = (t.todos || []).find((z) => z.id === id); if (x) x.time = hhmm(m); }
  save(); render();
  toast(`Spostata alle ${hhmm(m)}`, 'Annulla', () => { Object.assign(obj, before); if (!before.slot) delete obj.slot; save(); render(); });
}
// durata stimata quando manca l'ora di fine (si ferma comunque all'inizio della voce dopo)
const DUR = { Cibo: 60, Esperienze: 120, Trasporti: 30, Varie: 30 };
function estEnd(list, e, a) { if (e.endTime && tmin(e.endTime) > a) return tmin(e.endTime); if (e.slot) return a + 20;
  const next = list.map((x) => tmin(x.time)).filter((x) => x > a).sort((p, q) => p - q)[0];
  return Math.max(a + 20, Math.min(a + (DUR[e.cat] || 30), next ?? 24 * 60)); }
// schede che si sovrappongono nel tempo: si affiancano in colonne (come Google Calendar), all'ora giusta
function layoutCols(cards) {
  cards.sort((p, q) => p.a - q.a || q.b - p.b);
  let cluster = [], end = -1, cl = 0;
  const flush = () => { const n = Math.max(1, ...cluster.map((c) => c.col + 1)); cluster.forEach((c) => { c.n = n; c.cl = cl; }); cl++; cluster = []; };
  cards.forEach((c) => {
    if (cluster.length && c.a >= end) flush();
    const cols = []; cluster.forEach((x) => { if (x.b > c.a) cols[x.col] = true; });
    let k = 0; while (cols[k]) k++; c.col = k; cluster.push(c); end = Math.max(end, c.b);
  });
  if (cluster.length) flush();
  return cards;
}
// schede che si sovrappongono: la successiva scende sotto la precedente
function stackCards(cards) { let bottom = -1e9;
  cards.sort((p, q) => p.top - q.top).forEach((c) => { if (c.top < bottom + 2) c.top = bottom + 2; bottom = c.top + c.h; }); return cards; }
// il calendario parte alle 7, o prima se c'è qualcosa più presto
const calStart = (mins, step) => { const m = Math.min(7 * 60, ...mins.filter((x) => x >= 0)); const h = Math.floor(m / 60); return step === 2 ? h - (h % 2) : h; };
function vDay(t) {
  const d = today();
  if (!ui.day || ui.day < t.start || ui.day > t.end) ui.day = d >= t.start && d <= t.end ? d : t.start;
  const day = ui.day, D = parse(day), n = diffDays(t.start, day) + 1;
  let s0 = addDays(day, -2); if (s0 < t.start) s0 = t.start;
  let s1 = addDays(s0, 4); if (s1 > t.end) { s1 = t.end; s0 = addDays(s1, -4) < t.start ? t.start : addDays(s1, -4); }
  const strip = []; for (let x = s0; x <= s1; x = addDays(x, 1)) strip.push(x);
  const route = dayRoute(t, day);
  const { timed, untimed: unt0, allday } = dayEntries(t, day);
  const untimed = unt0.filter((e) => !(route && route.itemId === e.id));
  const notes = (t.notes || []).filter((x) => x.date === day && !x.time && !(x.route || isRouteNote(x.text)));
  const tnotes = (t.notes || []).filter((x) => x.date === day && x.time);
  const H0 = calStart([...timed.map((e) => tmin(e.time)), ...tnotes.map((x) => tmin(x.time))]), H1 = 24, PX = 60, y = (m) => ((m - H0 * 60) / 60) * PX;
  const hours = Array.from({ length: H1 - H0 }, (_, i) => `<div class="hour" style="height:${PX}px"><span style="display:inline-block;padding-top:3px">${pad(H0 + i)}:00</span></div>`).join('');
  const nm = nowMin(), isToday = day === d;
  let curId = null, nextId = null;
  if (isToday) timed.forEach((e) => { const a = tmin(e.time), b = tmin(e.endTime) || a + 60; if (a <= nm && nm < b && !curId) curId = e.id; if (a > nm && !nextId) nextId = e.id; });
  const targetId = curId || nextId || (!isToday && timed.length ? timed[0].id : null);
  const MINH = 20, vis = (a, b) => Math.max(b, a + (MINH / PX) * 60);
  const evs0 = timed.map((e) => { const a = tmin(e.time), b = estEnd([...timed, ...tnotes], e, a);
    const cur = e.id === curId, nx = !curId && e.id === nextId;
    const tag = cur ? '<span class="badge" style="background:var(--ink);color:var(--paper)">ADESSO</span>' : nx ? '<span class="badge b-now">PROSSIMO</span>' : '';
    const stx = e.todo ? `;border:1.5px dashed ${CATS[e.cat].s};border-left:4px solid ${CATS[e.cat].s}` : e.paid ? `;box-shadow:inset 0 0 0 1.5px ${CATS[e.cat].s}` : '';
    const extra = cur ? ';outline:2px solid var(--ink);box-shadow:0 6px 18px rgba(31,42,68,.18);z-index:3' : nx ? ';outline:2px solid var(--ink);z-index:3' : '';
    const st = e.paid ? '<i class="ev-ok">✓</i>' : '';
    const bv = vis(a, b); return { a, b: bv, html: (pos, narrow, hh) => `<button class="ev${narrow ? ' narrow' : ''}${hh < 40 ? ' short' : ''}${e.slot ? ' slotted' : ''}" data-drag="${e.kind}:${e.id}" data-a="${a}" data-d="${e.slot ? 0 : b - a}" ${e.id === targetId ? 'data-target="1"' : ''} style="top:${y(a)}px;height:${hh}px;${pos};background:${CATS[e.cat].bg};border-left-color:${CATS[e.cat].s}${stx}${isToday && b <= nm ? ';opacity:.6' : ''}${extra}" onclick="A.openEntry('${e.kind}','${e.id}')"><b>${esc(e.title)}</b>${st}<span>${e.slot ? slotOf(e.slot)[1].toLowerCase() : e.time + (e.endTime ? '–' + e.endTime : '')}</span>${narrow ? '' : tag}</button>` }; });
  const nevs0 = tnotes.map((n) => { const a = tmin(n.time);
    return { a, b: vis(a, a + 20), html: (pos, narrow, hh) => `<button class="ev qn-ev${narrow ? ' narrow' : ''}${hh < 40 ? ' short' : ''}" data-drag="note:${n.id}" data-a="${a}" data-d="0" style="top:${y(a)}px;height:${hh}px;${pos}" onclick="A.noteForm('${n.id}')"><b>${shortUrls(n.text)}</b><span>${n.time}</span></button>` }; });
  const evs = layoutCols([...evs0, ...nevs0]).map((c) => c.html(`left:calc(48px + (100% - 48px) * ${c.col} / ${c.n});width:calc((100% - 48px) / ${c.n} - ${c.n > 1 ? 3 : 0}px);right:auto`, c.n > 1, y(c.b) - y(c.a) - 2)).join(''), nevs = '';
  const now = isToday && nm >= H0 * 60 ? `<div class="nowline" style="top:${y(nm)}px"></div>` : '';
  const stays = staysOn(t, day).map((st) => { const last = addDays(day, 1) === st.endDate;
    return `<div class="band" role="button" style="cursor:pointer" onclick="A.entryForm('${st.id}')"><b>${esc(st.title)}${st.status === 'pagato' ? ' <span style="color:var(--ok)">✓</span>' : st.status === 'da prenotare' ? ' <span class="wavy small">da prenotare</span>' : ''}</b><span>${last ? 'ultima notte' : 'notte ' + (diffDays(st.date, day) + 1) + ' di ' + diffDays(st.date, st.endDate || addDays(st.date, 1))}</span></div>`; }).join('');
  const unt = untimed.map((e) => `<button class="urow" data-place="item:${e.id}" onclick="A.entryForm('${e.id}')"><span class="dot" style="background:${CATS[e.cat].s}"></span><span class="qn-txt">${esc(e.title)}${e.todo ? ' <span class="wavy small">da prenotare</span>' : ''}</span><span class="qn-go">Senza orario ›</span></button>`).join('');
  const alld = allday.map((e) => `<div class="band" role="button" style="cursor:pointer;background:${CATS[e.cat].bg}" onclick="A.entryForm('${e.id}')"><b>${esc(e.title)}${e.paid ? ' <span style="color:var(--ok)">✓</span>' : ''}</b><span>tutto il giorno</span></div>`).join('');
  return { fixed: `<div class="dayhead" style="margin-top:10px;grid-template-columns:repeat(${strip.length},minmax(0,1fr))">${strip.map((x) => { const X = parse(x);
    return `<button class="daybtn ${x === day ? 'on' : ''} ${x < d && x !== day ? 'past' : ''}" onclick="A.day('${x}')"><small>${GG[X.getDay()].toUpperCase()}</small><b>${X.getDate()}</b></button>`; }).join('')}</div>
  ${stays || alld ? `<div class="col" style="gap:6px;margin-top:8px">${stays}${alld}</div>` : ''}
  <div class="qrow"><button class="qadd" onclick="A.noteForm(null,'${day}')">${svg('plus', 18, 2.4)} Appunto veloce</button>
  ${route ? `<button class="qroute" data-url="${esc(route.url)}" data-day="${day}" data-hold="1" oncontextmenu="return false">${svg('pin', 18)} ${route.saved ? 'Itinerario' : 'Percorso'}</button>`
    : `<button class="qroute ghost" onclick="A.routeForm('${day}')">${svg('pin', 18)} Itinerario</button>`}</div>`,
  scroll: `${notes.length || unt ? `<div class="col" style="gap:6px;padding-top:8px">${notes.map(noteRow).join('')}${unt}</div>` : ''}
  ${!timed.length && !tnotes.length && !notes.length && !untimed.length ? `<div class="dayempty">Niente in programma per questo giorno.<br>Tocca <b>+</b> per aggiungere una prenotazione o <b>Appunto veloce</b> per segnarti un'idea.</div>` : ''}
  <div class="timeline" data-h0="${H0}" style="margin-top:8px">${hours}${evs}${nevs}${now}</div><div style="height:24px"></div>
  ${isToday && (targetId || now) ? `<button class="nowpill" hidden onclick="A.toNow()">${svg('down', 16, 2.2)} Adesso</button>` : ''}` };
}
function vPeriod(t) {
  const d = today(), N = Math.min(5, nDays(t));
  if (!ui.pStart) ui.pStart = d >= t.start && d <= t.end ? addDays(d, -2) : t.start;
  if (ui.pStart < t.start) ui.pStart = t.start;
  if (addDays(ui.pStart, N - 1) > t.end) ui.pStart = addDays(t.end, -(N - 1));
  const days = Array.from({ length: N }, (_, i) => addDays(ui.pStart, i));
  const TC = 30, cols = `${TC}px repeat(${N},minmax(0,1fr))`;
  const H0 = calStart(days.flatMap((x) => [...dayEntries(t, x).timed.map((e) => tmin(e.time)), ...(t.notes || []).filter((n) => n.date === x && n.time).map((n) => tmin(n.time))]), 2), H1 = 24, PX = 34, y = (m) => ((m - H0 * 60) / 60) * PX;
  const left = (i) => `calc(${TC}px + (100% - ${TC}px) * ${i} / ${N} + 1px)`, w = `calc((100% - ${TC}px) / ${N} - 2px)`;
  const headH = days.map((x) => { const X = parse(x), on = x === d;
    return `<button onclick="A.day('${x}',true)" style="height:44px;border:none;border-radius:8px;background:${on ? 'var(--ink)' : 'transparent'};color:${on ? 'var(--paper)' : x < d ? 'var(--mut)' : 'var(--ink)'};display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0"><span style="font-size:11px">${GG[X.getDay()].toUpperCase()}</span><b style="font-size:17px;line-height:1.1">${X.getDate()}</b></button>`; }).join('');
  const stays = t.items.filter((i) => i.cat === 'Alloggio').map((i) => {
    const bLast = addDays(i.endDate || addDays(i.date, 1), -1), a = i.date < days[0] ? days[0] : i.date, b = bLast > days[N - 1] ? days[N - 1] : bLast;
    if (a > b) return '';
    return `<div onclick="A.entryForm('${i.id}')" style="grid-column:${diffDays(days[0], a) + 2} / span ${diffDays(a, b) + 1};grid-row:1;margin:0 1px;background:var(--c-all);border-radius:5px;padding:4px 6px;font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer">${esc(i.title)}${i.status === 'pagato' ? ' ✓' : ''}</div>`; }).join('');
  const shade = days.map((x, i) => `<div style="position:absolute;top:0;height:${y(H1 * 60)}px;left:${left(i)};width:${w};background:${x < d ? 'rgba(31,42,68,.04)' : x === d ? 'rgba(244,207,107,.16)' : 'transparent'}"></div>`).join('');
  const lines = Array.from({ length: (H1 - H0) / 2 + 1 }, (_, k) => H0 + k * 2).map((h) => `<div style="position:absolute;left:0;right:0;top:${y(h * 60)}px;border-top:1px solid var(--line)"><span style="position:absolute;top:1px;font-size:10px;color:var(--mut)">${pad(h)}</span></div>`).join('');
  const pcard = (i, c, top, hh, bg, bc, extra, click, title, time) => { const ln = hh < 30 ? 1 : hh < 44 ? 2 : Math.max(1, Math.floor((hh - 19) / 13));
    return `<div class="pcol-ev" onclick="${click}" style="top:${top}px;height:${hh}px;left:${sub(i, c)};width:${subw(c)};background:${bg};border-left-color:${bc}${extra}"><b style="-webkit-line-clamp:${ln}">${title}</b>${hh >= 44 ? `<div class="pt">${time}</div>` : ''}</div>`; };
  const sub = (i, c) => c.n > 1 ? `calc(${left(i)} + ${w} * ${c.col} / ${c.n})` : left(i), subw = (c) => c.n > 1 ? `calc(${w} / ${c.n} - 2px)` : w;
  const evs = days.map((x, i) => layoutCols([...dayEntries(t, x).timed.map((e, _k, all) => { const a = tmin(e.time), b = estEnd(all, e, a);
    const stx = e.todo ? `;border:1.5px dashed ${CATS[e.cat].s};border-left:3px solid ${CATS[e.cat].s}` : e.paid ? `;box-shadow:inset 0 0 0 1.5px ${CATS[e.cat].s}` : '';
    const bv = Math.max(b, a + (22 / PX) * 60), hh = y(bv) - y(a) - 2;
    return { a, b: bv, title: e.title, html: (c) => pcard(i, c, y(a), hh, CATS[e.cat].bg, CATS[e.cat].s, stx + (x < d ? ';opacity:.6' : ''), `A.openEntry('${e.kind}','${e.id}')`, esc(e.title), (e.slot ? slotOf(e.slot)[1].toLowerCase() : e.time) + (e.paid ? ' <span style="color:var(--ok);font-weight:700">✓</span>' : '')) }; }),
    ...(t.notes || []).filter((n) => n.date === x && n.time).map((n) => ({ a: tmin(n.time), b: tmin(n.time) + (22 / PX) * 60, title: n.text, html: (c) => pcard(i, c, y(tmin(n.time)), 20, '#FBEBC0', 'var(--hl)', '', `A.noteForm('${n.id}')`, shortUrls(n.text), n.time) }))]).reduce((out, c, k, all) => {
      if (c.n < 2) return out + c.html(c);
      if (all.findIndex((z) => z.cl === c.cl) !== k) return out; // gruppo già disegnato
      const g = all.filter((z) => z.cl === c.cl), a0 = Math.min(...g.map((z) => z.a)), b0 = Math.max(...g.map((z) => z.b));
      return out + `<div class="pcol-ev pgroup" onclick="A.day('${x}');A.mode('giorno')" style="top:${y(a0)}px;height:${y(b0) - y(a0) - 2}px;left:${left(i)};width:${w}"><b style="-webkit-line-clamp:${Math.max(1, Math.floor((y(b0) - y(a0) - 18) / 13))}">${g.length} voci</b><div class="pt">${g.map((z) => esc(z.title || '')).join(' · ')}</div></div>`;
    }, '')).join('');
  const nev = '';
  const nm = nowMin(), ti = days.indexOf(d);
  const now = ti >= 0 && nm >= H0 * 60 ? `<div style="position:absolute;top:${y(nm)}px;height:2px;left:${left(ti)};width:${w};background:var(--terra);z-index:8;pointer-events:none"></div>` : '';
  const canPrev = ui.pStart > t.start, canNext = addDays(ui.pStart, N - 1) < t.end;
  return `<div class="between" style="margin-top:6px"><button class="iconbtn" aria-label="Giorni precedenti" ${canPrev ? '' : 'disabled style="opacity:.3"'} onclick="A.shift(-${N})">${svg('left')}</button>
    <b style="font-size:14px">${fmtDay(days[0])} – ${fmtDay(days[N - 1])}</b>
    <button class="iconbtn" aria-label="Giorni successivi" ${canNext ? '' : 'disabled style="opacity:.3"'} onclick="A.shift(${N})">${svg('right')}</button></div>
  <div class="col" style="gap:4px;margin:0 -8px">
    <div style="display:grid;grid-template-columns:${cols}"><span></span>${headH}</div>
    <div style="display:grid;grid-template-columns:${cols};min-height:22px"><span style="font-size:10px;color:var(--mut);align-self:center">notte</span>${stays}</div>
    <div class="pgrid" style="height:${y(H1 * 60)}px;margin-top:4px">${shade}${lines}${evs}${nev}${now}</div>
  </div>`;
}

// --- Spese
function vSpese(t) {
  const sp = spent(t), bt = budgetTot(t), d = today(), np = t.people.length;
  let daily = '';
  if (bt && phase(t) === 'corso') { const left = diffDays(d, t.end); if (left > 0) { const r = (bt - sp) / left;
    daily = `<div class="small mut" style="margin-top:6px">Da domani: circa <b style="color:var(--ink)">${eur(r)} al giorno</b> ${pplLabel(t)}${np > 1 ? ` (${eur(r / np)} a testa)` : ''}</div>`; } }
  const tr = transfers(t);
  const saldo = np < 2 ? '' : `<div class="navy between" style="margin-top:14px;padding:14px 16px"><div class="col" style="gap:4px"><span class="mut" style="font-size:11px;letter-spacing:1.2px;text-transform:uppercase">Saldo</span>
    ${tr.length ? tr.map((x) => `<span>${esc(x.from)} deve <b style="background:linear-gradient(transparent 55%,var(--terra) 55%);padding:0 2px">${eur(x.amount)}</b> a ${esc(x.to)}</span>`).join('') : '<span>Siete pari</span>'}</div>
    ${tr.length ? `<button onclick="A.settle()" style="height:36px;padding:0 12px;border-radius:18px;border:1px solid #C9CFDC;background:transparent;color:var(--paper);font-size:13px">Pareggiato</button>` : ''}</div>`;
  const byCat = {}; t.items.filter(isSpent).forEach((i) => { byCat[i.cat] = (byCat[i.cat] || 0) + num(i.price); });
  const bars = CAT_NAMES.map((c) => { const v = byCat[c] || 0, B = num(t.budget?.[c]); if (!v && !B) return '';
    const pct = B ? Math.min(100, (v / B) * 100) : 100, over = B && v > B;
    return `<div class="col" style="gap:4px"><div class="between small"><span>${c}</span><span><b>${eur(v)}</b>${B ? ' / ' + eur0(B) : ' · <span class="wavy">fuori budget</span>'}${over ? ' · <span class="wavy">sforato</span>' : ''}</span></div>
      <div class="bar"><span style="width:${pct}%;background:${CATS[c].s}"></span></div></div>`; }).join('');
  const all = t.items.filter((i) => num(i.price) > 0).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  const recent = ui.spOrder !== 'giorno';
  const row = (e, withDate) => `<button class="between" style="width:100%;background:none;border:none;padding:10px 14px;text-align:left${e.status === 'da prenotare' ? ';opacity:.6' : ''}" onclick="A.entryForm('${e.id}')">
      <span class="row" style="align-items:stretch"><span style="width:5px;border-radius:3px;background:${CATS[e.cat].s}"></span><span class="col" style="gap:1px"><b style="font-size:14px">${esc(e.title)}</b><span class="t2">${withDate ? fmtDay(e.date) + ' · ' : e.cat + ' · '}${esc(e.paidBy)} · ${e.split === 'all' ? (np === 2 ? '50/50' : 'divisa tra tutti') : 'solo ' + esc(e.split.join(', '))}${e.status === 'da prenotare' ? ' · da prenotare' : ''}</span></span></span>
      <b style="font-size:14px;white-space:nowrap">${eur(e.price)}</b></button>`;
  // ultime aggiunte: l'ordine dell'elenco è l'ordine di inserimento (le nuove in fondo), qui le mostriamo dalla più recente
  const added = t.items.filter((i) => num(i.price) > 0).slice().reverse();
  const orderSeg = all.length ? `<div class="seg slim" style="margin-top:14px"><button class="${recent ? 'on' : ''}" onclick="A.spOrder('aggiunte')">Ultime aggiunte</button><button class="${recent ? '' : 'on'}" onclick="A.spOrder('giorno')">Per giorno</button></div>` : '';
  const dates = [...new Set(all.map((e) => e.date))];
  const list = recent ? (added.length ? `<div class="card list">${added.map((e) => row(e, true)).join('')}</div>` : '') : dates.map((x) => { const rows = all.filter((e) => e.date === x);
    const lbl = x === d ? 'Oggi · ' + fmtDay(x) : x === addDays(d, -1) ? 'Ieri · ' + fmtDay(x) : fmtDay(x);
    return `<div class="between" style="margin-top:8px"><span class="lab">${lbl}</span><span class="small mut">${eur(rows.filter(isSpent).reduce((a, e) => a + num(e.price), 0))}</span></div>
    <div class="card list">${rows.map((e) => row(e, false)).join('')}</div>`; }).join('');
  return `${tripHead(t, 'Spese', plusBtn('A.entryForm()', 'Aggiungi voce'))}
  <div class="row" style="align-items:baseline;gap:8px;margin-top:10px"><span class="serif" style="font-size:34px">${eur(sp)}</span>${bt ? `<span class="mut">su ${eur0(bt)} di budget</span>` : ''}</div>
  <div class="small mut">${np > 1 ? eur(sp / np) + ' a testa · ' : ''}${t.people.join(', ')}${bt ? ' · ' + Math.round((sp / bt) * 100) + '% del budget' : ''}</div>${daily}
  ${saldo}
  ${bt ? `<details class="card" style="margin-top:14px" ${ui.budOpen ? 'open' : ''} ontoggle="A.budToggle(this.open)"><summary class="between" style="padding:12px 16px;list-style:none;cursor:pointer;min-height:44px">
      <span class="lab">Budget per categoria</span><span class="row small" style="gap:4px">${Math.round((sp / bt) * 100)}% ${svg('chev', 16)}</span></summary>
      <div class="col" style="padding:0 16px 14px;gap:10px">${bars}<button class="btn ghost" style="height:40px" onclick="A.budgetForm()">Modifica budget</button></div></details>`
    : `<button onclick="A.budgetForm()" class="btn ghost" style="margin-top:14px;height:44px">Imposta un budget (facoltativo)</button>`}
  ${orderSeg}<div class="col" style="gap:6px;margin-top:10px">${list || '<div class="empty">Ancora nessuna spesa. Tocca + per aggiungerne una.</div>'}</div>`;
}

// --- To-do
function vTodo(t) {
  const all = t.todos || [], open = all.filter((x) => !x.done), done = all.filter((x) => x.done);
  const nodate = open.filter((x) => !x.date), dated = open.filter((x) => x.date).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  const dates = [...new Set(dated.map((x) => x.date))];
  const row = (x) => `<div class="between" style="padding:6px 14px"><label class="check"><input type="checkbox" onchange="A.todoDone('${x.id}')"><span>${esc(x.text)}${x.time ? ` <span class="mut small">${x.time}</span>` : ''}</span></label>
    <button class="iconbtn" aria-label="Modifica" style="color:var(--mut)" onclick="A.todoForm('${x.id}')">${svg('edit', 18)}</button></div>`;
  const opts = ['<option value="">Senza data</option>'].concat(Array.from({ length: nDays(t) }, (_, i) => addDays(t.start, i)).map((x) => `<option value="${x}">${fmtDay(x)}</option>`)).join('');
  return `${tripHead(t, `To-do · <span class="hl"><b>${open.length} da fare</b></span>`)}
  <div class="card pad col" style="margin-top:14px;gap:8px">
    <input id="tdNew" class="inp" placeholder="Cosa c'è da fare?" onkeydown="if(event.key==='Enter')A.todoAdd()">
    <div class="row"><select id="tdDate" class="inp" style="flex:1">${opts}</select><button class="plus" style="border-radius:12px;width:48px;height:48px;background:var(--ink)" aria-label="Aggiungi" onclick="A.todoAdd()">${svg('plus', 20, 2.2)}</button></div>
  </div>
  ${nodate.length ? `<div class="sec"><div class="lab">Senza data · ${nodate.length}</div><div class="card list">${nodate.map(row).join('')}</div></div>` : ''}
  ${dates.map((x) => `<div class="sec"><div class="lab">${x === today() ? 'Oggi · ' : ''}${fmtDay(x)}</div><div class="card list">${dated.filter((y) => y.date === x).map(row).join('')}</div></div>`).join('')}
  ${!open.length ? '<div class="sec"><div class="empty">Tutto fatto. Le voci spuntate spariscono da sole.</div></div>' : ''}
  ${done.length ? `<div class="sec"><button onclick="A.showDone()" style="background:none;border:none;color:var(--mut);font-size:14px;min-height:44px;text-align:left">${ui.showDone ? 'Nascondi' : 'Mostra'} completate (${done.length})</button>
    ${ui.showDone ? `<div class="card list">${done.map((x) => `<div class="between" style="padding:10px 14px"><span class="done">${esc(x.text)}</span><button class="chip" style="height:30px" onclick="A.todoUndo('${x.id}')">Ripristina</button></div>`).join('')}</div>` : ''}</div>` : ''}`;
}

// --- Assistente
const AIK = 'nemo.ai';
const aiCfg = () => { try { return JSON.parse(localStorage.getItem(AIK) || '{}'); } catch (e) { return {}; } };
let aiBusy = false, aiPlace = null;
function tripContext(t) {
  const L = [`Viaggio: ${t.name} · dal ${t.start} al ${t.end} · persone: ${t.people.join(', ')} · oggi è ${today()} alle ${pad(Math.floor(nowMin() / 60))}:${pad(nowMin() % 60)}`];
  t.items.slice().sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''))).forEach((i) => {
    const f = i.f || {}, bits = [i.date, i.time, i.cat, i.title];
    if (i.cat === 'Alloggio') bits.push(`check-out ${i.endDate || ''}`);
    if (f.from || f.to) bits.push(`${f.kind || ''} ${f.from || ''} → ${f.to || ''} ${f.company || ''} ${f.number || ''}`);
    if (f.address) bits.push(`indirizzo: ${f.address}`);
    if (f.baggage) bits.push(`bagaglio: ${f.baggage}`);
    bits.push(i.status);
    L.push('- ' + bits.filter(Boolean).join(' · '));
  });
  (t.notes || []).forEach((n) => L.push(`- appunto ${n.date || ''} ${n.time || ''}: ${n.text}`));
  (t.todos || []).filter((x) => !x.done).forEach((x) => L.push(`- da fare: ${x.text}${x.date ? ' (' + x.date + ')' : ''}`));
  return L.join('\n');
}
function mdLite(s) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^#{1,4}\s*(.+)$/gm, '<b>$1</b>')
    .replace(/^\s*[-•]\s+(.+)$/gm, '<span class="li">$1</span>').replace(/\n{2,}/g, '<br><br>').replace(/\n/g, '<br>').replace(/<\/span>(<br>)+/g, '</span>')
    .replace(/(https?:\/\/[^\s<)]+)/g, '<a href="$1" target="_blank" rel="noopener">link</a>');
}
function vAssist(t) {
  const cfg = aiCfg(), on = cfg.url && cfg.code, chat = t.chat || [];
  const ex = ['Quanto può essere grande il bagaglio a mano?', 'Ristoranti aperti stasera vicino all\'alloggio', 'Come andiamo dall\'aeroporto al centro?', 'Cosa facciamo domani se piove?'];
  let h = tripHead(t, 'Assistente di viaggio', chat.length ? `<button class="iconbtn" aria-label="Nuova conversazione" onclick="A.aiClear()">${svg('edit', 20)}</button>` : '');
  if (!on) return h + `<div class="navy col" style="margin-top:14px;gap:8px"><b class="serif" style="font-size:20px">Quasi pronto</b>
    <div style="font-size:14px;line-height:1.45">L'assistente conosce già il vostro programma e cerca online orari, mezzi, regole bagaglio, ristoranti e bar vicini. Per accenderlo serve collegarlo al suo server: una volta sola, circa 15 minuti.</div>
    <button class="btn" style="background:var(--paper);color:var(--ink);height:44px;font-size:15px" onclick="A.settings()">Inserisci indirizzo e codice</button></div>
    <div class="sec"><div class="lab">Potrete chiedere per esempio</div>${ex.map((q) => `<div class="card" style="padding:12px 14px;font-size:15px;color:var(--mut)">“${q}”</div>`).join('')}</div>`;
  h += `<div class="chat">`;
  if (!chat.length) h += `<div class="small mut" style="margin:14px 0 8px">Conosce già prenotazioni, alloggi e appunti di questo viaggio. Prova con:</div>
    <div class="col" style="gap:6px">${ex.map((q) => `<button class="exq" onclick="A.aiAsk(${esc(JSON.stringify(q))})">${esc(q)}</button>`).join('')}</div>`;
  h += chat.map((m) => m.role === 'user' ? `<div class="bub me">${esc(m.content)}</div>`
    : `<div class="bub ai${m.err ? ' err' : ''}">${mdLite(m.content)}${m.sources && m.sources.length ? `<div class="srcs">${m.sources.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title.length > 48 ? s.title.slice(0, 46) + '…' : s.title)}</a>`).join('')}</div>` : ''}</div>`).join('');
  if (aiBusy) h += `<div class="bub ai typing"><span></span><span></span><span></span></div>`;
  h += `</div><div style="height:96px"></div>
  <div class="askbar"><button class="locbtn ${aiPlace ? 'on' : ''}" aria-label="Usa la mia posizione" onclick="A.aiLoc()">${svg('pin', 20)}</button>
    <textarea id="aiq" rows="1" placeholder="Chiedi qualcosa sul viaggio…" oninput="this.style.height='auto';this.style.height=Math.min(this.scrollHeight,110)+'px'"></textarea>
    <button class="sendbtn" aria-label="Invia" ${aiBusy ? 'disabled' : ''} onclick="A.aiAsk()">${svg('up', 20, 2.4)}</button></div>`;
  return h;
}

// ---------- fogli (form)
function sheet(html) { const s = $('#sheet'); s.innerHTML = `<div class="panel" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`; s.hidden = false;
  document.body.classList.add('lock'); const p = s.querySelector('.panel'); p.scrollTop = 0; requestAnimationFrame(() => { p.scrollTop = 0; });
  const opened = Date.now(); s.onclick = (e) => { if (e.target === s && Date.now() - opened > 600) closeSheet(); }; }
function closeSheet() { const s = $('#sheet'); s.hidden = true; s.innerHTML = ''; document.body.classList.remove('lock'); fixScroll(); }
// iPhone: dopo la tastiera o la chiusura di un pannello la pagina può restare spostata in alto; la riportiamo al suo posto
function fixScroll() { if (document.body.classList.contains('fixedview') && (window.scrollY || document.documentElement.scrollTop)) window.scrollTo(0, 0); }
['resize', 'focusout', 'orientationchange', 'pageshow'].forEach((ev) => window.addEventListener(ev, () => setTimeout(fixScroll, 60)));
if (window.visualViewport) window.visualViewport.addEventListener('resize', () => setTimeout(fixScroll, 60));
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(fixScroll, 60); });
const val = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
const sheetHead = (title, saveFn) => `<div class="between"><button onclick="A.close()" style="background:none;border:none;color:var(--mut);min-height:44px;font-size:15px">${saveFn ? 'Annulla' : 'Chiudi'}</button><b class="serif" style="font-size:18px">${title}</b>${saveFn ? `<button onclick="${saveFn}" style="background:none;border:none;color:var(--terra);font-weight:700;min-height:44px;font-size:15px">Salva</button>` : '<span style="width:52px"></span>'}</div>`;
const segH = (name, opts, cur) => `<div class="seg" data-seg="${name}" style="flex-wrap:wrap">${opts.map(([v, l]) => `<button type="button" class="${v === cur ? 'on' : ''}" data-v="${esc(v)}" onclick="A.seg(this)">${l}</button>`).join('')}</div>`;
const segVal = (name) => { const b = document.querySelector(`[data-seg="${name}"] .on`); return b ? b.dataset.v : ''; };
const multiH = (name, opts, sel) => `<div class="seg" data-multi="${name}" style="flex-wrap:wrap">${opts.map((v) => `<button type="button" class="${sel.includes(v) ? 'on' : ''}" data-v="${esc(v)}" onclick="A.tog(this)">${esc(v)}</button>`).join('')}</div>`;
const multiVal = (name) => [...document.querySelectorAll(`[data-multi="${name}"] .on`)].map((b) => b.dataset.v);
const filesBlock = (files) => `<div class="field"><label>Foto, ricevute, biglietti</label>
  <div class="thumbs" id="thumbs">${thumbsHtml(files)}</div>
  <label class="attach">${svg('camera', 20)} Scatta foto o carica file<input type="file" accept="image/*,application/pdf" multiple onchange="A.addFiles(this)"></label></div>`;
const thumbsHtml = (files) => (files || []).map((f, i) => `<span class="thumbw"><a href="#" onclick="A.viewFile(${i});return false">${f.type.startsWith('image') ? `<img src="${f.data}" alt="">` : 'PDF'}</a><button type="button" class="thx" aria-label="Rimuovi" onclick="A.rmFile(${i})">×</button></span>`).join('');
let draftFiles = [];

// --- Nuovo / modifica viaggio con partecipanti
let draftPeople = [], draftMembers = [];
function membersBox() {
  const me = typeof Sync !== 'undefined' && Sync.me;
  if (!me) return `<div class="field"><label>Condividi il viaggio</label><button type="button" class="btn ghost" style="height:46px;font-size:15px" onclick="A.close();A.login()">Accedi per condividerlo</button></div>`;
  return `<div class="field"><label>Condiviso con · possono vederlo e modificarlo</label><div id="memBox" class="col" style="gap:6px">${draftMembers.map((m, i) => `<div class="between card" style="padding:8px 8px 8px 14px"><span style="font-size:15px;overflow-wrap:anywhere">${esc(m)}${m === me.email ? ' <span class="small mut">(tu)</span>' : ''}</span>${m !== me.email ? `<button type="button" class="iconbtn" aria-label="Togli ${esc(m)}" onclick="A.memDel(${i})" style="color:var(--mut)">${svg('x', 18)}</button>` : ''}</div>`).join('')}</div>
    <div class="row"><input id="f_mem" class="inp" type="email" placeholder="Email Google di chi viaggia con te" autocapitalize="off" autocomplete="off"><button type="button" class="chip" style="height:48px" onclick="A.memAdd()">Aggiungi</button></div>
    ${draftMembers.length > 1 ? `<button type="button" class="chip" style="align-self:flex-start" onclick="A.invite()">${svg('send', 16)} Manda l'invito</button>` : ''}</div>`;
}
function tripForm(id) {
  const t = id ? trip(id) : null; const s = t ? t.start : today(), e = t ? t.end : addDays(today(), 3);
  const lastPeople = db.trips.length ? db.trips[db.trips.length - 1].people : DEFAULT_PEOPLE;
  draftPeople = (t ? t.people : lastPeople).slice();
  const me = typeof Sync !== 'undefined' && Sync.me; draftMembers = [...new Set([...(me ? [me.email] : []), ...((t && t.members) || [])])];
  sheet(`${sheetHead(t ? 'Modifica viaggio' : 'Nuovo viaggio', `A.saveTrip('${id || ''}')`)}
  <div class="field"><label for="f_name">Destinazione</label><input id="f_name" class="inp" value="${esc(t ? t.name + (t.emoji ? ' ' + t.emoji : '') : '')}" placeholder="Es. Londra ✈️ (le emoji puoi scriverle qui)"></div>
  <div class="grid2"><div class="field"><label for="f_s">Partenza</label><input id="f_s" type="date" class="inp" value="${s}"></div><div class="field"><label for="f_e">Ritorno</label><input id="f_e" type="date" class="inp" value="${e}"></div></div>
  <div class="field"><label>Partecipanti · le spese si dividono tra loro</label><div id="pplBox" class="col" style="gap:8px">${pplRows()}</div>
    <button type="button" class="chip" style="align-self:flex-start;margin-top:4px" onclick="A.pplAdd()">+ Aggiungi persona</button></div>
  <div id="memWrap">${membersBox()}</div>
  ${t ? `<button class="btn ghost" onclick="A.close();A.tab('spese');A.budgetForm()">Budget</button><button class="btn danger" onclick="A.delTrip('${t.id}')">Elimina viaggio</button>` : ''}`);
}
function pplRows() { return draftPeople.map((p, i) => `<div class="row"><input class="inp" value="${esc(p)}" placeholder="Nome" oninput="A.pplSet(${i},this.value)">${draftPeople.length > 1 ? `<button type="button" class="iconbtn" aria-label="Rimuovi persona" onclick="A.pplDel(${i})" style="color:var(--mut)">${svg('x', 18)}</button>` : ''}</div>`).join(''); }
function saveTrip(id) {
  const name = val('f_name'), s = val('f_s'), e = val('f_e');
  const people = [...new Set(draftPeople.map((p) => p.trim()).filter(Boolean))];
  if (!name || !s || !e) return toast('Servono destinazione e date');
  if (e < s) return toast('Il ritorno è prima della partenza');
  if (!people.length) return toast('Serve almeno un partecipante');
  const me = typeof Sync !== 'undefined' && Sync.me, members = me ? [...new Set([me.email, ...draftMembers])] : undefined;
  if (id) { const t = trip(id); const old = t.people; Object.assign(t, { name, emoji: '', start: s, end: e, people }); if (me) { t.members = members; t.cloud = true; }
    t.items.forEach((i) => { if (!people.includes(i.paidBy)) i.paidBy = people[old.indexOf(i.paidBy)] || people[0];
      if (i.split !== 'all') { i.split = i.split.map((p) => people.includes(p) ? p : people[old.indexOf(p)]).filter(Boolean); if (!i.split.length) i.split = 'all'; } }); }
  else { const t = migrate({ id: uid(), name, start: s, end: e, people, budget: {}, items: [], todos: [], notes: [] }); if (me) { t.members = members; t.cloud = true; } db.trips.push(t); ui.tripId = t.id; }
  save(); closeSheet(); if (!id) go('trip', { tab: 'viaggio', mode: 'giorno', day: null, pStart: null }); else render();
}

// --- Voce unica (calendario + spese)
function catFields(c, i) {
  const f = { ...(i?.f || {}), title: i?.title || '', date: i?.date || '', time: i?.time || '', endDate: i?.endDate || '', endTime: i?.endTime || '' };
  const rows = FIELDS[c].map(([k, l, type, ph]) => {
    if (type === 'kind') return `<div class="field"><label for="cf_${c}_kind">${l}</label><select id="cf_${c}_kind" data-k="kind" class="inp">${TRANSPORT_TYPES.map((x) => `<option ${x === (f.kind || 'Volo') ? 'selected' : ''}>${x}</option>`).join('')}</select></div>`;
    if (type === 'slot') return `<div class="field full"><label for="cf_${c}_slot">Fascia (se non c'è un orario preciso)</label><select id="cf_${c}_slot" data-k="slot" class="inp" onchange="A.slotPick(this)"><option value="">Nessuna · voce senza orario</option>${SLOTS.map(([v, lb]) => `<option value="${v}" ${i?.slot === v && !i?.time ? 'selected' : ''}>${lb}</option>`).join('')}</select></div>`;
    const it = type === 'text' || type === 'tel' ? type : type;
    return `<div class="field ${['title', 'address', 'baggage', 'host'].includes(k) ? 'full' : ''}"><label for="cf_${c}_${k}">${l}</label><input id="cf_${c}_${k}" data-k="${k}" type="${it}" class="inp" value="${esc(f[k] || '')}" placeholder="${esc(ph || '')}"></div>`;
  }).join('');
  return `<div class="catblock grid2" data-cat="${c}" ${c === (i?.cat || ui.formCat) ? '' : 'hidden'}>${rows}</div>`;
}
function entryForm(id) {
  const t = trip(ui.tripId); const i = id ? t.items.find((x) => x.id === id) : null;
  const d = today(); const defDate = ui.tab === 'viaggio' && ui.day ? ui.day : (d >= t.start && d <= t.end ? d : t.start);
  ui.formCat = i?.cat || ui.lastCat || 'Cibo'; draftFiles = (i?.files || []).slice();
  const ii = i || { date: defDate, status: 'pagato' };
  const split = i ? i.split : 'all';
  sheet(`${sheetHead(i ? 'Modifica voce' : 'Nuova voce', `A.saveEntry('${id || ''}')`)}
  <div class="catrow">${CAT_NAMES.map((c) => `<button type="button" class="catchip ${c === ui.formCat ? 'on' : ''}" data-c="${c}" style="--cbg:${CATS[c].bg};--cs:${CATS[c].s}" onclick="A.setCat('${c}')">${svg(CATS[c].icon, 18)}<span>${c}</span></button>`).join('')}</div>
  ${CAT_NAMES.map((c) => catFields(c, c === ui.formCat ? ii : { date: ii.date })).join('')}
  <div class="grid2">
    <div class="field"><label for="f_amt">Importo €</label><input id="f_amt" class="inp amt-cat" style="--cbg:${CATS[ui.formCat].bg};--cs:${CATS[ui.formCat].s}" inputmode="decimal" placeholder="0,00" value="${i && i.price ? String(i.price).replace('.', ',') : ''}"></div>
    <div class="field"><label for="f_status">Stato</label><select id="f_status" class="inp">${STATUS.map(([v, l]) => `<option value="${v}" ${v === (ii.status || 'pagato') ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div class="field"><label for="f_paid">Pagato da</label><select id="f_paid" class="inp">${t.people.map((p) => `<option ${p === (i?.paidBy || t.people[0]) ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></div>
    ${t.people.length > 1 ? `<div class="field"><label for="f_split">Per chi</label><select id="f_split" class="inp" onchange="document.getElementById('splitPick').hidden = this.value === 'all'"><option value="all" ${split === 'all' ? 'selected' : ''}>${t.people.length === 2 ? '50/50' : 'Tutti'}</option><option value="some" ${split === 'all' ? '' : 'selected'}>Solo alcuni…</option></select></div>` : '<span></span>'}
  </div>
  ${t.people.length > 1 ? `<div id="splitPick" ${split === 'all' ? 'hidden' : ''}>${multiH('splitp', t.people, split === 'all' ? [] : split)}</div>` : ''}
  <details class="card" style="padding:0 14px" ${i && (i.code || i.link || i.note || (i.files || []).length) ? 'open' : ''}><summary class="more-sum"><span class="more-ic">${svg('plus', 16, 2.4)}</span><span>Aggiungi dettagli</span><span class="mut" style="font-weight:400;font-size:13px">codice, link, foto, note</span></summary>
    <div class="col" style="gap:12px;padding-bottom:14px">
      <div class="grid2"><div class="field"><label for="f_code">Codice conferma</label><input id="f_code" class="inp" value="${esc(i?.code || '')}"></div>
      <div class="field"><label for="f_link">Link</label><input id="f_link" class="inp" value="${esc(i?.link || '')}" placeholder="https://"></div></div>
      ${filesBlock(draftFiles)}
      <div class="field"><label for="f_note">Note</label><textarea id="f_note" class="inp">${esc(i?.note || '')}</textarea></div></div></details>
  ${i && (i.f?.address || i.f?.placeId) ? `<div class="grid2"><a class="btn ghost gbtn" target="_blank" rel="noopener" href="${gmapsUrl(i.f, i.title)}">${svg('pin', 18)} Google Maps</a><a class="btn ghost gbtn" target="_blank" rel="noopener" href="${gdirUrl(i.f, i.title)}">${svg('right', 18)} Indicazioni</a></div>` : ''}
  ${i && i.link ? `<a class="btn ghost gbtn" target="_blank" rel="noopener" href="${esc(i.link)}">${svg('link', 18)} Apri link prenotazione</a>` : ''}
  <button class="btn" onclick="A.saveEntry('${id || ''}')">Salva</button>
  ${i ? `<button class="btn danger" onclick="A.delEntry('${i.id}')">Elimina</button>` : ''}`);
  pacToken = null; attachPlaces(document.querySelector(`.catblock[data-cat="${ui.formCat}"]`));
  if (i && i.cat === ui.formCat) { const b = document.querySelector(`.catblock[data-cat="${ui.formCat}"]`); ['placeId', 'mapsUrl', 'lat', 'lng'].forEach((k) => { if (i.f[k]) b.dataset[k] = i.f[k]; }); }
}
function setCat(c) {
  const prev = document.querySelector(`.catblock[data-cat="${ui.formCat}"]`); const next = document.querySelector(`.catblock[data-cat="${c}"]`);
  // porta con sé nome, data e ora già scritti
  ['title', 'date', 'time', 'endTime'].forEach((k) => { const a = prev && prev.querySelector(`[data-k="${k}"]`), b = next.querySelector(`[data-k="${k}"]`); if (a && b && a.value && !b.value) b.value = a.value; });
  document.querySelectorAll('.catblock').forEach((b) => { b.hidden = b.dataset.cat !== c; });
  document.querySelectorAll('.catchip').forEach((b) => b.classList.toggle('on', b.dataset.c === c));
  ui.formCat = c; attachPlaces(next);
  const am = document.getElementById('f_amt'); if (am) { am.style.setProperty('--cbg', CATS[c].bg); am.style.setProperty('--cs', CATS[c].s); }
}
function saveEntry(id) {
  const t = trip(ui.tripId), c = ui.formCat, blk = document.querySelector(`.catblock[data-cat="${c}"]`);
  const g = (k) => { const el = blk.querySelector(`[data-k="${k}"]`); return el ? el.value.trim() : ''; };
  const f = {}; FIELDS[c].forEach(([k, , type]) => { if (type !== 'slot' && !['title', 'date', 'time', 'endDate', 'endTime'].includes(k)) f[k] = g(k); });
  const slot = g('time') ? '' : g('slot');
  ['placeId', 'mapsUrl', 'lat', 'lng'].forEach((k) => { if (blk.dataset[k]) f[k] = blk.dataset[k]; });
  let title = g('title');
  if (c === 'Trasporti') title = [f.kind && f.kind !== 'Taxi / altro' ? f.kind : '', f.from && f.to ? `${f.from} → ${f.to}` : f.from || f.to || '', f.company ? '· ' + f.company : ''].filter(Boolean).join(' ') || f.kind || 'Trasporto';
  const price = numIn(val('f_amt'));
  if (!title) title = c === 'Cibo' ? 'Pasto' : c;
  const mode = val('f_split') || 'all'; let split = 'all';
  if (mode === 'some') { split = multiVal('splitp'); if (!split.length) return toast('Scegli per chi è la spesa'); if (split.length === t.people.length) split = 'all'; }
  const o = { cat: c, title, price, status: val('f_status') || 'pagato', paidBy: val('f_paid') || t.people[0], split, slot, date: g('date') || today(), time: g('time'), endDate: g('endDate'), endTime: g('endTime'),
    f, code: val('f_code'), link: val('f_link'), note: val('f_note'), files: draftFiles };
  if (c === 'Alloggio' && (!o.endDate || o.endDate <= o.date)) o.endDate = addDays(o.date, 1);
  if (c !== 'Alloggio' && o.endDate === o.date) o.endDate = '';
  if (id) Object.assign(t.items.find((x) => x.id === id), o); else t.items.push({ id: uid(), ...o });
  ui.lastCat = c;
  if (ui.fromNote) { t.notes = t.notes.filter((n) => n.id !== ui.fromNote); ui.fromNote = null; }
  if (save()) { closeSheet(); render(); toast('Salvato'); }
}

// --- Appunti veloci
function guessCat(x) { const s = x.toLowerCase();
  if (/(volo|treno|bus|traghett|aereo|taxi|auto|noleggio|metro|transfer)/.test(s)) return 'Trasporti';
  if (/(hotel|airbnb|ostello|alloggio|check)/.test(s)) return 'Alloggio';
  if (/(cena|pranzo|colazione|aperitivo|ristorante|bar|caff)/.test(s)) return 'Cibo';
  if (/(museo|mostra|tour|visita|concerto|escursione|biglietti|spettacolo)/.test(s)) return 'Esperienze';
  return null; }
function noteForm(id, date) {
  const t = trip(ui.tripId); const n = id ? t.notes.find((x) => x.id === id) : null;
  const D = n?.date || date || today();
  sheet(`${sheetHead(n ? 'Appunto' : 'Appunto veloce', `A.saveNote('${id || ''}','${D}')`)}
  <div class="small mut" style="margin-top:-6px">${fmtDay(D)} · scrivi solo l'essenziale, i dettagli li aggiungi dopo</div>
  <input id="f_notetext" class="inp qn-inp" value="${esc(n?.text || '')}" placeholder="Es. Cena da Zé, volo per Porto, museo…" onkeydown="if(event.key==='Enter')A.saveNote('${id || ''}','${D}')">
  <div class="field"><label for="f_notetime">Ora (facoltativa)</label><input id="f_notetime" type="time" class="inp" value="${n?.time || ''}"></div>
  ${n ? `<button class="btn" onclick="A.noteToEntry('${n.id}')">Completa con tutti i dettagli</button>
  <button class="btn danger" onclick="A.delNote('${n.id}')">Elimina appunto</button>` : `<button class="btn" style="background:var(--ink)" onclick="A.saveNote('','${D}')">Metti in calendario</button>`}`);
  setTimeout(() => { const el = document.getElementById('f_notetext'); if (el && !n) el.focus({ preventScroll: true }); }, 60);
}
function saveNote(id, date) {
  const t = trip(ui.tripId); const text = val('f_notetext'), time = val('f_notetime');
  if (!text) { if (id) t.notes = t.notes.filter((x) => x.id !== id); }
  else if (id) Object.assign(t.notes.find((x) => x.id === id), { text, time });
  else t.notes.push({ id: uid(), text, time, date: date || today() });
  save(); closeSheet(); render();
}
function noteToEntry(id) {
  const t = trip(ui.tripId); const n = t.notes.find((x) => x.id === id);
  const text = val('f_notetext') || n.text, time = val('f_notetime') || n.time || '';
  const c = guessCat(text); if (c) ui.lastCat = c;
  ui.day = n.date; ui.tab = 'viaggio'; entryForm(); ui.fromNote = id;
  setTimeout(() => { const blk = document.querySelector(`.catblock[data-cat="${ui.formCat}"]`); if (!blk) return;
    const set = (k, v) => { const el = blk.querySelector(`[data-k="${k}"]`); if (el && v) el.value = v; };
    set('title', text); set('date', n.date); set('time', time); }, 0);
}

// --- To-do
function todoForm(id, date) {
  const t = trip(ui.tripId); const x = id ? t.todos.find((y) => y.id === id) : null;
  sheet(`${sheetHead(x ? 'Modifica to-do' : 'Nuovo to-do', `A.saveTodo('${id || ''}')`)}
  <div class="field"><label for="f_text">Cosa</label><input id="f_text" class="inp" value="${esc(x?.text || '')}"></div>
  <div class="grid2"><div class="field"><label for="f_date">Giorno (facoltativo)</label><input id="f_date" type="date" class="inp" value="${x?.date || date || ''}" min="${t.start}" max="${t.end}"></div>
    <div class="field"><label for="f_time">Ora (facoltativa)</label><input id="f_time" type="time" class="inp" value="${x?.time || ''}"></div></div>
  <div class="small mut">Con giorno e ora compare anche nel calendario.</div>
  ${x ? `<button class="btn danger" onclick="A.todoDel('${x.id}')">Elimina</button>` : ''}`);
}
function saveTodo(id) {
  const t = trip(ui.tripId); const text = val('f_text'); if (!text) return toast('Scrivi cosa c\'è da fare');
  const o = { text, date: val('f_date'), time: val('f_time') };
  if (id) Object.assign(t.todos.find((y) => y.id === id), o); else t.todos.push({ id: uid(), done: false, ...o });
  save(); closeSheet(); render();
}

// --- Budget
function budgetForm() {
  const t = trip(ui.tripId); const B = t.budget || {}; const n = nDays(t), np = t.people.length;
  const rows = CAT_NAMES.map((c) => { const booked = t.items.filter((i) => i.cat === c && isSpent(i)).reduce((a, i) => a + num(i.price), 0);
    return `<div class="card" style="overflow:hidden"><div style="background:${CATS[c].bg};padding:8px 14px;font-size:14px;font-weight:700">${c}</div>
    <div class="col" style="padding:12px 14px;gap:8px">
      <div class="between"><div class="row" style="gap:6px"><input class="inp" style="width:110px;text-align:right;font-weight:700" inputmode="decimal" id="bv_${c}" value="${B[c] ? String(B[c]).replace('.', ',') : ''}" placeholder="0" oninput="A.bcalc()"><b>€</b></div>
        <span class="small mut" id="bt_${c}">${B[c] && np > 1 ? eur0(B[c] / np) + ' a testa' : pplLabel(t)}</span></div>
      <details><summary class="small" style="color:var(--terra);font-weight:700;cursor:pointer;min-height:32px;display:flex;align-items:center">Calcola a giorno</summary>
        <div class="row small" style="gap:6px;margin-top:6px;flex-wrap:wrap"><input class="inp" style="width:80px;height:40px;text-align:center" inputmode="decimal" id="bu_${c}" placeholder="0" oninput="A.bcalc('${c}')"><span class="nw">€ al giorno ${pplLabel(t)} ×</span>
          <input class="inp" style="width:56px;height:40px;text-align:center" inputmode="numeric" id="bq_${c}" value="${n}" oninput="A.bcalc('${c}')"><span>giorni</span></div></details>
      ${booked ? `<div class="small mut">Già speso o prenotato: <b style="color:var(--ink)">${eur(booked)}</b>${B[c] ? (booked <= B[c] ? ' · <span style="color:var(--ok);font-weight:700">restano ' + eur0(B[c] - booked) + '</span>' : ' · <span class="wavy">sopra budget</span>') : ''}</div>` : ''}</div></div>`; }).join('');
  sheet(`${sheetHead('Budget', 'A.saveBudget()')}
  <div class="navy col" style="gap:2px"><span class="mut" style="font-size:12px;letter-spacing:1.2px;text-transform:uppercase">Budget totale · ${pplLabel(t)}</span>
    <span class="serif" style="font-size:32px" id="bTot">${eur0(budgetTot(t))}</span><span class="small mut" id="bHead">${np > 1 ? eur0(budgetTot(t) / np) + ' a testa · ' : ''}${n} giorni</span></div>
  <div class="small mut" style="line-height:1.45">Per ogni categoria scrivi <b style="color:var(--ink)">quanto pensate di spendere ${pplLabel(t)}</b>, per tutto il viaggio. È facoltativo: lascia vuoto quello che non ti interessa.</div>
  ${rows}`);
}
function bcalc(from) {
  const t = trip(ui.tripId), np = t.people.length;
  if (from) { const u = numIn(val('bu_' + from)), q = numIn(val('bq_' + from)); if (u && q) document.getElementById('bv_' + from).value = String(Math.round(u * q * 100) / 100).replace('.', ','); }
  let tot = 0; CAT_NAMES.forEach((c) => { const v = numIn(val('bv_' + c)); document.getElementById('bt_' + c).textContent = v && np > 1 ? eur0(v / np) + ' a testa' : pplLabel(t); tot += v; });
  document.getElementById('bTot').textContent = eur0(tot); document.getElementById('bHead').textContent = `${np > 1 ? eur0(tot / np) + ' a testa · ' : ''}${nDays(t)} giorni`;
}
function saveBudget() { const t = trip(ui.tripId); t.budget = {}; CAT_NAMES.forEach((c) => { const v = numIn(val('bv_' + c)); if (v) t.budget[c] = v; });
  save(); closeSheet(); render(); toast('Budget salvato'); }

// --- Backup
function settings() {
  sheet(`<div class="between"><b class="serif" style="font-size:18px">Backup e impostazioni</b><button onclick="A.close()" style="background:none;border:none;color:var(--terra);font-weight:700;min-height:44px">Chiudi</button></div>
  <div class="small mut">Accedendo, i viaggi si sincronizzano tra i vostri dispositivi. Il backup salva comunque tutto in un file, allegati compresi.</div>
  ${typeof Sync !== 'undefined' && Sync.me ? `<div class="card pad between" style="gap:10px"><span style="font-size:14px">${svg('cloud', 18)} Sincronizzato come<br><b style="overflow-wrap:anywhere">${esc(Sync.me.email)}</b></span><button class="chip" onclick="SyncUI.logout()">Esci</button></div>` : `<button class="btn" onclick="A.login()">Accedi e sincronizza</button>`}
  <button class="btn ghost" onclick="A.exportData()">Scarica backup</button>
  <label class="btn ghost" style="display:flex;align-items:center;justify-content:center;position:relative">Carica backup o file di import<input type="file" style="position:absolute;inset:0;opacity:0" onchange="A.importData(this)"></label>
  <details class="card" style="padding:0 14px"><summary class="more-sum" style="min-height:46px;font-size:14px">Oppure incolla il testo di un viaggio</summary>
    <div class="col" style="gap:10px;padding-bottom:14px"><textarea id="f_imp" class="inp" rows="4" style="height:auto;padding:12px;font-size:13px" placeholder="Incolla qui il testo che inizia con {"></textarea>
    <button class="btn" style="height:46px;font-size:15px" onclick="A.importText()">Importa</button></div></details>
  <button class="btn ghost" onclick="A.addDemo()">Aggiungi viaggio di esempio</button>
  <div class="field"><label for="f_gkey">Chiave Google Maps</label>
    <div class="row"><input id="f_gkey" class="inp" value="${esc(gkey())}" placeholder="Incolla qui la chiave AIza…" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="chip" style="height:48px" onclick="A.saveKey()">Salva</button></div>
    <div class="small mut">${gkey() ? '✓ Ricerca su Google Maps attiva' : 'Serve per cercare aeroporti, stazioni, hotel e ristoranti mentre scrivi.'}</div></div>
  <div class="field"><label for="f_aiurl">Assistente · indirizzo del server</label><input id="f_aiurl" class="inp" value="${esc(aiCfg().url || '')}" placeholder="https://….supabase.co/functions/v1/nemo-assistant" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
  <div class="field"><label for="f_aicode">Assistente · codice</label><div class="row"><input id="f_aicode" class="inp" value="${esc(aiCfg().code || '')}" placeholder="Il codice scelto sul server" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="chip" style="height:48px" onclick="A.saveAi()">Salva</button></div>
    <div class="small mut">${aiCfg().url && aiCfg().code ? '✓ Assistente collegato' : 'Serve per accendere la scheda Assistente.'}</div></div>
  <div class="small mut">NEMO · prototipo v5</div>`);
}
function exportData() {
  const blob = new Blob([JSON.stringify(db, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `nemo-backup-${today()}.json`; a.click();
}
function importData(input) {
  const f = input.files[0]; if (!f) return; const r = new FileReader();
  r.onload = () => importText(r.result);
  r.readAsText(f);
}
function importText(txt) {
  { try { const data = JSON.parse(String(txt).trim().replace(/^[^{]*/, '').replace(/[^}]*$/, '')); const trips = data.trips || (data.trip ? [data.trip] : []);
      if (!trips.length) throw new Error('vuoto');
      const me = typeof Sync !== 'undefined' && Sync.me;
      trips.forEach((t) => { if (!t.id) t.id = uid(); migrate(t); if (me && !t.demo) { t.members = [...new Set([me.email, ...(t.members || [])])]; t.cloud = true; } const i = db.trips.findIndex((x) => x.id === t.id); if (i >= 0) db.trips[i] = t; else db.trips.push(t); });
      save(); closeSheet(); go('home'); toast(trips.length === 1 ? `Viaggio “${trips[0].name}” importato` : `${trips.length} viaggi caricati`);
    } catch (e) { toast('Testo non valido: copialo tutto, dalla prima { all\'ultima }'); } }
}

// ---------- allegati
function addFiles(input) {
  const files = [...input.files]; let pending = files.length; if (!pending) return;
  const done = () => { if (!--pending) refreshThumbs(); };
  files.forEach((f) => {
    if (f.type === 'application/pdf') {
      if (f.size > 1.5e6) { toast('PDF troppo grande (max 1,5 MB)'); return done(); }
      const r = new FileReader(); r.onload = () => { draftFiles.push({ name: f.name, type: f.type, data: r.result }); done(); }; r.readAsDataURL(f);
    } else {
      const img = new Image(); const url = URL.createObjectURL(f);
      img.onload = () => { const s = Math.min(1, 1200 / Math.max(img.width, img.height)); const c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        draftFiles.push({ name: f.name, type: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.72) }); URL.revokeObjectURL(url); done(); };
      img.onerror = done; img.src = url;
    }
  });
}
function refreshThumbs() { const el = document.getElementById('thumbs'); if (el) el.innerHTML = thumbsHtml(draftFiles); }
function viewFile(i) { const f = draftFiles[i]; if (!f) return; fetch(f.data).then((r) => r.blob()).then((b) => window.open(URL.createObjectURL(b), '_blank')); }

// ---------- toast
let toastT, toastFn = null;
function toast(msg, action, fn) { const el = $('#toast'); toastFn = fn || null;
  el.innerHTML = esc(msg) + (action ? ` <button onclick="A.toastAct()" style="margin-left:10px;background:none;border:none;color:var(--hl);font-weight:700;font-size:14px;min-height:32px">${esc(action)}</button>` : '');
  el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; toastFn = null; }, action ? 4000 : 2200); }

// ---------- API per i pulsanti
window.A = {
  home: () => go('home'),
  open: (id, tab) => go('trip', { tripId: id, tab: tab || 'viaggio', day: null, pStart: null, mode: 'giorno', scrollNow: true }),
  tab: (k) => { ui.tab = k; ui.scrollNow = k === 'viaggio'; window.scrollTo(0, 0); render(); },
  mode: (m) => { ui.mode = m; ui.scrollNow = m === 'giorno'; render(); },
  day: (d, fromPeriod) => { ui.day = d; if (fromPeriod) ui.mode = 'giorno'; ui.scrollNow = true; render(); },
  shift: (n) => { ui.pStart = addDays(ui.pStart, n); render(); },
  close: () => { ui.fromNote = null; closeSheet(); },
  seg: (b) => { b.parentNode.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on');
    if (b.parentNode.dataset.seg === 'splitmode') { const p = document.getElementById('splitPick'); if (p) p.hidden = b.dataset.v !== 'some'; } },
  tog: (b) => b.classList.toggle('on'),
  tripForm, saveTrip, entryForm, saveEntry, setCat, noteForm, saveNote, noteToEntry, todoForm, saveTodo, budgetForm, bcalc, saveBudget,
  settings, exportData, importData, addFiles, viewFile,
  slotPick: (sel) => { const blk = sel.closest('.catblock'), tm = blk && blk.querySelector('[data-k="time"]'), te = blk && blk.querySelector('[data-k="endTime"]');
    if (sel.value && tm && tm.value) { tm.value = ''; if (te) te.value = ''; toast('Orario tolto: la voce va nella fascia'); } },
  rmFile: (i) => { draftFiles.splice(i, 1); refreshThumbs(); },
  saveKey: () => { const v = val('f_gkey'); try { if (v) localStorage.setItem(GKEY, v); else localStorage.removeItem(GKEY); } catch (e) {} mapsP = null; toast(v ? 'Chiave salvata' : 'Chiave rimossa'); settings(); },
  pplAdd: () => { draftPeople.push(''); document.getElementById('pplBox').innerHTML = pplRows(); const ins = document.querySelectorAll('#pplBox input'); ins[ins.length - 1].focus(); },
  pplDel: (i) => { draftPeople.splice(i, 1); document.getElementById('pplBox').innerHTML = pplRows(); },
  pplSet: (i, v) => { draftPeople[i] = v; },
  itemForm: (id) => entryForm(id), expForm: (id) => entryForm(id),
  openEntry: (kind, id) => (kind === 'item' ? entryForm(id) : todoForm(id)),
  delEntry: (id) => { if (!confirm('Eliminare questa voce?')) return; const t = trip(ui.tripId); t.items = t.items.filter((x) => x.id !== id); save(); closeSheet(); render(); },
  delNote: (id) => { const t = trip(ui.tripId); t.notes = t.notes.filter((x) => x.id !== id); save(); closeSheet(); render(); },
  delTrip: (id) => { const t = trip(id), shared = t.members && t.members.length > 1;
    if (!confirm(shared ? 'Toglierti da questo viaggio? Per gli altri partecipanti resta com\'è.' : 'Eliminare tutto il viaggio? Non si può annullare.')) return;
    if (typeof cloudDelete === 'function') cloudDelete(t); db.trips = db.trips.filter((x) => x.id !== id); save(); closeSheet(); go('home'); },
  login: () => loginForm(),
  routeHold: (el) => { clearTimeout(ui.rh); ui.rhDone = false; if (!el.dataset.edit) return;
    ui.rh = setTimeout(() => { ui.rhDone = true; if (navigator.vibrate) navigator.vibrate(10); A.routeForm(el.dataset.day); }, 550); },
  routeForm: (day) => { const t = trip(ui.tripId), r = dayRoute(t, day), D = parse(day);
    const has = r && r.saved;
    sheet(`${sheetHead('Itinerario del giorno', `A.routeSave('${day}')`)}
    <div class="small mut">${GGL[D.getDay()]} ${D.getDate()} ${MML[D.getMonth()]} · in Google Maps crea il percorso, tocca Condividi e copia il link.</div>
    <div class="field"><label for="f_rn">Nome</label><input id="f_rn" class="inp" value="${esc(has ? r.name || 'Itinerario del giorno' : 'Itinerario del giorno')}"></div>
    <div class="field"><label for="f_rl">Link Google Maps</label><input id="f_rl" class="inp" type="url" inputmode="url" autocapitalize="off" value="${esc(has ? r.url : '')}" placeholder="https://maps.app.goo.gl/…"></div>
    <button class="btn" onclick="A.routeSave('${day}')">Salva</button>
    ${has ? `<button class="btn danger" onclick="A.routeDel('${day}')">Elimina itinerario</button>` : ''}`); },
  routeSave: (day) => { const t = trip(ui.tripId), name = val('f_rn') || 'Itinerario del giorno', link = val('f_rl');
    if (!/^https?:\/\//.test(link)) return toast('Incolla il link di Google Maps');
    const r = dayRoute(t, day), n = routeNote(t, day);
    if (r && r.itemId) { const it = t.items.find((i) => i.id === r.itemId); it.title = name; it.link = link; it.route = true; }
    else if (n) { n.text = `${name}: ${link}`; n.route = true; }
    else t.notes = (t.notes || []).concat([{ id: uid(), date: day, time: '', text: `${name}: ${link}`, route: true }]);
    save(); closeSheet(); render(); toast('Itinerario salvato'); },
  routeDel: (day) => { const t = trip(ui.tripId), r = dayRoute(t, day), n = routeNote(t, day);
    if (r && r.itemId) t.items = t.items.filter((i) => i.id !== r.itemId); else if (n) t.notes = t.notes.filter((x) => x.id !== n.id);
    save(); closeSheet(); render(); },
  routeRel: () => clearTimeout(ui.rh),
  routeTap: (el) => { if (ui.rhDone) { ui.rhDone = false; return; } window.open(el.dataset.url, '_blank', 'noopener'); },
  importText: () => importText((document.getElementById('f_imp') || {}).value || ''),
  memAdd: () => { const v = val('f_mem').toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return toast('Scrivi un\'email valida');
    if (!draftMembers.includes(v)) draftMembers.push(v); $('#memWrap').innerHTML = membersBox(); toast('Aggiunto: salva il viaggio per condividerlo'); },
  memDel: (i) => { draftMembers.splice(i, 1); $('#memWrap').innerHTML = membersBox(); },
  invite: () => { const name = val('f_name') || 'il nostro viaggio', url = location.origin + location.pathname;
    const text = `Ti ho aggiunto a "${name}" su NEMO. Apri ${url} ed entra con il tuo account Google (la stessa email a cui ti ho invitato). Su iPhone: Condividi → Aggiungi alla schermata Home.`;
    if (navigator.share) navigator.share({ title: 'NEMO', text }).catch(() => {}); else { navigator.clipboard && navigator.clipboard.writeText(text); toast('Invito copiato'); } },
  budToggle: (o) => { ui.budOpen = o; },
  spOrder: (o) => { ui.spOrder = o; try { localStorage.setItem('nemo.spOrder', o); } catch (e) {} render(); },
  aiAsk: async (q) => {
    const t = trip(ui.tripId), cfg = aiCfg(); q = (q || val('aiq')).trim(); if (!q || aiBusy || !t) return;
    t.chat = (t.chat || []).concat([{ role: 'user', content: q }]); save(); aiBusy = true; render(); window.scrollTo(0, document.body.scrollHeight);
    let ans;
    try {
      const r = await fetch(cfg.url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-nemo-code': cfg.code },
        body: JSON.stringify({ messages: t.chat.filter((m) => !m.err).map((m) => ({ role: m.role, content: m.content })), trip: tripContext(t), place: aiPlace }) });
      const d = await r.json().catch(() => ({}));
      ans = r.ok ? { role: 'assistant', content: d.text || 'Nessuna risposta.', sources: d.sources || [] }
        : { role: 'assistant', err: 1, content: r.status === 401 ? 'Il codice dell\'assistente non è giusto: controllalo nelle impostazioni.' : 'Non riesco a rispondere ora (' + (d.error || r.status) + '). Riprova tra poco.' };
    } catch (e) { ans = { role: 'assistant', err: 1, content: 'Non riesco a raggiungere l\'assistente: controlla la connessione.' }; }
    aiBusy = false; t.chat.push(ans); if (t.chat.length > 40) t.chat = t.chat.slice(-40); save();
    if (ui.tab === 'assistente') { render(); window.scrollTo(0, document.body.scrollHeight); }
  },
  aiClear: () => { const t = trip(ui.tripId); t.chat = []; save(); render(); },
  aiLoc: () => {
    if (aiPlace) { aiPlace = null; toast('Posizione non più usata'); render(); return; }
    if (!navigator.geolocation) return toast('Posizione non disponibile');
    navigator.geolocation.getCurrentPosition((p) => { aiPlace = { lat: p.coords.latitude, lng: p.coords.longitude }; toast('Userò la vostra posizione per i consigli vicini'); render(); },
      () => toast('Posizione non concessa'), { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  },
  saveAi: () => { const url = val('f_aiurl'), code = val('f_aicode'); try { localStorage.setItem(AIK, JSON.stringify({ url, code })); } catch (e) {} toast(url && code ? 'Assistente collegato' : 'Impostazioni salvate'); if (ui.view !== 'home') render(); settings(); },
  dayScrolled: (sc) => { const p = sc.querySelector('.nowpill'); if (!p) return; const tg = sc.querySelector('[data-target]') || sc.querySelector('.nowline'); if (!tg) return;
    const top = tg.offsetTop - sc.scrollTop; p.hidden = top > -20 && top < sc.clientHeight - 40; p.classList.toggle('up', top <= -20); },
  toNow: () => { const sc = document.querySelector('.dayscroll'), tg = sc && (sc.querySelector('[data-target]') || sc.querySelector('.nowline')); if (tg) sc.scrollTo({ top: Math.max(0, tg.offsetTop - 56), behavior: 'smooth' }); },
  swS: (e) => { const p = e.touches[0]; ui.sw = [p.clientX, p.clientY]; },
  swE: (e, id) => { if (!ui.sw) return; const p = e.changedTouches[0], dx = p.clientX - ui.sw[0], dy = p.clientY - ui.sw[1]; ui.sw = null;
    if (Math.abs(dx) < 70 || Math.abs(dy) > 45) return; const t = trip(id), nd = addDays(ui.day, dx < 0 ? 1 : -1);
    if (nd < t.start || nd > t.end) return; A.day(nd); }, untToggle: (o) => { ui.untOpen = o; },
  todoAdd: () => { const v = val('tdNew'); if (!v) return; const t = trip(ui.tripId); t.todos.push({ id: uid(), text: v, date: val('tdDate'), time: '', done: false }); save(); render(); },
  todoDone: (id) => { const t = trip(ui.tripId); const x = t.todos.find((y) => y.id === id); x.done = true; save(); render(); toast('Fatto', 'Annulla', () => { x.done = false; save(); render(); }); },
  todoUndo: (id) => { const t = trip(ui.tripId); t.todos.find((y) => y.id === id).done = false; save(); render(); },
  todoDel: (id) => { const t = trip(ui.tripId); t.todos = t.todos.filter((y) => y.id !== id); save(); closeSheet(); render(); },
  showDone: () => { ui.showDone = !ui.showDone; render(); },
  toastAct: () => { const f = toastFn; $('#toast').hidden = true; toastFn = null; if (f) f(); },
  settle: () => { const t = trip(ui.tripId); const tr = transfers(t); if (!tr.length) return;
    if (!confirm(tr.map((x) => `${x.from} → ${x.to}: ${eur(x.amount)}`).join('\n') + '\n\nSegnare come pareggiato?')) return;
    tr.forEach((x) => t.settlements.push({ ...x, date: today() })); save(); render(); },
  addDemo: () => { db.trips.push(migrate(demoTrip())); save(); closeSheet(); go('home'); },
};

window.NEMO = { get db() { return db; }, trip, migrate, render: () => render(), closeSheet, sheet, sheetHead, val, esc, svg, toast, go, KEY, settings: () => settings() };
load(); render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
