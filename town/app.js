// The 3D mode of the portfolio. Runs inside town.html, which index.html shows in a frame (see mode.js).
// Text comes from projects.json, certificates.json and index.html itself (store count, writing, about), so an edit
// there shows up here too. Only the one-line descriptions below and the 5PL building site live in this file.
const BUILDING = { // slug: [building in world.js, what it stands for]
  'control-tower-two-brands': ['tower', 'The control tower. Both brands land here.'],
  'ledger': ['warehouse', 'The warehouse. Stock moves in and out, and nobody types the total by hand.'],
  'po-parser': ['truck', 'The orange truck. It carries partner orders and refuses the lines it cannot read.'],
  'mofmo-collection': ['shop', 'The shop. Every parcel leaves with a card inside.'],
  'partner-inbox-agent': ['mailbox', 'The mailbox. It drafts, a person sends.'],
  'partner-crm-ai': ['office', 'The partner office. Every lead is on file here.'],
  'shipping-with-ai': ['gate', 'The checkpoint. No release passes on trust.'],
  'ai-visibility-tracker': ['radar', 'The radar dish. It listens for whether AI assistants name the brands.'],
  'replenishment': ['silos', 'The silos. The plan scored 100 and still overflowed them.'],
  'basket': ['basket', 'The big basket. It shows what people buy together.'],
  'order-anomaly': ['bars', 'The odd one out. One block does not fit its own row.'],
  'umkm-logistics': ['islands', 'Two islands. The parcels are ready, the crossing is the problem.'],
  'lpg-distribution': ['gas', 'The gas depot. LPG distribution is where I worked before Jakarta.'],
  'finance': ['skyline', 'The skyline at the back. Ten sectors, ten towers.']
};
const get = (f) => fetch(f).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
const page = fetch('index.html').then((r) => r.text()).then((h) => new DOMParser().parseFromString(h, 'text/html'));
Promise.all([get('projects.json'), get('certificates.json'), page]).then(([pj, cj, pg]) => {
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = (n) => esc((n.prefix || '') + (n.comma ? n.value.toLocaleString('en-US') : n.value) + (n.suffix || ''));
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), when = (d) => d ? `${MON[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}` : '';
let spare = 0;
const PROJECTS = pj.projects.map((p) => { const b = BUILDING[p.slug]; return { o: b ? b[0] : spare < 2 ? 'lot' + spare++ : 'p-' + p.slug, w: b ? b[1] : '', rack: p.rack, t: esc(p.titleAccent ? `${p.title} ${p.titleAccent}` : p.short || p.title), k: esc(p.kind), s: esc(p.summary), n: (p.numbers || []).slice(0, 3).map((n) => [num(n), esc(n.label)]), g: (p.tags || []).slice(0, 5).map(esc), u: 'project.html?p=' + encodeURIComponent(p.slug), l: p.link && !/linkedin/.test(p.link.url) ? [esc(p.link.label), esc(p.link.url)] : null }; });
const CERTS = cj.certificates.map((c) => [esc(c.title), esc(c.issuer), when(c.date), esc(c.score)]);
// The parts that are written straight into index.html
const txt = (e) => esc((e?.textContent || '').replace(/\s+/g, ' ').trim()), all = (q) => [...pg.querySelectorAll(q)];
const stat = (code) => txt(all('.cnum').find((c) => txt(c.querySelector('.code')).startsWith(code))?.querySelector('b'));
const POSTS = all('#writing .post').map((a) => ({ u: esc(a.getAttribute('href')), t: txt(a.querySelector('h3')), k: txt(a.querySelector('.eyebrow')).split(' · ').filter((x) => !/^in /i.test(x)) }));
const paras = all('#about .about > div > .rv > p').map(txt), cut = paras[0].indexOf('. ') + 1;
const ME = { img: esc(pg.querySelector('.bphoto img')?.getAttribute('src')), first: cut ? paras[0].slice(0, cut) : paras[0], rest: [cut ? paras[0].slice(cut + 1) : '', ...paras.slice(1)].filter(Boolean), facts: ['Now', 'Before', 'Education'].map((k) => [k, txt(all('#about .fact').find((f) => txt(f.querySelector('small')) === k)?.querySelector('div'))]).filter((f) => f[1]), cv: esc(pg.querySelector('.hero a[href*="cv/"]')?.getAttribute('href')) };
const $ = (i) => document.getElementById(i), SITE = './';
const link = (u, t) => `<a href="${u}">${t}</a>`;
const EXTRA = {
  yard: { t: 'A 5PL control tower, in progress', w: 'The building site. This one is not finished yet.', html: () => `<p>The retail side of the town runs on one control tower. In logistics I am now building a second one, for trucking and FCL.</p><p style="margin-top:10px">Same way of working: write the rule first, build the smallest tool, prove the test can fail.</p><div class="go">${link(SITE + '#process', 'How I work')}</div>` },
  board: { t: 'Certificates', w: 'The notice board. ' + CERTS.length + ' tags, checked one by one.', html: () => `<ul class="list">${CERTS.map((c) => `<li><div class="r"><span>${c[0]}</span><small>${[c[1], c[3] || c[2]].filter(Boolean).join('<br>')}</small></div></li>`).join('')}</ul><div class="go">${link(SITE + '#certs', 'Verify them')}</div>` },
  kiosk: { t: 'Writing', w: 'The kiosk. Mostly in Indonesian.', html: () => `<ul class="list">${POSTS.map((p) => `<li>${link(p.u, `<span>${p.t}</span><small>${p.k.slice(0, 2).join('<br>')}</small>`)}</li>`).join('')}</ul><div class="go">${link(SITE + '#writing', 'All articles')}</div>` },
  house: { t: 'About me', w: '', html: () => `<div class="me"><img src="${ME.img}" alt="Portrait of Ferdy Febrian Iskandar"><p class="w">${ME.first}</p></div>${ME.rest.map((p) => `<p style="margin-bottom:10px">${p}</p>`).join('')}${ME.facts.map((f) => `<h3>${f[0]}</h3><p>${f[1]}</p>`).join('')}<div class="go">${link('https://www.linkedin.com/in/ferdyfebrianiskandar', 'Message me on LinkedIn')}${link(ME.cv, 'CV (PDF)')}${link('https://github.com/Ferdyfi24', 'GitHub')}</div>` }
};
const BY = Object.fromEntries(PROJECTS.map((p) => [p.o, p])), ids = [...PROJECTS.map((p) => p.o), ...Object.keys(EXTRA)], name = (i) => (BY[i] || EXTRA[i]).t;
const GROUPS = [...new Set(PROJECTS.map((p) => p.rack))].map((r) => [esc(pj.racks?.[r] || r), PROJECTS.filter((p) => p.rack === r).map((p) => p.o)]).concat([['More', Object.keys(EXTRA)]]);
const nth = (o, i) => BY[o]?.n[i]?.[0]; // the i-th number of that project in projects.json
const LABS = [['tower', nth('tower', 2), 'weekly recap'], ['shop', stat('STORES'), 'stores'], ['gas', nth('gas', 0), 'LPG accounts'], ['silos', nth('silos', 0), 'Excel hackathon'], ['basket', nth('basket', 0), 'transactions'], ['islands', nth('islands', 0), 'provinces'], ['office', nth('office', 0), 'leads']].filter((l) => l[1]);

const card = $('card'), labs = $('labs'), canvas = $('w'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const X = '<button class="x" id="close" type="button">Close</button>';
const projectCard = (p) => `${X}<p class="k">${p.k}</p><h2>${p.t}</h2>${p.w ? `<p class="w">${p.w}</p>` : ''}<p>${p.s}</p><dl>${p.n.map((n) => `<div><dt>${n[1]}</dt><dd class="num">${n[0]}</dd></div>`).join('')}</dl><ul class="g">${p.g.map((g) => `<li>${g}</li>`).join('')}</ul><div class="go">${link(p.u, 'Read the case study')}${p.l ? link(p.l[1], p.l[0]) : ''}</div>`;
const extraCard = (e) => `${X}<h2>${e.t}</h2>${e.w ? `<p class="w">${e.w}</p>` : ''}${e.html()}`;
const listCard = () => `${X}<h2>All stops</h2>${GROUPS.map(([g, l]) => `<h3>${g}</h3><ul class="list">${l.map((i) => `<li><button type="button" data-go="${i}">${name(i)}</button></li>`).join('')}</ul>`).join('')}`;

let W = null;
const shift = () => { if (!W) return; const s = W.S, open = !card.hidden, small = innerWidth <= 760; s.tsx = open && !small ? 205 : 0; canvas.style.height = open && small ? `${Math.max(160, innerHeight - card.offsetHeight)}px` : ''; W.aim(); };
const open = (html) => { card.innerHTML = html; card.hidden = false; card.scrollTop = 0; document.body.classList.add('open'); $('close').onclick = () => go(null); shift(); };
const go = (id, quiet) => {
  if (W) { W.S.sel = id; W.S.z = 1; W.S.px = W.S.pz = 0; }
  if (!id) { card.hidden = true; document.body.classList.remove('open'); shift(); } else open(BY[id] ? projectCard(BY[id]) : extraCard(EXTRA[id]));
  if (!quiet && parent !== self) parent.postMessage({ town: id || '' }, '*'); // mode.js keeps the address bar in step
};
const step = (d) => { const i = ids.indexOf(W?.S.sel); go(ids[i < 0 ? (d > 0 ? 0 : ids.length - 1) : (i + d + ids.length) % ids.length]); };
$('next').onclick = () => step(1); $('prev').onclick = () => step(-1); $('all').onclick = () => { if (W) W.S.sel = null; open(listCard()); };
card.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') go(null); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (W && /^Arrow(Up|Down)$/.test(e.key) && !card.contains(e.target)) { e.preventDefault(); W.spin(0, e.key === 'ArrowUp' ? -30 : 30); } });
addEventListener('message', (e) => { if (e.source === parent && e.data && typeof e.data.go === 'string') go(ids.includes(e.data.go) ? e.data.go : null, true); });

try { W = makeWorld(canvas, spare); } catch (e) { console.warn(e); open(`${X}<p class="w">This browser could not draw the 3D town, so here is the list.</p>` + listCard().slice(X.length)); }
if (W) {
  const S = W.S;
  const els = LABS.map(([id, b, t]) => { const n = document.createElement('button'); n.type = 'button'; n.className = 'lab'; n.innerHTML = `<b>${b}</b>${t}`; n.onclick = () => go(id); labs.append(n); return { id, n }; });
  const tip = document.createElement('div'); tip.id = 'tip'; tip.className = 'lab'; labs.append(tip);
  const place = (n, id, up) => { const [x, y] = W.project(id), w = n.offsetWidth, h = n.offsetHeight, l = x - w / 2, t = y - h - up; n.style.transform = `translate(${l}px,${t}px)`; return [l, t, l + w, t + h]; };
  const label = () => {
    const free = [], hb = document.querySelector('header').getBoundingClientRect(), bb = $('bar').getBoundingClientRect(); free.push([hb.left, hb.top, hb.right, hb.bottom], [bb.left, bb.top, bb.right, bb.bottom]);
    const quiet = !!S.sel || !card.hidden;
    for (const { id, n } of els) { const r = place(n, id, 4), bad = quiet || r[0] < 6 || r[2] > S.W - 6 || r[1] < 6 || r[3] > S.H - 6 || id === S.hov || free.some((q) => r[0] < q[2] + 6 && r[2] > q[0] - 6 && r[1] < q[3] + 6 && r[3] > q[1] - 6); n.style.visibility = bad ? 'hidden' : 'visible'; if (!bad) free.push(r); }
    if (S.hov && S.hov !== S.sel) { if (tip.dataset.i !== S.hov) { tip.dataset.i = S.hov; tip.textContent = name(S.hov); } place(tip, S.hov, 6); tip.style.visibility = 'visible'; } else tip.style.visibility = 'hidden';
  };
  // Drag turns (sideways) and tilts (up and down); two fingers, the right button or Shift moves the town;
  // wheel or pinch zooms; tap picks. Arrow up and down tilt too.
  const pts = new Map(); let moved = 0, gap = 0, mid = null;
  const at = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const zoom = (k) => { S.z = Math.max(.35, Math.min(1.35, S.z * k)); W.aim(); };
  canvas.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, at(e)); moved = 0; gap = 0; mid = null; try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ } });
  canvas.addEventListener('pointermove', (e) => {
    const p = at(e), o = pts.get(e.pointerId);
    if (!o) { if (e.pointerType === 'mouse') { S.hov = W.pick(...p); canvas.classList.toggle('on', !!S.hov); } return; }
    pts.set(e.pointerId, p);
    if (pts.size === 2) { const [a, b] = [...pts.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (gap) zoom(gap / g); if (mid) W.slide(m[0] - mid[0], m[1] - mid[1]); gap = g; mid = m; moved = 99; return; }
    moved += Math.abs(p[0] - o[0]) + Math.abs(p[1] - o[1]); if (moved > 6) { canvas.classList.add('drag'); S.hov = null; if (e.buttons & 2 || e.shiftKey) W.slide(p[0] - o[0], p[1] - o[1]); else W.spin(p[0] - o[0], p[1] - o[1]); }
  });
  const up = (e) => { const p = pts.get(e.pointerId); pts.delete(e.pointerId); canvas.classList.remove('drag'); mid = null; gap = 0; if (p && moved <= 6 && e.type === 'pointerup' && e.button !== 2) { const id = W.pick(...p); if (id) go(id); else if (S.sel) go(null); } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('pointerleave', () => { S.hov = null; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * .001)); }, { passive: false });

  const ro = new ResizeObserver(() => { W.size(); if (location.search.includes('still')) W.frame(0, 0, true); }); ro.observe(canvas); addEventListener('resize', shift);
  const h = location.hash.slice(1); if (ids.includes(h)) go(h, true);
  W.frame(0, 0, true); S.v = S.tv; W.frame(0, 0, true); label();
  window.__town = { W, go, label, name };
  if (!location.search.includes('still')) {
    let last = performance.now(), t = 0, age = calm || h ? 9 : 0;
    const loop = (now) => { requestAnimationFrame(loop); if (document.hidden || self.frameElement?.hidden) { last = now; return; } const gone = Math.max(0, (now - last) / 1000), dt = Math.min(.05, gone); last = now; t += dt; age += Math.min(.4, gone); if (age < 1.8) W.rise(age / 1.8); else if (!S.up) { W.rise(1); S.up = 1; } W.frame(calm ? 0 : t, calm ? 0 : dt, calm); label(); };
    requestAnimationFrame(loop);
  }
}
}).catch((e) => { console.warn(e); document.getElementById('card').hidden = false; document.getElementById('card').innerHTML = '<p>The town could not load its data. <a href="./#projects">See the projects on the page</a>.</p>'; });
