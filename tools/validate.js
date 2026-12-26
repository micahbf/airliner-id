// Consistency checks across data.js, lessons.js and photos.json. Run: node tools/validate.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const site = path.join(__dirname, '..', 'site');
const ctx = {}; vm.createContext(ctx);
for (const f of ['data.js', 'drawings.js', 'lessons.js']) vm.runInContext(fs.readFileSync(path.join(site, f), 'utf8').replace(/^const (\w+)/gm, 'var $1'), ctx);
const { BINS, FAMILIES, TYPES, PAIRS, PROFILES, SPOTS, STAGES, LESSONS, HOME_HERO, DRAWINGS, MAKERTELLS, TELLSWAPS, BINTELLS } = ctx;
const PHOTOS = JSON.parse(fs.readFileSync(path.join(site, 'photos.json'), 'utf8'));
const BYID = Object.fromEntries(PHOTOS.map(p => [p.id, p]));
const err = [], warn = [];
const isKey = k => TYPES[k] || FAMILIES[k];
for (const [f, F] of Object.entries(FAMILIES)) { if (!BINS[F.bin]) err.push(`family ${f}: bad bin`); if (F.hero && !TYPES[F.hero]) err.push(`family ${f}: bad hero`); }
// quiz feedback text
for (const [f, F] of Object.entries(FAMILIES)) { if (!BINTELLS[f]) err.push(`family ${f}: no BINTELLS`); if (['Airbus', 'Boeing'].includes(F.maker) && !MAKERTELLS[f]) err.push(`family ${f}: no MAKERTELLS`); }
for (const k of Object.keys(MAKERTELLS)) if (!isKey(k)) err.push(`MAKERTELLS ${k}: unknown key`);
for (const [t, [i]] of Object.entries(TELLSWAPS)) if (!TYPES[t] || !FAMILIES[TYPES[t].fam].tells[i]) err.push(`TELLSWAPS ${t}: bad type or index`);
for (const [t, T] of Object.entries(TYPES)) {
  if (!FAMILIES[T.fam]) err.push(`type ${t}: bad fam`);
  if (!PROFILES[t]) err.push(`type ${t}: no profile`);
  if (!DRAWINGS.S[t]) err.push(`type ${t}: no side drawing`); else if (PROFILES[t] && Math.abs(DRAWINGS.S[t].L / 100 - PROFILES[t].len) > 0.1) err.push(`type ${t}: drawing length ${DRAWINGS.S[t].L / 100} ≠ ${PROFILES[t].len}`);
  const ps = PHOTOS.filter(p => p.t === t), q = ps.filter(p => !p.nq);
  if (q.length < 12) warn.push(`type ${t}: ${q.length} quizzable photos`);
  if (!ps.some(p => p.hero)) warn.push(`type ${t}: no hero`);
}
for (const p of PHOTOS) if (!TYPES[p.t]) err.push(`photo ${p.id}: unknown type ${p.t}`); else if (!fs.existsSync(path.join(site, p.f.split("?")[0]))) err.push(`photo ${p.id}: missing file`);
for (const k of Object.keys(PAIRS)) { const [a, b] = k.split('|'); if (!isKey(a) || !isKey(b)) err.push(`pair ${k}: unknown key`); if ([a, b].sort().join('|') !== k) err.push(`pair ${k}: not sorted`); }
for (const [t, P] of Object.entries(PROFILES)) { if (!TYPES[t]) err.push(`profile ${t}: unknown type`); [...(P.doors || []), ...(P.ow || []), ...(P.plug || []), ...(P.up || []), ...(P.cargo || [])].forEach(x => { if (x <= 0 || x >= P.len) err.push(`profile ${t}: door at ${x} outside 0–${P.len}`); }); }
for (const id of Object.keys(SPOTS)) if (!BYID[id]) err.push(`spot ${id}: photo missing`);
if (!BYID[HOME_HERO]) err.push('HOME_HERO missing');
const all = STAGES.flatMap(s => s.lessons);
for (const id of all) if (!LESSONS[id]) err.push(`stage lists unknown lesson ${id}`);
for (const id of Object.keys(LESSONS)) if (!all.includes(id)) warn.push(`lesson ${id} not in any stage`);
// links in text
const texts = [];
const scan = (s, where) => { for (const m of String(s).matchAll(/\[\[([^\]|]+)/g)) if (!isKey(m[1])) err.push(`${where}: link to unknown ${m[1]}`); };
for (const [id, L] of Object.entries(LESSONS)) {
  const W = `lesson ${id}`;
  scan(L.intro, W);
  const pool = !L.quiz || L.quiz.pool === 'all' ? null : L.quiz.pool;
  if (pool) pool.forEach(k => { if (L.quiz.level === 'type' ? !TYPES[k] : !FAMILIES[k]) err.push(`${W}: quiz pool key ${k} invalid for level ${L.quiz.level}`); });
  for (const b of L.blocks) {
    JSON.stringify(b).replace(/"(t|q|why|ca|cb|cap)":"([^"]*)"/g, (_, __, s) => scan(s, W));
    if (b.k === 'spot' && !BYID[b.id]) err.push(`${W}: spot photo ${b.id} missing`);
    if (b.k === 'spot' && !SPOTS[b.id]) err.push(`${W}: spot ${b.id} has no pins`);
    if (b.k === 'check') {
      if (b.t && !TYPES[b.t]) err.push(`${W}: check type ${b.t}`);
      if (b.t && !PHOTOS.some(p => p.t === b.t)) err.push(`${W}: no photos for check ${b.t}`);
      // every check names the photo it uses, chosen because the cue it asks about is visible
      const cp = BYID[b.id];
      if (!b.id) err.push(`${W}: check ${b.t} has no pinned photo id`);
      else if (!cp) err.push(`${W}: check photo ${b.id} missing`);
      else { if (cp.t !== b.t) err.push(`${W}: check photo ${b.id} is a ${cp.t}, not ${b.t}`);  }
      if (!b.opts.includes(b.ans)) err.push(`${W}: check answer ${b.ans} not in options`);
      if (b.t && TYPES[b.ans] && b.ans !== b.t) err.push(`${W}: check answer ${b.ans} ≠ photo type ${b.t}`);
      if (b.t && FAMILIES[b.ans] && TYPES[b.t].fam !== b.ans) err.push(`${W}: check family ${b.ans} ≠ ${TYPES[b.t].fam}`);
    }
    if (b.k === 'pair') {
      for (const t of [b.ta, b.tb]) if (t && !TYPES[t]) err.push(`${W}: pair type ${t}`);
      for (const [x, t] of [[b.a, b.ta], [b.b, b.tb]]) { if (!x) err.push(`${W}: pair ${t} has no pinned photo`); else if (!BYID[x]) err.push(`${W}: pair photo ${x} missing`); else if (t && BYID[x].t !== t) err.push(`${W}: pair photo ${x} is not a ${t}`); }
    }
    for (const t of [...(b.types || []), b.type].filter(Boolean)) if (!TYPES[t]) err.push(`${W}: type ${t}`);
    for (const f of b.fams || []) if (!FAMILIES[f]) err.push(`${W}: family ${f}`);
  }
}
console.log(`${Object.keys(FAMILIES).length} families, ${Object.keys(TYPES).length} types, ${PHOTOS.length} photos, ${all.length} lessons, ${Object.keys(PAIRS).length} pairs`);
warn.forEach(w => console.log('WARN', w)); err.forEach(e => console.log('ERR ', e));
process.exit(err.length ? 1 : 0);
