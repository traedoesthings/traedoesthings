// Puts the kitchen on screen and keeps it matched to the game state. No rules in here.
import { Ink, T, material } from './ink.js';
import { station, room, person, itemMesh, itemSig, itemY, flames, plateGeo, stackGeo, C, THEMES, setTheme, RAWTINT } from './models.js';
import { slotPos, ALL_SLOTS, COOKERS } from './sim.js';
import { FOOD, TUNE, stationName } from './data.js';

const INK = '#211f33', HAND = '"Patrick Hand", "Comic Sans MS", cursive', SIGN = '"Londrina Solid", Impact, sans-serif';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const V = new T.Vector3();

export class View {
  constructor(gl, fx) {
    this.gl = gl; this.fx = fx; this.x = fx.getContext('2d'); this.ink = new Ink(gl);
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(22, 1, 1, 80);
    this.blobs = Array.from({ length: 12 }, () => new T.Vector3());
    this.signTex = this.sign(); this.setTheme('diner');
    this.st = {}; this.people = {}; this.puffs = []; this.pops = []; this.says = []; this.taps = []; this.time = 0; this.shake = 0; this.dark = 0; this.red = 0; this.quality = 1; this.slow = 0;
    this.labels = true; this.arrows = true; this.edit = null; this.coach = null;
  }
  setTheme(id) { // same building, repainted
    if (this.theme === id) return; this.theme = id; setTheme(id); if (this.room) this.scene.remove(this.room.g);
    this.room = room(this.signTex, this.blobs, id); this.scene.add(this.room.g); this.ink.post.uniforms.uWash.value.set(...THEMES[id].wash);
  }
  name(l) { return l.type === 'bin' ? FOOD[l.food].raw || FOOD[l.food].name : stationName(this.g.cuisine, l.type); }
  sign() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 180; const x = c.getContext('2d');
    x.fillStyle = '#fff6d8'; x.fillRect(0, 0, 1024, 180); x.fillStyle = '#d64238'; x.fillRect(0, 0, 1024, 16); x.fillRect(0, 164, 1024, 16);
    x.fillStyle = '#d64238'; x.font = `900 104px ${SIGN}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('UNDER NEW MANAGEMENT', 512, 96, 980);
    x.fillStyle = '#211f33'; for (const [a, b] of [[22, 36], [1002, 36], [22, 146], [1002, 146]]) { x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); }
    return this.tex(c);
  }
  tex(c) { const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearFilter; t.generateMipmaps = false; return t; }

  resize(w, h, rect) {
    this.w = w; this.h = h; this.rect = rect; const dpr = Math.min(devicePixelRatio || 1, 2) * this.quality; this.dpr = dpr;
    this.gl.style.width = this.fx.style.width = w + 'px'; this.gl.style.height = this.fx.style.height = h + 'px';
    this.ink.size(w, h, dpr); const fd = Math.min(devicePixelRatio || 1, 2); this.fx.width = Math.round(w * fd); this.fx.height = Math.round(h * fd); this.fd = fd;
    this.fit();
  }
  fit() {
    const { w, h, rect: r, cam } = this, pitch = Math.max(.84, Math.min(1.02, .84 + (r.h / r.w - 1) * .5)), dir = new T.Vector3(0, Math.sin(pitch), Math.cos(pitch)); cam.aspect = w / h; cam.clearViewOffset();
    const pts = []; for (const x of [-3.12, 3.12]) pts.push([x, 2.12, -3.7], [x, .85, 3.52], [x, .1, 3.52], [x, .85, -3.5]);
    let lo = 5, hi = 75, box; const measure = d => { cam.position.copy(dir).multiplyScalar(d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (const p of pts) { V.set(...p).project(cam); const X = (V.x + 1) / 2 * w, Y = (1 - V.y) / 2 * h; a = Math.min(a, X); b = Math.max(b, X); c = Math.min(c, Y); e = Math.max(e, Y); } return { a, b, c, e }; };
    for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2; box = measure(d); if (box.b - box.a > r.w || box.e - box.c > r.h) lo = d; else hi = d; }
    box = measure(hi); this.dist = hi; this.off = [(box.a + box.b) / 2 - (r.x + r.w / 2), (box.c + box.e) / 2 - (r.y + r.h / 2)];
    cam.setViewOffset(w, h, this.off[0], this.off[1], w, h);
    const a = this.at(-.5, .8, 0), b = this.at(.5, .8, 0); this.tile = b.x - a.x;
    const px = this.dpr, u = this.ink.post.uniforms; u.uPool.value.set((r.x + r.w / 2) * px, (h - r.y - r.h * .5) * px, Math.max(r.w * .74, w * .42) * px, r.h * .72 * px);
  }
  at(x, y, z) { V.set(x, y, z).project(this.cam); return { x: (V.x + 1) / 2 * this.w, y: (1 - V.y) / 2 * this.h }; }
  slotAt(id, y = .85) { if (id === 'breaker') return this.at(-2.5, 1.62, -3.4); const p = slotPos(id); return this.at(p.x, y, p.z); }

  setGame(g) { this.g = g; this.setTheme(g.cuisine); this.rebuild(); }
  rebuild() {
    for (const k in this.st) this.scene.remove(this.st[k].g); for (const k in this.people) this.scene.remove(this.people[k]); this.st = {}; this.people = {};
    const g = this.g; this.puffs = []; this.says = []; this.pops = [];
    for (const l of g.layout) { const m = station(l.type, l.food), p = slotPos(l.slot); m.position.set(p.x, 0, p.z); this.scene.add(m); this.st[l.slot] = { g: m, type: l.type, sig: null, item: null, bump: 0 }; }
    for (const id of [g.chefId, ...g.crewIds]) { const p = person(id); this.scene.add(p); this.people[id] = p; }
    this.stationSig = g.layout.map(l => l.slot + l.type + (l.food || '')).join();
  }

  pick(x, y) {
    const g = this.g; let best = null, bd = Math.max(30, this.tile * .72);
    if (this.edit) { for (const s of ALL_SLOTS) { const p = this.slotAt(s), d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = s; } } return best ? { st: best } : null; }
    const d = g.crew.find(c => c.id === 'denny' && c.nap > 0); if (d) { const p = this.at(d.x, 1.1, d.z); if (Math.hypot(p.x - x, p.y - y) < this.tile * .55) return { crew: 'denny' }; }
    if (!g.power) { const p = this.slotAt('breaker'); if (Math.hypot(p.x - x, p.y - y) < this.tile * .7) return { st: 'breaker' }; }
    for (const s in this.st) { const p = this.slotAt(s, .7), dd = Math.hypot(p.x - x, p.y - y); if (dd < bd) { bd = dd; best = s; } }
    return best ? { st: best } : { floor: true };
  }

  // ---------- one-off effects ----------
  pop(st, text, color = INK, big = 0) { const p = st === 'breaker' ? { x: -2.5, z: -3.4 } : slotPos(st); const n = this.pops.filter(o => o.st === st && o.t < .5).length; this.pops.push({ st, x: p.x, y: 1.25 + n * .34, z: p.z, text, color, big, t: 0 }); }
  say(who, text, delay = 0) { this.says = this.says.filter(s => s.who !== who || s.delay > 0); this.says.push({ who, text, t: 0, delay }); }
  tapAt(x, y, ok) { this.taps.push({ x, y, t: 0, ok }); }
  puff(x, y, z, kind, n = 1) { for (let i = 0; i < n && this.puffs.length < 70; i++) this.puffs.push({ x: x + (Math.random() - .5) * .4, y, z: z + (Math.random() - .5) * .3, vx: (Math.random() - .5) * .25, vy: .5 + Math.random() * .4, r: .06 + Math.random() * .07, t: 0, life: kind === 'star' ? .7 : 1.1 + Math.random() * .6, kind, a: Math.random() * 6 }); }
  bumpSt(id) { if (this.st[id]) this.st[id].bump = 1; }

  // ---------- every frame ----------
  frame(dt) {
    const g = this.g; if (!g || !this.w) return; this.time += dt; const t = this.time;
    this.syncStations(g, dt, t); this.syncPeople(g, dt, t);
    const u = this.ink.post.uniforms, goal = g.power ? 0 : .92; this.dark += (goal - this.dark) * Math.min(1, dt * (goal ? 14 : 5)); u.uDark.value = this.dark < .01 ? 0 : this.dark;
    this.red += ((g.list().some(s => s.fire) ? .75 : 0) - this.red) * Math.min(1, dt * 4); u.uRed.value = this.red;
    const c = this.at(g.chef.x, .8, g.chef.z), px = this.dpr; u.uLight.value.set(c.x * px, (this.h - c.y) * px, this.tile * 1.9 * px);
    this.shake = Math.max(0, this.shake - dt * 2.4); const sh = calm.matches ? 0 : this.shake * 5; this.cam.setViewOffset(this.w, this.h, this.off[0] + Math.sin(t * 61) * sh, this.off[1] + Math.cos(t * 47) * sh, this.w, this.h);
    this.room.lever.rotation.z += ((g.power ? 0 : 2.6) - this.room.lever.rotation.z) * Math.min(1, dt * 12);
    this.ink.draw(this.scene, this.cam); this.overlay(g, dt, t);
    // back off resolution on slow phones
    if (dt > .030) this.slow += dt; else this.slow = Math.max(0, this.slow - dt * .5); if (this.slow > 2.5 && this.quality > .55 && !this.fixedQuality) { this.quality -= .2; this.slow = 0; this.resize(this.w, this.h, this.rect); }
  }
  syncStations(g, dt, t) {
    for (const id in this.st) {
      const v = this.st[id], s = g.stations[id]; if (!s) continue; const cooking = !!COOKERS[s.type], cs = g.cookState(s), sig = itemSig(s.item, cooking);
      if (sig !== v.sig) { if (v.item) v.g.remove(v.item); v.item = null; v.sig = sig; if (s.item) { v.item = itemMesh(s.item, cooking); v.item.position.y = itemY(s.type); if (s.type === 'blender') v.item.position.z = .1; v.g.add(v.item); v.pop = 1; } }
      if (v.item) {
        v.pop = Math.max(0, (v.pop || 0) - dt * 5); v.item.scale.setScalar((s.item.k === 'plate' ? 1.1 : 1.28) * (1 + Math.sin(v.pop * 3.14) * .18)); const m = v.item.material;
        if (m && cs) {
          const tint = m.uniforms.uTint.value; if (cs.s === 'cooking') { const raw = RAWTINT[s.item.k]; if (raw) tint.set(...raw, (1 - cs.p) * .8); } else if (cs.s === 'ready') tint.set(.12, .08, .08, Math.max(0, cs.p - .55) * 1.1); else tint.w = 0;
          v.item.rotation.z = !calm.matches && cs.s === 'ready' && cs.p > .72 ? Math.sin(t * 38) * .03 : 0; // only rattles when it is about to burn
          if (s.type === 'blender' && cs.s === 'cooking') v.item.rotation.y = t * 14;
          if (g.power || !g.K.electric.includes(s.type)) { v.pf = (v.pf || 0) - dt; if (v.pf <= 0) { v.pf = cs.s === 'burnt' ? .16 : cs.s === 'ready' ? .5 : .42; if (s.type !== 'blender') this.puff(v.g.position.x, 1.1, v.g.position.z, cs.s === 'burnt' || cs.p > .75 && cs.s === 'ready' ? 'smoke' : 'steam'); } }
        }
      }
      const ud = v.g.userData; if (ud.meat) { const k = .45 + s.charge * .14; ud.meat.scale.x += (k - ud.meat.scale.x) * Math.min(1, dt * 8); ud.meat.scale.z = ud.meat.scale.x; if (!calm.matches) ud.meat.rotation.y = t * .8; }
      if (ud.show) { const on = g.chef.work?.kind === 'show' && g.chef.work.st === id; v.show = on ? 1.1 : Math.max(0, (v.show || 0) - dt); ud.show.visible = v.show > 0; if (v.show > 0) { ud.show.children.forEach((f, i) => { f.scale.y = Math.min(1, v.show * 2) * (1.15 + Math.sin(t * 14 + i * 2) * .3); f.scale.x = f.scale.z = 1 + Math.sin(t * 10 + i) * .18; }); if (Math.random() < dt * 9) this.puff(v.g.position.x, 1.7, v.g.position.z, Math.random() < .4 ? 'star' : 'steam'); } }
      if (ud.grime) { ud.grime.visible = s.uses >= 4; ud.grime.scale.setScalar(s.uses >= 7 ? 1.12 : 1); } if (ud.flies) { ud.flies.visible = s.dead; ud.flies.rotation.y = t * 1.7; }
      if (ud.stack) { const n = Math.min(s.type === 'sink' ? g.dirtyCount : Math.ceil(g.clean * .7), 6); while (ud.stack.length < n) { const m = new T.Mesh(ud.stack.length ? stackGeo() : plateGeo(), material()); m.scale.setScalar(s.type === 'sink' ? .95 : 1.15); const i = ud.stack.length; m.position.set(s.type === 'sink' ? .12 + (i % 2) * .05 : (i % 2) * .03, (s.type === 'sink' ? .86 : .82) + i * .085, s.type === 'sink' ? .12 : .02); if (s.type === 'sink') m.material.uniforms.uTint.value.set(.62, .48, .26, .38); v.g.add(m); ud.stack.push(m); } while (ud.stack.length > n) v.g.remove(ud.stack.pop()); }
      if (s.fire && !v.fire) { v.fire = flames(); v.g.add(v.fire); } if (!s.fire && v.fire) { v.g.remove(v.fire); v.fire = null; this.puff(v.g.position.x, 1.1, v.g.position.z, 'steam', 8); }
      if (v.fire) { v.fire.children.forEach((f, i) => { f.scale.y = 1 + Math.sin(t * 13 + i * 2.1) * .28; f.scale.x = f.scale.z = 1 + Math.sin(t * 9 + i) * .15; }); v.pf = (v.pf || 0) - dt; if (v.pf <= 0) { v.pf = .1; this.puff(v.g.position.x, 1.5, v.g.position.z, 'smoke'); } }
      v.bump = Math.max(0, v.bump - dt * 5); v.g.scale.set(1 + v.bump * .04, 1 - Math.sin(v.bump * 3.14) * .09, 1 + v.bump * .04);
    }
  }
  pose(p, o, dt, t) { // o: x z dir moving hand work nap
    const u = p.userData, L = u.L; p.position.x = o.x; p.position.z = o.z; const lean = -.4; let d = o.dir - p.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); u.yaw = (u.yaw || 0); p.rotation.order = 'XYZ'; p.rotation.y += d * Math.min(1, dt * 16); p.rotation.x = lean; // tipped back so faces read from above
    u.go = (u.go || 0) + ((o.moving ? 1 : 0) - (u.go || 0)) * Math.min(1, dt * 14); if (o.moving) u.walk += dt * 15; const s = Math.sin(u.walk) * u.go, hold = !!(o.hand || o.hand2);
    u.legs[0].rotation.x = s * .95; u.legs[1].rotation.x = -s * .95; u.body.position.y = Math.abs(Math.cos(u.walk)) * .05 * u.go + (calm.matches ? 0 : Math.sin(t * 2.2 + o.x) * .006); u.body.rotation.x = u.go * .13;
    let a0 = -s * .8, a1 = s * .8, z = .22; if (hold) { a0 = a1 = -1.25; z = .02; }
    if (o.work === 'chop') { a1 = -1.1 + Math.sin(t * 24) * .5; a0 = -.9; } else if (o.work) { a0 = -1.05 + Math.sin(t * 17) * .3; a1 = -1.05 - Math.sin(t * 17) * .3; }
    if (o.work === 'show') { a0 = -2.5 + Math.sin(t * 13) * .35; a1 = -2.5 - Math.sin(t * 13) * .35; z = .5; }
    if (o.arms) { a0 = -.9; a1 = -1.0; z = -.05; }
    u.arms[0].rotation.x += (a0 - u.arms[0].rotation.x) * Math.min(1, dt * 20); u.arms[1].rotation.x += (a1 - u.arms[1].rotation.x) * Math.min(1, dt * 20); u.arms[0].rotation.z = -z; u.arms[1].rotation.z = z;
    u.head.rotation.x = o.nap ? .55 + Math.sin(t * 1.6) * .06 : 0; u.head.rotation.z = calm.matches ? 0 : Math.sin(u.walk * .5) * .08 * u.go;
    const sig = itemSig(o.hand); if (sig !== u.sig) { u.sig = sig; if (u.item) u.hold.remove(u.item); u.item = null; if (o.hand) { u.item = itemMesh(o.hand); u.item.scale.setScalar(1.05); u.hold.add(u.item); } }
    const sig2 = itemSig(o.hand2); if (sig2 !== u.sig2) { u.sig2 = sig2; if (u.item2) u.hold2.remove(u.item2); u.item2 = null; if (o.hand2) { u.item2 = itemMesh(o.hand2); u.item2.scale.setScalar(.92); u.hold2.add(u.item2); } }
    u.hold.position.x += ((o.hand2 ? .19 : 0) - u.hold.position.x) * Math.min(1, dt * 16); u.hold2.position.x = -.19;
  }
  syncPeople(g, dt, t) {
    const c = g.chef, put = (i, x, z, r) => this.blobs[i].set(x, z, r); let i = 0; const w = c.mode === 'work' ? c.work.kind : null;
    this.pose(this.people[g.chefId], { ...c, work: w, dir: c.mode === 'idle' && !c.cur ? 0 : c.dir }, dt, t); put(i++, c.x, c.z, .34);
    for (const m of g.crew) { const p = this.people[m.id]; if (!p) continue; let dir = m.dir; if (m.id === 'bev') { dir = Math.sin(t * .4) * .3; m.x = -.5 + Math.sin(t * .33) * .32; m.z = -3.98; p.position.y = -.62; p.scale.setScalar(1.16); } if (m.id === 'denny') { const s = g.find('sink')[0]; dir = s ? Math.atan2(slotPos(s.id).x - m.x, slotPos(s.id).z - m.z) : 0; } this.pose(p, { x: m.x, z: m.z, dir, moving: m.moving && m.mode !== 'idle', hand: m.hand, nap: m.nap > 0, work: m.id === 'denny' && m.busy && !(m.nap > 0) ? 'wash' : m.mode === 'chop' ? 'chop' : null }, dt, t); if (m.id !== 'bev') put(i++, m.x, m.z, .32); }
    const n = g.inspector, on = n && (n.mode === 'walk' || n.mode === 'look'); if (on && !this.people.inspector) this.scene.add(this.people.inspector = person('inspector')); if (!on && this.people.inspector) { this.scene.remove(this.people.inspector); delete this.people.inspector; }
    if (on) { this.pose(this.people.inspector, { x: n.x, z: n.z, dir: n.dir || 0, moving: n.mode === 'walk', arms: true }, dt, t); put(i++, n.x, n.z, .33); }
    while (i < 12) this.blobs[i++].z = 0;
  }

  // ---------- pen marks over the top ----------
  text(s, x, y, size, color = INK, { font = HAND, weight = 400, halo = '#fffaf0', align = 'center', w = size * .22 } = {}) { const c = this.x; c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (halo) { c.strokeStyle = halo; c.lineWidth = w * 2; c.strokeText(s, x, y); } c.fillStyle = color; c.fillText(s, x, y); }
  overlay(g, dt, t) {
    const c = this.x, S = this.tile, live = g.phase === 'open' || g.phase === 'lastcall'; c.setTransform(this.fd, 0, 0, this.fd, 0, 0); c.clearRect(0, 0, this.w, this.h); c.lineCap = 'round';
    for (const p of this.puffs) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = p.t / p.life; if (k >= 1) continue; const q = this.at(p.x, p.y, p.z), r = p.r * S * (1 + k * 1.8); c.globalAlpha = (1 - k) * (p.kind === 'smoke' ? .8 : .55);
      if (p.kind === 'star') { this.star(q.x, q.y, r * 1.3, '#f5c651'); continue; }
      c.fillStyle = p.kind === 'smoke' ? '#5b5663' : '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 1.1; c.beginPath(); c.arc(q.x, q.y, r, p.a, p.a + 4.6); c.fill(); c.stroke(); }
    this.puffs = this.puffs.filter(p => p.t < p.life); c.globalAlpha = 1;
    if (this.edit) return this.editMarks(t);
    if (this.labels) for (const id in this.st) { const s = g.stations[id]; if (!s) continue; const q = this.slotAt(id, .8), p = slotPos(id), yo = this.at(p.x, .8, p.z + .34).y; this.text(this.name(s), q.x, yo, Math.max(12, Math.min(15, S * .21)), INK, { w: 3 }); }
    if (!live) { this.bubbles(dt); return; }
    // what can be done with the thing in hand
    if (this.arrows) for (const id of g.targets()) { if (g.chef.queue.includes(id)) continue; const q = this.slotAt(id, 1.45), b = calm.matches ? 0 : Math.sin(t * 7) * 3; this.arrow(q.x, q.y + b, S * .15, '#2f9c95'); }
    for (const id in this.st) this.gauge(g, g.stations[id], id, S, t);
    for (const s of g.list()) if (s.fire) { const q = this.slotAt(s.id, 1.9); this.arrow(q.x, q.y + Math.sin(t * 10) * 4, S * .2, '#d64238'); }
    for (const s of g.list()) if (s.dead) { const q = this.slotAt(s.id, 1.25); this.arrow(q.x, q.y + Math.sin(t * 8 + q.x) * 3, S * .15, '#d64238'); }
    if (!g.power) { const q = this.slotAt('breaker'); this.arrow(q.x, q.y - S * .62 + Math.sin(t * 9) * 4, S * .22, '#d64238'); }
    // queue
    g.chef.queue.forEach((id, i) => { const q = this.slotAt(id, .85), x = q.x + S * .34, y = q.y + S * .16; c.beginPath(); c.arc(x, y, 9.5, 0, 7); c.fillStyle = '#d64238'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); this.text(i + 1, x, y + .5, 14, '#fff', { halo: null, font: SIGN }); });
    const w = g.chef.work; if (g.chef.mode === 'work' && w.st !== 'breaker' && w.kind !== 'show') { const q = this.slotAt(w.st, 1.3); this.ring(q.x, q.y, S * .19, w.t / w.dur, '#4f86c6', '#fffaf0'); }
    if (g.chef.mode === 'wait') { const q = this.at(g.chef.x, 1.75, g.chef.z); this.text('waiting' + '.'.repeat(1 + Math.floor(t * 3) % 3), q.x, q.y, 14); }
    const d = g.crew.find(m => m.id === 'denny' && m.nap > 0); if (d) { const q = this.at(d.x, 1.5, d.z); for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; c.globalAlpha = 1 - k; this.text('z', q.x + 6 + k * 14, q.y - k * 24, 13 + k * 9, INK, { font: SIGN }); } c.globalAlpha = 1; }
    if (this.coach && this.st[this.coach]) { const q = this.slotAt(this.coach, 1.35); this.arrow(q.x, q.y - 4 + Math.sin(t * 6) * 6, S * .3, '#d64238'); }
    for (const p of this.taps) { p.t += dt; const k = p.t / .35; if (k > 1) continue; c.globalAlpha = 1 - k; c.beginPath(); c.arc(p.x, p.y, 10 + k * 22, 0, 7); c.lineWidth = 3 * (1 - k) + 1; c.strokeStyle = p.ok ? '#d64238' : INK; c.stroke(); } c.globalAlpha = 1; this.taps = this.taps.filter(p => p.t < .35);
    this.bubbles(dt);
  }
  bubbles(dt) {
    const c = this.x, S = this.tile, g = this.g;
    for (const p of this.pops) { p.t += dt; const k = p.t / 1.25; if (k > 1) continue; const q = this.at(p.x, p.y + k * .55, p.z); c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; const sz = (p.big ? 26 : 18) * (p.t < .12 ? .6 + p.t * 3.4 : 1), hw = p.text.length * sz * .24; this.text(p.text, Math.max(hw + 8, Math.min(this.w - hw - 8, q.x)), q.y, sz, p.color, { font: SIGN, weight: p.big ? 900 : 400 }); } c.globalAlpha = 1; this.pops = this.pops.filter(p => p.t < 1.25);
    for (const s of this.says) {
      if (s.delay > 0) { s.delay -= dt; if (s.delay > 0) continue; this.onSay?.(s.who, s.text); } s.t += dt; const life = 1.5 + s.text.length * .028; if (s.t > life) { s.dead = 1; continue; }
      const p = this.people[s.who === 'chef' ? g.chefId : s.who]; if (!p) continue; const q = this.at(p.position.x, 1.85, p.position.z); c.font = `400 16px ${HAND}`; const w = c.measureText(s.text).width + 18, h = 27, x = Math.max(w / 2 + 6, Math.min(this.w - w / 2 - 6, q.x)), y = Math.max(this.rect.y + 16, q.y - 20), k = Math.min(1, s.t / .1);
      c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 11); const tx = Math.max(-w / 2 + 14, Math.min(w / 2 - 14, q.x - x)); c.moveTo(tx - 5, h / 2 - 1); c.lineTo(tx + 1, h / 2 + 9); c.lineTo(tx + 7, h / 2 - 1); c.fillStyle = '#fffdf6'; c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.fill(); this.text(s.text, 0, 1, 16, INK, { halo: null }); c.restore();
    } this.says = this.says.filter(s => !s.dead);
  }
  gauge(g, s, id, S, t) {
    if (!s) return; const cs = g.cookState(s), r = Math.max(10, S * .19);
    if (s.type === 'spit') { const q = this.slotAt(id, 1.75); this.badge(s.charge, q.x + S * .3, q.y + S * .2, s.charge ? '#fffaf0' : '#f7b9ae'); return; }
    if (s.type === 'volcano') { const q = this.slotAt(id, 1.75); if (s.cool > 0) this.ring(q.x, q.y, r * .9, 1 - s.cool / TUNE.showEvery, '#e8772e', '#fffaf0'); else if (g.chef.work?.kind !== 'show') { const k = calm.matches ? 1 : 1 + Math.sin(t * 5) * .08; this.ring(q.x, q.y, r * 1.1 * k, 1, '#e8772e', '#fffaf0'); this.star(q.x, q.y, r * .66 * k, '#ffd23f'); } return; }
    if (s.fire || !cs) return; const q = this.slotAt(id, s.type === 'pot' ? 1.75 : 1.42);
    if (cs.s === 'cooking') this.ring(q.x, q.y, r, cs.p, '#2f9c95', '#fffaf0');
    else if (cs.s === 'burnt') { this.ring(q.x, q.y, r, cs.p, '#d64238', '#3b3742'); this.text('!', q.x, q.y + 1, r * 1.5, '#fffaf0', { halo: null, font: SIGN, weight: 900 }); }
    else if (cs.perfect) { this.ring(q.x, q.y, r * 1.12, 1 - Math.min(1, cs.pp), '#f5c651', '#fffaf0'); this.star(q.x, q.y, r * .68, '#f5a51f'); }
    else { const hot = cs.p > .72, f = hot && !calm.matches && Math.floor(t * 8) % 2; this.ring(q.x, q.y, r * (f ? 1.18 : 1), 1 - Math.min(1, cs.p), hot ? '#d64238' : '#e8772e', '#fffaf0'); this.check(q.x, q.y, r * .5); }
    if (s.item.n > 1 && cs.s !== 'burnt') this.badge('x' + s.item.n, q.x + r * 1.35, q.y + r * .75, '#fffaf0');
  }
  badge(n, x, y, bg) { const c = this.x; c.beginPath(); c.arc(x, y, 9.5, 0, 7); c.fillStyle = bg; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); this.text(n, x, y + .5, 13, INK, { halo: null, font: SIGN }); }
  ring(x, y, r, p, col, bg) { const c = this.x; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = bg; c.fill(); c.beginPath(); c.moveTo(x, y); c.arc(x, y, r - 1, -1.571, -1.571 + Math.max(0, Math.min(1, p)) * 6.283); c.closePath(); c.fillStyle = col; c.fill(); c.beginPath(); c.arc(x, y, r, .2, 6.6); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
  star(x, y, r, col) { const c = this.x; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.571 + i * .6283, q = i % 2 ? r * .46 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.lineJoin = 'round'; c.stroke(); }
  check(x, y, r) { const c = this.x; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r * .2, y + r * .75); c.lineTo(x + r, y - r * .8); c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); }
  arrow(x, y, r, col) { const c = this.x; c.beginPath(); c.moveTo(x, y + r); c.lineTo(x - r, y - r * .1); c.lineTo(x - r * .42, y - r * .1); c.lineTo(x - r * .42, y - r); c.lineTo(x + r * .42, y - r); c.lineTo(x + r * .42, y - r * .1); c.lineTo(x + r, y - r * .1); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); c.fillStyle = col; c.fill(); }
  editMarks(t) {
    const c = this.x, S = this.tile, g = this.g;
    for (const s of ALL_SLOTS) { const p = slotPos(s), full = g.layout.find(l => l.slot === s), y = full ? .82 : .02, pts = [[-.45, -.45], [.45, -.45], [.45, .45], [-.45, .45]].map(([a, b]) => this.at(p.x + a, y, p.z + b)); c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath();
      const sel = this.edit.sel === s, fixed = full?.type === 'pass'; if (sel) { c.fillStyle = 'rgba(214,66,56,.45)'; c.fill(); } if (fixed) continue; c.setLineDash(full ? [] : [6, 6]); c.lineWidth = sel ? 4 : 2; c.strokeStyle = sel ? '#d64238' : full ? 'rgba(33,31,51,.55)' : INK; c.stroke(); c.setLineDash([]);
      const q = this.slotAt(s, y), n = full ? this.name(full) : 'empty'; this.text(n, q.x, q.y + S * .22, 13, INK, { w: 3 }); }
  }
}
