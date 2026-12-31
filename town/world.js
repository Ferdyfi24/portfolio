// The town. Each stop is one merged mesh, so the whole scene stays light on a phone.
// Needs THREE (UMD). Exposes makeWorld(canvas, lots) for app.js. lots = how many spare plots to fill (max 2).
const PAL = { ground: '#f8dfc2', side: '#cfa176', road: '#3b3431', dash: '#fff1de', white: '#ffffff', cream: '#ffe3c2', ink: '#1a1614', orange: '#f26419', deep: '#c44a0c', glass: '#8fc7d6', green: '#6fae3f', leaf: '#4f8a3a', trunk: '#8a5a3a', sand: '#f3cfa0', yellow: '#ffc53d', grey: '#cfc4b8', red: '#d7263d' };

// Collects primitives, then bakes them into one coloured mesh plus one set of ink edges.
class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.e = []; }
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, edge = 24) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
    if (edge) { const g = new THREE.EdgesGeometry(geo, edge).applyMatrix4(m); this.e.push(...g.attributes.position.array); }
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m), k = new THREE.Color(PAL[color] || color);
    this.p.push(...g.attributes.position.array); this.n.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) this.c.push(k.r, k.g, k.b);
    return this;
  }
  // y is always the underside, so things stack by adding heights
  box(w, h, d, c, x = 0, y = 0, z = 0, ry = 0) { return this.add(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, 0, ry); }
  cyl(r, h, c, x = 0, y = 0, z = 0, top = r, seg = 20) { return this.add(new THREE.CylinderGeometry(top, r, h, seg), c, x, y + h / 2, z); }
  ball(r, c, x, y, z, sy = 1) { const g = new THREE.SphereGeometry(r, 14, 10); g.scale(1, sy, 1); return this.add(g, c, x, y, z, 0, 0, 0, 0); }
  roof(w, h, d, c, x, y, z) { // gable, ridge along x
    const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]);
    return this.add(new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }), c, x - w / 2, y, z, 0, Math.PI / 2, 0);
  }
  tree(x, z, s = 1) { return this.cyl(.16 * s, .8 * s, 'trunk', x, 0, z).ball(.85 * s, 'leaf', x, 1.5 * s, z, 1.15); }
  pawn(x, z, c) { return this.cyl(.24, .7, c, x, .1, z, .1, 10).ball(.2, c, x, .95, z); }
  group() {
    const g = new THREE.Group(), b = new THREE.BufferGeometry(), f = (a) => new THREE.Float32BufferAttribute(a, 3);
    b.setAttribute('position', f(this.p)); b.setAttribute('normal', f(this.n)); b.setAttribute('color', f(this.c));
    const m = new THREE.Mesh(b, Kit.mat); m.castShadow = m.receiveShadow = true; g.add(m);
    const l = new THREE.BufferGeometry(); l.setAttribute('position', f(this.e)); g.add(new THREE.LineSegments(l, Kit.ink));
    return g;
  }
}

function sign(text, w, h, bg, fg) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = Math.round(512 * h / w);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const paint = () => { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = c.height * .82; do { x.font = `800 ${s}px "Barlow Condensed","Arial Narrow",sans-serif`; s -= 4; } while (x.measureText(text).width > c.width * .9 && s > 10); x.fillText(text, c.width / 2, c.height * .54); t.needsUpdate = true; };
  paint(); document.fonts?.load('800 40px "Barlow Condensed"').then(paint).catch(() => {});
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}
const put = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };

// One builder per stop. Origin is the middle of its plot, ground at y = 0.
const BUILD = {
  tower() {
    const k = new Kit().cyl(2.6, .3, 'cream', 0, 0, 0, 2.6, 32).box(2, 1.3, 2, 'white', 0, .3, 0).cyl(.95, 7.4, 'white', 0, 1.6, 0, .7, 24);
    for (const y of [3.2, 5, 6.8]) k.cyl(.93, .45, 'orange', 0, y, 0, .9, 24);
    k.cyl(1.25, .5, 'ink', 0, 8.7, 0, 1.9, 8).cyl(1.85, 1.25, 'glass', 0, 9.2, 0, 2.1, 8).cyl(2.3, .35, 'orange', 0, 10.45, 0, 2.1, 8).cyl(.08, 1.7, 'ink', 0, 10.8, 0);
    k.cyl(.06, 3, 'ink', -1.8, .3, 1.3).box(1, .6, .06, 'orange', -1.28, 2.6, 1.3).cyl(.06, 3, 'ink', -1.8, .3, .3).box(1, .6, .06, 'glass', -1.28, 2.6, .3);
    const g = k.group(), b = new Kit().box(1.5, .14, .22, 'orange', 0, 0, 0).group(); b.position.y = 12.3; g.add(b); g.userData.tick = (t) => { b.rotation.y = t * 1.6; }; return g;
  },
  warehouse() {
    const k = new Kit().box(7.4, 3, 5, 'white', 0, 0, 0).roof(7.8, 1.3, 5.5, 'orange', 0, 3, 0).box(7.6, .3, 1.1, 'grey', 0, 0, 2.95);
    for (const x of [-2.5, 0, 2.5]) k.box(1.7, 1.9, .12, 'ink', x, .35, 2.5).box(1.4, .1, .16, 'orange', x, 1.1, 2.55).box(1.9, .18, .7, 'orange', x, 2.3, 2.8);
    for (const [x, y] of [[-2.8, .3], [-2.1, .3], [-2.45, .9], [2.3, .3]]) k.box(.6, .6, .6, 'sand', x, y, 3.05);
    for (const x of [-2.4, -.8, .8, 2.4]) k.box(1.2, .06, 1.5, 'ink', x, 3.62, 1.36);
    k.box(3.6, .78, .12, 'ink', 0, 2.81, 2.92);
    const g = k.group(); g.add(put(sign('WAREHOUSE', 3.4, .62, '#1a1614', '#fff'), 0, 3.2, 2.99), put(sign('STOCK', 1.9, .7, '#1a1614', '#fff'), 3.72, 2, 0, Math.PI / 2)); return g;
  },
  shop() {
    const k = new Kit().box(5, 3.1, 4, 'cream', 0, 0, 0).box(5.3, .35, 4.3, 'ink', 0, 3.1, 0).box(3, 1.7, .1, 'glass', -.7, .5, 2).box(1, 2, .1, 'ink', 1.7, 0, 2).box(.1, 1.7, 2.6, 'glass', 2.5, .5, 0);
    for (let i = 0; i < 7; i++) k.add(new THREE.BoxGeometry(.72, .1, 1.2), i % 2 ? 'white' : 'orange', -2.16 + i * .72, 2.45, 2.5, .42);
    k.box(.8, .8, .8, 'orange', -1.6, .5, 1.5).box(.14, .84, .84, 'white', -1.6, .5, 1.5).ball(.36, 'white', -.5, .9, 1.6).ball(.36, 'yellow', .3, .9, 1.6).box(1.3, 1.3, .14, 'white', -1.4, 3.45, 0);
    for (const [x, y] of [[-.38, .38], [.38, .38], [-.38, -.38], [.1, -.1], [.38, -.4], [0, .38]]) k.box(.24, .24, .06, 'ink', -1.4 + x, 3.98 + y, .1);
    k.pawn(3.2, 2.9, 'glass').pawn(.4, 3.3, 'orange'); const g = k.group(); g.add(put(sign('SHOP', 1.9, .72, '#f26419', '#fff'), .9, 3.95, .02)); return g;
  },
  mailbox() {
    const k = new Kit().cyl(2, .2, 'cream', 0, 0, 0, 2, 28).box(.5, 1.8, .5, 'trunk', 0, .2, 0).box(2.7, 1.3, 1.8, 'orange', 0, 2, 0);
    const half = new THREE.CylinderGeometry(.9, .9, 2.7, 20, 1, false, 0, Math.PI); k.add(half, 'orange', 0, 3.3, 0, Math.PI / 2, 0, Math.PI / 2);
    k.box(.08, 1.2, 1.4, 'ink', 1.38, 2.1, 0).box(1.7, .06, 1.15, 'white', 2.1, 2.55, 0).cyl(.05, 1.2, 'ink', -.6, 3, .95).box(.6, .4, .08, 'red', -.32, 3.9, .95);
    k.box(1, .07, .7, 'white', 1.3, .2, 1.2, .5).box(1, .07, .7, 'white', -1.1, .2, 1.3, -.3); const g = k.group(); g.add(put(sign('INBOX', 1.6, .6, '#f26419', '#fff'), 0, 2.65, .92)); return g;
  },
  office() {
    const k = new Kit().box(4.2, 5, 3.6, 'white', 0, 0, 0).box(4.4, .3, 3.8, 'ink', 0, 5, 0).box(1.4, .7, 1.2, 'grey', -.8, 5.3, -.4);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { if (y || x < 1 || x > 2) k.box(.62, .85, .08, (x + y) % 3 ? 'glass' : 'yellow', -1.42 + x * .95, .75 + y * 1.45, 1.8); if (x < 3) k.box(.08, .85, .7, (x * y) % 2 ? 'yellow' : 'glass', 2.1, .75 + y * 1.45, -1.05 + x * 1.05); }
    k.box(1.6, 1.6, .1, 'ink', 0, 0, 1.8).box(2, .15, .8, 'orange', 0, 1.7, 2.1); for (let i = 0; i < 5; i++) k.pawn(.9 + i * .62, 2.9 + (i % 2) * .25, ['orange', 'ink', 'glass', 'yellow', 'white'][i]);
    const g = k.group(); g.add(put(sign('PARTNERS', 2.6, .5, '#1a1614', '#fff'), 0, 5.15, 1.92)); return g;
  },
  gate() {
    const k = new Kit().box(2, 2.3, 2, 'white', 3, 0, 0).box(2.3, .3, 2.3, 'orange', 3, 2.3, 0).box(.08, .9, 1.3, 'glass', 2, 1, 0).box(1.3, .9, .08, 'glass', 3, 1, 1);
    k.box(.35, 3.6, .35, 'ink', -2.1, 0, 0).box(.35, 3.6, .35, 'ink', 1.7, 0, 0).box(4.6, .7, .5, 'ink', -.2, 3.6, 0);
    k.add(new THREE.CylinderGeometry(.2, .2, .1, 16), 'red', -1, 3.95, .28, Math.PI / 2).add(new THREE.CylinderGeometry(.2, .2, .1, 16), 'yellow', -.2, 3.95, .28, Math.PI / 2).add(new THREE.CylinderGeometry(.2, .2, .1, 16), 'green', .6, 3.95, .28, Math.PI / 2);
    const g = k.group(), a = new Kit(); for (let i = 0; i < 6; i++) a.box(.56, .22, .14, i % 2 ? 'white' : 'orange', -.28 - i * .56, -.11, 0); const arm = a.group(); arm.position.set(1.5, 1.2, .3); g.add(arm);
    g.userData.tick = (t, near) => { arm.rotation.z += ((near ? -1.25 : 0) - arm.rotation.z) * .12; }; return g;
  },
  radar() {
    const k = new Kit().cyl(1.9, .3, 'cream', 0, 0, 0, 1.9, 28).cyl(1.05, 2, 'white', 0, .3, 0, .6, 16).box(.9, .6, .1, 'ink', 0, .3, 1); const g = k.group();
    const pts = []; for (let i = 0; i <= 8; i++) pts.push(new THREE.Vector2(i / 8 * 2.1, (i / 8) ** 2 * .95)); const d = new Kit().add(new THREE.LatheGeometry(pts, 24), 'white', 0, 0, 0, 0, 0, 0, 0).cyl(.05, 1.5, 'ink', 0, 0, 0).ball(.2, 'orange', 0, 1.55, 0).cyl(.5, .3, 'orange', 0, -.25, 0);
    const dish = d.group(); dish.children[0].material = Kit.two; dish.rotation.z = -.85; const piv = new THREE.Group(); piv.position.y = 2.6; piv.add(dish); g.add(piv); g.userData.tick = (t) => { piv.rotation.y = -.8 + Math.sin(t * .5) * .8; }; return g;
  },
  silos() {
    const k = new Kit().box(6.6, .25, 3.6, 'grey', 0, 0, 0); [[-2.1, 4.6], [0, 3.6], [2.1, 5.2]].forEach(([x, h], i) => { k.cyl(.95, h, 'white', x, .25, -.3).cyl(1, .8, 'orange', x, .25 + h, -.3, .15).cyl(.98, .14, 'ink', x, .25 + h * .72, -.3).cyl(.98, .14, 'orange', x, .25 + h * .3, -.3); if (i === 2) for (const [a, b, c] of [[2.6, .25, 1], [1.8, .25, 1.3], [2.2, .75, 1.1], [3, .25, 1.5], [1.2, .25, .9]]) k.box(.5, .5, .5, 'sand', a, b, c, a); });
    const g = k.group(); g.add(put(sign('MAX', .8, .4, '#1a1614', '#fff'), -2.1, 3.95, .67), put(sign('MIN', .8, .4, '#f26419', '#fff'), -2.1, 1.95, .67)); return g;
  },
  basket() {
    const k = new Kit(), w = [4.4, 3]; for (let y = 0; y < 4; y++) { const s = 1 + y * .07; for (const sg of [-1, 1]) k.box(w[0] * s, .32, .14, 'orange', 0, .2 + y * .5, sg * w[1] / 2 * s).box(.14, .32, w[1] * s, 'orange', sg * w[0] / 2 * s, .2 + y * .5, 0); }
    for (let i = 0; i < 6; i++) for (const sg of [-1, 1]) k.box(.14, 2.1, .1, 'deep', -2 + i * .8, .1, sg * 1.62); k.box(4.2, .2, 2.8, 'deep', 0, .05, 0).add(new THREE.TorusGeometry(2.1, .13, 8, 24, Math.PI), 'ink', 0, 2, 0, 0, 0, 0, 0);
    k.box(1.2, 2.4, .9, 'white', -1.2, .3, .3).box(1.2, .5, .94, 'glass', -1.2, 1.7, .3).cyl(.42, 2.6, 'green', .1, .3, -.4).cyl(.2, .5, 'white', .1, 2.9, -.4).box(1, 1.9, 1, 'yellow', 1.3, .3, .4).ball(.6, 'red', .5, 2, .7).ball(.55, 'orange', 1.3, 2.4, -.5); return k.group();
  },
  bars() {
    const k = new Kit().box(8.2, .25, 2.6, 'grey', 0, 0, 0); [1.6, 1.9, 1.7, 2, 5.2, 1.8, 1.6, 1.9].forEach((h, i) => k.box(.8, h, 1.5, i === 4 ? 'orange' : 'white', -3.5 + i, .25, 0)); k.box(8, .06, .06, 'ink', 0, 2.6, .9).cyl(.05, 2.4, 'ink', -4, .25, .9).cyl(.05, 2.4, 'ink', 4, .25, .9); return k.group();
  },
  islands() {
    const k = new Kit(); for (const [x, z, r] of [[-5, 0, 3], [5.6, .6, 2.5]]) { k.cyl(r + .5, .5, 'side', x, -1, z, r + .2, 9).cyl(r + .1, .35, 'ground', x, -.5, z, r - .2, 9); }
    k.box(1.6, 1.2, 1.4, 'white', -5.8, -.15, -.6).roof(1.8, .8, 1.7, 'orange', -5.8, 1.05, -.6); for (const [x, y, z] of [[-4, -.15, .6], [-3.3, -.15, .3], [-3.7, .45, .4], [-4.4, -.15, 1.4], [-3.6, -.15, 1.3], [-4, .45, 1]]) k.box(.6, .6, .6, 'sand', x, y, z);
    k.box(1.5, 1, 1.3, 'white', 6.2, -.15, 0).roof(1.7, .8, 1.6, 'orange', 6.2, .85, 0); const pt = (x, z) => k.cyl(.12, 1.3, 'trunk', x, -.15, z).ball(.7, 'leaf', x, 1.5, z); pt(-6.7, 1.2); pt(4.8, 1.5); pt(5, -.6);
    for (let i = 0; i < 7; i++) k.box(.5, .05, .14, 'white', -1.4 + i * .85, -.95, .3); const g = k.group();
    const b = new Kit().box(1.9, .5, .9, 'ink', 0, 0, 0).box(.6, .6, .6, 'white', -.55, .5, 0).box(.55, .45, .55, 'orange', .35, .5, 0).group(); g.add(b); g.userData.tick = (t) => { b.position.set(.2 + Math.sin(t * .45) * 1.5, -1 + Math.sin(t * 1.7) * .06, .3); b.rotation.y = Math.cos(t * .45) >= 0 ? 0 : Math.PI; }; return g;
  },
  gas() {
    const k = new Kit().box(6, .2, 4.6, 'grey', 0, 0, 0).box(2.4, 2.2, 2.4, 'white', -1.6, .2, -.8).box(2.8, .25, 2.8, 'green', -1.6, 2.4, -.8).box(.9, 1.5, .08, 'ink', -1.6, .2, .42).box(2.2, .72, .1, 'white', -1.6, 2.62, .61);
    const cyl = (x, z, s) => k.cyl(.62 * s, 1.1 * s, 'green', x, .2, z).ball(.62 * s, 'green', x, .2 + 1.1 * s, z, .55).cyl(.32 * s, .4 * s, 'white', x, .2 + 1.35 * s, z).cyl(.1 * s, .25 * s, 'ink', x, .2 + 1.7 * s, z);
    cyl(1.6, -.6, 1.9); for (const [x, z] of [[.2, 1.5], [1.1, 1.5], [2, 1.5], [.65, .85]]) cyl(x, z, .62); const g = k.group(); g.add(put(sign('LPG 3 KG', 2, .56, '#fff', '#4f8a3a'), -1.6, 2.98, .67)); return g;
  },
  skyline() {
    const k = new Kit().box(7.6, .25, 5.6, 'grey', 0, 0, 0); [[-2.9, -1.6, 7], [-1.4, -1.7, 9], [.1, -1.6, 6.2], [1.6, -1.7, 10.5], [3, -1.5, 7.6], [-2.8, .9, 3.4], [-1.3, 1, 4.6], [.2, .9, 3], [1.6, 1, 5.4], [3, .9, 4]].forEach(([x, z, h], i) => { k.box(1.15, h, 1.4, i % 3 === 1 ? 'orange' : i % 3 ? 'cream' : 'white', x, .25, z); for (let y = 1; y < h - .4; y += .8) k.box(.75, .3, .04, i % 3 === 1 ? 'white' : 'ink', x, y, z + .71); }); return k.group();
  },
  board() {
    const k = new Kit().box(.25, 3.6, .25, 'trunk', -2.9, 0, 0).box(.25, 3.6, .25, 'trunk', 2.9, 0, 0).box(6.4, 2.5, .2, 'white', 0, 1.2, 0).box(6.7, .25, .4, 'orange', 0, 3.7, 0);
    for (let i = 0; i < 13; i++) { const r = i < 7 ? 0 : 1, x = r ? -2.2 + (i - 7) * .88 : -2.55 + i * .85; k.box(.62, .85, .06, i < 4 ? 'orange' : 'cream', x, r ? 1.4 : 2.55, .13).box(.36, .08, .04, 'ink', x, r ? 1.85 : 3, .18); } return k.group();
  },
  kiosk() {
    const k = new Kit().box(3.2, 1.2, 2.2, 'orange', 0, 0, 0).box(.18, 1.6, .18, 'ink', -1.45, 1.2, .95).box(.18, 1.6, .18, 'ink', 1.45, 1.2, .95).box(3.2, 1.6, .2, 'white', 0, 1.2, -1).box(3.8, .3, 2.9, 'ink', 0, 2.8, .1);
    for (const x of [-1, 0, 1]) k.box(.75, .12, .95, 'white', x, 1.2, .5).box(.55, .02, .12, 'ink', x, 1.33, .25).box(.55, .02, .3, 'grey', x, 1.33, .6); k.pawn(.5, 2, 'glass'); const g = k.group(); g.add(put(sign('WRITING', 2.2, .5, '#1a1614', '#fff'), 0, 2.42, -.88)); return g;
  },
  house() {
    const k = new Kit().box(5, .15, 5, 'leaf', 0, 0, 0).box(3.4, 2.2, 2.8, 'white', 0, .15, -.4).roof(3.8, 1.5, 3.4, 'orange', 0, 2.35, -.4).box(.8, 1.5, .1, 'ink', -.8, .15, 1).box(1, .8, .1, 'yellow', .75, .9, 1).box(.1, .8, 1, 'yellow', 1.7, .9, -.4).box(.45, 1.2, .45, 'deep', 1, 3, -.9).box(.9, .06, 1.7, 'cream', -.8, .15, 1.8);
    k.pawn(.5, 1.7, 'orange').tree(2, 1.9, .75).tree(-2, -1.9, .8); return k.group();
  },
  yard() { // building site: crane, containers, half a tower
    const k = new Kit().box(9, .12, 7.4, 'sand', 0, 0, 0).cyl(1.5, .3, 'grey', -1.6, .12, 0, 1.5, 20).cyl(.95, 3.4, 'white', -1.6, .4, 0, .82, 16).cyl(.95, .45, 'orange', -1.6, 1.6, 0, .92, 16);
    for (const a of [0, 1.57, 3.14, 4.71]) k.box(.1, 4.8, .1, 'yellow', -1.6 + Math.cos(a) * 1.35, .12, Math.sin(a) * 1.35); for (const y of [1.9, 3.7]) for (const q of [0, 1]) k.box(q ? .08 : 2.8, .08, q ? 2.8 : .08, 'yellow', -1.6, y, 0, .785);
    for (const [x, y, z, c, t] of [[2.6, .12, 2.3, 'orange', 0], [2.6, 1.22, 2.3, 'glass', .06], [2.6, .12, .8, 'ink', 0], [-2.2, .12, 2.9, 'green', 0]]) { k.box(2.9, 1.1, 1.2, c, x, y, z, t); for (let i = -2; i <= 2; i++) k.box(.06, .9, 1.24, 'white', x + i * .55, y + .1, z, t); }
    for (const x of [-4, -2.7, -1.4]) k.box(1, .22, .1, 'white', x, .6, -3.4).box(1, .22, .1, 'orange', x, .85, -3.4).box(.08, .9, .08, 'ink', x - .4, .12, -3.4).box(.08, .9, .08, 'ink', x + .4, .12, -3.4);
    k.box(.5, 8, .5, 'yellow', 2.4, .12, -2).box(1.3, .4, 1.3, 'grey', 2.4, .12, -2).box(.8, .8, .8, 'white', 2.4, 7.6, -1.6).pawn(-3.4, 1.4, 'orange').pawn(.6, 1.6, 'yellow');
    const g = k.group(), a = new Kit().box(8.6, .3, .35, 'yellow', -2, 0, 0).box(1, .8, .8, 'ink', 1.9, -.6, 0).box(.05, 3, .05, 'ink', -4.6, -3, 0).box(1.7, .7, .8, 'orange', -4.6, -3.7, 0).cyl(.06, 1.2, 'yellow', 0, .3, 0).group(); a.position.set(2.4, 8.2, -2); g.add(a); g.userData.tick = (t) => { a.rotation.y = .15 + Math.sin(t * .3) * .45; }; return g;
  },
  lot() { // plain shed, for a project that has no building of its own yet
    const k = new Kit().box(5, .15, 4.4, 'grey', 0, 0, 0).box(3.2, 2.2, 2.6, 'white', -.4, .15, -.4).roof(3.5, 1, 3, 'glass', -.4, 2.35, -.4).box(1.3, 1.6, .1, 'ink', -.4, .15, .92);
    for (const [x, y, z] of [[1.9, .15, .9], [1.9, .15, .1], [1.9, .85, .5], [1.2, .15, 1.6]]) k.box(.7, .7, .7, 'sand', x, y, z); return k.group();
  },
  truck(color = 'orange') {
    const k = new Kit().box(2.5, 1.45, 1.35, color, -.45, .45, 0).box(1, 1.1, 1.25, 'white', 1.35, .45, 0).box(.06, .5, 1, 'glass', 1.86, .95, 0).box(.5, .45, 1.29, 'glass', 1.45, .95, 0).box(3.6, .16, 1.2, 'ink', .1, .32, 0);
    for (const x of [-1.1, 1.2]) for (const z of [-.62, .62]) k.add(new THREE.CylinderGeometry(.32, .32, .22, 14), 'ink', x, .32, z, Math.PI / 2); return k.group();
  }
};

// Where each stop stands: x, z, turn, and how far the camera backs off when it is chosen
const PLOT = {
  tower: [0, -1.2, 0, 11], warehouse: [-3.7, 5, 0, 8], shop: [5.3, 4.6, 0, 7], mailbox: [-5.6, -5, 0, 6], office: [5.2, -5.3, 0, 7.5], gate: [10.6, 1.4, 0, 7],
  radar: [16.4, -15.6, 0, 6.5], silos: [-16, 5.4, Math.PI / 2, 7.5], basket: [7.6, -16.2, 0, 6.5], bars: [-3, -16.4, 0, 7.5], islands: [-13, 27, 0, 9], gas: [-16, -5, Math.PI / 2, 7],
  skyline: [-14.6, -15.6, 0, 10], board: [2.4, 16.2, 0, 7], kiosk: [16.4, -4.6, Math.PI / 2, 5.5], house: [16.2, 3.4, 0, 7], yard: [14.6, 15.6, 0, 8.5]
};

const SPARE = [[-14.6, 15.2, 0, 6.5], [-7.4, 16.4, 0, 6.5]];

function makeWorld(canvas, lots = 0) {
  SPARE.slice(0, lots).forEach((p, i) => { PLOT['lot' + i] = p; });
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false }); R.setClearColor('#f26419', 1); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  Kit.mat = new THREE.MeshLambertMaterial({ vertexColors: true }); Kit.two = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); Kit.ink = new THREE.LineBasicMaterial({ color: '#1a1614', transparent: true, opacity: .5 });
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400);
  scene.add(new THREE.HemisphereLight('#fff8f0', '#e8a77c', 1.75)); const sun = new THREE.DirectionalLight('#fff6ea', 2.05); sun.position.set(14, 40, 26); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 110 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; scene.add(sun);

  // Ground, loop road, trees
  const L = 10.6, k = new Kit().box(41, 1.2, 41, 'ground', 0, -1.2, 0).box(41.6, .7, 41.6, 'side', 0, -1.9, 0);
  for (const s of [-1, 1]) { k.box(L * 2 + 3, .05, 3, 'road', 0, 0, s * L).box(3, .05, L * 2 - 3, 'road', s * L, 0, 0); for (let i = -4; i <= 4; i++) k.box(1, .02, .16, 'dash', i * 2.2, .05, s * L).box(.16, .02, 1, 'dash', s * L, .05, i * 2.2); }
  for (const [x, z, s] of [[-18.6, 11.8, 1], [-15, 13.4, 1.2], [-9, 15.5, .9], [-6, 18.4, 1.1], [-12, 18.6, .8], [7.6, 13.6, 1], [8.2, 18.6, 1.2], [18.9, 9.2, 1], [13.6, 9, .8], [18.8, -10, 1.1], [13.4, -9, .8], [12.6, -17.8, 1], [2.8, -19, .9], [-8.6, -13.4, .9], [-19, -10, 1], [-13.4, .4, .9], [-18.8, .2, 1.1], [1.6, 7.2, .9], [-1.5, -6.6, 1], [1.4, -7.6, .8], [8.2, .8, .7], [-7.8, .2, .9]]) if (!SPARE.slice(0, lots).some((p) => Math.hypot(p[0] - x, p[1] - z) < 3.6)) k.tree(x, z, s);
  scene.add(k.group());

  const stops = {}, hits = [], solid = [];
  const reg = (id, g, r) => { const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()); const h = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z)); h.position.copy(c); h.visible = false; h.userData.id = id; hits.push(h); g.traverse((o) => { if (o.isMesh) { o.userData.id = id; solid.push(o); } }); stops[id] = { id, g, h, r, top: b.max.y, c, lift: 0 }; };
  for (const id in PLOT) { const [x, z, ry, r] = PLOT[id], g = (BUILD[id] || BUILD.lot)(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); g.updateMatrixWorld(true); reg(id, g, r); }

  // Three trucks go round the loop; the orange one is a stop
  const r = 2.4, run = 2 * (L - r), arc = Math.PI * r / 2;
  const drive = (g, u) => { // one straight and one corner, turned a quarter for each side of the block
    const d = (u % 1) * 4 * (run + arc), side = Math.min(3, Math.floor(d / (run + arc))), e = d - side * (run + arc), th = Math.max(0, e - run) / r, f = side * Math.PI / 2;
    const x = -L + r + Math.min(e, run) + Math.sin(th) * r, z = L - r + Math.cos(th) * r; g.position.set(x * Math.cos(f) + z * Math.sin(f), .05, z * Math.cos(f) - x * Math.sin(f)); g.rotation.y = f + th; };
  const trucks = ['orange', 'white', 'glass'].map((c, i) => { const g = BUILD.truck(c); g.userData.u = i / 3 + .06; scene.add(g); return g; });
  trucks.forEach((g) => drive(g, g.userData.u)); trucks[0].updateMatrixWorld(true); reg('truck', trucks[0], 6.5);
  hits.forEach((h) => scene.add(h));

  // Marker over the chosen stop
  const mark = new Kit().add(new THREE.ConeGeometry(.55, 1.1, 4), 'ink', 0, 0, 0, Math.PI).group(); mark.visible = false; scene.add(mark);

  const S = { yaw: Math.PI / 4, tyaw: Math.PI / 4, el: .62, tel: .62, px: 0, pz: 0, // turn, tilt (0 = level, 1.57 = straight down), pan on the ground
    v: 30, tv: 30, at: new THREE.Vector3(), tat: new THREE.Vector3(), sx: 0, sy: 0, tsx: 0, tsy: 0, z: 1, sel: null, hov: null, W: 1, H: 1 };
  const home = () => { const a = S.W / S.H; return Math.max(23.5, 30 * Math.sin(S.tel) + 6 * Math.cos(S.tel), Math.min(33 / a, 35)); };
  const size = () => { S.W = canvas.clientWidth || 1; S.H = canvas.clientHeight || 1; R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(S.W, S.H, false); aim(); };
  // px shift keeps the chosen stop clear of the open card
  const aim = () => { const s = stops[S.sel]; if (s) { S.tv = Math.max(s.r, 7 / (S.W / S.H)) * 1.25 * S.z; } else { S.tv = home() * S.z; S.tat.set(0, 1.5, S.W > S.H ? 1.5 : 0); } };
  const spin = (dx, dy) => { S.tyaw -= dx * .006; S.tel = Math.max(.16, Math.min(1.42, S.tel + dy * .005)); aim(); };
  const slide = (dx, dy) => { // px on screen to units on the ground, so the town stays under the finger
    const u = 2 * S.v / S.H, f = dy * u / Math.max(.3, Math.sin(S.el)), lim = (v) => Math.max(-24, Math.min(24, v));
    S.px = lim(S.px - Math.cos(S.yaw) * dx * u - Math.sin(S.yaw) * f); S.pz = lim(S.pz + Math.sin(S.yaw) * dx * u - Math.cos(S.yaw) * f);
  };
  const to = new THREE.Vector3();
  const frame = (t, dt, still) => {
    const f = still ? 1 : 1 - Math.exp(-dt * 5);
    trucks.forEach((g) => { if (!still && S.sel !== 'truck') g.userData.u += dt * .022; drive(g, g.userData.u); });
    const T = stops.truck; T.c.set(trucks[0].position.x, 1, trucks[0].position.z); T.h.position.copy(T.c);
    const near = trucks.some((g) => Math.abs(g.position.x - PLOT.gate[0]) < 1 && Math.abs(g.position.z - PLOT.gate[1]) < 5.2);
    for (const id in stops) { const s = stops[id]; s.g.userData.tick?.(t, near); const up = id === S.sel ? .45 : id === S.hov ? .25 : 0; s.lift += (up - s.lift) * Math.min(1, f * 2); if (id !== 'truck') s.g.position.y = s.lift; }
    const s = stops[S.sel]; if (s) S.tat.set(s.c.x, s.c.y * .85, s.c.z); mark.visible = !!s; if (s) { mark.position.set(s.c.x, s.top + 1.7 + Math.sin(t * 3) * .2, s.c.z); mark.rotation.y = t; }
    S.at.lerp(to.set(S.tat.x + S.px, S.tat.y, S.tat.z + S.pz), f); S.v += (S.tv - S.v) * f; S.yaw += (S.tyaw - S.yaw) * f; S.el += (S.tel - S.el) * f; S.sx += (S.tsx - S.sx) * f; S.sy += (S.tsy - S.sy) * f;
    const a = S.W / S.H, u = 2 * S.v / S.H; cam.top = S.v - S.sy * u; cam.bottom = -S.v - S.sy * u; cam.left = -S.v * a + S.sx * u; cam.right = S.v * a + S.sx * u; cam.updateProjectionMatrix();
    cam.position.set(S.at.x + Math.sin(S.yaw) * Math.cos(S.el) * 120, S.at.y + Math.sin(S.el) * 120, S.at.z + Math.cos(S.yaw) * Math.cos(S.el) * 120); cam.lookAt(S.at); R.render(scene, cam);
  };
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), v3 = new THREE.Vector3();
  const pick = (x, y) => { v2.set(x / S.W * 2 - 1, 1 - y / S.H * 2); ray.setFromCamera(v2, cam); const hit = ray.intersectObjects(solid, false)[0]; if (hit) return hit.object.userData.id;
    // near miss: take the stop whose middle is closest to the pointer
    let best = null, d = 1e9; for (const { object: o } of ray.intersectObjects(hits, false)) { v3.copy(o.position).project(cam); const q = Math.hypot((v3.x + 1) / 2 * S.W - x, (1 - v3.y) / 2 * S.H - y); if (q < d) { d = q; best = o.userData.id; } } return best; };
  const project = (id) => { const s = stops[id]; v3.set(s.c.x, s.top + .6, s.c.z).project(cam); return [(v3.x + 1) / 2 * S.W, (1 - v3.y) / 2 * S.H]; };
  // Buildings grow out of the ground, back to front
  const rise = (p) => { for (const id in stops) { if (id === 'truck') continue; const s = stops[id], d = (s.c.x + s.c.z + 34) / 90, q = Math.max(0, Math.min(1, (p - d * .55) / .45)), e = 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2; s.g.scale.y = Math.max(.001, e); } };
  size(); return { S, stops, size, aim, frame, pick, project, rise, home, spin, slide };
}
