/* Achievement Center — vanilla JS PWA. Data lives in IndexedDB on this device. */
(() => {
'use strict';

/* ---------- constants ---------- */
const TIERS = {
  silver:  { label: 'Silver',  color: '#cdd6e4', min: 10,  max: 100,  def: 30,  step: 5 },
  gold:    { label: 'Gold',    color: '#f3c95b', min: 50,  max: 200,  def: 90,  step: 5 },
  diamond: { label: 'Diamond', color: '#9fe6ff', min: 150, max: 1000, def: 300, step: 10 },
};
const TIER_ORDER = { silver: 0, gold: 1, diamond: 2 };
const COVERS = [
  'radial-gradient(circle at 80% -10%,#2f7bff,transparent 60%),linear-gradient(135deg,#0a1a3c,#03060d)',
  'linear-gradient(180deg,#1b3f8f,#0a1630 60%,#03060d)',
  'radial-gradient(circle at 20% 120%,#5aa2ff,transparent 55%),linear-gradient(135deg,#071229,#02040a)',
  'repeating-linear-gradient(120deg,rgba(90,162,255,.14) 0 2px,transparent 2px 14px),linear-gradient(#081430,#03060d)',
  'radial-gradient(circle at 50% 130%,#f3c95b,transparent 55%),linear-gradient(#0d1730,#04070f)',
  'radial-gradient(circle at 30% 20%,#9fe6ff,transparent 45%),radial-gradient(circle at 80% 90%,#8b7bff,transparent 50%),linear-gradient(#060c1c,#03060d)',
  'linear-gradient(160deg,#0f5c5a,#062a33 55%,#03060d)',
  'radial-gradient(circle at 70% 30%,#ff7a8a,transparent 50%),linear-gradient(135deg,#2a0f3a,#05040d)',
  'linear-gradient(180deg,#ff9a5a,#b3366b 45%,#1a0b2e 80%)',
  'radial-gradient(ellipse at 50% 120%,#3ad1a0,transparent 60%),linear-gradient(#04201c,#02080a)',
  'repeating-radial-gradient(circle at 30% 40%,rgba(255,255,255,.06) 0 2px,transparent 2px 18px),linear-gradient(135deg,#1d2a4a,#05080f)',
  'linear-gradient(135deg,#e9fbff 0%,#8fdcff 30%,#6b5bff 70%,#120b33 100%)',
];
const SWATCHES = ['tier', '#ffffff', '#9fe6ff', '#5aa2ff', '#f3c95b', '#ff9a5a', '#ff7a8a', '#c7b8ff', '#7cf0b4'];
const PRESETS = [
  ['First 5K', 'Run 5 kilometres without stopping.', 'running-shoe', 'silver', 30],
  ['Half marathon', 'Finish a 21 km race.', 'sprint', 'gold', 150],
  ['Marathon', 'Finish a full 42 km marathon.', 'laurel-crown', 'diamond', 500],
  ['Bookworm', 'Read 12 books in one year.', 'book-pile', 'gold', 120, 12, 'books'],
  ['Polyglot', 'Hold a 10 minute conversation in a new language.', 'open-book', 'gold', 150],
  ['Far East', 'Visit Japan.', 'airplane', 'gold', 120],
  ['Northern lights', 'See the aurora borealis with your own eyes.', 'snowflake-1', 'gold', 150],
  ['Summit', 'Stand on top of a mountain over 3,000 m.', 'mountaintop', 'gold', 180],
  ['Into the blue', 'Go scuba diving in the open sea.', 'diving-helmet', 'gold', 120],
  ['Free fall', 'Do a skydive.', 'parachute', 'gold', 160],
  ['Small step', 'Walk on the Moon.', 'astronaut-helmet', 'diamond', 1000],
  ['Stargazer', 'Spot Saturn’s rings through a telescope.', 'telescope', 'silver', 40],
  ['Hand-made', 'Cook fresh pasta from scratch.', 'chef-toque', 'silver', 40],
  ['Home chef', 'Host a dinner and cook every course.', 'cook', 'gold', 90],
  ['First song', 'Learn to play a full song on guitar.', 'guitar', 'silver', 60],
  ['On stage', 'Perform live in front of an audience.', 'microphone', 'gold', 150],
  ['Ivory keys', 'Play a piece on piano with both hands.', 'grand-piano', 'gold', 120],
  ['Iron will', 'Go to the gym 50 times.', 'weight-lifting-up', 'gold', 100, 50, 'sessions'],
  ['Centurion', 'Ride 100 km on a bike in one day.', 'dutch-bike', 'gold', 150],
  ['Zen', 'Meditate 30 days in a row.', 'lotus', 'silver', 60, 30, 'days'],
  ['Saver', 'Build an emergency fund of 6 months.', 'piggy-bank', 'gold', 180],
  ['Home sweet home', 'Buy your own home.', 'house', 'diamond', 600],
  ['Shutterbug', 'Have a photo printed and framed.', 'photo-camera', 'silver', 30],
  ['Director', 'Make a short film from start to finish.', 'film-strip', 'gold', 140],
  ['Grandmaster', 'Beat someone rated above you at chess.', 'chess-knight', 'silver', 50],
  ['Green thumb', 'Grow something you can eat.', 'plant-seed', 'silver', 30],
  ['Best friend', 'Adopt a pet.', 'dog-bowl', 'gold', 120],
  ['Island time', 'Spend a week on a tropical island.', 'palm-tree', 'gold', 100],
  ['World tour', 'Visit 30 countries.', 'globe', 'diamond', 500, 30, 'countries'],
  ['Brainiac', 'Finish an online course.', 'brain', 'silver', 50],
  ['Graduate', 'Earn a degree.', 'star-medal', 'diamond', 400],
  ['Party host', 'Throw a party for 20+ people.', 'party-popper', 'silver', 40],
  ['Dragon slayer', 'Face your biggest fear.', 'dragon-head', 'diamond', 300],
  ['Champion', 'Win a competition.', 'trophy-cup', 'gold', 150],
  ['Rocket man', 'Watch a rocket launch in person.', 'rocket', 'gold', 150],
  ['Sommelier', 'Visit a vineyard and do a tasting.', 'wine-glass', 'silver', 30],
];
const DEFAULT_RANKS = { 1: 'Rookie', 5: 'Explorer', 10: 'Veteran', 15: 'Legend' };

/* ---------- tiny helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('en-US');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmtDate = ms => new Date(ms).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

/* ---------- IndexedDB ---------- */
const DBN = 'achievement-center';
let dbp = null;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DBN, 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      d.createObjectStore('ach', { keyPath: 'id' });
      d.createObjectStore('blobs', { keyPath: 'id' });
      d.createObjectStore('kv');
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function tx(store, mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode);
    let out;
    const s = Array.isArray(store) ? store.map(n => t.objectStore(n)) : t.objectStore(store);
    const r = fn(s);
    if (r && 'onsuccess' in r) r.onsuccess = () => { out = r.result; };
    t.oncomplete = () => res(out);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error);
  });
}
const getAll = store => tx(store, 'readonly', s => s.getAll());
const put = (store, v, k) => tx(store, 'readwrite', s => k === undefined ? s.put(v) : s.put(v, k));
const del = (store, k) => tx(store, 'readwrite', s => s.delete(k));
const getOne = (store, k) => tx(store, 'readonly', s => s.get(k));

/* ---------- state ---------- */
let list = [];
let settings = { sound: null, volume: 90, ranks: { ...DEFAULT_RANKS } };
const blobUrls = new Map();
const filt = { state: 'all', tier: 'any', q: '', sort: 'new' };
let featured = {};
let allIcons = null;

async function blobUrl(id) {
  if (!id) return '';
  if (blobUrls.has(id)) return blobUrls.get(id);
  const rec = await getOne('blobs', id);
  if (!rec) return '';
  const u = URL.createObjectURL(rec.blob);
  blobUrls.set(id, u);
  return u;
}
async function saveSettings() { await put('kv', settings, 'settings'); }

/* ---------- levels ---------- */
const stepOf = L => 200 + 100 * (L - 1) + 10 * (L - 1) ** 2; // points to go from L to L+1 (placeholder curve)
const NC = [0, 0];
const need = L => { if (L <= 1) return 0; while (NC.length <= L) { const k = NC.length - 1; NC.push(NC[k] + stepOf(k)); } return NC[L]; };
const levelOf = p => { let L = 1; while (need(L + 1) <= p) L++; return L; };
const rankStart = L => L < 5 ? 1 : Math.floor(L / 5) * 5;
const ROM = n => { let r = ''; for (const [a, b] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]) while (n >= a) { r += b; n -= a; } return r; };
const title = L => { const n = settings.ranks[rankStart(L)]; const k = L - rankStart(L) + 1; return n ? (k === 1 ? n : n + ' ' + ROM(k)) : 'Level ' + L; };
const totalPts = () => list.reduce((s, a) => s + (a.unlockedAt ? a.points : 0), 0);

/* ---------- rendering ---------- */
function iconHTML(a, size) {
  const color = a.iconColor && a.iconColor !== 'tier' ? a.iconColor : TIERS[a.tier].color;
  if (a.icon && a.icon.type === 'img' && a.icon.url) return `<div class="icon" ${size ? `style="width:${size}px;height:${size}px"` : ''}><img src="${esc(a.icon.url)}" alt=""></div>`;
  const body = a.icon && a.icon.body ? a.icon.body : (featured['trophy-cup'] || '');
  return `<div class="icon" style="color:${esc(color)}${size ? `;width:${size}px;height:${size}px` : ''}"><svg viewBox="0 0 512 512" aria-hidden="true">${body}</svg></div>`;
}
function coverCSS(a) {
  if (a.cover && a.cover.type === 'img' && a.cover.url) return `background-image:url('${a.cover.url}')`;
  const i = a.cover && Number.isInteger(a.cover.i) ? a.cover.i : 0;
  return `background:${COVERS[i % COVERS.length]}`;
}
function counterHTML(a, big) {
  if (!a.counter) return '';
  const { value = 0, target, unit } = a.counter;
  const pct = clamp(value / target * 100, 0, 100);
  return `<div class="cnt"><button type="button" data-act="dec" aria-label="Minus one" ${value <= 0 ? 'disabled' : ''}>−</button><div class="bar"><i style="width:${pct}%"></i></div><span>${fmt(value)} / ${fmt(target)}${unit ? ' ' + esc(unit) : ''}</span><button type="button" data-act="inc" aria-label="Plus one">+</button></div>`;
}
function cardHTML(a, preview) {
  const t = TIERS[a.tier];
  const st = a.unlockedAt ? 'unlocked' : 'locked';
  return `<article class="card ${st} ${a.tier}" style="--t:${t.color}" data-id="${esc(a.id)}" ${preview ? '' : 'tabindex="0" role="button"'} aria-label="${esc(a.name)}, ${t.label}, ${st}">
    <div class="cv" style="${coverCSS(a)}"></div>
    <span class="badge">${t.label}</span>
    <div class="ic">${iconHTML(a)}</div>
    <div class="bd">
      <h3>${esc(a.name || 'Untitled')}</h3>
      ${a.desc ? `<p>${esc(a.desc)}</p>` : ''}
      ${counterHTML(a)}
      <div class="meta"><span><b>${fmt(a.points)}</b> pts</span><span>${a.unlockedAt ? 'Unlocked ' + fmtDate(a.unlockedAt) : 'Locked'}</span></div>
      ${!a.unlockedAt && !preview ? `<button type="button" class="unlockbtn primary" data-act="unlock">Unlock</button>` : ''}
    </div>
  </article>`;
}
function visible() {
  const q = filt.q.trim().toLowerCase();
  let r = list.filter(a =>
    (filt.state === 'all' || (filt.state === 'locked' ? !a.unlockedAt : !!a.unlockedAt)) &&
    (filt.tier === 'any' || a.tier === filt.tier) &&
    (!q || (a.name + ' ' + (a.desc || '')).toLowerCase().includes(q)));
  const by = {
    new: (x, y) => y.createdAt - x.createdAt,
    tier: (x, y) => TIER_ORDER[y.tier] - TIER_ORDER[x.tier] || y.points - x.points,
    points: (x, y) => y.points - x.points,
    name: (x, y) => x.name.localeCompare(y.name),
    unlocked: (x, y) => (y.unlockedAt || 0) - (x.unlockedAt || 0),
  }[filt.sort];
  return r.sort(by);
}
function renderGrid() {
  const v = visible();
  $('#grid').innerHTML = v.map(a => cardHTML(a)).join('');
  $('#empty').hidden = list.length > 0;
  if (list.length && !v.length) $('#grid').innerHTML = `<p class="muted" style="grid-column:1/-1;text-align:center;padding:40px 0">Nothing matches these filters.</p>`;
}
function renderProfile(prevLevel) {
  const p = totalPts(), L = levelOf(p), a = need(L), b = need(L + 1), pc = (p - a) / (b - a) * 100;
  const done = list.filter(x => x.unlockedAt).length;
  $('#pLevel').textContent = L;
  $('#pTitle').textContent = title(L);
  $('#ringBtn').style.setProperty('--p', pc + '%');
  $('#pBar').style.width = pc + '%';
  $('#pNext').textContent = `${fmt(b - p)} points to level ${L + 1}`;
  $('#sPts').textContent = fmt(p);
  $('#sCnt').textContent = `${done} / ${list.length}`;
  $('#sPct').textContent = (list.length ? Math.round(done / list.length * 100) : 0) + '%';
  if (prevLevel && L > prevLevel) { const r = $('#ringBtn'); r.classList.remove('up'); void r.offsetWidth; r.classList.add('up'); }
}
function render() { renderGrid(); renderProfile(); }

/* ---------- load ---------- */
async function hydrate(a) {
  if (a.icon && a.icon.type === 'img') a.icon.url = await blobUrl(a.icon.blob);
  if (a.cover && a.cover.type === 'img') a.cover.url = await blobUrl(a.cover.blob);
  return a;
}
const strip = a => { const c = structuredClone(a); if (c.icon) delete c.icon.url; if (c.cover) delete c.cover.url; return c; };
async function saveAch(a) { await put('ach', strip(a)); }
async function load() {
  try { featured = await (await fetch('assets/featured-icons.json')).json(); } catch (e) { featured = {}; }
  try {
    const s = await getOne('kv', 'settings');
    if (s) settings = { ...settings, ...s, ranks: s.ranks || { ...DEFAULT_RANKS } };
    list = await getAll('ach');
    await Promise.all(list.map(hydrate));
  } catch (e) {
    flash('Storage is not available in this browser, so nothing will be saved.');
  }
  render();
}

/* ---------- sound ---------- */
let actx = null, customBuf = null, customFor = null, fallbackBuf = null;
const ac = () => {
  if (!actx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; actx = new C(); }
  if (actx.state === 'suspended') actx.resume();
  return actx;
};
function tone(c, o, f, t, dur, vol) { const os = c.createOscillator(), g = c.createGain(); os.type = 'sine'; os.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur); os.connect(g); g.connect(o); os.start(t); os.stop(t + dur + .05); }
async function getFallback() {
  if (fallbackBuf) return fallbackBuf;
  const c = ac(), O = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = c.sampleRate, oc = new O(2, Math.ceil(sr * 3.5), sr);
  const o = oc.createGain(); o.gain.value = .55; const d = oc.createDelay(); d.delayTime.value = .17; const fb = oc.createGain(); fb.gain.value = .32; const lp = oc.createBiquadFilter(); lp.frequency.value = 5200;
  o.connect(oc.destination); o.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(oc.destination);
  const n = oc.createBuffer(1, sr * .5, sr), nd = n.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const ns = oc.createBufferSource(); ns.buffer = n; const bp = oc.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 2; bp.frequency.setValueAtTime(700, 0); bp.frequency.exponentialRampToValueAtTime(7000, .38);
  const ng = oc.createGain(); ng.gain.setValueAtTime(0, 0); ng.gain.linearRampToValueAtTime(.12, .3); ng.gain.exponentialRampToValueAtTime(.001, .48); ns.connect(bp); bp.connect(ng); ng.connect(o); ns.start(0);
  const h = .34; [987.8, 1318.5, 1661.2, 1975.5].forEach((f, i) => { tone(oc, o, f, h + i * .012, 1.8, .16); tone(oc, o, f * 3.01, h + i * .012, .4, .03); });
  [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => tone(oc, o, 2637 * 2 ** (((i * 5) % 12) / 12), h + .08 + i * .055, .35, .045));
  return fallbackBuf = await oc.startRendering();
}
async function getSoundBuf() {
  const c = ac(); if (!c) return null;
  if (settings.sound) {
    if (customBuf && customFor === settings.sound.blob) return customBuf;
    try {
      const rec = await getOne('blobs', settings.sound.blob);
      if (rec) { customBuf = await c.decodeAudioData(await rec.blob.arrayBuffer()); customFor = settings.sound.blob; return customBuf; }
    } catch (e) { /* fall through */ }
  }
  return getFallback();
}
const envCache = new WeakMap();
function envelope(b) {
  if (envCache.has(b)) return envCache.get(b);
  const n = b.length, ch = []; for (let i = 0; i < b.numberOfChannels; i++) ch.push(b.getChannelData(i));
  const W = Math.round(b.sampleRate * .02), N = Math.ceil(n / W), e = new Float32Array(N);
  for (let w = 0; w < N; w++) { let s = 0, m = 0; for (let j = w * W; j < Math.min(n, (w + 1) * W); j++) { for (const x of ch) s += x[j] * x[j]; m++; } e[w] = Math.sqrt(s / ((m * ch.length) || 1)); }
  const r = new Float32Array(N); let mx = 0; for (let w = N - 1; w >= 0; w--) { mx = Math.max(mx, e[w]); r[w] = mx; }
  const pk = r[0] || 1, lv = Array.from(r, v => 20 * Math.log10(v / pk + 1e-9));
  envCache.set(b, lv); return lv;
}
async function playSound() {
  const c = ac(); if (!c) return null;
  const b = await getSoundBuf(); if (!b) return null;
  const s = c.createBufferSource(), g = c.createGain();
  g.gain.value = clamp(settings.volume, 0, 100) / 100;
  s.buffer = b; s.connect(g); g.connect(c.destination);
  const t0 = c.currentTime + .03; s.start(t0);
  return { t0, lv: envelope(b), dur: b.duration };
}

/* ---------- toasts (fade with the sound) ---------- */
const queue = []; let busy = false;
function enqueue(job) { queue.push(job); if (!busy) nextToast(); }
async function nextToast() {
  const job = queue.shift(); if (!job) { busy = false; return; } busy = true;
  const el = document.createElement('div');
  if (job.level) {
    el.className = 'toast lv'; el.style.setProperty('--t', '#5aa2ff');
    el.innerHTML = `<div class="icon">${job.level}</div><div><em>Level up</em><strong>${esc(title(job.level))}</strong><span>You reached level ${job.level}. ${fmt(need(job.level + 1) - totalPts())} points to the next one.</span></div>`;
  } else {
    const a = job.a, t = TIERS[a.tier];
    el.className = 'toast ' + a.tier; el.style.setProperty('--t', t.color);
    el.innerHTML = `${iconHTML(a)}<div><em>${t.label} achievement unlocked · +${fmt(a.points)}</em><strong>${esc(a.name)}</strong>${a.desc ? `<span>${esc(a.desc)}</span>` : ''}</div>`;
    if (!reduced()) {
      const n = a.tier === 'diamond' ? 18 : 9, cols = a.tier === 'diamond' ? ['#e9fbff', '#8fdcff', '#c7b8ff', '#fff'] : [t.color];
      for (let k = 0; k < n; k++) { const s = document.createElement('i'); s.className = 'spark'; const ang = k / n * 6.283, r = 30 + Math.random() * 34; s.style.cssText = `left:41px;top:41px;background:${cols[k % cols.length]};--dx:${Math.cos(ang) * r}px;--dy:${Math.sin(ang) * r}px`; el.appendChild(s); }
    }
  }
  $('#toasts').appendChild(el);
  const done = () => { el.remove(); nextToast(); };
  let p = null; try { p = await playSound(); } catch (e) { p = null; }
  if (!p) { setTimeout(() => { el.style.transition = 'opacity .6s'; el.style.opacity = 0; setTimeout(done, 600); }, 4500); return; }
  const c = actx, HI = -8, LO = -42, step = .02;
  const f = () => {
    const t = c.currentTime - p.t0;
    const db = t < 0 ? 0 : p.lv[Math.min(p.lv.length - 1, Math.max(0, Math.floor(t / step)))];
    const o = clamp((db - LO) / (HI - LO), 0, 1);
    el.style.opacity = o; el.style.transform = `translateY(${(1 - o) * -14}px)`;
    if (t >= p.dur || db <= LO) { done(); return; }
    requestAnimationFrame(f);
  };
  setTimeout(() => requestAnimationFrame(f), 560);
}

/* ---------- actions ---------- */
let flashTimer = null;
function flash(msg, actionLabel, action) {
  $$('.flash').forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'flash'; el.setAttribute('role', 'status');
  el.innerHTML = `<span>${esc(msg)}</span>`;
  if (actionLabel) { const b = document.createElement('button'); b.textContent = actionLabel; b.onclick = () => { el.remove(); action(); }; el.appendChild(b); }
  document.body.appendChild(el);
  clearTimeout(flashTimer); flashTimer = setTimeout(() => el.remove(), actionLabel ? 7000 : 4000);
}
async function unlock(a) {
  if (a.unlockedAt) return;
  ac();
  const prev = levelOf(totalPts());
  a.unlockedAt = Date.now();
  await saveAch(a);
  const now = levelOf(totalPts());
  render(); renderProfile(prev);
  enqueue({ a });
  for (let L = prev + 1; L <= now; L++) enqueue({ level: L });
  flash(`Unlocked ${a.name}`, 'Undo', () => relock(a));
}
async function relock(a) {
  a.unlockedAt = null;
  await saveAch(a); render();
}
async function bump(a, d) {
  if (!a.counter) return;
  a.counter.value = clamp((a.counter.value || 0) + d, 0, 1e9);
  await saveAch(a);
  if (!a.unlockedAt && a.counter.value >= a.counter.target) { await unlock(a); return; }
  render();
}
async function removeAch(a) {
  await del('ach', a.id);
  for (const x of [a.icon, a.cover]) if (x && x.type === 'img' && x.blob) { await del('blobs', x.blob); blobUrls.delete(x.blob); }
  list = list.filter(x => x.id !== a.id); render();
}

/* grid events */
$('#grid').addEventListener('click', e => {
  const card = e.target.closest('.card'); if (!card) return;
  const a = list.find(x => x.id === card.dataset.id); if (!a) return;
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'unlock') unlock(a);
  else if (act === 'inc') { ac(); bump(a, 1); }
  else if (act === 'dec') bump(a, -1);
  else openDetail(a);
});
$('#grid').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('card')) { e.preventDefault(); e.target.click(); } });

/* filters */
function segBind(id, key) {
  $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; filt[key] = b.dataset.v; $$('button', $(id)).forEach(x => x.classList.toggle('on', x === b)); renderGrid(); });
}
segBind('#fState', 'state'); segBind('#fTier', 'tier');
$('#q').addEventListener('input', e => { filt.q = e.target.value; renderGrid(); });
$('#sort').addEventListener('change', e => { filt.sort = e.target.value; renderGrid(); });

/* ---------- dialogs ---------- */
function openDlg(d) { if (!d.open) d.showModal(); }
$$('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
});
function confirmBox(titleTxt, text, yes = 'Delete') {
  return new Promise(res => {
    const d = $('#confirmDlg'); $('#cfTitle').textContent = titleTxt; $('#cfText').textContent = text; $('#cfYes').textContent = yes;
    const end = v => { d.close(); res(v); };
    $('#cfYes').onclick = () => end(true); $('#cfNo').onclick = () => end(false); d.onclose = () => res(false);
    openDlg(d);
  });
}

/* ---------- detail ---------- */
let detailFor = null;
function openDetail(a) {
  detailFor = a;
  const t = TIERS[a.tier], d = $('#detailDlg');
  d.className = 'sheet detail ' + a.tier; d.style.setProperty('--t', t.color);
  $('#dCover').setAttribute('style', coverCSS(a) + (a.unlockedAt ? '' : ';filter:grayscale(1) brightness(.5)'));
  $('#dBody').innerHTML = `<div class="dhead ${a.unlockedAt ? '' : 'locked'}">${iconHTML(a, 84)}<div><span class="badge" style="position:static;display:inline-block">${t.label}</span><h2 style="margin-top:6px">${esc(a.name)}</h2></div></div>
    ${a.desc ? `<p style="margin-top:14px">${esc(a.desc)}</p>` : ''}
    <div class="dmeta"><span><b>${fmt(a.points)}</b> points</span><span>${a.unlockedAt ? 'Unlocked <b>' + fmtDate(a.unlockedAt) + '</b>' : 'Locked'}</span><span>Added ${fmtDate(a.createdAt)}</span></div>
    <div class="card" style="all:unset;display:block" data-id="${esc(a.id)}">${counterHTML(a)}</div>`;
  if (!a.unlockedAt) $('#dBody .dhead .icon').style.filter = 'grayscale(1) brightness(.6)';
  $('#dFoot').innerHTML = `<button class="ghost" data-d="edit">Edit</button><span class="spacer"></span>${a.unlockedAt ? '<button class="ghost" data-d="relock">Mark as locked</button>' : '<button class="primary" data-d="unlock">Unlock</button>'}`;
  openDlg(d);
}
$('#detailDlg').addEventListener('click', async e => {
  const a = detailFor; if (!a) return;
  const b = e.target.closest('[data-d],[data-act]'); if (!b) return;
  const k = b.dataset.d || b.dataset.act;
  if (k === 'edit') { $('#detailDlg').close(); openEditor(a); }
  else if (k === 'unlock') { $('#detailDlg').close(); unlock(a); }
  else if (k === 'relock') { await relock(a); openDetail(a); }
  else if (k === 'inc' || k === 'dec') { ac(); await bump(a, k === 'inc' ? 1 : -1); if ($('#detailDlg').open) openDetail(a); }
});

/* ---------- editor ---------- */
let draft = null, editing = null, pending = { icon: null, cover: null };
function blankDraft() {
  return { id: uid(), name: '', desc: '', tier: 'silver', points: TIERS.silver.def, icon: { type: 'gi', name: 'trophy-cup', body: featured['trophy-cup'] || '' }, iconColor: 'tier', cover: { type: 'preset', i: Math.floor(Math.random() * COVERS.length) }, counter: null, unlockedAt: null, createdAt: Date.now() };
}
function openEditor(a) {
  editing = a || null;
  draft = a ? structuredClone(strip(a)) : blankDraft();
  if (a) { if (a.icon?.url) draft.icon.url = a.icon.url; if (a.cover?.url) draft.cover.url = a.cover.url; }
  pending = { icon: null, cover: null };
  $('#editTitle').textContent = a ? 'Edit achievement' : 'New achievement';
  $('#presetField').hidden = !!a;
  $('#eDelete').hidden = !a;
  $('#eName').value = draft.name; $('#eDesc').value = draft.desc || '';
  $('#eCounter').checked = !!draft.counter;
  $('#counterSet').hidden = $('#counterNote').hidden = !draft.counter;
  $('#eTarget').value = draft.counter?.target || 10; $('#eUnit').value = draft.counter?.unit || '';
  $('#iconQ').value = '';
  setTier(draft.tier, true);
  renderPresets(); renderIcons(); renderSwatches(); renderCovers(); renderPreview();
  openDlg($('#editDlg'));
  if (!a) setTimeout(() => $('#eName').focus({ preventScroll: true }), 50);
}
function setTier(t, keepPts) {
  draft.tier = t; const T = TIERS[t], r = $('#ePts');
  r.min = T.min; r.max = T.max; r.step = T.step;
  if (!keepPts || draft.points < T.min || draft.points > T.max) draft.points = T.def;
  r.value = draft.points; $('#ePtsOut').textContent = fmt(draft.points);
  $('#ePtsLim').textContent = `(${fmt(T.min)} to ${fmt(T.max)})`;
  $$('#eTier button').forEach(b => b.classList.toggle('on', b.dataset.v === t));
}
function renderPreview() { $('#ePreview').innerHTML = cardHTML({ ...draft, name: draft.name || 'Your achievement', desc: draft.desc }, true); }
function renderPresets() {
  $('#presets').innerHTML = PRESETS.map((p, i) => `<button type="button" data-p="${i}">${esc(p[0])}</button>`).join('');
}
function iconBtn(name, body) {
  const on = draft.icon.type === 'gi' && draft.icon.name === name;
  return `<button type="button" data-icon="${esc(name)}" class="${on ? 'on' : ''}" title="${esc(name.replace(/-/g, ' '))}" aria-label="${esc(name.replace(/-/g, ' '))}"><svg viewBox="0 0 512 512">${body}</svg></button>`;
}
async function renderIcons() {
  const q = $('#iconQ').value.trim().toLowerCase();
  const g = $('#iconGrid'), note = $('#iconNote');
  if (!q) {
    g.innerHTML = Object.entries(featured).map(([n, b]) => iconBtn(n, b)).join('');
    note.textContent = draft.icon.type === 'img' ? 'Using your uploaded image. Pick an icon to switch back.' : 'Featured icons. Search to see the full library.';
    return;
  }
  if (!allIcons) {
    note.textContent = 'Loading the full icon library…';
    try { allIcons = await (await fetch('assets/game-icons.json')).json(); }
    catch (e) { note.textContent = "Couldn't load the full library (are you offline?). Showing featured icons."; allIcons = null; }
  }
  const src = allIcons || featured, words = q.split(/\s+/);
  const hits = Object.keys(src).filter(n => words.every(w => n.includes(w)));
  hits.sort((x, y) => (x.startsWith(words[0]) ? 0 : 1) - (y.startsWith(words[0]) ? 0 : 1) || x.length - y.length);
  g.innerHTML = hits.slice(0, 150).map(n => iconBtn(n, src[n])).join('') || '';
  note.textContent = hits.length ? `${hits.length} icon${hits.length > 1 ? 's' : ''}${hits.length > 150 ? ', showing the first 150' : ''}.` : 'No icons match. Try another word, like "star", "book" or "heart".';
}
function renderSwatches() {
  $('#swatches').innerHTML = SWATCHES.map(c => `<button type="button" data-c="${c}" class="${draft.iconColor === c ? 'on' : ''}" aria-label="${c === 'tier' ? 'Tier colour' : 'Colour ' + c}" style="background:${c === 'tier' ? 'conic-gradient(#cdd6e4 0 33%,#f3c95b 0 66%,#9fe6ff 0)' : c}"></button>`).join('');
  $('#swatches').style.display = draft.icon.type === 'img' ? 'none' : '';
}
function renderCovers() {
  $('#coverGrid').innerHTML = COVERS.map((c, i) => `<button type="button" data-cv="${i}" class="${draft.cover.type === 'preset' && draft.cover.i === i ? 'on' : ''}" style="background:${c}" aria-label="Cover ${i + 1}"></button>`).join('') +
    (draft.cover.type === 'img' && draft.cover.url ? `<button type="button" class="on" data-cv="img" style="background-image:url('${draft.cover.url}')" aria-label="Your image"></button>` : '') +
    `<label class="ghost filebtn">Upload<input type="file" id="coverFile" accept="image/*" hidden></label>`;
}
async function downscale(file, max, type, q) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * s)), h = Math.max(1, Math.round(img.naturalHeight * s));
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
    return await new Promise(res => c.toBlob(res, type, q));
  } finally { URL.revokeObjectURL(url); }
}
// editor events
$('#presets').addEventListener('click', e => {
  const b = e.target.closest('[data-p]'); if (!b) return;
  const [n, d, ic, t, pts, tgt, unit] = PRESETS[+b.dataset.p];
  draft.name = n; draft.desc = d; draft.icon = { type: 'gi', name: ic, body: featured[ic] || '' }; draft.points = pts; draft.iconColor = 'tier';
  draft.counter = tgt ? { target: tgt, unit: unit || '', value: 0 } : null;
  $('#eName').value = n; $('#eDesc').value = d; setTier(t, true);
  $('#eCounter').checked = !!tgt; $('#counterSet').hidden = $('#counterNote').hidden = !tgt;
  if (tgt) { $('#eTarget').value = tgt; $('#eUnit').value = unit || ''; }
  renderIcons(); renderSwatches(); renderPreview();
});
$('#eName').addEventListener('input', e => { draft.name = e.target.value; renderPreview(); });
$('#eDesc').addEventListener('input', e => { draft.desc = e.target.value; renderPreview(); });
$('#eTier').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; setTier(b.dataset.v); renderPreview(); });
$('#ePts').addEventListener('input', e => { draft.points = +e.target.value; $('#ePtsOut').textContent = fmt(draft.points); renderPreview(); });
let iqT = null;
$('#iconQ').addEventListener('input', () => { clearTimeout(iqT); iqT = setTimeout(renderIcons, 160); });
$('#iconGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-icon]'); if (!b) return;
  const n = b.dataset.icon, src = (allIcons && allIcons[n]) ? allIcons : featured;
  draft.icon = { type: 'gi', name: n, body: src[n] }; pending.icon = null;
  $$('#iconGrid button').forEach(x => x.classList.toggle('on', x === b));
  renderSwatches(); renderPreview(); $('#iconNote').textContent = n.replace(/-/g, ' ');
});
$('#iconFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const blob = await downscale(f, 256, 'image/png'); pending.icon = blob; draft.icon = { type: 'img', url: URL.createObjectURL(blob) }; renderIcons(); renderSwatches(); renderPreview(); }
  catch (err) { flash("Couldn't read that image."); }
});
$('#swatches').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; draft.iconColor = b.dataset.c; renderSwatches(); renderPreview(); });
$('#coverGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-cv]'); if (!b || b.dataset.cv === 'img') return;
  draft.cover = { type: 'preset', i: +b.dataset.cv }; pending.cover = null; renderCovers(); renderPreview();
});
$('#coverGrid').addEventListener('change', async e => {
  if (e.target.id !== 'coverFile') return;
  const f = e.target.files[0]; if (!f) return;
  try { const blob = await downscale(f, 1280, 'image/jpeg', .86); pending.cover = blob; draft.cover = { type: 'img', url: URL.createObjectURL(blob) }; renderCovers(); renderPreview(); }
  catch (err) { flash("Couldn't read that image."); }
});
$('#eCounter').addEventListener('change', e => {
  const on = e.target.checked; $('#counterSet').hidden = $('#counterNote').hidden = !on;
  draft.counter = on ? { target: +$('#eTarget').value || 10, unit: $('#eUnit').value.trim(), value: editing?.counter?.value || 0 } : null; renderPreview();
});
$('.stepper').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const i = $('#eTarget'); i.value = clamp((+i.value || 0) + +b.dataset.d, 2, 100000); i.dispatchEvent(new Event('input')); });
$('#eTarget').addEventListener('input', e => { if (draft.counter) { draft.counter.target = clamp(Math.round(+e.target.value) || 2, 2, 100000); renderPreview(); } });
$('#eUnit').addEventListener('input', e => { if (draft.counter) { draft.counter.unit = e.target.value.trim(); renderPreview(); } });
$('#editForm').addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('#eName').value.trim();
  if (!name) { $('#eName').focus(); flash('Give it a name first.'); return; }
  draft.name = name; draft.desc = $('#eDesc').value.trim();
  if (draft.counter) { draft.counter.target = clamp(Math.round(+$('#eTarget').value) || 2, 2, 100000); draft.counter.unit = $('#eUnit').value.trim(); }
  const old = editing;
  if (pending.icon) { const id = uid(); await put('blobs', { id, blob: pending.icon }); draft.icon = { type: 'img', blob: id }; }
  else if (draft.icon.type === 'img' && old?.icon?.type === 'img') draft.icon = { type: 'img', blob: old.icon.blob };
  if (pending.cover) { const id = uid(); await put('blobs', { id, blob: pending.cover }); draft.cover = { type: 'img', blob: id }; }
  else if (draft.cover.type === 'img' && old?.cover?.type === 'img') draft.cover = { type: 'img', blob: old.cover.blob };
  // clean up replaced images
  if (old) for (const k of ['icon', 'cover']) { const o = old[k]; if (o?.type === 'img' && o.blob && draft[k].blob !== o.blob) { await del('blobs', o.blob); blobUrls.delete(o.blob); } }
  const a = strip(draft);
  await put('ach', a); await hydrate(a);
  const prev = levelOf(totalPts());
  if (old) list = list.map(x => x.id === a.id ? a : x); else list.push(a);
  $('#editDlg').close(); render(); renderProfile(prev);
  // a counter edited down to its value can complete it
  if (!a.unlockedAt && a.counter && a.counter.value >= a.counter.target) unlock(a);
  else flash(old ? 'Saved.' : 'Achievement added.');
});
$('#eDelete').addEventListener('click', async () => {
  if (!editing) return;
  if (await confirmBox('Delete this achievement?', `"${editing.name}" and its images will be removed. This can't be undone.`)) { const a = editing; $('#editDlg').close(); await removeAch(a); flash('Deleted.'); }
});
$('#newBtn').onclick = $('#fab').onclick = $('#emptyNew').onclick = () => openEditor();
$('#emptySample').onclick = async () => {
  const pick = [0, 3, 12, 7, 5, 10];
  for (const [k, i] of pick.entries()) {
    const [n, d, ic, t, pts, tgt, unit] = PRESETS[i];
    const a = { id: uid(), name: n, desc: d, tier: t, points: pts, icon: { type: 'gi', name: ic, body: featured[ic] || '' }, iconColor: 'tier', cover: { type: 'preset', i: k * 2 % COVERS.length }, counter: tgt ? { target: tgt, unit, value: Math.floor(tgt * .58) } : null, unlockedAt: k === 0 || k === 2 ? Date.now() - (k + 1) * 86400000 * 9 : null, createdAt: Date.now() - (6 - k) * 1000 };
    await put('ach', a); list.push(a);
  }
  render();
};

/* ---------- settings ---------- */
let ladderShown = 15;
function renderSound() {
  const s = settings.sound;
  $('#sndName').textContent = s ? s.name : 'Built-in chime';
  $('#sndNote').textContent = s ? 'Plays for every achievement. The pop-up fades out with it.' : 'Pick your own audio file to use it for every achievement.';
  $('#sndClear').hidden = !s;
  $('#vol').value = settings.volume; $('#volOut').textContent = settings.volume;
}
function renderLadder() {
  const L = levelOf(totalPts()); ladderShown = Math.max(ladderShown, L + 4);
  $('#ladder tbody').innerHTML = Array.from({ length: ladderShown }, (_, k) => k + 1).map(l => {
    const st = rankStart(l) === l;
    return `<tr class="${l === L ? 'cur' : ''}${st ? ' rk' : ''}"><td>${l}${l === L ? ' (you)' : ''}</td><td>${st ? `<input data-l="${l}" maxlength="24" placeholder="Name this rank" value="${esc(settings.ranks[l] || '')}" aria-label="Rank name from level ${l}">` : `<span class="tt" data-t="${l}"></span>`}</td><td class="n">${fmt(need(l))}</td><td class="n">${fmt(stepOf(l))}</td></tr>`;
  }).join('');
  fillTitles();
}
function fillTitles() { $$('#ladder .tt').forEach(e => e.textContent = title(+e.dataset.t)); }
$('#settingsBtn').onclick = $('#ringBtn').onclick = () => { renderSound(); renderLadder(); $('#backupNote').textContent = ''; openDlg($('#setDlg')); };
$('#moreLv').onclick = () => { ladderShown += 10; renderLadder(); };
let rnT = null;
$('#ladder').addEventListener('input', e => {
  const i = e.target.closest('input[data-l]'); if (!i) return;
  const v = i.value.trim(); if (v) settings.ranks[i.dataset.l] = v; else delete settings.ranks[i.dataset.l];
  fillTitles(); renderProfile(); clearTimeout(rnT); rnT = setTimeout(saveSettings, 300);
});
$('#sndFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const c = ac(); await c.decodeAudioData((await f.arrayBuffer()).slice(0)); // validate
    const id = uid(); await put('blobs', { id, blob: f });
    if (settings.sound?.blob) await del('blobs', settings.sound.blob);
    settings.sound = { blob: id, name: f.name }; customBuf = null; await saveSettings(); renderSound();
    enqueue({ a: { name: 'Sound set', desc: 'This plays for every achievement.', tier: 'gold', points: 0, icon: { type: 'gi', body: featured['trophy-cup'] }, iconColor: 'tier' } });
  } catch (err) { flash("Couldn't read that file. Try an MP3, WAV or OGG."); }
});
$('#sndTest').onclick = () => { ac(); enqueue({ a: { name: 'Test unlock', desc: 'This is how an unlock looks and sounds.', tier: 'diamond', points: 300, icon: { type: 'gi', body: featured['diamond-trophy'] }, iconColor: 'tier' } }); };
$('#sndClear').onclick = async () => { if (settings.sound?.blob) await del('blobs', settings.sound.blob); settings.sound = null; customBuf = null; await saveSettings(); renderSound(); };
$('#vol').addEventListener('input', e => { settings.volume = +e.target.value; $('#volOut').textContent = settings.volume; clearTimeout(rnT); rnT = setTimeout(saveSettings, 300); });

const toDataURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
$('#exportBtn').onclick = async () => {
  const blobs = await getAll('blobs'), out = { app: 'achievement-center', version: 1, exportedAt: new Date().toISOString(), settings, achievements: list.map(strip), blobs: {} };
  for (const b of blobs) out.blobs[b.id] = await toDataURL(b.blob);
  const url = URL.createObjectURL(new Blob([JSON.stringify(out)], { type: 'application/json' }));
  const a = document.createElement('a'); const d = new Date();
  a.href = url; a.download = `achievements-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  $('#backupNote').textContent = `Exported ${list.length} achievements.`;
};
$('#importFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  let data; try { data = JSON.parse(await f.text()); } catch (err) { $('#backupNote').textContent = "That file isn't a valid backup."; return; }
  if (data.app !== 'achievement-center' || !Array.isArray(data.achievements)) { $('#backupNote').textContent = "That file isn't an Achievement Center backup."; return; }
  if (!await confirmBox('Replace everything?', `Import ${data.achievements.length} achievements from this backup. What's on this device now will be replaced.`, 'Replace')) return;
  await tx(['ach', 'blobs'], 'readwrite', ([s1, s2]) => { s1.clear(); s2.clear(); });
  for (const [id, du] of Object.entries(data.blobs || {})) { const blob = await (await fetch(du)).blob(); await put('blobs', { id, blob }); }
  for (const a of data.achievements) await put('ach', a);
  settings = { ...settings, ...(data.settings || {}) }; await saveSettings();
  blobUrls.clear(); customBuf = null;
  list = await getAll('ach'); await Promise.all(list.map(hydrate));
  render(); renderSound(); renderLadder(); $('#backupNote').textContent = `Imported ${list.length} achievements.`;
});
$('#wipeBtn').onclick = async () => {
  if (!await confirmBox('Delete everything?', 'All achievements, images, your sound and rank names on this device will be removed. Export a backup first if you might want them back.', 'Delete everything')) return;
  await tx(['ach', 'blobs', 'kv'], 'readwrite', ss => ss.forEach(s => s.clear()));
  list = []; settings = { sound: null, volume: 90, ranks: { ...DEFAULT_RANKS } }; blobUrls.clear(); customBuf = null;
  $('#setDlg').close(); render();
};

/* ---------- install / offline ---------- */
let deferredPrompt = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; $('#installBtn').hidden = false; });
window.addEventListener('appinstalled', () => { $('#installBtn').hidden = true; deferredPrompt = null; });
if (isIOS && !standalone()) $('#installBtn').hidden = false;
$('#installBtn').onclick = async () => {
  if (deferredPrompt) { deferredPrompt.prompt(); await deferredPrompt.userChoice.catch(() => {}); deferredPrompt = null; $('#installBtn').hidden = true; }
  else flash('In Safari: tap Share, then Add to Home Screen.');
};
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});

load();
})();
