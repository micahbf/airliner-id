{
const $app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// tiny markup: **bold**, *italic*, [[type-key]] or [[type-key|text]] links into the field guide
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>')
  .replace(/\[\[([\w-]+)(?:\|(.+?))?\]\]/g, (m, k, t) => TYPES[k] ? `<a href="#type-${k}">${t || esc(TYPES[k].name)}</a>` : FAMILIES[k] ? `<a href="#fam-${k}">${t || esc(FAMILIES[k].name)}</a>` : (t || k));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------- focus and scrolling for keyboard use ----------
// Redrawing a view destroys whatever had focus, so each redraw says where focus goes next. Headings and messages
// get tabindex=-1: focusable from here, but not a Tab stop.
const focusOn = el => { if (!el) return; if (el.tabIndex < 0) el.tabIndex = -1; el.focus({ preventScroll: true }); };
// Anything that scrolls sideways at this width becomes a Tab stop, so the arrow keys can scroll it.
function markScrollers() {
  $app.querySelectorAll('.scroll, .bp-wide').forEach(el => {
    if (el.scrollWidth <= el.clientWidth) return ['tabindex', 'role', 'aria-label'].forEach(a => el.removeAttribute(a));
    const title = el.querySelector('h3') || el.parentNode.querySelector('h2, h3');
    el.tabIndex = 0; el.setAttribute('role', 'region'); el.setAttribute('aria-label', title ? title.textContent : 'Scrollable content');
  });
}
addEventListener('resize', markScrollers);
document.fonts.ready.then(markScrollers);

let PHOTOS = [], BYID = {}, BYTYPE = {};

// ---------- saved progress (this browser only) ----------
const KEY = 'airliner-id.v2';
let S = { stats: {}, lessons: {}, conf: {}, ph: {}, checks: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const save = () => { store(); syncSoon(); };
// another tab saved: carry on from its progress, so an older tab never writes stale answers back
addEventListener('storage', e => { if (e.key === KEY && e.newValue) S = JSON.parse(e.newValue); if (e.key === KEY + '.sync') link = JSON.parse(e.newValue); });
const rec = (level, label, ok) => { const k = level + ':' + label; const a = S.stats[k] || []; a.push(ok ? 1 : 0); S.stats[k] = a.slice(-10); };
const acc = (level, label) => { const a = S.stats[level + ':' + label]; return a && a.length ? a.reduce((x, y) => x + y, 0) / a.length : null; };

// ---------- moving progress between devices ----------
// A save is one JSON object: { app, saved, progress: S }. Loading one replaces this browser's progress.
const APP = 'airliner-id';
const exportSave = () => JSON.stringify({ app: APP, saved: new Date().toISOString(), progress: S });
// Returns { saved, progress }, keeping only well-formed entries, or throws an Error with a message for the reader.
function parseSave(text) {
  let d; try { d = JSON.parse(text); } catch (e) { throw new Error('That isn’t a complete save. Check that you copied all of the text.'); }
  const obj = x => x && typeof x === 'object' && !Array.isArray(x);
  if (!obj(d) || d.app !== APP || !obj(d.progress)) throw new Error('That isn’t a save from this app.');
  const keep = (o, ok) => Object.fromEntries(Object.entries(obj(o) ? o : {}).filter(([k, v]) => ok(k, v)));
  const known = { type: TYPES, family: FAMILIES, bin: BINS, maker: Object.fromEntries(Object.values(FAMILIES).map(f => [f.maker, 1])) };
  const labels = (k, n) => { const i = k.indexOf(':'), lvl = k.slice(0, i), ls = k.slice(i + 1).split('|'); return Object.hasOwn(known, lvl) && ls.length === n && ls.every(l => Object.hasOwn(known[lvl], l)); };
  const P = d.progress, bit = v => v === 0 || v === 1;
  return { saved: new Date(d.saved), progress: {
    stats: keep(P.stats, (k, v) => labels(k, 1) && Array.isArray(v) && v.length <= 10 && v.every(bit)),
    lessons: keep(P.lessons, (k, v) => Number.isFinite(v) && v >= 0 && v <= 1),
    conf: keep(P.conf, (k, v) => labels(k, 2) && Number.isInteger(v) && v > 0),
    ph: keep(P.ph, (k, v) => bit(v)),
    checks: obj(P.checks) ? P.checks : {} } };
}

// ---------- sync ----------
// Linked devices share one save on a small server (see sync/). The code in the link is the only key to it.
// link = { code, v, base, at }: v and base are the server's version and this progress when they last agreed.
const SYNC_URL = location.hostname === 'localhost' ? 'http://localhost:8787/' : 'https://airliner-id-sync.micahbf.workers.dev/';
let link = null, syncing = null, syncTimer = 0, syncError = false;
try { link = JSON.parse(localStorage.getItem(KEY + '.sync')); } catch (e) {}
const storeLink = () => { try { if (link) localStorage.setItem(KEY + '.sync', JSON.stringify(link)); else localStorage.removeItem(KEY + '.sync'); } catch (e) {} };
const newCode = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
// Three-way merge, entry by entry: whichever side changed since they last agreed wins. If both did, keep the
// better lesson score, the higher mix-up count, the longer answer history, and "missed" for a photo.
const BOTH = { lessons: Math.max, conf: Math.max, ph: Math.min, stats: (a, b) => b.length > a.length ? b : a };
function mergeProgress(base, mine, theirs) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), out = { stats: {}, lessons: {}, conf: {}, ph: {}, checks: {} };
  Object.keys(BOTH).forEach(part => { const B = base[part] || {}, M = mine[part] || {}, T = theirs[part] || {};
    new Set([...Object.keys(T), ...Object.keys(M)]).forEach(k => {
      const v = same(M[k], B[k]) ? T[k] : same(T[k], B[k]) ? M[k] : M[k] == null ? T[k] : T[k] == null ? M[k] : BOTH[part](M[k], T[k]);
      if (v != null) out[part][k] = v;
    }); });
  return out;
}
async function syncOnce() {
  const { code } = link, url = SYNC_URL + code, mustBe = r => { if (!r.ok) throw new Error('sync ' + r.status); return r.json(); };
  for (let tries = 0; tries < 5; tries++) {
    const r = await fetch(url, { cache: 'no-store' });
    const remote = r.status === 404 ? null : await mustBe(r);
    if (!link || link.code !== code) return;            // unlinked while waiting
    const before = JSON.stringify(S), base = JSON.parse(link.base || '{}');
    if (remote && remote.v !== link.v) {
      const theirs = parseSave(remote.save).progress;
      S = before === link.base ? theirs : mergeProgress(base, S, theirs);
      store();
      if (JSON.stringify(S) === JSON.stringify(theirs)) { link = { ...link, v: remote.v, base: JSON.stringify(S) }; return JSON.stringify(S) !== before; }
    } else if (remote && before === link.base) return false;
    const sent = JSON.stringify(S);
    const w = await fetch(`${url}?base=${remote ? remote.v : 0}`, { method: 'PUT', body: exportSave(), keepalive: sent.length < 60000 });
    if (w.status === 409) continue;                      // another device got in first: merge with it and try again
    const { v } = await mustBe(w);
    if (link && link.code === code) link = { ...link, v, base: sent };
    return sent !== before;
  }
  throw new Error('sync: too busy');
}
function sync() {
  clearTimeout(syncTimer); syncTimer = 0;
  if (!link) return Promise.resolve();
  if (syncing) return syncing.then(sync);
  syncing = syncOnce().then(changed => { syncError = false; if (link) link.at = Date.now(); storeLink(); return changed; }, e => { console.warn(e); syncError = true; })
    .then(changed => { syncing = null; showSync(changed); });
  return syncing;
}
function syncSoon() { if (link) { clearTimeout(syncTimer); syncTimer = setTimeout(sync, 5000); } }
addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' || syncTimer) sync(); });
addEventListener('online', sync);
// redraw pages that show progress, never a quiz or a lesson someone is reading
function showSync(changed) {
  const h = location.hash.slice(1) || 'home', el = document.getElementById('syncstate');
  if (changed && ['home', 'drill', 'progress'].includes(h) && !document.getElementById('ch') && !document.querySelector('.summary')) {
    const a = document.activeElement, box = document.getElementById('tbox'), y = scrollY;
    if (box && box.value) return;                        // don't wipe a save someone is pasting in
    const same = !$app.contains(a) ? '' : a.id ? '#' + a.id : a.dataset.deck ? `[data-deck="${a.dataset.deck}"]` : a.name ? `[name="${a.name}"][value="${a.value}"]` : a.matches('a') ? `a[href="${a.getAttribute('href')}"]` : 'h1';
    route(false); if (same) focusOn($app.querySelector(same)); window.scrollTo({ top: y });
  }
  else if (el) el.textContent = syncState();
}
const syncState = () => syncError ? 'Couldn’t reach the sync server. Your progress is safe here, and it will try again.' : link.at ? `Last synced ${new Date(link.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}.` : 'Syncing…';
const syncLink = () => `${location.origin}${location.pathname}#sync-${link.code}`;
const syncSection = () => `<div class="transfer" id="sync"><h2>Sync across devices</h2>${link ? `<p>Sync is on. Scan this with your phone’s camera, or open the link on any other device, to link it.</p>
  <div id="qr"></div><div class="acts"><button class="btn quiet" id="slink">Copy link</button><button class="btn quiet" id="soff">Stop syncing this device</button></div>
  <p class="note">Anyone with the link can see and change your progress, so keep it private. <span id="syncstate" role="status">${syncState()}</span></p>`
  : `<p>Get a private link that keeps your progress the same on every device you open it on. No account needed.</p><div><button class="btn" id="son">Turn on sync</button></div>`}</div>`;
function wireSync() {
  const $ = id => document.getElementById(id);
  if (!link) { $('son').onclick = () => { link = { code: newCode(), v: 0, base: '' }; storeLink(); viewProgress(); sync(); $('sync').scrollIntoView({ block: 'center' }); focusOn($('slink')); }; return; }
  $('slink').onclick = async e => { const b = e.target; try { await navigator.clipboard.writeText(syncLink()); b.textContent = 'Copied'; } catch (x) { prompt('Copy this link:', syncLink()); } };
  $('soff').onclick = () => { link = null; storeLink(); viewProgress(); $('sync').scrollIntoView({ block: 'center' }); focusOn($('son')); };
  const draw = () => { const q = $('qr'); if (!q || !link) return; const c = qrcode(0, 'M'); c.addData(syncLink()); c.make(); q.innerHTML = c.createSvgTag({ cellSize: 4, margin: 16, scalable: true, alt: 'QR code for the sync link' }); };
  if (window.qrcode) draw(); else { const s = document.createElement('script'); s.src = 'qr.js'; s.onload = draw; document.head.append(s); }
}
// Opening a sync link asks first, so nobody's progress is joined to someone else's by a stray click.
function viewJoin(code) {
  const done = () => { history.replaceState(null, '', '#progress'); route(); };
  if (!/^[\w-]{22}$/.test(code)) { $app.innerHTML = '<div class="wrap phead"><h1>That link is incomplete</h1><p>Copy the whole link from the Progress page on your other device, or scan the code there.</p></div>'; return; }
  if (link && link.code === code) return done();
  const has = Object.keys(S.lessons).length || Object.keys(S.ph).length;
  $app.innerHTML = `<div class="wrap phead"><h1>Sync this device?</h1><p>It will share progress with every other device using this link.${has ? ` The progress already here (${describe(S)}) will be combined with it.` : ''}${link ? ' This replaces the sync link this device uses now.' : ''}</p>
  <div class="acts" style="margin-top:24px"><button class="btn" id="join">Sync this device</button><a class="btn quiet" href="#home">Not now</a></div><p class="note" id="jmsg" role="status"></p></div>`;
  document.getElementById('join').onclick = async e => {
    e.target.disabled = true; const old = link; link = { code, v: 0, base: '' };
    await sync();
    if (syncError) { link = old; storeLink(); syncError = false; e.target.disabled = false; focusOn(e.target); document.getElementById('jmsg').textContent = 'Couldn’t reach the sync server. Check your connection and try again.'; return; }
    done();
  };
}

// ---------- labels ----------
const famOf = t => TYPES[t].fam;
const labelOf = (level, t) => level === 'type' ? t : level === 'family' ? famOf(t) : level === 'maker' ? FAMILIES[famOf(t)].maker : FAMILIES[famOf(t)].bin;
const nameOf = (level, l) => level === 'type' ? TYPES[l].name : level === 'family' ? FAMILIES[l].name : level === 'maker' ? l : BINS[l].name;
// what to look for on this particular type, at the level the question was asked
const tellsFor = (level, t) => {
  if (level === 'type') return TYPES[t].tells;
  const f = famOf(t), src = { maker: MAKERTELLS, bin: BINTELLS }[level], own = src && (src[t] || src[f]), sw = TELLSWAPS[t];
  return own || FAMILIES[f].tells.map((x, i) => sw && sw[0] === i ? sw[1] : x);
};
const pairTip = (a, b) => PAIRS[[a, b].sort().join('|')];
const quizzable = t => (BYTYPE[t] || []).filter(p => !p.nq);
const heroOf = t => (BYTYPE[t] || []).find(p => p.hero) || (BYTYPE[t] || [])[0];
const famTypes = f => Object.keys(TYPES).filter(t => TYPES[t].fam === f);
const heroFam = f => heroOf(FAMILIES[f].hero || famTypes(f)[0]);
const credit = p => `<div class="credit">Photo: ${esc(p.by)}, ${esc(p.lic)}, <a href="${esc(p.src)}" target="_blank" rel="noopener">source</a></div>`;
const img = (p, alt, cls) => `<img${cls ? ` class="${cls}"` : ''} src="${esc(p.f)}" width="${p.w}" height="${p.h}" alt="${md(alt).replace(/<[^>]+>/g, '')}" loading="lazy">`;
const lookalikes = t => {
  const out = [];
  Object.keys(PAIRS).forEach(k => { const [a, b] = k.split('|'); if (a === t || b === t) out.push([a === t ? b : a, PAIRS[k]]); });
  const f = famOf(t);
  Object.keys(PAIRS).forEach(k => { const [a, b] = k.split('|'); if ((a === f || b === f) && FAMILIES[a === f ? b : a]) out.push([a === f ? b : a, PAIRS[k]]); });
  return out;
};

// ---------- diagrams ----------
// Blueprint drawings. Geometry comes from drawings.js (centimetres, y down, ground at 0); see tools/drawings.
// Everything is drawn in pale blue; orange marks only the thing being taught.
const typeOfDrawing = t => DRAWINGS.S[t];
const circ = (x, y, r, cls) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
const wheel = ([x, r], hot) => circ(x, -r, r, hot ? 'b-hot' : 'b-tyre') + circ(x, -r, Math.round(r * 0.52), hot ? 'b-hotrim' : 'b-rim') + circ(x, -r, Math.round(r * 0.17), hot ? 'b-hothub' : 'b-hub');
const barHTML = (w, m = 10) => `<div class="bp-bar" style="width:${(m * 100 / w * 100).toFixed(2)}%"><span>${m} m</span></div>`;

// The near wing with its pylons and flap-track fairings; drawn over the body.
const wingPaths = d => (d.vp ? `<path d="${d.vp}" class="b-pylon"/>` : '') + (d.v ? `<path d="${d.v}" class="b-wing"/>` : '') + (d.vo ? `<path d="${d.vo}" class="b-line"/>` : '') + (d.vc ? `<path d="${d.vc}" class="b-can"/>` : '');
// Landing gear, simplified from real legs: a cylinder with a thinner piston sliding out of it, torque links behind,
// a brace, a door, and one beam joining the axles. Heights are above the ground.
const poly = (pts, cls) => `<path d="M${pts.map(([x, h]) => `${Math.round(x)} ${Math.round(-h)}`).join('L')}z" class="${cls}"/>`;
const bar = (x0, h0, x1, h1, w, cls) => { const l = Math.hypot(x1 - x0, h1 - h0), a = (h1 - h0) / l * w / 2, b = (x1 - x0) / l * w / 2;
  return poly([[x0 - a, h0 + b], [x1 - a, h1 + b], [x1 + a, h1 - b], [x0 + a, h0 - b]], cls); };
// The main wheels, sorted into legs: 747 2+2, A380 2+3, A340-500/600 2 + the centre leg. Only the first hangs from the wing.
const mainLegs = d => { const m = d.m, n = m.length, cut = n > 3 ? 2 : n === 3 && m[1][0] - m[0][0] > 1.5 * (m[2][0] - m[1][0]) ? 2 : n; return [m.slice(0, cut), m.slice(cut)].filter(q => q.length); };
// Height of the wing's lower edge at x, or 0 if there is no wing there.
const wingUnder = (d, x) => { let lo = 0;
  (d.v || '').split('M').filter(Boolean).forEach(p => { const n = p.match(/-?\d+(\.\d+)?/g).map(Number), q = [[n[0], n[1]]];
    for (let i = 2; i < n.length - 1; i += 2) q.push([q[q.length - 1][0] + n[i], q[q.length - 1][1] + n[i + 1]]);
    q.forEach(([x0, y0], i) => { const [x1, y1] = q[(i + 1) % q.length]; if ((x0 <= x) !== (x1 <= x)) { const h = -(y0 + (y1 - y0) * (x - x0) / (x1 - x0)); if (!lo || h < lo) lo = h; } }); });
  return lo; };
function gearLeg(ws, top, o = {}) {
  const r = ws[0][1], x = ws.reduce((a, w) => a + w[0], 0) / ws.length, X = x + (o.rake || 0) * (top - r), at = h => x + (X - x) * (h - r) / (top - r);
  const c = o.hot ? 'b-hotleg' : 'b-leg', w = r * (o.nose ? 0.42 : 0.5), mid = Math.max(r * 1.25, r + (top - r) * (o.nose ? 0.42 : 0.36));
  let s = bar(at(mid + (top - mid) * 0.15), mid + (top - mid) * 0.15, X + (o.nose ? 1 : -1) * Math.min((top - mid) * 0.75, r * 2.2), top, r * 0.17, c);   // brace
const kx = at(mid) + w * 1.15, kh = (mid + r) / 2 + r * 0.1;                                  // torque links: a hinged V
  s += bar(at(mid) + w * 0.3, mid + r * 0.12, kx, kh, r * 0.13, c) + bar(kx, kh, x + w * 0.2, r * 1.05, r * 0.13, c);
  s += bar(x, r * 0.9, at(mid), mid, w * 0.6, c) + bar(at(mid), mid, X, top, w, c);
  if (ws.length > 1) s += bar(ws[0][0], r, ws[ws.length - 1][0], r, r * 0.4, c);
  if (o.door) { const b = Math.max(2 * r * 0.96, mid), t = top; if (t - b > r * 0.3) s += poly([[X - r * 0.75, t], [X + r * 0.75, t], [at(b) + r * 0.5, b], [at(b) - r * 0.36, b]], 'b-gdoor'); }
  return s;
}
const noseGear = d => { const belly = d.y[0], [x, r] = d.n[0], gap = belly - r;
  return gearLeg(d.n, belly + 45, { nose: 1, rake: 0.08 }) + (gap > r * 1.8 ? poly([[x + r * 0.1, belly + 40], [x + r * 2.3, belly + 40], [x + r * 2.1, belly - gap * 0.3], [x + r * 0.35, belly - gap * 0.36]], 'b-gdoor') : ''); };
const bodyGear = (d, hot) => mainLegs(d).slice(d.v ? 1 : 0).map(ws => gearLeg(ws, d.y[0] + 45, { hot })).join('');       // comes out of the belly
const wingGear = (d, hot) => { if (!d.v) return ''; const ws = mainLegs(d)[0], x = ws.reduce((a, w) => a + w[0], 0) / ws.length, cap = d.y[0] + (d.y[1] - d.y[0]) * 0.45;
  return gearLeg(ws, Math.min(cap, (wingUnder(d, x) || cap) + 15), { hot, door: 1, rake: -0.04 }); };                     // hangs from the wing, in front of the body
// A side view. o.eng: highlight the engines; o.doors: outline the doors and exits from PROFILES.
function sideView(t, o = {}) {
  const d = typeOfDrawing(t), P = PROFILES[t];
  const highWing = d.p && d.y[0] < 85 && !/^atr/.test(t);           // Dash 8: the legs hang from the nacelles
  let s = noseGear(d) + (highWing ? '' : bodyGear(d));
  s += `<path d="${d.b}" class="b-body"/><path d="${d.l}" class="b-line"/>`;
  let win = '';
  if (d.w) win = `<path d="${d.w.split(';').map(q => { const [x, y] = q.split(',').map(Number); return `M${x} ${y - d.ws[1] / 2}v${d.ws[1]}`; }).join('')}" class="b-win" style="stroke-width:${d.ws[0]}"/>`;
  s += win + `<path d="${d.g}" class="b-glass"/>`;
  let doors = '';
  if (o.doors) {
    const box = (x, [y, w, h], cls) => `<rect x="${Math.round(x * 100 - w / 2)}" y="${Math.round(-y - h / 2)}" width="${w}" height="${h}" rx="${Math.round(w * 0.2)}" class="${cls}"/>`;
    doors = (P.cargo || []).map(x => box(x, [d.dd[0], 127, 150], 'b-cargo')).join('')
      + (P.doors || []).map(x => box(x, (d.dx || {})[x] || d.dd, 'b-door')).join('') + (P.up || []).map(x => box(x, d.du, 'b-door')).join('')
      + (P.ow || []).map(x => box(x, d.do, 'b-door')).join('')
      + (P.plug || []).map(x => box(x, (P.ow || []).length === 1 && Math.abs(x - P.ow[0]) < 1.5 ? d.do : (d.dx || {})[x] || d.dd, 'b-plug')).join('');
  }
  if (!highWing) s += doors;
  s += wingGear(d);
  if (d.h) s += `<path d="${d.h}" class="b-wing"/>`;
  const eng = d.e.map(e => `<path d="${e}" class="${o.eng ? 'b-hot' : 'b-eng'}"/>`).join('');
  if (d.r) s += eng;                                                // rear engines sit inboard of the wingtip, so the wing goes over them
  if (d.v) s += wingPaths(d) + `<g class="b-ghost">${win}</g><g class="b-ghost2">${highWing ? '' : doors}</g>`;   // windows and doors show faintly through the wing
  if (highWing) s += gearLeg(d.m, 260, { rake: 0.06 });
  if (!d.r) s += eng;
  if (d.p) { const [x, y, R] = d.p, c = o.eng ? 'b-hot' : 'b-blade';
    s += `<path d="M${x} ${-y}c-14-40-12-${Math.round(R * 0.7)} 2-${R}c14 ${Math.round(R * 0.3)} 14 ${R - 40}-2 ${R}zM${x} ${-y}c-14 40-12 ${Math.round(R * 0.7)} 2 ${R}c14-${Math.round(R * 0.3)} 14-${R - 40}-2-${R}z" class="${c}"/>`; }
  if (highWing) s += doors;                                         // drawn over the nacelle that would hide them
  return s + d.n.map(w => wheel(w)).join('') + d.m.map(w => wheel(w)).join('');
}
// A front view: drawings.js holds the right half, mirrored here.
function frontView(k, o = {}) {
  const d = DRAWINGS.F[k];
  let h = `<path d="${d.o}" class="b-fill"/><path d="${d.l}" class="b-edge"/>`;
  if (o.eng) h += `<path d="${d.e}" class="b-hot"/><path d="${d.el}" class="b-hotline"/>` + (d.p ? circ(...d.p, 'b-disc') : '');
  else if (d.e) h += `<path d="${d.e}" class="b-eng"/><path d="${d.el}" class="b-line"/>`;
  if (o.tip) h += d.tf ? `<path d="${d.t}" class="b-hotline b-dash"/><path d="${d.tf}z" class="b-hotfill"/><path d="${d.tf}" class="b-hotline"/>` : `<path d="${d.to}" class="b-hotfill"/><path d="${d.t}" class="b-hotline"/>`;
  return `<g>${h}</g><g transform="scale(-1 1)">${h}</g>`;
}
const svg = (vb, label, body, cls = '') => `<svg viewBox="${vb.map(Math.round).join(' ')}" role="img" aria-label="${esc(label)}"${cls ? ` class="${cls}"` : ''}>${body}</svg>`;
const ground = (x0, x1, y = 0) => `<path d="M${Math.round(x0)} ${y}H${Math.round(x1)}" class="b-ground"/>`;

// small icon for lessons without a photo
const thumbSVG = () => { const d = DRAWINGS.S.a320; return `<svg viewBox="-40 -1230 3840 1270" aria-hidden="true"><path d="${d.b}" fill="currentColor"/><path d="${d.v}" fill="currentColor"/>${d.n.concat(d.m).map(([x, r]) => `<circle cx="${x}" cy="${-r}" r="${r}" fill="currentColor"/>`).join('')}</svg>`; };

const BINDRAW = { // engine layout: [side view, front view, what is drawn]
  prop: ['q400', 'prop', 'Dash 8-400'], rear: ['crj900', 'rear', 'CRJ900'], tri: ['md11', 'tri', 'MD-11'],
  quad: ['b747-400', 'quad', '747-400'], narrow: ['a320', 'a320', 'A320'], widetwin: ['a330-300', 'widetwin', 'A330-300'],
};
function binSVG(kind) {
  const [t, f, name] = BINDRAW[kind], S = typeOfDrawing(t), F = DRAWINGS.F[f];
  const W = Math.max(S.L, 2 * F.s) * 1.06, gap = W * 0.055, top = S.y[2] + W * 0.02, fh = F.h + gap;
  return svg([0, -top, W, top + fh + W * 0.025], `${name}, from the side and from the front, engines highlighted`,
    `<g transform="translate(${Math.round((W - S.L) / 2)} 0)">${ground(-W, 2 * W)}${sideView(t, { eng: 1 })}</g><g transform="translate(${Math.round(W / 2)} ${Math.round(fh)})">${ground(-W, W)}${frontView(f, { eng: 1 })}</g>`) + barHTML(W);
}
const binsBlock = () => `<div class="diagram"><h3>Three questions, six engine layouts</h3>
  <ol class="flow"><li><b>Propellers or jets?</b><span>Propellers mean a turboprop, and you’re done.</span></li>
  <li><b>Jets: where are they?</b><span>On the rear fuselage beside the tail: <i>2 on the tail</i>. Under the wing: keep going.</span></li>
  <li><b>How many?</b><span>Three (one in the fin): <i>3 engines</i>. Four: <i>4 engines</i>. Two: judge the body. Slim with two wheels per main leg is one aisle; fat and deep with four- or six-wheel bogies is two.</span></li></ol>
  <div class="dgrid bp-3">${Object.keys(BINS).map(k => `<figure><div class="bp">${binSVG(k)}</div><figcaption><b>${esc(BINS[k].name)}</b>${esc(BINS[k].tip)} <span class="note">Drawn: ${BINDRAW[k][2]}.</span></figcaption></figure>`).join('')}</div>
  <p class="note" style="margin:16px 0 0">Each aircraft fills its panel, so compare sizes with the 10 m bar.</p></div>`;

// ---- landing gear: side view above, the same stretch from below underneath, lined up like a real drawing
const tyres = g => g.t.map(([x, y, l, w]) => `<rect x="${x - l / 2}" y="${y - w / 2}" width="${l}" height="${w}" rx="${Math.round(w * 0.3)}" class="b-solid"/>`).join('');
const axles = g => { // beam and axles joining each leg's tyres
  const legs = {}; g.t.forEach(([x, y]) => { const k = g.t.length === 4 || Math.abs(y) > 80 ? Math.sign(y) * (g.t.some(q => Math.abs(Math.abs(q[1]) - Math.abs(y)) > 200) && Math.abs(y) > 420 ? 2 : 1) : 0; (legs[k] = legs[k] || []).push([x, y]); });
  return Object.values(legs).map(L => { const xs = [...new Set(L.map(q => q[0]))].sort((a, b) => a - b), ys = L.map(q => q[1]), a = Math.min(...ys), b = Math.max(...ys), m = (a + b) / 2;
    return `<path d="${xs.map(x => `M${x} ${a}V${b}`).join('')}${xs.length > 1 ? `M${xs[0]} ${m}H${xs[xs.length - 1]}` : ''}" class="b-axle"/>`; }).join('');
};
const planBody = g => `<path d="${g.o}" class="b-body"/><path d="M${g.xc - 1000} 0H${g.xc + 1000}" class="b-centre"/>`;
let clipN = 0;
const gearSVG = (t, label) => {
  const g = DRAWINGS.G[t], x0 = g.xc - 900, W = 1800, h = 950, sideH = 690, id = 'bpc' + (++clipN), S = typeOfDrawing(t);
  const xs = [...new Set(g.t.map(q => q[0]))], yt = Math.min(...g.t.map(q => q[1]));
  return svg([x0, -sideH, W, sideH + 90 + 2 * h], `${label}: from the side, and from below`,
    `<clipPath id="${id}a"><rect x="${x0}" y="${-sideH}" width="${W}" height="${sideH + 20}"/></clipPath><clipPath id="${id}b"><rect x="${x0}" y="${-h}" width="${W}" height="${2 * h}"/></clipPath>
    <g clip-path="url(#${id}a)">${ground(x0, x0 + W)}<path d="${S.b}" class="b-body"/><path d="${S.l}" class="b-line"/>${bodyGear(S, 1)}${wingGear(S, 1)}${wingPaths(S)}${S.e.map(e => `<path d="${e}" class="b-eng"/>`).join('')}${S.m.map(w => wheel(w, 1)).join('')}</g>
    <g transform="translate(0 ${90 + h})"><g clip-path="url(#${id}b)">${planBody(g)}${axles(g)}${tyres(g)}</g></g><path d="${xs.map(x => `M${x} 12V${90 + h + yt - 30}`).join('')}" class="b-proj"/>`);
};
const legMap = (t, label) => { const g = DRAWINGS.G[t]; return svg([g.xc - 900, -900, 1800, 1800], `${label} main wheels from below`, planBody(g) + axles(g) + tyres(g)); };
const GEARDRAW = { 1: ['a320', 'A320'], 2: ['b787-10', '787-10'], 3: ['b777-300er', '777-300ER'] };
const LEGMAPS = [['a340-300', 'A340-300', '2 legs + a 2-wheel centre leg'], ['md11', 'MD-11', '2 legs + a 2-wheel centre leg'], ['b747-400', '747-400', '4 legs, 4 wheels each'], ['a380', 'A380', '4 legs: 4 + 4 under the wings, 6 + 6 under the body']];
const gearBlock = () => `<div class="diagram"><h3>Main gear: what each leg ends in</h3>
  <p class="note">Top: from the side. Bottom: the same stretch of the aircraft from below, nose to the left. All at one scale; wheels in orange.</p>
  <div class="dgrid bp-3">${GEAR.map(([n, label, who]) => `<figure><div class="bp">${gearSVG(GEARDRAW[n][0], label)}</div><figcaption><b>${esc(label)}</b>${md(who)} <span class="note">Drawn: ${GEARDRAW[n][1]}.</span></figcaption></figure>`).join('')}</div>
  <h3 style="margin-top:36px">Extra legs, from below</h3><div class="dgrid bp-4">${LEGMAPS.map(([t, n, c]) => `<figure><div class="bp">${legMap(t, n)}</div><figcaption><b>${n}</b>${c}</figcaption></figure>`).join('')}</div>
  <p class="note" style="margin:12px 0 0">${md(GEARLEGS)}</p></div>`;

// ---- wingtips: the outer wing at one scale, with the whole aircraft as a key
const TIPDRAW = { plain: '737-300', fence: 'A320', canted: 'A330-300', blended: '737-800', split: '737 MAX 8', curved: 'A350-900', raked: '787-10', folding: '777-9' };
const tipSVG = (k, label) => {
  const W = 720, H = 500;
  if (k === 'raked') {
    const d = DRAWINGS.G.raked, x0 = 3330, y0 = -3090, w = 1480, h = w * H / W;
    const plane = `<path d="${d.o}" class="b-body"/><path d="${d.t}" class="b-hot"/>`;
    return svg([x0, y0, w, h], `${label}, from above`, plane + `<svg x="${x0 + 30}" y="${y0 + 40}" width="${w * 0.36}" height="${w * 0.33}" viewBox="-60 -3080 6960 6160" class="b-key">${plane}</svg>`);
  }
  const d = DRAWINGS.F[k], x0 = d.s + 45 - W, mid = (d.tb[0] + d.tb[1]) / 2, y0 = -mid - H * (k === 'folding' ? 0.64 : 0.5);
  return svg([x0, y0, W, H], `${label}, from the front`, frontView(k, { tip: 1 }) + `<svg x="${x0 + 14}" y="${y0 + 14}" width="${W * 0.5}" height="${W * 0.5 * (d.h + 60) / (2 * d.s + 80)}" viewBox="${-d.s - 40} ${-d.h - 30} ${2 * d.s + 80} ${d.h + 60}" class="b-key">${frontView(k, { tip: 1 })}</svg>`);
};
const TIPS = [['plain', 'Plain tip'], ['fence', 'Wingtip fence'], ['canted', 'Canted winglet'], ['blended', 'Blended winglet / sharklet'], ['split', 'Split winglet'], ['curved', 'Curved tip'], ['raked', 'Raked tip'], ['folding', 'Folding tip']];
const wingtipBlock = () => `<div class="diagram"><h3>Wingtips, seen from the front (raked tip: from above)</h3>
  <p class="note">The outer wing up close, tip in orange; the small drawing shows the whole aircraft. The front views share one scale.</p>
  <div class="dgrid bp-4">${TIPS.map(([k, t]) => `<figure><div class="bp">${tipSVG(k, t)}</div><figcaption><b>${t}</b>${md(WINGTIPS[k])} <span class="note">Drawn: ${TIPDRAW[k]}${k === 'folding' ? ', folded (solid) and extended (dashed)' : ''}.</span></figcaption></figure>`).join('')}</div></div>`;

// ---- side profiles to a common scale
const profilesBlock = b => {
  const ts = b.types.filter(t => PROFILES[t] && typeOfDrawing(t)); if (!ts.length) return '';
  const W = Math.max(...ts.map(t => typeOfDrawing(t).L)) + 120, est = ts.some(t => PROFILES[t].est);
  const rows = ts.map(t => { const P = PROFILES[t], d = typeOfDrawing(t);
    const dn = (P.doors || []).length, on = (P.ow || []).length;
    // the label sits just above its own aircraft, in the empty space ahead of the fin
    const room = (d.y[2] + 40 - Math.max(d.y[1], d.y[3] || 0, d.p ? d.p[1] + d.p[2] : 0)) / W * 100;
    return `<div class="prow" style="--room:${room.toFixed(1)}%;--lw:${(d.L / W * 78).toFixed(0)}%"><div class="ptitle"><a href="#type-${t}"><b>${esc(TYPES[t].name)}</b></a> <span>${P.len.toFixed(1)} m, ${dn} door${dn === 1 ? '' : 's'}${on ? ` + ${on} ${/^dash8/.test(t) ? 'emergency' : 'overwing'} exit${on === 1 ? '' : 's'}` : ''} per side${P.note ? ', ' + esc(P.note) : ''}${P.est ? ', ≈' : ''}</span></div>${svg([-60, -d.y[2] - 40, W, d.y[2] + 70], `${TYPES[t].name} side view`, ground(-60, W) + sideView(t, { doors: 1 }))}</div>`; }).join('');
  return `<div class="diagram"><h3>${esc(b.title || 'Side profiles, drawn to the same scale')}</h3><p class="note">Drawn from the manufacturers’ planning drawings, all at one scale. Doors and exits in orange (tall: doors; short: ${ts.some(t => /^dash8/.test(t)) ? 'emergency' : 'overwing'} exits${ts.some(t => PROFILES[t].plug) ? '; dashed: optional or often-plugged exits' : ''}${ts.some(t => PROFILES[t].cargo) ? '; grey: cargo door' : ''}).${est ? ' ≈: door positions read from photos or a low-resolution drawing.' : ''}${ts.some(t => ['f70', 'f100', 'rj'].includes(t)) ? ' Fokker and Avro RJ outlines are traced from side-on photos.' : ''}</p><div class="bp profiles">${rows}${barHTML(W)}</div></div>`;
};

const compareBlock = b => {
  const fields = b.fields || ['len', 'doors', 'engines', 'wingtip', 'gear'];
  const FN = { len: 'Length', span: 'Wingspan', doors: 'Doors & exits per side', engines: 'Engines', wingtip: 'Wingtips', gear: 'Main gear', nose: 'Nose & windshield', tail: 'Tail', other: 'Also look for' };
  return `<div class="diagram scroll"><h3>${esc(b.title || 'Side by side')}</h3><table class="cmp"><thead><tr><td></td>${b.types.map(t => `<th scope="col"><a href="#type-${t}">${esc(TYPES[t].name)}</a></th>`).join('')}</tr></thead><tbody>${fields.map(f => `<tr><th scope="row">${FN[f] || f}</th>${b.types.map(t => `<td>${md((TYPES[t].spec || {})[f] || '—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
};

const spotBlock = (id, cap) => {
  const p = BYID[id]; if (!p) return '';
  const s = SPOTS[id] || [];
  // A hollow ring marks the exact spot (so the feature stays visible); the numbered badge sits off to one side
  // on a short leader line. x[3] picks the side: n s e w ne nw se sw (default: above, or below near the top edge).
  const DIRS = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0], ne: [.71, -.71], nw: [-.71, -.71], se: [.71, .71], sw: [-.71, .71] };
  const pin = (x, i) => {
    const [dx, dy] = DIRS[x[3] || (x[1] < 15 ? 's' : 'n')], D = 40, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    return `<span class="pin" aria-hidden="true" style="left:${x[0]}%;top:${x[1]}%"><span class="ring"></span><span class="lead" style="width:${D - 9 - 13}px;transform:rotate(${ang}deg) translateX(9px)"></span><span class="badge" style="left:${dx * D}px;top:${dy * D}px">${i + 1}</span></span>`;
  };
  return `<figure><div class="spot">${img(p, cap)}${s.map(pin).join('')}<button class="pintoggle" type="button" onclick="this.parentNode.classList.toggle('nopins');this.textContent=this.parentNode.classList.contains('nopins')?'Show markers':'Hide markers'">Hide markers</button></div>
  <figcaption><b>${md(cap)}</b><ul class="spotkey">${s.map((x, i) => `<li><i>${i + 1}</i>${md(x[2])}</li>`).join('')}</ul></figcaption>${credit(p)}</figure>`;
};

const galleryBlock = b => {
  const items = b.fams ? b.fams.map(f => ({ p: heroFam(f), name: FAMILIES[f].name, tells: FAMILIES[f].tells, href: '#fam-' + f }))
    : b.types.map(t => ({ p: heroOf(t), name: TYPES[t].name, tells: TYPES[t].tells, href: '#type-' + t }));
  return `<div class="gal">${items.filter(x => x.p).map(x => `<figure>${img(x.p, x.name)}<h3><a href="${x.href}">${esc(x.name)}</a></h3><ul>${x.tells.map(t => `<li>${md(t)}</li>`).join('')}</ul>${credit(x.p)}</figure>`).join('')}</div>`;
};

// several photos of one type in different settings
const stripBlock = b => {
  const ps = (b.ids ? b.ids.map(i => BYID[i]) : shuffle(BYTYPE[b.type] || []).slice(0, b.n || 4)).filter(Boolean);
  return `<div><h3 style="margin-bottom:12px">${md(b.title || TYPES[b.type].name + ' in the wild')}</h3><div class="strip">${ps.map(p => `<figure>${img(p, TYPES[p.t].name)}<figcaption class="note">${esc(TYPES[p.t].name)}</figcaption></figure>`).join('')}</div></div>`;
};

// anatomy: the vocabulary used throughout
const anatomyBlock = () => {
  const d = DRAWINGS.S.a320, P = PROFILES.a320, X = m => Math.round(m * 100);
  // [label, point x, point y, text x, text y]
  const L = [['Windshield', 215, -470, 330, -1010], ['Door 1', X(P.doors[0]), -575, 620, -800], ['Overwing exits', X((P.ow[0] + P.ow[1]) / 2), -505, 1300, -1010], ['Wingtip device', 2255, -445, 2060, -800], ['Dorsal fillet', 3000, -622, 2560, -1010], ['Rear door', X(P.doors[1]), -350, 2960, 150], ['Fin', 3420, -1010, 3180, -1180],
    ['Nose', 25, -330, 60, 150], ['Nose gear', d.n[0][0], -30, 560, 290], ['Nacelle', 1290, -90, 1190, 150], ['Main gear', d.m[0][0], -20, 1790, 290], ['Wing root', 1560, -255, 2260, 150], ['Tail cone', 3700, -470, 3560, 150]];
  return `<div class="diagram"><h3>The parts you’ll be looking at</h3><div class="bp bp-wide">${svg([-130, -1290, 4020, 1630], 'Labelled side view of an Airbus A320',
    ground(-130, 3900) + sideView('a320', { doors: 1 }) + L.map(([n, x, y, tx, ty]) => `<path d="M${x} ${y}L${tx} ${ty > 0 ? ty - 105 : ty + 30}" class="b-lead"/>${circ(x, y, 14, 'b-dot')}<text x="${tx}" y="${ty}" text-anchor="middle" class="b-lab">${n}</text>`).join(''))}</div><p class="note" style="margin:10px 0 0">Drawn: Airbus A320 with wingtip fences.</p></div>`;
};

// Lesson photos given by type: a deterministic, non-repeating pick of that type's photos (hero first for pairs).
let usedInLesson = new Set();
const pickOf = (t, preferHero) => {
  const ps = (BYTYPE[t] || []).filter(p => !usedInLesson.has(p.id));
  const pool = preferHero ? [...ps.filter(p => p.hero), ...ps.filter(p => !p.hero)] : [...ps.filter(p => !p.hero && !p.nq), ...ps.filter(p => p.hero || p.nq)];
  const p = pool[0]; if (p) usedInLesson.add(p.id); return p;
};
// in-lesson quick check (retrieval practice, not scored)
let checkN = 0;
const checkBlock = b => {
  const p = b.id ? BYID[b.id] : pickOf(b.t); if (!p) return '';
  const id = 'ck' + (checkN++);
  return `<div class="check" id="${id}" data-ans="${esc(b.ans || p.t)}"><div class="checkgrid"><figure>${img(p, 'Quick check photo')}</figure>
  <div><div class="kicker">Quick check</div><p class="ask">${md(b.q || 'Which is it?')}</p><div class="choices">${b.opts.map(o => `<button data-o="${esc(o)}">${esc(TYPES[o] ? TYPES[o].name : FAMILIES[o] ? FAMILIES[o].name : o)}<span class="key"></span></button>`).join('')}</div>
  <div class="why" hidden><p>${md(b.why)}</p>${credit(p)}</div></div></div></div>`;
};
// colour an answered choice and swap its key hint for a tick or a cross
const mark = (b, ok) => { b.classList.add(ok ? 'right' : 'wrong'); b.querySelector('.key').innerHTML = `<svg viewBox="0 0 16 16" role="img" aria-label="${ok ? 'right answer' : 'your answer, wrong'}"><path d="${ok ? 'M2 8.5l4 4 8-9' : 'M3 3l10 10M13 3L3 13'}"/></svg>`; };
function wireChecks() {
  document.querySelectorAll('.check').forEach(el => el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || el.dataset.done) return;
    el.dataset.done = 1; const ans = el.dataset.ans;
    el.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.dataset.o === ans) mark(x, true); else if (x === b) mark(x, false); });
    const w = el.querySelector('.why'); w.hidden = false;   // the buttons are disabled now, so focus moves to the answer
    w.insertAdjacentHTML('afterbegin', `<div class="verdict ${b.dataset.o === ans ? 'ok' : 'no'}">${b.dataset.o === ans ? 'Right.' : 'Not this time.'}</div>`);
    focusOn(w);
  }));
}

const flowBlock = b => `<div class="diagram"><h3>${esc(b.title)}</h3><ol class="flow">${b.steps.map(([q, a]) => `<li><b>${md(q)}</b><span>${md(a)}</span></li>`).join('')}</ol></div>`;

function block(b) {
  switch (b.k) {
    case 'h': return `<h2 class="sec">${esc(b.t)}</h2>`;
    case 'p': return `<div class="prose">${(Array.isArray(b.t) ? b.t : [b.t]).map(x => `<p>${md(x)}</p>`).join('')}</div>`;
    case 'tells': return `<div class="tells">${b.items.map(([h, t]) => `<div class="tell"><h3>${md(h)}</h3><p>${md(t)}</p></div>`).join('')}</div>`;
    case 'pair': { const a = b.a ? BYID[b.a] : pickOf(b.ta, true), c = b.b ? BYID[b.b] : pickOf(b.tb, true); return `<div class="pair">${[[a, b.ca], [c, b.cb]].map(([p, cap]) => p ? `<figure>${img(p, cap)}<figcaption>${md(cap)}</figcaption>${credit(p)}</figure>` : '').join('')}</div>`; }
    case 'spot': return spotBlock(b.id, b.cap);
    case 'bins': return binsBlock();
    case 'gear': return gearBlock();
    case 'wingtips': return wingtipBlock();
    case 'profiles': return profilesBlock(b);
    case 'compare': return compareBlock(b);
    case 'gallery': return galleryBlock(b);
    case 'strip': return stripBlock(b);
    case 'anatomy': return anatomyBlock();
    case 'check': return checkBlock(b);
    case 'flow': return flowBlock(b);
    case 'note': return `<div class="callout">${md(b.t)}</div>`;
  }
  return '';
}

// ---------- views ----------
const allLessons = STAGES.flatMap(s => s.lessons);
const lessonScore = id => S.lessons[id];
const nextLesson = () => allLessons.find(id => !(lessonScore(id) >= 0.8)) || allLessons[allLessons.length - 1];
const lessonThumb = id => {
  const L = LESSONS[id]; if (L.thumb) return BYID[L.thumb];
  const b = L.blocks.find(x => ['spot', 'pair', 'gallery', 'check'].includes(x.k));
  if (!b) return null;
  if (b.k === 'spot' || b.k === 'check') return b.id ? BYID[b.id] : heroOf(b.t); if (b.k === 'pair') return b.a ? BYID[b.a] : heroOf(b.ta);
  return b.fams ? heroFam(b.fams[0]) : heroOf(b.types[0]);
};

const lessonStatus = id => { const sc = lessonScore(id); return sc == null ? '' : !LESSONS[id].quiz ? '<span class="st ok">Read</span>' : `<span class="st${sc >= 0.8 ? ' ok' : ''}">${sc >= 0.8 ? 'Passed' : 'Best'} ${Math.round(sc * 100)}%</span>`; };
function viewHome() {
  const nx = nextLesson(), done = allLessons.filter(id => lessonScore(id) >= 0.8).length;
  const heroP = BYID[HOME_HERO] || PHOTOS[0];
  const how = `<section class="wrap" style="padding-top:44px"><h2>How the course works</h2><dl class="how">${HOW.map(([h, t]) => `<div><dt>${esc(h)}</dt><dd>${md(t)}</dd></div>`).join('')}</dl></section>`;
  $app.innerHTML = `<section class="hero"><div class="say"><h1>Learn to name any airliner at a glance</h1>
    <p>Short illustrated lessons show you where to look. Quizzes drawn from ${PHOTOS.length.toLocaleString()} photos make it stick.</p>
    <div class="acts"><a class="btn" href="#${LESSONS[nx].blocks.length ? 'lesson' : 'quiz'}-${nx}">${done ? 'Continue' : 'Start the course'}</a><a class="btn quiet" href="#drill">Drill</a></div>
    <div class="track27" aria-hidden="true">${STAGES.map(s => `<span style="--n:${s.lessons.length}">${s.lessons.map(id => `<i${lessonScore(id) >= 0.8 ? ' class="on"' : ''}></i>`).join('')}</span>`).join('')}</div>
    <div class="cap">${done} of ${allLessons.length} lessons passed${done < allLessons.length ? `. Next: ${esc(LESSONS[nx].title)}` : ''}</div></div>
    ${img(heroP, TYPES[heroP.t].name)}</section>
  ${done ? '' : how}<div class="wrap">
  ${STAGES.map((s, si) => `<section class="stage"><div><h2>Stage ${si + 1}: ${esc(s.name)}</h2>${s.blurb ? `<p>${md(s.blurb)}</p>` : ''}</div><ul class="rows">${s.lessons.map(id => {
    const L = LESSONS[id], t = lessonThumb(id), read = L.blocks.length;
    return `<li class="row">${t ? `<img class="thumb" src="${esc(t.f)}" alt="" loading="lazy">` : `<div class="thumb ico">${thumbSVG()}</div>`}<div><h3><a href="#${read ? 'lesson' : 'quiz'}-${id}">${esc(L.title)}</a></h3>
    <div class="note">${esc(L.time)}, ${L.quiz ? L.quiz.n + ' questions' + (L.quiz.covers ? ' on ' + esc(L.quiz.covers.split(':')[0]) : '') : 'no quiz'}</div></div>${lessonStatus(id) || '<span></span>'}<div class="go2">${read ? `<a class="btn" href="#lesson-${id}" aria-label="Lesson: ${esc(L.title)}">Lesson</a>` : ''}${L.quiz ? `<a class="btn${read ? ' quiet' : ''} q" href="#quiz-${id}" aria-label="Quiz: ${esc(L.quiz.title || L.title)}">Quiz</a>` : ''}</div></li>`;
  }).join('')}</ul></section>`).join('')}</div>${done ? how : ''}`;
}

function viewLesson(id) {
  const L = LESSONS[id]; if (!L) return viewHome();
  checkN = 0; usedInLesson = new Set(L.blocks.flatMap(b => [b.k === 'spot' || b.k === 'check' ? b.id : null, b.a, b.b]).filter(Boolean));  // pinned photos are never reused by strips
  const idx = allLessons.indexOf(id), prev = allLessons[idx - 1], next = allLessons[idx + 1];
  $app.innerHTML = `<div class="wrap phead"><div class="crumb">Stage ${STAGES.findIndex(s => s.lessons.includes(id)) + 1}: ${esc(STAGES.find(s => s.lessons.includes(id)).name)}, ${esc(L.time)}</div><h1>${esc(L.title)}</h1><p>${md(L.intro)}</p></div>
  <div class="wrap lbody">${L.blocks.map(block).join('')}
  ${L.takeaways ? `<h2 class="sec">To remember</h2><ul class="take">${L.takeaways.map(x => `<li>${md(x)}</li>`).join('')}</ul>` : ''}
  ${L.quiz ? `<div class="cta"><div>${L.quiz.covers ? `<b>${esc(L.quiz.title)}</b> ${L.quiz.n} photos covering ${esc(L.quiz.covers)}.` : `${L.quiz.n} photos drawn from this lesson.`} Score 80% to pass.</div><a class="btn" href="#quiz-${id}">Start the quiz</a></div>`
  : `<div class="cta"><div>No quiz for this one. ${L.note ? md(L.note) : 'It sets up the vocabulary; every quiz after it uses it.'}</div><a class="btn" id="markread" href="#lesson-${next}">Next lesson</a></div>`}
  <div class="pn">${prev ? `<a href="#lesson-${prev}">Previous: ${esc(LESSONS[prev].title)}</a>` : '<span></span>'}${next && L.quiz ? `<a href="#lesson-${next}">Next: ${esc(LESSONS[next].title)}</a>` : ''}</div></div>`;
  for (const el of $app.querySelectorAll('h2, h3')) { if (el.matches('h2')) break; el.setAttribute('aria-level', 2); }   // small headings before the first big one
  wireChecks();
  const mr = document.getElementById('markread'); if (mr) mr.addEventListener('click', () => { S.lessons[id] = 1; save(); });
}

// ---------- field guide ----------
function viewGuide() {
  const groups = {};
  Object.keys(FAMILIES).forEach(f => { const m = FAMILIES[f].maker; (groups[m] = groups[m] || []).push(f); });
  $app.innerHTML = `<div class="wrap phead"><h1>Field guide</h1><p>Every family and type in the course: what to look for, the numbers, door layouts, look-alikes and every photo. Use it to study, or to settle an argument at the window.</p></div>
  <div class="wrap panel">${Object.entries(groups).map(([m, fs]) => `<section><h2 class="sec">${esc(m)}</h2><div class="gal guide">${fs.map(f => { const p = heroFam(f); return `<a class="gcard" href="#fam-${f}">${p ? img(p, '') : ''}<h3>${esc(FAMILIES[f].name)}</h3><span class="note">${famTypes(f).map(t => esc(TYPES[t].name)).join(', ')}</span></a>`; }).join('')}</div></section>`).join('')}</div>`;
}
function viewFamily(f) {
  const F = FAMILIES[f]; if (!F) return viewGuide();
  const ts = famTypes(f);
  const la = Object.keys(PAIRS).filter(k => k.split('|').includes(f)).map(k => { const o = k.split('|').find(x => x !== f); return FAMILIES[o] ? [o, PAIRS[k]] : null; }).filter(Boolean);
  $app.innerHTML = `<div class="wrap phead"><div class="crumb"><a href="#guide">Field guide</a></div><h1>${esc(F.name)}</h1><p>${md(F.about || '')}</p></div>
  <div class="wrap lbody">
  <div class="tgrid"><div>${heroFam(f) ? `<figure>${img(heroFam(f), F.name)}${credit(heroFam(f))}</figure>` : ''}</div><div><h2 class="sec">Where to look</h2><ul class="take">${F.tells.map(t => `<li>${md(t)}</li>`).join('')}</ul></div></div>
  ${ts.length > 1 ? profilesBlock({ types: ts, title: 'The family, to scale' }) : profilesBlock({ types: ts, title: 'Side profile' })}
  ${ts.length > 1 ? compareBlock({ types: ts, title: 'Telling the variants apart' }) : ''}
  <div><h2 class="sec">${ts.length > 1 ? 'Types' : 'Type'}</h2><div class="gal guide">${ts.map(t => { const p = heroOf(t); return `<a class="gcard" href="#type-${t}">${p ? img(p, '') : ''}<h3>${esc(TYPES[t].name)}</h3><span class="note">${md(TYPES[t].tells[0])}</span></a>`; }).join('')}</div></div>
  ${la.length ? `<div><h2 class="sec">Commonly confused with</h2><div class="tells">${la.map(([o, tip]) => `<div class="tell"><h3><a href="#fam-${o}">${esc(FAMILIES[o].name)}</a></h3><p>${md(tip)}</p></div>`).join('')}</div></div>` : ''}
  </div>`;
}
function viewType(t) {
  const T = TYPES[t]; if (!T) return viewGuide();
  const sp = T.spec || {}, ps = BYTYPE[t] || [];
  const FN = { len: 'Length', span: 'Wingspan', doors: 'Doors & exits per side', engines: 'Engines', wingtip: 'Wingtips', gear: 'Main gear', nose: 'Nose & windshield', tail: 'Tail', other: 'Also look for', status: 'In service' };
  const la = lookalikes(t);
  $app.innerHTML = `<div class="wrap phead"><div class="crumb"><a href="#guide">Field guide</a> / <a href="#fam-${T.fam}">${esc(FAMILIES[T.fam].name)}</a></div><h1>${esc(T.name)}</h1>${T.about ? `<p>${md(T.about)}</p>` : ''}</div>
  <div class="wrap lbody">
  <div class="tgrid"><div>${heroOf(t) ? `<figure>${img(heroOf(t), T.name)}${credit(heroOf(t))}</figure>` : ''}</div>
  <div><h2 class="sec">Where to look</h2><ul class="take">${T.tells.map(x => `<li>${md(x)}</li>`).join('')}</ul>
  <table class="spec">${Object.keys(FN).filter(k => sp[k]).map(k => `<tr><th scope="row">${FN[k]}</th><td>${md(sp[k])}</td></tr>`).join('')}</table></div></div>
  ${profilesBlock({ types: [t], title: 'Side profile' })}
  ${la.length ? `<div><h2 class="sec">Don’t confuse it with</h2><div class="tells">${la.map(([o, tip]) => `<div class="tell"><h3><a href="#${TYPES[o] ? 'type' : 'fam'}-${o}">${esc(TYPES[o] ? TYPES[o].name : FAMILIES[o].name)}</a></h3><p>${md(tip)}</p></div>`).join('')}</div></div>` : ''}
  <div><h2 class="sec">All ${ps.length} photos</h2><div class="strip all">${ps.map(p => `<figure>${img(p, T.name)}${credit(p)}</figure>`).join('')}</div></div>
  <div class="cta"><div>A short drill on ${esc(T.name)} and its look-alikes.</div><button class="btn" id="practise">Drill the ${esc(T.name)}</button></div>
  </div>`;
  document.getElementById('practise').onclick = () => {
    const pool = [...new Set([t, ...la.map(x => x[0]).filter(o => TYPES[o]), ...famTypes(T.fam)])].filter(x => quizzable(x).length);
    startQuiz({ level: 'type', pool, n: 12, title: T.name + ' and look-alikes', back: '#type-' + t, backName: T.name, focus: t });
  };
}

// ---------- quiz engine ----------
let Q = null;
function poolLabels(level, pool) {
  if (pool === 'all') {
    if (level === 'type') return Object.keys(TYPES).filter(t => quizzable(t).length);
    if (level === 'family') return Object.keys(FAMILIES);
    if (level === 'bin') return Object.keys(BINS);
  }
  if (level === 'maker') return [...new Set(pool.map(f => FAMILIES[f].maker))];
  if (level === 'bin') return Object.keys(BINS);
  return pool;
}
function poolPhotos(level, pool, photoIds) {
  if (photoIds) return photoIds.map(i => BYID[i]).filter(Boolean);
  const ok = p => !p.nq && !(level === 'bin' && p.nb) && (pool === 'all' || (level === 'type' ? pool.includes(p.t) : pool.includes(famOf(p.t))));
  return PHOTOS.filter(ok);
}
// A mixed quiz (cfg.mix: pools by level) sets the level per photo: the finest one whose pool covers that plane.
const LEVELS = ['type', 'family', 'maker', 'bin'];   // finest first
const levelIn = (mix, p) => LEVELS.find(l => mix[l] && !(l === 'bin' && p.nb) && (mix[l] === 'all' || mix[l].includes(l === 'type' ? p.t : famOf(p.t))));
function startQuiz(cfg) {
  const { mix } = cfg;
  const photos = !mix ? poolPhotos(cfg.level, cfg.pool, cfg.photoIds) : cfg.photoIds ? poolPhotos(null, null, cfg.photoIds) : PHOTOS.filter(p => !p.nq && levelIn(mix, p));
  Q = { ...cfg, labels: mix ? [] : poolLabels(cfg.level, cfg.pool), photos, levels: mix && new Map(photos.map(p => [p.id, levelIn(mix, p)])), i: 0, right: 0, misses: [], used: new Set(), cur: null };
  if (cfg.photoIds) Q.n = Math.min(Q.n, Q.photos.length);
  if (!Q.photos.length) { $app.innerHTML = '<div class="wrap msg">Nothing to quiz on here yet.</div>'; return; }
  nextQ();
}
const levelFor = p => Q.levels ? Q.levels.get(p.id) : Q.level;
function weight(key) {   // key is 'level:label', as in S.stats
  const i = key.indexOf(':'), level = key.slice(0, i), label = key.slice(i + 1);
  const a = acc(level, label), n = (S.stats[key] || []).length;
  return 1 + (a == null ? 1.5 : 3 * (1 - a)) + (n < 3 ? 1 : 0) + (Q.focus === label ? 3 : 0);
}
function photoWeight(p) { const h = S.ph[p.id]; return h == null ? 1.5 : h === 0 ? 4 : 1; }
function wpick(items, wf) { const ws = items.map(wf); let r = Math.random() * ws.reduce((a, b) => a + b, 0); for (let k = 0; k < items.length; k++) { r -= ws[k]; if (r <= 0) return items[k]; } return items[items.length - 1]; }
function nextQ() {
  if (Q.i >= Q.n) return viewSummary();
  let photo;
  if (Q.photoIds) photo = Q.photos[Q.i];
  else {
    const byLabel = {};
    Q.photos.forEach(p => { const lv = levelFor(p), k = lv + ':' + labelOf(lv, p.t); (byLabel[k] = byLabel[k] || []).push(p); });
    const ls = Object.keys(byLabel);
    let key = wpick(ls, weight);
    if (Q.cur && key === Q.level + ':' + Q.cur.label && ls.length > 1 && Math.random() < 0.6) key = pick(ls.filter(l => l !== key));
    let cands = byLabel[key].filter(p => !Q.used.has(p.id)); if (!cands.length) cands = byLabel[key];
    photo = wpick(cands, photoWeight);
  }
  Q.used.add(photo.id);
  if (Q.mix) { Q.level = levelFor(photo); Q.labels = poolLabels(Q.level, Q.mix[Q.level]); }
  const label = labelOf(Q.level, photo.t);
  let opts;
  if (Q.all || Q.labels.length <= 5 || Q.level === 'maker' || Q.level === 'bin') opts = Q.labels.slice();
  else {
    const others = Q.labels.filter(l => l !== label);
    const conf = shuffle(others.filter(l => pairTip(l, label) || (Q.level === 'type' && famOf(l) === famOf(label))));
    const rest = shuffle(others.filter(l => !conf.includes(l)));
    opts = [label, ...conf.slice(0, 3), ...rest].slice(0, 4);
  }
  if (!opts.includes(label)) opts[0] = label;
  // answers always appear in catalogue order, so a name keeps its place from one question to the next
  const order = { type: Object.keys(TYPES), family: Object.keys(FAMILIES), maker: [...new Set(Object.values(FAMILIES).map(f => f.maker))], bin: Object.keys(BINS) }[Q.level];
  opts.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  Q.cur = { label, photo, opts, answered: false };
  renderQ();
}
function renderQ() {
  const c = Q.cur, many = c.opts.length > 6;
  const ask = { type: 'Which type is this?', family: 'Which family is this?', maker: 'Who built it?', bin: 'Which engine layout?' }[Q.level];
  $app.innerHTML = `<div class="wrap quiz"><div class="qbar"><a href="${Q.back}">Back to ${esc(Q.backName)}</a><b>${esc(Q.title)}</b><span>${Q.i + 1} of ${Q.n}</span><span class="note">${Q.right} right</span><div class="prog"><i style="width:${Q.i / Q.n * 100}%"></i></div></div>
  <div class="qgrid"><div><div class="qphoto">${img(c.photo, 'Mystery airliner')}</div><div id="cred"></div></div>
  <div><h1 class="ask" id="ask">${ask}</h1><div class="choices ${many ? 'many' : ''}" id="ch" role="group" aria-labelledby="ask">${c.opts.map((o, i) => `<button data-o="${esc(o)}"><span>${esc(nameOf(Q.level, o))}</span><span class="key" aria-hidden="true">${c.opts.length <= 9 ? i + 1 : ''}</span></button>`).join('')}</div><div id="fb"></div></div></div><div id="cmp"></div></div>`;
  document.getElementById('ch').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !c.answered) answer(b.dataset.o); });
  focusOn(document.getElementById('ask'));               // Tab goes straight to the choices
}
function answer(o) {
  const c = Q.cur; c.answered = true; const ok = o === c.label;
  if (ok) Q.right++; else { Q.misses.push({ photo: c.photo, said: o, label: c.label, level: Q.level }); const k = [c.label, o].sort().join('|'); S.conf[Q.level + ':' + k] = (S.conf[Q.level + ':' + k] || 0) + 1; }
  rec(Q.level, c.label, ok); S.ph[c.photo.id] = ok ? 1 : 0; save();
  document.querySelectorAll('#ch button').forEach(b => { b.disabled = true; const k = b.querySelector('.key'); if (b.dataset.o === c.label || b.dataset.o === o) { k.removeAttribute('aria-hidden'); mark(b, b.dataset.o === c.label); } });
  const t = c.photo.t, fam = famOf(t);
  const tells = tellsFor(Q.level, t);
  let vs = '', cmp = '';
  if (!ok) {
    const tip = Q.level === 'type' ? (pairTip(o, c.label) || (famOf(o) !== fam ? pairTip(famOf(o), fam) : '')) : Q.level === 'family' ? pairTip(o, c.label) : '';
    vs = tip ? `<div class="vs"><b>${esc(nameOf(Q.level, c.label))} vs ${esc(nameOf(Q.level, o))}:</b> ${md(tip)}</div>` : '';
    // show what the wrong answer actually looks like
    const other = Q.level === 'type' ? heroOf(o) : Q.level === 'family' ? heroFam(o) : null;
    const oTells = other && tellsFor(Q.level, other.t);
    if (other && other.id !== c.photo.id) cmp = `<div class="cmpbox"><h2>Compare the two</h2><div class="pair"><figure>${img(c.photo, '')}<figcaption><b>This photo: ${esc(nameOf(Q.level, c.label))}</b></figcaption></figure><figure>${img(other, '')}<figcaption><b>${esc(nameOf(Q.level, o))}</b>${oTells ? `<ul>${oTells.slice(0, 3).map(x => `<li>${md(x)}</li>`).join('')}</ul>` : ''}</figcaption></figure></div></div>`;
  }
  document.getElementById('fb').innerHTML = `<div class="fb"><div class="top"><div class="verdict ${ok ? 'ok' : 'no'}" id="verdict">${ok ? 'Correct' : 'Not quite'}</div><button class="btn" id="nx" aria-describedby="verdict">${Q.i + 1 >= Q.n ? 'See results' : 'Next'} <kbd aria-hidden="true">Enter</kbd></button></div>
  <h2><a href="#type-${t}" target="_blank">${esc(TYPES[t].name)}</a></h2>${FAMILIES[fam].name === TYPES[t].name ? '' : `<div class="note">${esc(FAMILIES[fam].name)}</div>`}
  <b>Where to look</b><ul>${tells.map(x => `<li>${md(x)}</li>`).join('')}</ul>${vs}</div>`;
  document.getElementById('cmp').innerHTML = cmp;
  document.getElementById('cred').innerHTML = credit(c.photo);
  document.getElementById('nx').addEventListener('click', advance);
  document.getElementById('nx').focus({ preventScroll: true });
}
const advance = () => { Q.i++; nextQ(); window.scrollTo({ top: 0 }); };
function viewSummary() {
  const pct = Q.right / Q.n;
  if (Q.lesson) { S.lessons[Q.lesson] = Math.max(S.lessons[Q.lesson] || 0, pct); save(); }
  const idx = Q.lesson ? allLessons.indexOf(Q.lesson) : -1, nx = idx >= 0 ? allLessons[idx + 1] : null, toNext = nx && pct >= 0.8;
  $app.innerHTML = `<div class="wrap panel summary"><div><h1>${Math.round(pct * 100)}%</h1><p>${Q.right} of ${Q.n} right. ${pct >= 0.8 ? (Q.lesson ? 'Lesson passed.' : '') : Q.lesson ? 'You need 80% to pass. The ones you missed will come up more often.' : 'The ones you missed will come up more often.'}</p>
  <div class="acts">${toNext ? `<a class="btn" href="#${LESSONS[nx].blocks.length ? 'lesson' : 'quiz'}-${nx}">Next: ${esc(LESSONS[nx].title)}</a>` : ''}<button class="btn${toNext ? ' quiet' : ''}" id="again">Go again</button>${Q.misses.length ? '<button class="btn quiet" id="miss">Retry the ones you missed</button>' : ''}<a class="btn quiet" href="${Q.back}">Back to ${esc(Q.backName)}</a></div></div>
  ${Q.misses.length ? `<div><h2 class="sec">What you missed</h2><div class="misses">${Q.misses.map(m => `<figure>${img(m.photo, '')}<figcaption><b><a href="#type-${m.photo.t}">${esc(TYPES[m.photo.t].name)}</a></b><br><span class="note">You said ${esc(nameOf(m.level, m.said))}</span></figcaption></figure>`).join('')}</div></div>` : ''}</div>`;
  focusOn($app.querySelector('h1'));
  const cfg = { level: Q.level, pool: Q.pool, mix: Q.mix, n: Q.n, title: Q.title, back: Q.back, backName: Q.backName, lesson: Q.lesson, all: Q.all, focus: Q.focus };
  document.getElementById('again').onclick = () => startQuiz(cfg);
  const m = document.getElementById('miss');
  if (m) m.onclick = () => startQuiz({ ...cfg, photoIds: shuffle(Q.misses.map(x => x.photo.id)), n: Q.misses.length, lesson: null, title: 'Retry your misses' });
}

// ---------- drill ----------
// [key, name, quiz config]. Shown as a list; choosing one starts it.
const DECKS = () => [
  ['passed', 'All lessons I’ve passed', { pool: 'passed' }],
  ['review', 'Photos I got wrong', { level: 'type', pool: 'review' }],
  ['weak-type', 'My weakest types', { level: 'type', pool: 'weak' }],
  ['fam-all', 'Every family', { level: 'family', pool: 'all' }],
  ['type-all', 'Every type', { level: 'type', pool: 'all' }],
  ['maker', LESSONS.maker2.quiz.title, LESSONS.maker2.quiz],
  ['bins', 'Engine layout', LESSONS.shape.quiz],
  ...allLessons.filter(id => LESSONS[id].quiz && !['shape', 'maker2', 'famexam', 'final'].includes(id)).map(id => ['l-' + id, LESSONS[id].title, LESSONS[id].quiz]),
];
const passedQuizzes = () => allLessons.filter(id => LESSONS[id].quiz && lessonScore(id) >= 0.8);
// Everything the passed lessons quiz on, as one pool per level.
function passedMix() {
  const mix = {};
  passedQuizzes().forEach(id => { const { level, pool } = LESSONS[id].quiz; mix[level] = pool === 'all' || mix[level] === 'all' ? 'all' : [...new Set([...(mix[level] || []), ...pool])]; });
  return mix;
}
function weakTypes() {
  const scored = Object.keys(TYPES).map(t => [t, acc('type', t)]);
  const seen = scored.filter(x => x[1] != null).sort((a, b) => a[1] - b[1]).slice(0, 8).map(x => x[0]);
  return seen.length >= 4 ? seen : Object.keys(TYPES).filter(t => quizzable(t).length);
}
let drillPrefs = { n: '20', mode: '4' };
try { Object.assign(drillPrefs, JSON.parse(localStorage.getItem(KEY + '.drill') || '{}')); } catch (e) {}
const missedPhotos = () => Object.keys(S.ph).filter(i => S.ph[i] === 0 && BYID[i] && !BYID[i].nq);
function viewDrill() {
  const decks = Object.fromEntries(DECKS().map(d => [d[0], d])), missed = missedPhotos().length, passed = passedQuizzes().length;
  const seen = Object.keys(TYPES).filter(t => acc('type', t) != null).length;
  const seg = (name, legend, opts, note) => `<fieldset><legend>${legend}</legend><div class="seg">${opts.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}"${drillPrefs[name] === v ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>${note ? `<p class="note">${note}</p>` : ''}</fieldset>`;
  const deck = (k, note, off, side) => `<button class="deck" type="button" data-deck="${k}"${off ? ' disabled' : ''}><span><b>${esc(decks[k][1])}</b>${note ? `<span class="note">${note}</span>` : ''}</span><span class="end">${side || ''}${off ? '' : '<span class="go">Start</span>'}</span></button>`;
  const s = n => n === 1 ? '' : 's';
  $app.innerHTML = `<div class="wrap phead"><h1>Drill</h1><p>Pick a deck to start. Types you miss come up more often.</p></div>
  <div class="wrap panel"><div class="sets">
  ${seg('n', 'Questions', ['10', '20', '40', '80'].map(x => [x, x]))}
  ${seg('mode', 'Answers to choose from', [['4', 'Four look-alikes'], ['all', 'The whole deck']], 'The whole deck is harder, because there are more names to rule out.')}</div>
  <div class="decks"><section><h2>From your progress</h2><div class="list">
  ${deck('passed', passed ? `Mixes ${passed} lesson${s(passed)} and asks for the most exact answer you’ve been taught.` : 'Opens when you pass a lesson’s quiz with 80%.', !passed)}
  ${deck('review', missed ? `${missed} photo${s(missed)}. Each one stays until you get it right.` : 'Empty. Photos you miss will collect here.', !missed)}
  ${deck('weak-type', seen >= 4 ? 'The types you get wrong most.' : 'Answer questions on four or more types to fill this.', seen < 4)}</div></section>
  <section><h2>Everything</h2><div class="list">
  ${deck('fam-all', `${Object.keys(FAMILIES).length} families, from the ATR to the A380`)}${deck('type-all', `${Object.keys(TYPES).length} types, down to the exact variant`)}${deck('maker', 'Noses, cockpit windows, wingtips and engines')}${deck('bins', 'How many engines, and where')}</div></section></div>
  <section><h2 class="sec">By lesson</h2><div class="decks bylesson">${STAGES.map(st => [st, st.lessons.filter(id => decks['l-' + id])]).filter(x => x[1].length).map(([st, ids]) => `<section><h3>${esc(st.name)}</h3><div class="list">${ids.map(id => deck('l-' + id, '', false, lessonStatus(id))).join('')}</div></section>`).join('')}</div></section></div>`;
  $app.querySelectorAll('.seg input').forEach(i => i.addEventListener('change', () => { drillPrefs[i.name] = i.value; try { localStorage.setItem(KEY + '.drill', JSON.stringify(drillPrefs)); } catch (e) {} }));
  $app.querySelectorAll('.deck').forEach(b => b.addEventListener('click', () => { startDeck(decks[b.dataset.deck]); window.scrollTo({ top: 0 }); }));
}
function startDeck([, title, quiz]) {
  const cfg = { title, n: +drillPrefs.n, all: drillPrefs.mode === 'all', back: '#drill', backName: 'drills' };
  if (quiz.pool === 'passed') return startQuiz({ ...cfg, mix: passedMix() });
  if (quiz.pool === 'review') {
    const missed = missedPhotos(), ts = [...new Set(missed.map(i => BYID[i].t))];
    const extra = ts.flatMap(t => lookalikes(t).map(x => x[0]).filter(o => TYPES[o]));
    return startQuiz({ ...cfg, level: 'type', pool: [...new Set([...ts, ...extra])].filter(x => quizzable(x).length), photoIds: shuffle(missed), n: Math.min(cfg.n, missed.length) });
  }
  startQuiz({ ...cfg, level: quiz.level, pool: quiz.pool === 'weak' ? weakTypes() : quiz.pool });
}

// ---------- progress ----------
// practised items get a bar; the rest are just listed
function bars(level, keys) {
  const link = k => { const href = level === 'type' ? `#type-${k}` : level === 'family' ? `#fam-${k}` : null, n = esc(nameOf(level, k)); return href ? `<a href="${href}">${n}</a>` : n; };
  const seen = keys.filter(k => acc(level, k) != null), rest = keys.filter(k => acc(level, k) == null);
  return (seen.length ? `<div class="bars">${seen.map(k => { const a = acc(level, k), h = S.stats[level + ':' + k];
    return `<div class="barrow"><span>${link(k)}</span><span class="track"><i class="${a >= 0.8 ? 'ok' : ''}" style="width:${Math.max(2, a * 100)}%"></i></span><span class="n">${h.reduce((x, y) => x + y, 0)} of ${h.length}</span></div>`; }).join('')}</div>` : '')
    + (rest.length ? `<p class="note unseen">${seen.length ? 'Not quizzed yet' : 'None quizzed yet'}: ${rest.map(link).join(', ')}</p>` : '');
}
const describe = P => { const l = Object.keys(P.lessons).length, p = Object.keys(P.ph).length; return `${l} lesson${l === 1 ? '' : 's'} and ${p} photo${p === 1 ? '' : 's'}`; };
function setupTransfer(undo) {
  const $ = id => document.getElementById(id), msg = $('tmsg'), box = $('tbox'), file = $('tfile');
  const ask = (text, label, fn) => { msg.textContent = text + ' '; const b = document.createElement('button'); b.className = 'btn quiet'; b.textContent = label; b.onclick = fn; msg.append(b); };
  const apply = (P, prev) => { S = P; save(); viewProgress({ prev }); };
  const load = text => {
    let d; try { d = parseSave(text); } catch (e) { msg.textContent = e.message; return; }
    const prev = S, go = () => apply(d.progress, prev);
    if (!Object.keys(S.lessons).length && !Object.keys(S.ph).length) return go();
    const when = isNaN(d.saved) ? '' : ` from ${d.saved.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`;
    ask(`This save${when} covers ${describe(d.progress)}. It will replace the progress here, which covers ${describe(S)}.`, 'Replace progress', go);
  };
  $('tdown').onclick = () => {
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([exportSave()], { type: 'application/json' })), d = new Date(), z = n => String(n).padStart(2, '0');
    a.href = url; a.download = `airliner-progress-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.json`;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  $('tcopy').onclick = async () => {
    const text = exportSave();
    try { await navigator.clipboard.writeText(text); msg.textContent = 'Copied. Paste it into the box on your other device.'; }
    catch (e) { box.value = text; box.focus(); box.select(); msg.textContent = 'Couldn’t copy automatically. The save is selected in the box, so copy it from there.'; }
  };
  $('topen').onclick = () => file.click();
  file.onchange = async () => { const f = file.files[0]; file.value = ''; if (!f) return; let t; try { t = await f.text(); } catch (e) { msg.textContent = 'Couldn’t read that file.'; return; } load(t); };
  $('tload').onclick = () => { if (box.value.trim()) load(box.value); else { msg.textContent = 'Paste a save into the box first.'; box.focus(); } };
  if (undo) { ask(`Loaded: ${describe(S)}.`, 'Undo', () => { apply(undo.prev); const m = document.getElementById('tmsg'); m.textContent = 'Undone. Your earlier progress is back.'; focusOn(m); }); focusOn(msg.querySelector('button')); msg.scrollIntoView({ block: 'center' }); }
}
function viewProgress(undo) {
  const conf = Object.entries(S.conf).sort((a, b) => b[1] - a[1]).slice(0, 10);
  $app.innerHTML = `<div class="wrap phead"><h1>Progress</h1><p>${allLessons.filter(id => lessonScore(id) >= 0.8).length} of ${allLessons.length} lessons passed, ${Object.keys(S.ph).length.toLocaleString()} of ${PHOTOS.length.toLocaleString()} photos seen. Bars count your last 10 answers for each; green is 80% or better.</p></div>
  <div class="wrap panel">${conf.length ? `<div><h2>Your most common mix-ups</h2><ul class="mix">${conf.map(([k, v]) => { const [lvl, pair] = k.split(':'); const [a, b] = pair.split('|');
    return `<li><b>${esc(nameOf(lvl, a))} and ${esc(nameOf(lvl, b))}</b><span class="note tip">${md((lvl === 'type' || lvl === 'family') ? (pairTip(a, b) || '') : '')}</span><span class="note">${v === 1 ? 'once' : v + ' times'}</span></li>`; }).join('')}</ul></div>` : ''}
  <div class="cols"><div><h2>Engine layouts</h2>${bars('bin', Object.keys(BINS))}</div><div><h2>Manufacturers</h2>${bars('maker', [...new Set(Object.values(FAMILIES).map(f => f.maker))])}</div></div>
  <div class="cols"><div><h2>Families</h2>${bars('family', Object.keys(FAMILIES))}</div><div><h2>Types</h2>${bars('type', Object.keys(TYPES))}</div></div>
  ${syncSection()}
  <div class="transfer"><h2>Back up by hand</h2><p>Download or copy a save to keep, or load one. Loading replaces the progress here${link ? ' and on every synced device' : ''}.</p>
  <div class="acts"><button class="btn quiet" id="tdown">Download save file</button><button class="btn quiet" id="tcopy">Copy as text</button><button class="btn quiet" id="topen">Load save file</button><input type="file" id="tfile" accept=".json,.txt,application/json,text/plain" hidden></div>
  <label for="tbox">Or paste a copied save</label><textarea id="tbox" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
  <div><button class="btn quiet" id="tload">Load pasted save</button></div><div id="tmsg" role="status"></div></div>
  <div><button class="btn quiet" id="reset">Reset all progress</button> <span class="note" id="rmsg" role="status"></span></div></div>`;
  setupTransfer(undo && undo.prev ? undo : null);
  wireSync();
  const r = document.getElementById('reset'); let armed = false;
  r.onclick = () => { if (!armed) { armed = true; r.textContent = link ? 'Click again to erase it on every synced device' : 'Click again to erase everything'; document.getElementById('rmsg').textContent = 'This can’t be undone.'; return; } S = { stats: {}, lessons: {}, conf: {}, ph: {}, checks: {} }; save(); viewProgress(); document.getElementById('rmsg').textContent = 'Progress erased.'; focusOn(document.getElementById('reset')); };
}

// ---------- credits ----------
function viewCredits() {
  $app.innerHTML = `<div class="wrap phead"><h1>Credits</h1><p>All ${PHOTOS.length} photos come from Wikimedia Commons under the licences shown. Thanks to every photographer.</p></div>
  <div class="wrap panel"><div><h2 class="sec">Drawings</h2><p class="prose" style="margin:0">The blueprint drawings are simplified redrawings of the three-view drawings that Airbus, Boeing, Embraer, Bombardier, De Havilland Canada, ATR and COMAC publish for airport planning. Three were traced from other sources and are shared under those sources’ licences: the Superjet 100 from a <a href="https://commons.wikimedia.org/wiki/File:SSJ100_Three_views_drawing_(5476115362).jpg" target="_blank" rel="noopener">three-view drawing</a> by SuperJet International (CC BY-SA 2.0); the Fokker 100 (and the Fokker 70 derived from it) from a <a href="https://commons.wikimedia.org/wiki/File:Fokker_100,_Air_Berlin_(Germania)_JP6351003.jpg" target="_blank" rel="noopener">photo</a> by Aldo Bidini (GFDL 1.2); the BAe 146 / Avro RJ from a <a href="https://commons.wikimedia.org/wiki/File:British_Aerospace_BAe-146-200A,_Air_France_Express_(CityJet)_AN0191708.jpg" target="_blank" rel="noopener">photo</a> by JetPix (GFDL 1.2).</p></div><div><h2 class="sec">Photos</h2><div class="scroll"><table id="credits"><thead><tr><th scope="col">Aircraft</th><th scope="col">Photographer</th><th scope="col">Licence</th><th scope="col">Source</th></tr></thead><tbody>${PHOTOS.map(p => `<tr><td>${esc(TYPES[p.t].name)}</td><td>${esc(p.by)}</td><td>${esc(p.lic)}</td><td><a href="${esc(p.src)}" target="_blank" rel="noopener">Commons page</a></td></tr>`).join('')}</tbody></table></div></div></div>`;
}

// ---------- routing ----------
function route(moveFocus = true) {
  const h = location.hash.slice(1) || 'home';
  const navKey = /^(lesson|quiz)-/.test(h) ? 'home' : /^(type|fam)-/.test(h) ? 'guide' : h;
  document.querySelectorAll('header nav a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + navKey));
  document.querySelectorAll('header nav a[aria-current]').forEach(a => a.setAttribute('aria-current', 'page'));
  if (h.startsWith('lesson-')) viewLesson(h.slice(7));
  else if (h.startsWith('quiz-')) { const id = h.slice(5), L = LESSONS[id]; if (!L) return viewHome(); if (!L.quiz) return viewLesson(id); startQuiz({ ...L.quiz, title: L.quiz.title || L.title, back: L.blocks.length ? '#lesson-' + id : '#home', backName: L.blocks.length ? 'lesson' : 'course', lesson: id }); }
  else if (h.startsWith('type-')) viewType(h.slice(5));
  else if (h.startsWith('fam-')) viewFamily(h.slice(4));
  else if (h.startsWith('sync-')) viewJoin(h.slice(5));
  else if (h === 'guide') viewGuide();
  else if (h === 'drill') viewDrill();
  else if (h === 'progress') viewProgress();
  else if (h === 'credits') viewCredits();
  else viewHome();
  const h1 = $app.querySelector('h1'), name = h.startsWith('quiz-') && Q ? Q.title : h1 && h !== 'home' ? h1.textContent : '';
  document.title = name ? `${name} | Airliner ID` : 'Airliner ID';
  markScrollers();
  if (moveFocus) focusOn(h1);
  if (!h.startsWith('quiz-')) window.scrollTo({ top: 0 });
}
addEventListener('hashchange', () => route());
// Drills run without changing the hash, so a link back to the current page needs a push.
addEventListener('click', e => { const l = e.target.closest('a[href^="#"]'); if (l && l.getAttribute('href') === location.hash && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); route(); } });
addEventListener('keydown', e => {
  if (!Q || !Q.cur || !document.getElementById('ch')) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (!Q.cur.answered && /^[1-9]$/.test(e.key)) { const o = Q.cur.opts[+e.key - 1]; if (o) answer(o); }
  else if (Q.cur.answered && !e.target.closest('a, button') && (e.key === 'Enter' || e.key === ' ') && document.getElementById('nx')) { e.preventDefault(); advance(); }
});

fetch('photos.json', { cache: 'no-cache' }).then(r => r.json()).then(list => {
  PHOTOS = list.filter(p => TYPES[p.t]);
  PHOTOS.forEach(p => { BYID[p.id] = p; (BYTYPE[p.t] = BYTYPE[p.t] || []).push(p); });
  try { route(false); sync(); } catch (e) { console.error(e); $app.innerHTML = `<div class="wrap msg">Something went wrong drawing this page: <code>${esc(e.message)}</code>. <a href="#home">Back to the course</a></div>`; }
}).catch(e => { console.error(e); $app.innerHTML = '<div class="wrap msg">Couldn’t load the photo list. Reload to try again.</div>'; });
}
