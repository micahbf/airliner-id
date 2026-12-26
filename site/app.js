{
const $app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// tiny markup: **bold**, *italic*, [[type-key]] or [[type-key|text]] links into the field guide
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>')
  .replace(/\[\[([\w-]+)(?:\|(.+?))?\]\]/g, (m, k, t) => TYPES[k] ? `<a href="#type-${k}">${t || esc(TYPES[k].name)}</a>` : FAMILIES[k] ? `<a href="#fam-${k}">${t || esc(FAMILIES[k].name)}</a>` : (t || k));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];

let PHOTOS = [], BYID = {}, BYTYPE = {};

// ---------- saved progress (this browser only) ----------
const KEY = 'airliner-id.v2';
let S = { stats: {}, lessons: {}, conf: {}, ph: {}, checks: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const rec = (level, label, ok) => { const k = level + ':' + label; const a = S.stats[k] || []; a.push(ok ? 1 : 0); S.stats[k] = a.slice(-10); };
const acc = (level, label) => { const a = S.stats[level + ':' + label]; return a && a.length ? a.reduce((x, y) => x + y, 0) / a.length : null; };

// ---------- labels ----------
const famOf = t => TYPES[t].fam;
const labelOf = (level, t) => level === 'type' ? t : level === 'family' ? famOf(t) : level === 'maker' ? FAMILIES[famOf(t)].maker : FAMILIES[famOf(t)].bin;
const nameOf = (level, l) => level === 'type' ? TYPES[l].name : level === 'family' ? FAMILIES[l].name : level === 'maker' ? l : BINS[l].name;
const pairTip = (a, b) => PAIRS[[a, b].sort().join('|')];
const quizzable = t => (BYTYPE[t] || []).filter(p => !p.nq);
const heroOf = t => (BYTYPE[t] || []).find(p => p.hero) || (BYTYPE[t] || [])[0];
const famTypes = f => Object.keys(TYPES).filter(t => TYPES[t].fam === f);
const heroFam = f => heroOf(FAMILIES[f].hero || famTypes(f)[0]);
const credit = p => `<div class="credit">Photo: ${esc(p.by)} · ${esc(p.lic)} · <a href="${esc(p.src)}" target="_blank" rel="noopener">source</a></div>`;
const img = (p, alt, cls) => `<img${cls ? ` class="${cls}"` : ''} src="${esc(p.f)}" width="${p.w}" height="${p.h}" alt="${esc(alt || '')}" loading="lazy">`;
const lookalikes = t => {
  const out = [];
  Object.keys(PAIRS).forEach(k => { const [a, b] = k.split('|'); if (a === t || b === t) out.push([a === t ? b : a, PAIRS[k]]); });
  const f = famOf(t);
  Object.keys(PAIRS).forEach(k => { const [a, b] = k.split('|'); if ((a === f || b === f) && FAMILIES[a === f ? b : a]) out.push([a === f ? b : a, PAIRS[k]]); });
  return out;
};

// ---------- diagrams ----------
function silhouette(kind) {
  const ink = 'class="svgf"';
  const parts = {
    narrow: `<rect x="12" y="34" width="176" height="16" rx="8" ${ink}/><path d="M160 36 178 8h12l-4 28z" ${ink}/><path d="M168 40h26l2 4h-28z" ${ink}/><path d="M80 46 118 60h10l-20-14z" ${ink}/><ellipse cx="92" cy="55" rx="13" ry="5.5" class="svga"/>`,
    widetwin: `<rect x="8" y="28" width="184" height="26" rx="13" ${ink}/><path d="M160 30 176 2h14l-4 28z" ${ink}/><path d="M78 50 120 66h10l-22-16z" ${ink}/><ellipse cx="90" cy="61" rx="17" ry="8" class="svga"/>`,
    quad: `<rect x="8" y="28" width="184" height="26" rx="13" ${ink}/><path d="M8 34c10-14 40-16 60-8v6H8z" ${ink}/><path d="M162 30 177 2h13l-4 28z" ${ink}/><ellipse cx="76" cy="60" rx="12" ry="6" class="svga"/><ellipse cx="108" cy="64" rx="12" ry="6" class="svga"/>`,
    tri: `<rect x="8" y="30" width="184" height="24" rx="12" ${ink}/><path d="M158 32 172 4h14l-2 28z" ${ink}/><ellipse cx="176" cy="22" rx="14" ry="6" class="svga"/><path d="M78 50 120 66h10l-22-16z" ${ink}/><ellipse cx="90" cy="61" rx="14" ry="6.5" class="svga"/>`,
    rear: `<rect x="12" y="38" width="172" height="13" rx="6.5" ${ink}/><path d="M164 40 176 6h9l-3 34z" ${ink}/><path d="M166 4h30v4h-30z" ${ink}/><ellipse cx="146" cy="34" rx="15" ry="6" class="svga"/><path d="M84 48 104 60h8l-14-12z" ${ink}/>`,
    prop: `<rect x="12" y="38" width="170" height="14" rx="7" ${ink}/><path d="M162 40 174 6h9l-3 34z" ${ink}/><path d="M164 4h28v4h-28z" ${ink}/><rect x="70" y="32" width="56" height="6" rx="3" ${ink}/><rect x="74" y="36" width="24" height="8" rx="4" class="svga"/><rect x="71" y="24" width="3" height="28" class="svga"/>`,
  };
  return `<svg viewBox="0 0 200 72" role="img" aria-label="${esc(BINS[kind].name)} silhouette">${parts[kind]}</svg>`;
}
const binsBlock = () => `<div class="diagram"><h3>Three questions, six engine layouts</h3>
  <ol class="flow"><li><b>Propellers or jets?</b><span>Propellers: you’re done — a turboprop.</span></li>
  <li><b>Jets: where are they?</b><span>On the rear fuselage beside the tail: <i>2 on the tail</i>. Under the wing: keep going.</span></li>
  <li><b>How many?</b><span>Three (one in the fin): <i>3 engines</i>. Four: <i>4 engines</i>. Two: judge the body — slim, one aisle, two wheels per main leg, or fat and deep, two aisles, four- or six-wheel bogies.</span></li></ol>
  <div class="dgrid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${Object.keys(BINS).map(k => `<div>${silhouette(k)}<b>${esc(BINS[k].name)}</b>${esc(BINS[k].tip)}</div>`).join('')}</div></div>`;

const gearBlock = () => {
  const g = (n, label, who) => {
    // side view: wheels in a row on a beam
    const w = [...Array(n)].map((_, i) => `<circle cx="${60 - (n - 1) * 13 + i * 26}" cy="62" r="11" class="svgf"/>`).join('');
    const beam = n > 1 ? `<rect x="${60 - (n - 1) * 13}" y="48" width="${(n - 1) * 26}" height="6" rx="3" class="svga"/>` : '';
    // view from below: pairs of tyres either side of the beam, one pair per axle
    const rows = [...Array(n)].map((_, i) => { const y = 40 - (n - 1) * 13 + i * 26; return `<rect x="36" y="${y - 10}" width="14" height="20" rx="4" class="svgf"/><rect x="70" y="${y - 10}" width="14" height="20" rx="4" class="svgf"/><rect x="50" y="${y - 2}" width="20" height="4" class="svga"/>`; }).join('');
    const spine = n > 1 ? `<rect x="57" y="${40 - (n - 1) * 13}" width="6" height="${(n - 1) * 26}" rx="3" class="svga"/>` : '';
    return `<div><div style="display:flex;gap:6px"><figure style="margin:0;flex:1"><svg viewBox="0 0 120 80" role="img" aria-label="${label}, from the side"><rect x="56" y="4" width="8" height="48" class="svga"/>${beam}${w}</svg><figcaption class="note" style="text-align:center">from the side</figcaption></figure>
      <figure style="margin:0;flex:1"><svg viewBox="0 0 120 80" role="img" aria-label="${label}, from below">${spine}${rows}<circle cx="60" cy="${n > 1 ? 40 : 40}" r="5" class="svga"/></svg><figcaption class="note" style="text-align:center">from below</figcaption></figure></div><b>${label}</b><span>${who}</span></div>`;
  };
  return `<div class="diagram"><h3>Main gear: what each leg ends in</h3><div class="dgrid" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr))">${GEAR.map(x => g(x[0], x[1], md(x[2]))).join('')}</div><p class="note" style="margin:12px 0 0">${md(GEARLEGS)}</p></div>`;
};

const wingtipBlock = () => {
  const box = (svg, t, who) => `<div><svg viewBox="0 0 120 70" role="img" aria-label="${t}">${svg}</svg><b>${t}</b>${md(who)}</div>`;
  const wing = '<path d="M6 44h72" stroke-width="7" stroke-linecap="round" class="svgs"/>';
  const W = WINGTIPS;
  return `<div class="diagram"><h3>Wingtips, seen from the front (raked tip: from above)</h3><div class="dgrid">
  ${box('<path d="M6 44h80" stroke-width="7" stroke-linecap="round" class="svgs"/>', 'Plain tip', W.plain)}
  ${box(wing + '<path d="M76 44 86 28 90 44 86 60z" class="svga"/>', 'Wingtip fence', W.fence)}
  ${box(wing + '<path d="M76 44 92 16" stroke-width="6" stroke-linecap="round" stroke="var(--acc)"/>', 'Canted winglet', W.canted)}
  ${box(wing + '<path d="M76 44c10 0 14-6 16-30" fill="none" stroke-width="6" stroke-linecap="round" stroke="var(--acc)"/>', 'Blended winglet / sharklet', W.blended)}
  ${box(wing + '<path d="M76 44 90 14M78 46 88 60" stroke-width="5" stroke-linecap="round" stroke="var(--acc)"/>', 'Split winglet', W.split)}
  ${box(wing + '<path d="M76 44c14 0 22-4 30-14" fill="none" stroke-width="6" stroke-linecap="round" stroke="var(--acc)"/>', 'Curved tip', W.curved)}
  ${box('<path d="M10 30 64 20 104 24 108 30 64 34 10 46z" class="svgf"/><path d="M80 22 104 24 108 30 86 32z" class="svga"/>', 'Raked tip', W.raked)}
  ${box('<path d="M10 40 50 40" stroke-width="7" stroke-linecap="round" class="svgs"/><path d="M50 40 70 40" stroke-width="7" stroke-linecap="round" stroke="var(--acc)" stroke-dasharray="2 3"/><path d="M50 40 60 14" stroke-width="7" stroke-linecap="round" stroke="var(--acc)"/>', 'Folding tip', W.folding)}
  </div></div>`;
};

// Side profile drawn to scale from PROFILES data (metres).
const NOSE = { // nose length (× body height), nose-tip height (× body height), how full the upper curve is
  airbus: [1.45, 0.42, 0.62], boeing: [1.8, 0.32, 0.5], smooth: [1.6, 0.38, 0.6], regional: [1.55, 0.36, 0.58], erj: [2.1, 0.28, 0.5], blunt: [1.2, 0.4, 0.7], pointy: [1.9, 0.3, 0.5],
};
const FAMSTYLE = { // nose style, fin height × body height, stance (belly above ground, m), sweep°
  a320f: ['airbus', 1.45, 1.95, 25], a330: ['airbus', 1.62, 2.6, 30], a340: ['airbus', 1.6, 2.6, 30], a350: ['smooth', 1.42, 2.8, 31], a380: ['smooth', 1.45, 3.3, 33],
  a220: ['regional', 1.72, 1.45, 27], b737: ['boeing', 1.95, 1.35, 25], b757: ['boeing', 1.9, 2.5, 25], b767: ['boeing', 1.85, 2.5, 31], b777: ['boeing', 1.5, 2.9, 31],
  b787: ['smooth', 1.5, 2.6, 32], b747: ['boeing', 1.55, 2.8, 37], md: ['boeing', 1.65, 1.3, 24], tri: ['boeing', 1.4, 2.6, 35], ejet: ['regional', 1.8, 1.3, 25],
  erj: ['erj', 1.75, 1.15, 22], crj: ['regional', 1.45, 1.2, 25], fokker: ['regional', 1.4, 1.2, 17], bae146: ['regional', 1.4, 0.9, 15], atr: ['blunt', 1.55, 1.05, 3],
  dash8: ['pointy', 1.9, 1.55, 3], c919: ['boeing', 1.5, 1.9, 25], arj21: ['regional', 1.35, 1.3, 25], ssj: ['regional', 1.55, 1.35, 24],
};
function profileSVG(t, scale, W) {
  const P = PROFILES[t]; if (!P) return '';
  const T = TYPES[t], fam = T.fam, [nk, finK, gnd, sweep] = FAMSTYLE[fam] || ['airbus', 1.5, 2, 25];
  const D = P.dia, H = P.deck === 'full' ? D * 1.18 : D, len = P.len;
  const finH = P.fin || finK * D, g = P.gnd || gnd;
  const hump = typeof P.deck === 'number' ? D * 1.27 : 0;
  const top = Math.max(H + finH + (P.ttail ? 0.35 : 0), hump) + 0.6;
  const x0 = 6, X = m => +(x0 + m * scale).toFixed(1), Y = h => +((top - h) * scale + 4).toFixed(1);
  const pt = (m, h) => `${X(m)} ${Y(h)}`;
  const span = parseFloat(String(T.spec.span).replace(/[^\d.].*$/, '')) || len * 0.9;
  const semi = span / 2 - D / 2, tsw = Math.tan(sweep * Math.PI / 180);
  const [wl, wt] = P.wing, chord = wt - wl;
  let s = '';
  // ---- wing (drawn first so the fuselage overlaps the root) ----
  const dih = P.high ? -0.01 : 0.085;                   // rise per metre of semi-span
  const hr = P.high ? H + 0.12 : H * 0.14;              // root height: on top of the body for high wings
  const tipC = chord * (P.high ? 0.55 : 0.28);
  const tipLE = wl + semi * tsw, tipH = hr + semi * dih;
  const wingPath = `M${pt(wl, hr + 0.22)} L${pt(tipLE, tipH + 0.08)} L${pt(tipLE + tipC, tipH)} L${pt(wt, hr - 0.1)}Z`
    + (P.high ? ` M${pt(wl - chord * 0.15, H - 0.1)} C${pt(wl, H + 0.45)} ${pt(wt, H + 0.45)} ${pt(wt + chord * 0.6, H - 0.1)}Z` : '');
  // ---- engines (under-wing ones hang below the wing, so draw before the wing) ----
  const eD = P.engDia || 2, eL = P.engLen || eD * 2.2;
  const nacelle = (x, hc, Dm, Lm, cls = 'pl-eng') => {
    const r = Dm / 2;   // intake lip, fan cowl tapering to the nozzle, exhaust cone
    return `<path d="M${pt(x + 0.15, hc + r * 0.92)} C${pt(x - 0.05, hc + r * 0.9)} ${pt(x - 0.05, hc - r * 0.9)} ${pt(x + 0.15, hc - r * 0.92)} L${pt(x + Lm * 0.62, hc - r)} L${pt(x + Lm * 0.92, hc - r * 0.62)} L${pt(x + Lm * 0.92, hc + r * 0.62)} L${pt(x + Lm * 0.62, hc + r)}Z" class="${cls}"/>
      <path d="M${pt(x + Lm * 0.92, hc + r * 0.45)} L${pt(x + Lm * 1.05, hc)} L${pt(x + Lm * 0.92, hc - r * 0.45)}Z" class="pl-dark"/>
      <path d="M${pt(x + 0.12, hc + r * 0.85)} L${pt(x + 0.12, hc - r * 0.85)}" class="pl-line"/>`;
  };
  const underWing = (frac, cls) => {   // engine at a fraction of the semi-span
    const y = semi * frac, le = wl + y * tsw, wh = hr + y * dih;
    let hc = wh - eD / 2 - Math.max(0.25, eD * 0.12);
    hc = Math.max(hc, -g + eD / 2 + 0.35);
    const x = le - eL * 0.72;
    return `<path d="M${pt(x + eL * 0.35, hc + eD * 0.4)} L${pt(le + chord * 0.1, wh)} L${pt(le + chord * 0.45, wh)} L${pt(x + eL * 0.85, hc + eD * 0.3)}Z" class="pl-shade"/>` + nacelle(x, hc, eD, eL, cls);
  };
  const eng = P.eng || 'wing';
  let engBehind = '', engFront = '';
  if (eng === 'wing') engFront = underWing(0.34);
  if (eng === 'wing4') engFront = underWing(0.66, 'pl-eng2') + underWing(0.37);
  if (eng === 'tri') {
    engFront = underWing(0.36);
    const x = len - D * 2.3 - eL * 0.6;   // centre engine through the base of the fin
    engBehind = nacelle(x, H + eD * 0.5, eD, eL * 1.3);
  }
  if (eng === 'high4') {
    const e1 = 1.35, l1 = 3.4;
    [0.62, 0.3].forEach((f, i) => { const y = semi * f, le = wl + y * tsw, x = le - l1 * 0.45, hc = H - 0.1 - e1 / 2;
      (i ? (engFront += `<path d="M${pt(x + 1, hc + 0.5)} L${pt(le + 0.3, hr)} L${pt(le + 1.3, hr)} L${pt(x + 2.4, hc + 0.5)}Z" class="pl-shade"/>` + nacelle(x, hc, e1, l1))
         : (engFront = nacelle(x, hc, e1, l1, 'pl-eng2') + engFront)); });
  }
  let props = '';
  if (eng === 'prop') {
    const y = semi * 0.3, le = wl + y * tsw, x = le - (P.engLen || 5) * 0.42, nl = P.engLen || 5, hc = H * 0.9;
    engFront = nacelle(x, hc, 1.25, nl);
    const pd = Math.min(4.1, D * 1.45);  // propeller disc seen edge-on
    props = `<path d="M${pt(x - 0.15, hc + pd / 2)} L${pt(x - 0.15, hc - pd / 2)}" class="pl-prop"/><path d="M${pt(x - 0.5, hc + 0.35)} C${pt(x - 0.6, hc)} ${pt(x - 0.5, hc - 0.35)} ${pt(x + 0.1, hc - 0.45)} L${pt(x + 0.1, hc + 0.45)}Z" class="pl-dark"/>`;
  }
  // ---- landing gear ----
  const gtxt = String(T.spec.gear), per = /6-wheel/.test(gtxt) ? 3 : /4-wheel|4 × 4/.test(gtxt) ? 2 : 1;
  const wr = per > 1 ? 0.62 : D > 3.5 ? 0.6 : 0.42, axle = 1.45;
  const xm = P.high ? wl + chord * 0.55 : wl + chord * 0.72, xn = Math.max(len * 0.11, D * 1.25);
  let gear = '';
  const wheelsAt = (xc, n, r, cls) => [...Array(n)].map((_, i) => { const cx = xc + (i - (n - 1) / 2) * axle; return `<circle cx="${X(cx)}" cy="${Y(-g + r)}" r="${(r * scale).toFixed(1)}" class="${cls}"/>`; }).join('');
  gear += `<path d="M${pt(xm - 0.12, P.high ? H * 0.15 : 0.2)} L${pt(xm - 0.12, -g + wr)} L${pt(xm + 0.12, -g + wr)} L${pt(xm + 0.12, P.high ? H * 0.15 : 0.2)}Z" class="pl-dark"/>`;
  if (per > 1) gear += `<path d="M${pt(xm - (per - 1) / 2 * axle, -g + wr + 0.08)} L${pt(xm + (per - 1) / 2 * axle, -g + wr + 0.08)}" class="pl-strut"/>`;
  gear += wheelsAt(xm, per, wr, 'pl-tyre');
  if (P.deck === 'full' || fam === 'b747' || fam === 'a340' || t === 'md11' || t === 'dc10') gear += wheelsAt(xm + chord * 0.22, per === 1 ? 2 : per, wr, 'pl-tyre2');  // body / centre gear, a little behind
  gear += `<path d="M${pt(xn, 0.2)} L${pt(xn, -g + 0.4)}" class="pl-strut"/>` + wheelsAt(xn, 1, 0.4, 'pl-tyre');
  // ---- fuselage ----
  const [kN, kT, kU] = NOSE[nk] || NOSE.airbus, Ln = kN * H, tH = kT * H;
  const Lt = (P.eng === 'prop' ? 2.0 : 2.3) * D, tailTop = H * 0.8, tailBot = H * 0.62;
  const crown = hump || H, xc = hump ? Ln * 1.15 : Ln;
  let body = `M${pt(0, tH)} C${pt(0, tH + (crown - tH) * kU)} ${pt(xc * 0.35, crown)} ${pt(xc, crown)}`;
  if (hump) body += ` L${pt(P.deck, crown)} C${pt(P.deck + D * 0.5, crown)} ${pt(P.deck + D * 0.6, H)} ${pt(P.deck + D * 1.1, H)}`;
  body += ` L${pt(len - Lt * 0.45, H)} C${pt(len - Lt * 0.2, H)} ${pt(len - 0.3, tailTop + 0.15)} ${pt(len, tailTop)} L${pt(len, tailBot)}`;
  body += ` C${pt(len - Lt * 0.45, tailBot * 0.55)} ${pt(len - Lt * 0.8, 0)} ${pt(len - Lt, 0)} L${pt(Ln * 0.9, 0)} C${pt(Ln * 0.3, 0)} ${pt(0, tH * 0.35)} ${pt(0, tH)}Z`;
  // belly fairing under the wing root (low wings)
  const fair = P.high ? '' : `<path d="M${pt(wl - chord * 0.25, 0.05)} C${pt(wl, -D * 0.07)} ${pt(wt, -D * 0.08)} ${pt(wt + chord * 0.35, 0.05)}Z" class="pl-body"/>`;
  // fin, dorsal fillet, tailplane
  const fc = Math.min(finH * (P.ttail ? 0.95 : 1.05), Lt * 1.2), rTE = len - D * 0.25, rLE = rTE - fc;
  const tTE = rTE + finH * (P.ttail ? 0.12 : 0.28), tLE = tTE - fc * (P.ttail ? 0.55 : 0.36);
  const fillet = fam === 'b737' ? fc * 1.1 : fam === 'fokker' ? fc * 0.8 : fc * 0.22;
  const finBase = eng === 'tri' ? H + eD * 0.85 : H - 0.05;
  const fin = `<path d="M${pt(rLE - fillet, finBase)} C${pt(rLE - fillet * 0.3, finBase + 0.05)} ${pt(rLE, finBase + finH * 0.12)} ${pt(rLE + finH * 0.18, finBase + finH * 0.3)} L${pt(tLE, H + finH)} L${pt(tTE, H + finH)} L${pt(rTE, tailTop + 0.3)} L${pt(rTE, finBase - 0.6)}Z" class="pl-body"/>
    <path d="M${pt(rTE - fc * 0.05, H + finH * 0.1)} L${pt(tTE - fc * 0.04, H + finH * 0.95)}" class="pl-line"/>`;
  const stabSpan = P.ttail ? fc * 1.05 : fc * 1.25;
  const stab = P.ttail
    ? `<path d="M${pt(tLE - fc * 0.12, H + finH + 0.12)} L${pt(tLE + stabSpan * 0.55, H + finH + 0.32)} L${pt(tTE + stabSpan * 0.25, H + finH + 0.3)} L${pt(tTE + 0.1, H + finH - 0.08)}Z" class="pl-shade"/>`
    : `<path d="M${pt(len - Lt * 0.78, H * 0.52)} L${pt(len - Lt * 0.12, H * 0.62)} L${pt(len + D * 0.15, H * 0.6)} L${pt(len - Lt * 0.25, H * 0.42)}Z" class="pl-shade"/>`;
  // rear-mounted engines sit beside the tail cone
  if (eng === 'rear') { const ex = P.engX || len * 0.75, hc = H * 0.92 + eD * 0.12; engFront = `<path d="M${pt(ex + eL * 0.3, hc)} L${pt(ex + eL * 0.4, H * 0.95)} L${pt(ex + eL * 0.75, H * 0.95)} L${pt(ex + eL * 0.7, hc)}Z" class="pl-shade"/>` + nacelle(ex, hc, eD, eL); }
  // ---- cockpit windows, cabin windows, doors ----
  const cw0 = Ln * (nk === 'boeing' || nk === 'pointy' ? 0.42 : 0.4), cw1 = Ln * 0.72, ch = tH + (crown - tH) * 0.72;
  const cockpitH = hump ? tH + (crown - tH) * 0.45 : ch;
  const gh = Math.min(0.55, H * 0.12);
  const cockpit = `<path d="M${pt(cw0, cockpitH - gh * 0.2)} L${pt(cw0 + Ln * 0.06, cockpitH + gh * 0.8)} L${pt(cw1, cockpitH + gh)} L${pt(cw1 + Ln * 0.02, cockpitH)}Z" class="pl-glass"/>`;
  const dH = D < 3.2 ? 1.7 : 1.85, sill = Math.min(Math.max(0.36 * D, 0.75), H - 0.15 - dH);
  const doors = P.doors || [], exits = P.ow || [], plugs = P.plug || [];
  const blocked = [...doors, ...plugs].map(m => [m - 0.75, m + 0.75]).concat(exits.map(m => [m - 0.55, m + 0.55]));
  const wy = sill + dH * 0.62, first = Math.max(doors[0] || Ln, Ln * 0.95) + 1.2, last = P.eng === 'rear' ? (P.engX || len * 0.75) - 0.6 : Math.max(...doors, Ln + 2) - 1.0;
  let wins = '';
  const pitch = D > 4.5 ? 0.53 : 0.51, wr2 = Math.max(0.13 * scale, 0.55);
  if (!/no cabin windows/.test(P.note || '')) for (let m = first; m < last; m += pitch) if (!blocked.some(([a, b]) => m > a && m < b)) wins += `<rect x="${X(m) - wr2}" y="${Y(wy + 0.2)}" width="${(wr2 * 2).toFixed(1)}" height="${(Math.max(0.4 * scale, 1.4)).toFixed(1)}" rx="${wr2.toFixed(1)}" class="pl-win"/>`;
  if (hump) for (let m = Ln * 1.25; m < P.deck - 0.8; m += pitch * 1.1) wins += `<rect x="${X(m) - wr2}" y="${Y(D + (hump - D) * 0.55)}" width="${(wr2 * 2).toFixed(1)}" height="${(Math.max(0.4 * scale, 1.4)).toFixed(1)}" rx="${wr2.toFixed(1)}" class="pl-win"/>`;
  if (P.deck === 'full') for (let m = Ln * 0.9; m < len - Lt * 0.6; m += pitch) wins += `<rect x="${X(m) - wr2}" y="${Y(H * 0.78)}" width="${(wr2 * 2).toFixed(1)}" height="${(Math.max(0.4 * scale, 1.4)).toFixed(1)}" rx="${wr2.toFixed(1)}" class="pl-win"/>`;
  const dw = 0.85, door = (m, cls, h = dH, y0 = sill) => `<rect x="${X(m - dw / 2)}" y="${Y(y0 + h)}" width="${(dw * scale).toFixed(1)}" height="${(h * scale).toFixed(1)}" rx="${(0.18 * scale).toFixed(1)}" class="${cls}"/>`;
  let dr = doors.map(m => door(m, 'pl-door')).join('') + exits.map(m => `<rect x="${X(m - 0.3)}" y="${Y(sill + 0.45 + 0.95)}" width="${(0.6 * scale).toFixed(1)}" height="${(0.95 * scale).toFixed(1)}" rx="${(0.12 * scale).toFixed(1)}" class="pl-door"/>`).join('') + plugs.map(m => door(m, 'pl-plug')).join('');
  const Hsvg = Y(-g) + 3;
  const ground = `<path d="M${X(-1)} ${Y(-g)} H${X(len + 1.5)}" class="pl-ground"/>`;
  return `<svg viewBox="0 0 ${W} ${Hsvg.toFixed(0)}" role="img" aria-label="${esc(T.name)} side profile">${ground}${gear}${stab}<path d="${body}" class="pl-body"/>${engBehind}${fin}${fair}${wins}${cockpit}${dr}<path d="${wingPath}" class="pl-wing"/>${engFront}${props}</svg>`;
}
const profilesBlock = b => {
  const ts = b.types.filter(t => PROFILES[t]); if (!ts.length) return '';
  const W = 520, maxL = Math.max(...ts.map(t => PROFILES[t].len));
  const scale = (W - 20) / maxL;
  const rows = ts.map(t => { const P = PROFILES[t];
    const dn = (P.doors || []).length, on = (P.ow || []).length;
    return `<div class="prow"><div class="ptitle"><a href="#type-${t}"><b>${esc(TYPES[t].name)}</b></a> <span class="note">${P.len.toFixed(1)} m · ${dn} door${dn === 1 ? '' : 's'}${on ? ` + ${on} overwing exit${on === 1 ? '' : 's'}` : ''} per side${P.note ? ' · ' + esc(P.note) : ''}${P.est ? ' · ≈ positions approximate' : ''}</span></div>${profileSVG(t, scale, W)}</div>`; }).join('');
  return `<div class="diagram"><h3>${esc(b.title || 'Side profiles, drawn to the same scale')}</h3><p class="note" style="margin:0 0 8px">Nose on the left, all at the same scale. Doors are outlined in orange (tall: full doors; short: overwing exits${ts.some(t => PROFILES[t].plug) ? '; dashed: optional or often-plugged exits' : ''}). Lengths, door counts and door sizes are exact; door positions come from the manufacturers’ airport-planning drawings except where marked ≈. Wing, engine, tail and gear shapes are close approximations.</p><div class="profiles">${rows}</div></div>`;
};

const compareBlock = b => {
  const fields = b.fields || ['len', 'doors', 'engines', 'wingtip', 'gear'];
  const FN = { len: 'Length', span: 'Wingspan', doors: 'Doors & exits per side', engines: 'Engines', wingtip: 'Wingtips', gear: 'Main gear', nose: 'Nose & windshield', tail: 'Tail', other: 'Also look for' };
  return `<div class="diagram scroll"><h3>${esc(b.title || 'Side by side')}</h3><table class="cmp"><thead><tr><th></th>${b.types.map(t => `<th><a href="#type-${t}">${esc(TYPES[t].name)}</a></th>`).join('')}</tr></thead><tbody>${fields.map(f => `<tr><th>${FN[f] || f}</th>${b.types.map(t => `<td>${md((TYPES[t].spec || {})[f] || '—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
};

const spotBlock = (id, cap) => {
  const p = BYID[id]; if (!p) return '';
  const s = SPOTS[id] || [];
  // A hollow ring marks the exact spot (so the feature stays visible); the numbered badge sits off to one side
  // on a short leader line. x[3] picks the side: n s e w ne nw se sw (default: above, or below near the top edge).
  const DIRS = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0], ne: [.71, -.71], nw: [-.71, -.71], se: [.71, .71], sw: [-.71, .71] };
  const pin = (x, i) => {
    const [dx, dy] = DIRS[x[3] || (x[1] < 15 ? 's' : 'n')], D = 40, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    return `<span class="pin" style="left:${x[0]}%;top:${x[1]}%"><span class="ring"></span><span class="lead" style="width:${D - 9 - 13}px;transform:rotate(${ang}deg) translateX(9px)"></span><span class="badge" style="left:${dx * D}px;top:${dy * D}px">${i + 1}</span></span>`;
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
  return `<div><h3 style="margin-bottom:8px">${md(b.title || TYPES[b.type].name + ' in the wild')}</h3><div class="strip">${ps.map(p => `<figure>${img(p, TYPES[p.t].name)}<figcaption class="note">${esc(TYPES[p.t].name)}</figcaption></figure>`).join('')}</div></div>`;
};

// anatomy: the vocabulary used throughout
const anatomyBlock = () => {
  const lab = (x, y, n, tx, ty) => `<line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" stroke="var(--mute)" stroke-width="1"/><circle cx="${x}" cy="${y}" r="3.5" class="svga"/><text x="${tx}" y="${ty + (ty < y ? -4 : 13)}" text-anchor="middle" class="svgt">${n}</text>`;
  return `<div class="diagram"><h3>The parts you’ll be looking at</h3><svg viewBox="0 0 640 230" role="img" aria-label="Labelled airliner side view">
  <path d="M60 110 C60 92 76 86 100 86 H470 L560 96 L566 104 L470 128 H100 C76 128 60 122 60 110Z" class="svgbody"/>
  <path d="M478 86 L540 24 H566 L560 96Z" class="svgbody"/><path d="M500 86 C470 86 440 82 420 86Z" class="svgbody"/>
  <path d="M232 124 H330 L372 150 H296Z" class="svgm" opacity=".75"/><rect x="214" y="126" width="62" height="24" rx="12" class="svgeng"/>
  <rect x="250" y="146" width="6" height="34" class="svgbody"/><circle cx="246" cy="184" r="8" class="svgbody"/><circle cx="262" cy="184" r="8" class="svgbody"/><rect x="96" y="128" width="4" height="40" class="svgbody"/><circle cx="98" cy="172" r="7" class="svgbody"/>
  <path d="M74 96 L92 92 L92 100 L72 101Z" fill="var(--bg)"/><rect x="118" y="95" width="9" height="22" rx="2" class="svga"/><rect x="296" y="98" width="7" height="13" rx="2" class="svga" opacity=".8"/><rect x="462" y="95" width="9" height="22" rx="2" class="svga"/>
  ${[...Array(20)].map((_, i) => `<rect x="${140 + i * 16 - (i > 9 ? -18 : 0)}" y="99" width="5" height="7" rx="2" fill="var(--bg)" opacity=".8"/>`).join('')}
  <path d="M290 150 L300 140" stroke="var(--acc)" stroke-width="4" stroke-linecap="round"/>
  ${lab(66, 106, 'Nose', 40, 60)}${lab(84, 97, 'Windshield', 110, 40)}${lab(122, 106, 'Door 1', 140, 56)}${lab(299, 104, 'Overwing exit', 300, 56)}${lab(466, 106, 'Rear door', 430, 56)}
  ${lab(440, 85, 'Dorsal fillet', 430, 22)}${lab(552, 40, 'Fin', 600, 24)}${lab(563, 100, 'Tail cone', 612, 130)}
  ${lab(240, 138, 'Nacelle', 180, 200)}${lab(254, 184, 'Main gear', 300, 214)}${lab(98, 170, 'Nose gear', 70, 210)}${lab(300, 140, 'Wingtip device', 380, 196)}${lab(340, 140, 'Wing root', 410, 168)}
  </svg></div>`;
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
  return `<div class="check" id="${id}" data-ans="${esc(b.ans || p.t)}"><div class="kicker">Quick check</div><div class="checkgrid"><figure>${img(p, 'Quick check photo')}</figure>
  <div><p class="ask" style="font-size:22px">${md(b.q || 'Which is it?')}</p><div class="choices">${b.opts.map(o => `<button data-o="${esc(o)}">${esc(TYPES[o] ? TYPES[o].name : FAMILIES[o] ? FAMILIES[o].name : o)}</button>`).join('')}</div>
  <div class="why" hidden><p>${md(b.why)}</p>${credit(p)}</div></div></div></div>`;
};
function wireChecks() {
  document.querySelectorAll('.check').forEach(el => el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || el.dataset.done) return;
    el.dataset.done = 1; const ans = el.dataset.ans;
    el.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.dataset.o === ans) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
    const w = el.querySelector('.why'); w.hidden = false;
    w.insertAdjacentHTML('afterbegin', `<div class="verdict ${b.dataset.o === ans ? 'ok' : 'no'}">${b.dataset.o === ans ? 'Right.' : 'Not this time.'}</div>`);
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

function viewHome() {
  const nx = nextLesson(), done = allLessons.filter(id => lessonScore(id) >= 0.8).length;
  const heroP = BYID[HOME_HERO] || PHOTOS[0];
  const seen = Object.values(S.stats).reduce((n, a) => n + a.length, 0);
  $app.innerHTML = `<section class="hero"><div class="wrap">
    <div><h1>Learn to name any airliner at a glance</h1>
    <p>Illustrated lessons show you exactly where to look. Then ${PHOTOS.length.toLocaleString()} real photos — taxiing, landing, at the gate, from below, in haze — drill it in until it’s automatic.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#lesson-${nx}">${done ? 'Continue' : 'Start'}: ${esc(LESSONS[nx].title)}</a><a class="btn ghost" href="#drill">Quick drill</a></div>
    <div class="meter"><div><b>${done}/${allLessons.length}</b><span>lessons passed</span></div><div><b>${Object.keys(FAMILIES).length}</b><span>families</span></div><div><b>${Object.keys(TYPES).length}</b><span>types</span></div><div><b>${PHOTOS.length}</b><span>photos</span></div></div></div>
    <figure class="photo">${img(heroP, 'Airliner')}</figure>
  </div></section>
  <div class="wrap"><section class="stage"><h2>How this course works</h2><div class="how">${HOW.map(([h, t]) => `<div><b>${esc(h)}</b><span>${md(t)}</span></div>`).join('')}</div></section>
  ${STAGES.map((s, si) => `<section class="stage"><div class="kicker">Stage ${si + 1}</div><h2>${esc(s.name)}</h2>${s.blurb ? `<p class="blurb">${md(s.blurb)}</p>` : ''}<div class="lessons">${s.lessons.map(id => {
    const L = LESSONS[id], sc = lessonScore(id), t = lessonThumb(id);
    return `<article class="lcard">${t ? `<img class="thumb" src="${esc(t.f)}" alt="" loading="lazy">` : `<div class="thumb ico">${silhouette('narrow')}</div>`}<div><h3>${esc(L.title)}</h3>
    <div class="meta">${esc(L.time)} · ${L.quiz ? L.quiz.n + ' questions' : 'reading'} ${!L.quiz && sc ? '<span class="score ok">read</span>' : ''}${L.quiz && sc != null ? `<span class="score ${sc >= 0.8 ? 'ok' : ''}">best ${Math.round(sc * 100)}%</span>` : ''}</div>
    <div class="acts">${L.blocks.length ? `<a class="btn quiet" href="#lesson-${id}">Lesson</a>` : ''}${L.quiz ? `<a class="btn" href="#quiz-${id}">Quiz</a>` : ''}</div></div></article>`;
  }).join('')}</div></section>`).join('')}
  <p class="note" style="padding:20px 0 40px">${seen} answers recorded in this browser. Pass a quiz at 80% to tick off a lesson. Progress is kept on this device only.</p></div>`;
}

function viewLesson(id) {
  const L = LESSONS[id]; if (!L) return viewHome();
  checkN = 0; usedInLesson = new Set(L.blocks.flatMap(b => [b.k === 'spot' || b.k === 'check' ? b.id : null, b.a, b.b]).filter(Boolean));  // pinned photos are never reused by strips
  const idx = allLessons.indexOf(id), prev = allLessons[idx - 1], next = allLessons[idx + 1];
  $app.innerHTML = `<section class="lhead"><div class="wrap"><div style="opacity:.85;font-weight:600">Stage ${STAGES.findIndex(s => s.lessons.includes(id)) + 1}: ${esc(STAGES.find(s => s.lessons.includes(id)).name)} · ${esc(L.time)}</div><h1>${esc(L.title)}</h1><p>${md(L.intro)}</p></div></section>
  <div class="wrap lbody">${L.blocks.map(block).join('')}
  ${L.takeaways ? `<div class="diagram"><h3>Take away</h3><ul class="take">${L.takeaways.map(x => `<li>${md(x)}</li>`).join('')}</ul></div>` : ''}
  ${L.quiz ? `<div class="cta"><div style="flex:1;min-width:200px"><b>Check yourself.</b> ${L.quiz.n} photos drawn from this lesson. Answer before you think too hard — then read why.</div><a class="btn" href="#quiz-${id}">Start the quiz</a></div>`
  : `<div class="cta"><div style="flex:1;min-width:200px"><b>No quiz for this one.</b> ${L.note ? md(L.note) : 'It sets up the vocabulary; every quiz after it uses it.'}</div><a class="btn" id="markread" href="#lesson-${next}">Got it — next lesson</a></div>`}
  <div class="pn">${prev ? `<a href="#lesson-${prev}">← ${esc(LESSONS[prev].title)}</a>` : '<span></span>'}${next ? `<a href="#lesson-${next}">${esc(LESSONS[next].title)} →</a>` : ''}</div></div>`;
  wireChecks();
  const mr = document.getElementById('markread'); if (mr) mr.addEventListener('click', () => { S.lessons[id] = 1; save(); });
}

// ---------- field guide ----------
function viewGuide() {
  const groups = {};
  Object.keys(FAMILIES).forEach(f => { const m = FAMILIES[f].maker; (groups[m] = groups[m] || []).push(f); });
  $app.innerHTML = `<section class="lhead"><div class="wrap"><h1>Field guide</h1><p>Every family and type in the course: what to look for, the numbers, door layouts, look-alikes and every photo. Use it to study, or to settle an argument at the window.</p></div></section>
  <div class="wrap panel">${Object.entries(groups).map(([m, fs]) => `<section><h2 style="margin-bottom:12px">${esc(m)}</h2><div class="gal">${fs.map(f => { const p = heroFam(f); return `<a class="gcard" href="#fam-${f}">${p ? img(p, FAMILIES[f].name) : ''}<h3>${esc(FAMILIES[f].name)}</h3><span class="note">${famTypes(f).map(t => esc(TYPES[t].name)).join(' · ')}</span></a>`; }).join('')}</div></section>`).join('')}</div>`;
}
function viewFamily(f) {
  const F = FAMILIES[f]; if (!F) return viewGuide();
  const ts = famTypes(f);
  const la = Object.keys(PAIRS).filter(k => k.split('|').includes(f)).map(k => { const o = k.split('|').find(x => x !== f); return FAMILIES[o] ? [o, PAIRS[k]] : null; }).filter(Boolean);
  $app.innerHTML = `<section class="lhead"><div class="wrap"><a href="#guide" class="crumb">Field guide</a><h1>${esc(F.name)}</h1><p>${md(F.about || '')}</p></div></section>
  <div class="wrap lbody">
  <div class="tells">${F.tells.map(t => `<div class="tell"><p>${md(t)}</p></div>`).join('')}</div>
  ${ts.length > 1 ? profilesBlock({ types: ts, title: 'The family, to scale' }) : profilesBlock({ types: ts, title: 'Side profile' })}
  ${ts.length > 1 ? compareBlock({ types: ts, title: 'Telling the variants apart' }) : ''}
  <div class="gal">${ts.map(t => { const p = heroOf(t); return `<a class="gcard" href="#type-${t}">${p ? img(p, TYPES[t].name) : ''}<h3>${esc(TYPES[t].name)}</h3><span class="note">${md(TYPES[t].tells[0])}</span></a>`; }).join('')}</div>
  ${la.length ? `<div><h2 class="sec">Commonly confused with</h2><div class="tells">${la.map(([o, tip]) => `<div class="tell"><h3><a href="#fam-${o}">${esc(FAMILIES[o].name)}</a></h3><p>${md(tip)}</p></div>`).join('')}</div></div>` : ''}
  </div>`;
}
function viewType(t) {
  const T = TYPES[t]; if (!T) return viewGuide();
  const sp = T.spec || {}, ps = BYTYPE[t] || [];
  const FN = { len: 'Length', span: 'Wingspan', doors: 'Doors & exits per side', engines: 'Engines', wingtip: 'Wingtips', gear: 'Main gear', nose: 'Nose & windshield', tail: 'Tail', other: 'Also look for', status: 'In service' };
  const la = lookalikes(t);
  $app.innerHTML = `<section class="lhead"><div class="wrap"><a href="#guide" class="crumb">Field guide</a> › <a href="#fam-${T.fam}" class="crumb">${esc(FAMILIES[T.fam].name)}</a><h1>${esc(T.name)}</h1>${T.about ? `<p>${md(T.about)}</p>` : ''}</div></section>
  <div class="wrap lbody">
  <div class="tgrid"><div>${heroOf(t) ? `<figure>${img(heroOf(t), T.name)}${credit(heroOf(t))}</figure>` : ''}</div>
  <div><h2 class="sec" style="margin-bottom:8px">Where to look</h2><ul class="take">${T.tells.map(x => `<li>${md(x)}</li>`).join('')}</ul>
  <table class="spec">${Object.keys(FN).filter(k => sp[k]).map(k => `<tr><th>${FN[k]}</th><td>${md(sp[k])}</td></tr>`).join('')}</table></div></div>
  ${profilesBlock({ types: [t], title: 'Side profile' })}
  ${la.length ? `<div><h2 class="sec">Don’t confuse it with</h2><div class="tells">${la.map(([o, tip]) => `<div class="tell"><h3><a href="#${TYPES[o] ? 'type' : 'fam'}-${o}">${esc(TYPES[o] ? TYPES[o].name : FAMILIES[o].name)}</a></h3><p>${md(tip)}</p></div>`).join('')}</div></div>` : ''}
  <div><h2 class="sec">All ${ps.length} photos</h2><div class="strip all">${ps.map(p => `<figure>${img(p, T.name)}${credit(p)}</figure>`).join('')}</div></div>
  <div class="cta"><div style="flex:1;min-width:200px"><b>Practise this one.</b> A short drill on ${esc(T.name)} and its look-alikes.</div><button class="btn" id="practise">Drill it</button></div>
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
function startQuiz(cfg) {
  const labels = poolLabels(cfg.level, cfg.pool);
  Q = { ...cfg, labels, photos: poolPhotos(cfg.level, cfg.pool, cfg.photoIds), i: 0, right: 0, misses: [], used: new Set(), cur: null };
  if (cfg.photoIds) Q.n = Math.min(Q.n, Q.photos.length);
  if (!Q.photos.length) { $app.innerHTML = '<div class="wrap panel">Nothing to quiz on here yet.</div>'; return; }
  nextQ();
}
function weight(label) {
  const a = acc(Q.level, label), n = (S.stats[Q.level + ':' + label] || []).length;
  return 1 + (a == null ? 1.5 : 3 * (1 - a)) + (n < 3 ? 1 : 0) + (Q.focus === label ? 3 : 0);
}
function photoWeight(p) { const h = S.ph[p.id]; return h == null ? 1.5 : h === 0 ? 4 : 1; }
function wpick(items, wf) { const ws = items.map(wf); let r = Math.random() * ws.reduce((a, b) => a + b, 0); for (let k = 0; k < items.length; k++) { r -= ws[k]; if (r <= 0) return items[k]; } return items[items.length - 1]; }
function nextQ() {
  if (Q.i >= Q.n) return viewSummary();
  let photo, label;
  if (Q.photoIds) { photo = Q.photos[Q.i]; label = labelOf(Q.level, photo.t); }
  else {
    const byLabel = {};
    Q.photos.forEach(p => { const l = labelOf(Q.level, p.t); (byLabel[l] = byLabel[l] || []).push(p); });
    const ls = Object.keys(byLabel);
    label = wpick(ls, weight);
    if (Q.cur && label === Q.cur.label && ls.length > 1 && Math.random() < 0.6) label = pick(ls.filter(l => l !== label));
    let cands = byLabel[label].filter(p => !Q.used.has(p.id)); if (!cands.length) cands = byLabel[label];
    photo = wpick(cands, photoWeight);
  }
  Q.used.add(photo.id);
  let opts;
  if (Q.all || Q.labels.length <= 5 || Q.level === 'maker' || Q.level === 'bin') opts = Q.labels.slice();
  else {
    const others = Q.labels.filter(l => l !== label);
    const conf = shuffle(others.filter(l => pairTip(l, label) || (Q.level === 'type' && famOf(l) === famOf(label))));
    const rest = shuffle(others.filter(l => !conf.includes(l)));
    opts = [label, ...conf.slice(0, 3), ...rest].slice(0, 4);
  }
  if (!opts.includes(label)) opts[0] = label;
  if (Q.level !== 'bin') opts = shuffle(opts);
  Q.cur = { label, photo, opts, answered: false };
  renderQ();
}
function renderQ() {
  const c = Q.cur, many = c.opts.length > 6;
  const ask = { type: 'Which type is this?', family: 'Which family is this?', maker: 'Who built it?', bin: 'Which engine layout?' }[Q.level];
  $app.innerHTML = `<div class="wrap quiz"><div class="qbar"><a class="btn quiet" href="${Q.back}">← ${esc(Q.backName)}</a><span class="lbl">${esc(Q.title)}</span><div class="prog"><i style="width:${Q.i / Q.n * 100}%"></i></div><span class="lbl">${Q.i + 1}/${Q.n} · ${Q.right} right</span></div>
  <div class="qgrid"><div><div class="qphoto">${img(c.photo, 'Mystery airliner')}</div><div id="cred"></div></div>
  <div><p class="ask">${ask}</p><div class="choices ${many ? 'many' : ''}" id="ch">${c.opts.map((o, i) => `<button data-o="${esc(o)}">${i < 9 ? `<kbd>${i + 1}</kbd>` : ''}${esc(nameOf(Q.level, o))}</button>`).join('')}</div><div id="fb"></div></div></div><div id="cmp"></div></div>`;
  document.getElementById('ch').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !c.answered) answer(b.dataset.o); });
}
function answer(o) {
  const c = Q.cur; c.answered = true; const ok = o === c.label;
  if (ok) Q.right++; else { Q.misses.push({ photo: c.photo, said: o, label: c.label }); const k = [c.label, o].sort().join('|'); S.conf[Q.level + ':' + k] = (S.conf[Q.level + ':' + k] || 0) + 1; }
  rec(Q.level, c.label, ok); S.ph[c.photo.id] = ok ? 1 : 0; save();
  document.querySelectorAll('#ch button').forEach(b => { b.disabled = true; if (b.dataset.o === c.label) b.classList.add('right'); else if (b.dataset.o === o) b.classList.add('wrong'); });
  const t = c.photo.t, fam = famOf(t);
  const tells = Q.level === 'type' ? TYPES[t].tells : Q.level === 'maker' ? (MAKERTELLS[FAMILIES[fam].maker] || FAMILIES[fam].tells) : FAMILIES[fam].tells;
  let vs = '', cmp = '';
  if (!ok) {
    const tip = Q.level === 'type' ? (pairTip(o, c.label) || (famOf(o) !== fam ? pairTip(famOf(o), fam) : '')) : Q.level === 'family' ? pairTip(o, c.label) : '';
    vs = tip ? `<div class="vs"><b>${esc(nameOf(Q.level, c.label))} vs ${esc(nameOf(Q.level, o))}:</b> ${md(tip)}</div>` : '';
    // show what the wrong answer actually looks like
    const other = Q.level === 'type' ? heroOf(o) : Q.level === 'family' ? heroFam(o) : null;
    const oTells = Q.level === 'type' ? TYPES[o].tells : Q.level === 'family' ? FAMILIES[o].tells : null;
    if (other && other.id !== c.photo.id) cmp = `<div class="cmpbox"><h3>For comparison: this is ${esc(nameOf(Q.level, o))}</h3><div class="pair"><figure>${img(c.photo, '')}<figcaption><b>This photo: ${esc(nameOf(Q.level, c.label))}</b></figcaption></figure><figure>${img(other, '')}<figcaption><b>${esc(nameOf(Q.level, o))}</b>${oTells ? `<ul>${oTells.slice(0, 3).map(x => `<li>${md(x)}</li>`).join('')}</ul>` : ''}</figcaption></figure></div></div>`;
  }
  const full = `${TYPES[t].name} · ${FAMILIES[fam].name}`;
  const binNote = Q.level === 'bin' ? `<p style="margin:6px 0 0">${md(BINS[c.label].tip)}</p>` : '';
  document.getElementById('fb').innerHTML = `<div class="fb"><div class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Correct' : 'Not quite'}</div><h3><a href="#type-${t}" target="_blank">${esc(full)}</a></h3>${binNote}
  <div style="margin-top:8px;font-weight:600">Where to look</div><ul>${tells.map(x => `<li>${md(x)}</li>`).join('')}</ul>${vs}
  <div class="row"><button class="btn" id="nx">${Q.i + 1 >= Q.n ? 'See results' : 'Next'} <kbd style="font:600 12px Barlow;opacity:.8">Enter</kbd></button></div></div>`;
  document.getElementById('cmp').innerHTML = cmp;
  document.getElementById('cred').innerHTML = credit(c.photo);
  document.getElementById('nx').addEventListener('click', advance);
  document.getElementById('nx').focus({ preventScroll: true });
}
const advance = () => { Q.i++; nextQ(); window.scrollTo({ top: 0 }); };
function viewSummary() {
  const pct = Q.right / Q.n;
  if (Q.lesson) { S.lessons[Q.lesson] = Math.max(S.lessons[Q.lesson] || 0, pct); save(); }
  const idx = Q.lesson ? allLessons.indexOf(Q.lesson) : -1, nx = idx >= 0 ? allLessons[idx + 1] : null;
  $app.innerHTML = `<div class="wrap panel summary"><div class="big">${Math.round(pct * 100)}%</div><h2>${Q.right} of ${Q.n} — ${pct >= 0.9 ? 'excellent.' : pct >= 0.8 ? 'passed.' : 'keep at it: misses come back more often.'}</h2>
  <div class="opts"><button class="btn" id="again">Go again</button>${Q.misses.length ? '<button class="btn quiet" id="miss">Retry these photos</button>' : ''}${nx && pct >= 0.8 ? `<a class="btn quiet" href="#lesson-${nx}">Next: ${esc(LESSONS[nx].title)}</a>` : ''}<a class="btn quiet" href="${Q.back}">${esc(Q.backName)}</a></div>
  ${Q.misses.length ? `<h3>Your misses</h3><div class="misses">${Q.misses.map(m => `<figure>${img(m.photo, '')}<figcaption><b><a href="#type-${m.photo.t}">${esc(TYPES[m.photo.t].name)}</a></b><br><span class="note">You said ${esc(nameOf(Q.level, m.said))}</span></figcaption></figure>`).join('')}</div>` : ''}</div>`;
  const cfg = { level: Q.level, pool: Q.pool, n: Q.n, title: Q.title, back: Q.back, backName: Q.backName, lesson: Q.lesson, all: Q.all, focus: Q.focus };
  document.getElementById('again').onclick = () => startQuiz(cfg);
  const m = document.getElementById('miss');
  if (m) m.onclick = () => startQuiz({ ...cfg, photoIds: shuffle(Q.misses.map(x => x.photo.id)), n: Q.misses.length, lesson: null, title: 'Retry your misses' });
}

// ---------- drill ----------
const DECKS = () => [
  ['review', 'Review: photos I got wrong', { level: 'type', pool: 'review' }],
  ['weak-type', 'My weakest types', { level: 'type', pool: 'weak' }],
  ['fam-all', 'Every family', { level: 'family', pool: 'all' }],
  ['type-all', 'Every type', { level: 'type', pool: 'all' }],
  ['maker', 'Who built it?', LESSONS.maker2.quiz],
  ['bins', 'Engine layout', LESSONS.shape.quiz],
  ...allLessons.filter(id => LESSONS[id].quiz && !['shape', 'maker2', 'famexam', 'final'].includes(id)).map(id => ['l-' + id, LESSONS[id].title, LESSONS[id].quiz]),
];
function weakTypes() {
  const scored = Object.keys(TYPES).map(t => [t, acc('type', t)]);
  const seen = scored.filter(x => x[1] != null).sort((a, b) => a[1] - b[1]).slice(0, 8).map(x => x[0]);
  return seen.length >= 4 ? seen : Object.keys(TYPES).filter(t => quizzable(t).length);
}
let drillPrefs = { deck: 'fam-all', n: '20', mode: '4' };
try { Object.assign(drillPrefs, JSON.parse(localStorage.getItem(KEY + '.drill') || '{}')); } catch (e) {}
function viewDrill() {
  const missed = Object.keys(S.ph).filter(i => S.ph[i] === 0 && BYID[i]);
  $app.innerHTML = `<section class="lhead"><div class="wrap"><h1>Drill</h1><p>Mixed photo practice. Types you miss come up more often, and photos you got wrong come back until you get them right.</p></div></section>
  <div class="wrap panel"><div class="opts"><label for="deck">Deck</label><select id="deck">${DECKS().map(d => `<option value="${d[0]}">${esc(d[1])}${d[0] === 'review' ? ` (${missed.length})` : ''}</option>`).join('')}</select>
  <label for="nq">Questions</label><select id="nq"><option>10</option><option>20</option><option>40</option><option>80</option></select>
  <label for="mode">Choices</label><select id="mode"><option value="4">4, from look-alikes</option><option value="all">All in the deck (hard)</option></select>
  <button class="btn" id="go">Start</button></div>
  <p class="note">“All in the deck” shows every option at once, so it tests recall rather than recognition. Try it once multiple choice feels easy.</p><p class="note" id="dmsg"></p></div>`;
  const d = document.getElementById('deck'), n = document.getElementById('nq'), m = document.getElementById('mode');
  d.value = drillPrefs.deck; n.value = drillPrefs.n; m.value = drillPrefs.mode;
  document.getElementById('go').onclick = () => {
    drillPrefs = { deck: d.value, n: n.value, mode: m.value }; try { localStorage.setItem(KEY + '.drill', JSON.stringify(drillPrefs)); } catch (e) {}
    const deck = DECKS().find(x => x[0] === d.value); let pool = deck[2].pool;
    if (pool === 'review') {
      if (!missed.length) { document.getElementById('dmsg').textContent = 'Nothing to review yet: photos you miss will collect here.'; return; }
      const ts = [...new Set(missed.map(i => BYID[i].t))];
      const extra = [...new Set(ts.flatMap(t => lookalikes(t).map(x => x[0]).filter(o => TYPES[o])))];
      return startQuiz({ level: 'type', pool: [...new Set([...ts, ...extra])].filter(x => quizzable(x).length), photoIds: shuffle(missed), n: Math.min(+n.value, missed.length), title: deck[1], back: '#drill', backName: 'Drill', all: m.value === 'all' });
    }
    if (pool === 'weak') pool = weakTypes();
    startQuiz({ level: deck[2].level, pool, n: +n.value, title: deck[1], back: '#drill', backName: 'Drill', all: m.value === 'all' });
  };
}

// ---------- progress ----------
function bars(level, keys) {
  return `<div class="bars">${keys.map(k => { const a = acc(level, k), n = (S.stats[level + ':' + k] || []).length;
    const href = level === 'type' ? `#type-${k}` : level === 'family' ? `#fam-${k}` : null;
    return `<div class="barrow"><span>${href ? `<a href="${href}">${esc(nameOf(level, k))}</a>` : esc(nameOf(level, k))}</span><span class="track"><i class="${a >= 0.8 ? 'ok' : ''}" style="width:${a == null ? 0 : Math.max(3, a * 100)}%"></i></span><span class="n">${a == null ? '—' : Math.round(a * 100) + '%'}${n ? ` · ${n}` : ''}</span></div>`; }).join('')}</div>`;
}
function viewProgress() {
  const conf = Object.entries(S.conf).sort((a, b) => b[1] - a[1]).slice(0, 10);
  $app.innerHTML = `<section class="lhead"><div class="wrap"><h1>Progress</h1><p>Accuracy over your last 10 sightings of each family and type. Green means 80% or better.</p></div></section>
  <div class="wrap panel">${conf.length ? `<div><h2>Your most common mix-ups</h2><div class="bars" style="margin-top:10px">${conf.map(([k, v]) => { const [lvl, pair] = k.split(':'); const [a, b] = pair.split('|');
    return `<div class="barrow wide"><span>${esc(nameOf(lvl, a))} ↔ ${esc(nameOf(lvl, b))}</span><span class="note">${md((lvl === 'type' || lvl === 'family') ? (pairTip(a, b) || '') : '')}</span><span class="n">${v}×</span></div>`; }).join('')}</div></div>` : ''}
  <div class="cols"><div><h2 style="margin-bottom:10px">Families</h2>${bars('family', Object.keys(FAMILIES))}</div><div><h2 style="margin-bottom:10px">Types</h2>${bars('type', Object.keys(TYPES))}</div></div>
  <div><button class="btn quiet" id="reset">Reset all progress</button> <span class="note" id="rmsg"></span></div></div>`;
  const r = document.getElementById('reset'); let armed = false;
  r.onclick = () => { if (!armed) { armed = true; r.textContent = 'Click again to erase everything'; return; } S = { stats: {}, lessons: {}, conf: {}, ph: {}, checks: {} }; save(); viewProgress(); };
}

// ---------- credits ----------
function viewCredits() {
  $app.innerHTML = `<section class="lhead"><div class="wrap"><h1>Photo credits</h1><p>All ${PHOTOS.length} photos come from Wikimedia Commons under the licences shown. Thanks to every photographer.</p></div></section>
  <div class="wrap panel"><div class="scroll"><table id="credits"><thead><tr><th>Aircraft</th><th>Photographer</th><th>Licence</th><th>Source</th></tr></thead><tbody>${PHOTOS.map(p => `<tr><td>${esc(TYPES[p.t].name)}</td><td>${esc(p.by)}</td><td>${esc(p.lic)}</td><td><a href="${esc(p.src)}" target="_blank" rel="noopener">Commons page</a></td></tr>`).join('')}</tbody></table></div></div>`;
}

// ---------- routing ----------
function route() {
  const h = location.hash.slice(1) || 'home';
  const navKey = /^(lesson|quiz)-/.test(h) ? 'home' : /^(type|fam)-/.test(h) ? 'guide' : h;
  document.querySelectorAll('header nav a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + navKey));
  document.querySelectorAll('header nav a[aria-current]').forEach(a => a.setAttribute('aria-current', 'page'));
  if (h.startsWith('lesson-')) viewLesson(h.slice(7));
  else if (h.startsWith('quiz-')) { const id = h.slice(5), L = LESSONS[id]; if (!L) return viewHome(); if (!L.quiz) return viewLesson(id); startQuiz({ ...L.quiz, title: L.title, back: L.blocks.length ? '#lesson-' + id : '#home', backName: L.blocks.length ? 'Lesson' : 'Course', lesson: id }); }
  else if (h.startsWith('type-')) viewType(h.slice(5));
  else if (h.startsWith('fam-')) viewFamily(h.slice(4));
  else if (h === 'guide') viewGuide();
  else if (h === 'drill') viewDrill();
  else if (h === 'progress') viewProgress();
  else if (h === 'credits') viewCredits();
  else viewHome();
  if (!h.startsWith('quiz-')) window.scrollTo({ top: 0 });
}
addEventListener('hashchange', route);
addEventListener('keydown', e => {
  if (!Q || !Q.cur || !document.getElementById('ch')) return;
  if (e.target.tagName === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (!Q.cur.answered && /^[1-9]$/.test(e.key)) { const o = Q.cur.opts[+e.key - 1]; if (o) answer(o); }
  else if (Q.cur.answered && (e.key === 'Enter' || e.key === ' ') && document.getElementById('nx')) { e.preventDefault(); advance(); }
});

fetch('photos.json', { cache: 'no-cache' }).then(r => r.json()).then(list => {
  PHOTOS = list.filter(p => TYPES[p.t]);
  PHOTOS.forEach(p => { BYID[p.id] = p; (BYTYPE[p.t] = BYTYPE[p.t] || []).push(p); });
  try { route(); } catch (e) { console.error(e); $app.innerHTML = `<div class="wrap" style="padding:40px 16px">Something went wrong drawing this page: <code>${esc(e.message)}</code>. <a href="#home">Back to the course</a></div>`; }
}).catch(e => { console.error(e); $app.innerHTML = '<div class="wrap" style="padding:40px 16px">Couldn’t load the photo list. Reload to try again.</div>'; });
}
