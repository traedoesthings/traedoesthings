// The whole game with no drawing in it. main.js feeds it time and taps, view.js reads it,
// and tests/bot.mjs plays it headless to tune the difficulty.
import { FOOD, DISHES, CUISINES, PREF, TUNE as T, CHEFS, CARDS, NOTES, LOCAL_NOTES, BUMPS, YELLS, REVIEWS } from './data.js';

export const COOKERS = { grill: 1, fryer: 1, blender: 1, stove: 1, pot: 1, oven: 1 };
const BURNS = ['grill', 'fryer', 'stove', 'oven']; // what can catch fire
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export function slotPos(id) {
  const n = +id[1], s = id[0];
  const [c, r] = s === 'b' ? [n, 0] : s === 'f' ? [n, 6] : s === 'l' ? [0, n] : [5, n];
  return { x: c - 2.5, z: r - 3 };
}
export function accessPos(id) {
  const n = +id[1], s = id[0];
  const [c, r] = s === 'b' ? [clamp(n, 1, 4), 1] : s === 'f' ? [clamp(n, 1, 4), 5] : s === 'l' ? [1, n] : [4, n];
  const p = { x: c - 2.5, z: r - 3 }, q = slotPos(id);
  // lean in toward the counter a little
  return { x: p.x + Math.sign(q.x - p.x) * (s === 'l' || s === 'r' ? 0.16 : 0), z: p.z + Math.sign(q.z - p.z) * (s === 'b' || s === 'f' ? 0.16 : 0) };
}
// where crew stand while working a station: on the floor, touching it, a little to one side so the chef still fits
export function crewPos(id) {
  const q = slotPos(id), s = id[0];
  if (Math.abs(q.x) > 2 && Math.abs(q.z) > 2.5) return { x: Math.sign(q.x) * 1.86, z: Math.sign(q.z) * 2.3 }; // corners
  if (s === 'b' || s === 'f') return { x: q.x + (q.x > 1 ? -.3 : .3), z: Math.sign(q.z) * 2.22 };
  return { x: Math.sign(q.x) * 1.7, z: q.z + (q.z > 1 ? -.3 : .3) };
}
export const ALL_SLOTS = ['b0','b1','b2','b3','b4','b5','l1','l2','l3','l4','l5','r1','r2','r3','r4','r5','f0','f1','f2','f3','f4','f5'];

export class Game {
  constructor({ seed, chef = 'dot', cuisine = 'diner', unlocked = [], save = null } = {}) {
    this.events = [];
    if (save) Object.assign(this, JSON.parse(JSON.stringify(save)));
    else {
      this.seed = (seed ?? Math.random() * 2 ** 31) | 0;
      this.rs = this.seed;
      this.chefId = chef; this.cuisine = cuisine;
      this.unlocked = [...unlocked];
      this.shift = 1; this.cash = T.startCash; this.rep = T.startRep + (CHEFS[chef].rep || 0);
      this.cards = []; this.menu = [...CUISINES[cuisine].menu]; this.crewIds = []; this.plateTotal = T.plates; this.paper = false;
      this.layout = CUISINES[cuisine].layout.map(([slot, type, food]) => ({ slot, type, food }));
      this.swaps = 1; this.over = false; this.won = false; this.lastDisaster = '';
      this.stats = { served: 0, perfect: 0, burnt: 0, walkouts: 0, earned: 0, fires: 0, critics: 0, inspections: 0, best: 0, topRep: 0 };
    }
    this.cuisine ||= 'diner'; // runs saved before there were other kitchens
    this.recalc();
    this.setup();
  }
  save() {
    const { seed, rs, cuisine, chefId, unlocked, shift, cash, rep, cards, menu, crewIds, plateTotal, paper, layout, swaps, over, won, stats, lastDisaster } = this;
    return JSON.parse(JSON.stringify({ seed, rs, cuisine, chefId, unlocked, shift, cash, rep, cards, menu, crewIds, plateTotal, paper, layout, swaps, over, won, stats, lastDisaster, ...(this.phase === 'ready' ? this.atSetup : {}) }));
  }
  rnd() { this.rs = (this.rs + 0x6D2B79F5) | 0; let t = Math.imul(this.rs ^ this.rs >>> 15, 1 | this.rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  pick(a) { return a[Math.floor(this.rnd() * a.length)]; }
  emit(type, d = {}) { this.events.push({ type, ...d }); }
  bump(kind, st) { this.emit('bump', { text: this.pick(BUMPS[kind]), st }); }

  recalc() {
    const m = { speed: 1, chop: 1, cook: 1, ready: 1, perfect: 1, pay: 1, tips: 1, patience: 1, crowd: 1, rentAdd: 0, repUp: 1, repDown: 1, disasters: 0, douse: 1, rent: 1, grime: 1 };
    const add = o => { for (const k in o) if (k === 'rentAdd' || k === 'disasters') m[k] += o[k]; else m[k] *= o[k]; };
    add(CHEFS[this.chefId].mods);
    let sw = 1;
    for (const id of this.cards) { add(CARDS[id].mods || {}); sw += CARDS[id].swaps || 0; }
    this.mods = m; this.swapsPerNight = sw;
  }
  get K() { return CUISINES[this.cuisine]; }
  get two() { return CHEFS[this.chefId].hands === 2; }
  get repPay() { return 0.6 + 0.2 * this.rep; }
  get repCrowd() { return 0.76 + 0.12 * this.rep; }
  get repPatience() { return 1.16 - 0.08 * this.rep; }
  rentFor(s) { const r = T.rent; return Math.round(((s <= r.length ? r[s - 1] : r[r.length - 1] * Math.pow(T.endlessRent, s - r.length)) + this.mods.rentAdd) * this.mods.rent * this.K.rent / 5) * 5; }
  get rent() { return this.rentFor(this.shift); }

  // ---------- shift setup ----------
  setup() {
    this.atSetup = { rs: this.rs, lastDisaster: this.lastDisaster }; // so a reload replays the same morning
    this.phase = 'ready';
    this.t = 0; this.buildStations();
    this.chef = { ...accessPos('b2'), z: 0.4, dir: 0, hand: null, hand2: null, queue: [], cur: null, mode: 'idle', work: null, moving: false };
    this.tickets = []; this.ticketNo = this.ticketNo || 100 + Math.floor(this.rnd() * 700);
    this.spawnIn = 1.2; this.dirty = []; this.dirtyCount = 0;
    this.clean = this.paper ? 10 : this.plateTotal; this.paperBought = 0;
    this.take = { sales: 0, tips: 0, bonus: 0, fines: 0, plates: 0 }; this.repStart = this.rep;
    this.count = { served: 0, perfect: 0, burnt: 0, walkouts: 0 };
    this.power = true; this.powerT = 0; this.inspector = null;
    this.crew = this.crewIds.map((id, i) => ({ id, x: -0.5 + i * 0.6, z: 1.4, dir: 0, mode: 'idle', t: 0, awake: 18 + this.rnd() * 8, nap: 0, hand: null, goal: null }));
    this.placeCrew();
    this.today = this.schedule();
  }
  buildStations() { // always from the layout, so what you see is what works
    this.stations = {};
    for (const l of this.layout) this.stations[l.slot] = { id: l.slot, type: l.type, food: l.food, item: null, c: 0, uses: 0, fire: 0, dead: false, work: 0, ...(l.type === 'spit' ? { charge: 2 } : l.type === 'volcano' ? { cool: 6 } : {}) };
    this.stations.breaker = { id: 'breaker', type: 'breaker', off: false };
  }
  placeCrew() {
    for (const c of this.crew) {
      const at = c.id === 'denny' ? this.find('sink')[0] : c.id === 'ricky' ? this.find('board')[0] : null;
      if (at) Object.assign(c, crewPos(at.id));
      if (c.id === 'bev') { c.x = 1.25; c.z = -4.15; }
    }
  }
  schedule() {
    const s = this.shift, d = { critic: s === 3 || s === 7, inspector: s === 5 || s === 7, disasters: [] };
    if (s > 7) { d.critic = this.rnd() < .55; d.inspector = this.rnd() < .55; }
    let n = s > 7 ? 2 : s % 2 === 0 || s === 7 ? 1 : 0; n += this.mods.disasters;
    for (let i = 0; i < n; i++) {
      const kinds = ['fire', 'power', 'walkin'].filter(k => k !== this.lastDisaster && (k !== 'fire' || s >= T.fireFrom));
      const type = this.lastDisaster = this.pick(kinds);
      d.disasters.push({ type, at: T.shiftLen * (n > 1 ? .22 + .5 * i / (n - 1) : .35 + this.rnd() * .25) });
    }
    return d;
  }
  begin() { this.phase = 'open'; this.emit('open'); }

  // ---------- lookups ----------
  list() { return Object.values(this.stations); }
  find(type, food) { return this.list().filter(s => s.type === type && (!food || s.food === food)); }
  hasSpace() { return ALL_SLOTS.filter(s => !this.stations[s]).length; }
  isReady(it) { return it && it.k !== 'plate' && it.s >= FOOD[it.k].steps.length; }
  nextStep(it) { return it && it.k !== 'plate' ? FOOD[it.k].steps[it.s] : null; }
  cookTime(k, st) { return FOOD[k].cook * this.mods.cook * (st && st.uses >= 6 ? 1.3 : 1); }
  readyFor(k) { return k === 'milk' ? 1e9 : T.readyFor * this.mods.ready * (FOOD[k].ready || 1); }
  perfectFor(k) { return Math.min(T.perfectFor * this.mods.perfect * (FOOD[k].perfect || 1), T.readyFor * this.mods.ready * (FOOD[k].ready || 1) * .8); }
  // cooking | ready | burnt, with 0..1 progress inside the stage
  cookState(st) {
    if (!st.item || !COOKERS[st.type]) return null;
    if (st.item.burnt) return { s: 'burnt', p: clamp((st.c - this.burnAt(st)) / T.burntToFire, 0, 1) };
    const ct = st.cookT;
    if (st.c < ct) return { s: 'cooking', p: st.c / ct };
    const r = st.c - ct, pf = this.perfectFor(st.item.k), perfect = r <= pf;
    return { s: 'ready', perfect, p: r / this.readyFor(st.item.k), pp: r / pf };
  }
  burnAt(st) { return st.cookT + this.readyFor(st.item.k); }
  plateFits(parts, k) {
    const need = [...parts, k]; if (new Set(need).size < need.length) return false;
    return this.menu.some(d => need.every(p => DISHES[d].parts.includes(p)));
  }
  dishOf(parts) { return this.menu.find(d => DISHES[d].parts.length === parts.length && DISHES[d].parts.every(p => parts.includes(p))); }
  ticketFor(dish, q) {
    let best = null;
    for (const t of this.tickets) for (const d of t.dishes) if (!d.done && d.d === dish) {
      // hold perfect plates for the critic, and never waste a sloppy one on them if someone else wants it
      const score = (t.critic ? (q === 2 ? -1000 : 1000) : 0) + (t.patience - t.t);
      if (!best || score < best.score) best = { t, d, score };
    }
    return best;
  }

  // ---------- taps ----------
  tap(id) {
    if (this.phase !== 'open' && this.phase !== 'lastcall') return;
    const c = this.chef;
    if (id === null) { c.queue = []; if (c.mode === 'wait') c.mode = 'idle'; return; }
    if (id === 'breaker' && this.power) return;
    if (!this.stations[id]) return;
    if (c.mode === 'wait') { c.mode = 'idle'; c.queue = []; if (c.cur === id) c.cur = null; }
    if (c.queue.length >= 6) return;
    c.queue.push(id); this.emit('tap', { st: id });
  }
  poke(crewId) {
    const c = this.crew.find(x => x.id === crewId); if (!c) return;
    if (c.id === 'denny' && c.nap > 0) { c.nap = 0; c.awake = 20 + this.rnd() * 10; this.emit('yell', { who: 'chef', text: 'DENNY!' }); this.emit('yell', { who: 'denny', text: this.pick(YELLS.denny), delay: .5 }); }
    else this.emit('yell', { who: c.id, text: this.pick(YELLS[c.id]) });
  }

  // ---------- time ----------
  update(dt) {
    if (this.phase !== 'open' && this.phase !== 'lastcall') return;
    this.t += dt;
    if (this.phase === 'open' && this.t >= T.shiftLen) { this.phase = 'lastcall'; this.emit('lastcall'); }
    this.stepSpawn(dt); this.stepTickets(dt); this.stepCookers(dt); this.stepTrouble(dt); this.stepCrew(dt); this.stepChef(dt);
    this.dirty = this.dirty.filter(t => { if (this.t >= t) { this.dirtyCount++; return false; } return true; });
    if (this.phase === 'lastcall' && !this.tickets.length) this.endShift();
  }
  stepSpawn(dt) {
    if (this.phase !== 'open') return;
    if (this.today.critic && !this.criticDone && this.t > T.shiftLen * .38) { this.criticDone = true; this.spawn(true); }
    this.spawnIn -= dt;
    if (!this.tickets.length) this.spawnIn = Math.min(this.spawnIn, 1.6);
    if (this.spawnIn <= 0 && this.tickets.length < T.maxTickets && this.t < T.shiftLen - 5) {
      this.spawn(false);
      const i = this.shift - 1, base = i < T.interval.length ? T.interval[i] : T.interval.at(-1) * Math.pow(.95, i - T.interval.length + 1);
      this.spawnIn = base / (this.repCrowd * this.mods.crowd * this.K.crowd) * (.75 + this.rnd() * .5);
    }
  }
  spawn(critic) {
    const i = Math.min(this.shift - 1, T.two.length - 1), r = this.rnd();
    const p3 = Math.max(0, T.three[i] + this.K.three * Math.min(1, i / 3)), p2 = Math.max(0, T.two[i] + this.K.two); let n = r < p3 ? 3 : r < p3 + p2 ? 2 : 1;
    let dishes = [], bevAdded = false;
    if (critic) n = 2;
    else if (this.crewIds.includes('bev') && this.rnd() < .25 && n < 3) { n++; bevAdded = true; }
    for (let j = 0; j < n; j++) {
      let d = this.pick(this.menu);
      if (dishes.includes(d) || d === this.lastDish) d = this.pick(this.menu);
      if (critic && dishes.includes(d)) d = this.menu.find(m => !dishes.includes(m));
      dishes.push(d); this.lastDish = d;
    }
    const patience = (T.patience + T.perDish * (n - 1)) * this.mods.patience * this.K.patience * this.repPatience * (critic ? 1.35 : 1) * (T.calm[this.shift - 1] || 1);
    const t = { id: ++this.ticketNo, table: 1 + Math.floor(this.rnd() * 14), dishes: dishes.map(d => ({ d, done: false, q: 0 })), t: 0, patience, critic, sum: 0, note: critic ? 'The critic. Every cooked item must be perfect.' : this.rnd() < .5 ? this.pick(this.rnd() < .5 ? LOCAL_NOTES[this.cuisine] : NOTES) : '' };
    this.tickets.push(t); this.emit('ticket', { t, critic });
    if (bevAdded) this.emit('yell', { who: 'bev', text: this.pick(YELLS.bev) });
  }
  stepTickets(dt) {
    for (const t of [...this.tickets]) {
      t.t += dt * (this.power ? 1 : .6);
      if (t.t >= t.patience) {
        this.tickets.splice(this.tickets.indexOf(t), 1);
        this.count.walkouts++; this.stats.walkouts++;
        this.addRep(t.critic ? -.8 : -T.walkout); this.emit('walkout', { t });
        if (t.critic) this.emit('critic', { ok: false, text: '"I left. I recommend it."' });
      }
    }
  }
  addRep(v) { v *= v > 0 ? this.mods.repUp : this.mods.repDown; const b = this.rep; this.rep = clamp(this.rep + v, 0, 5); this.stats.topRep = Math.max(this.stats.topRep || 0, this.rep); if (Math.floor(b * 2) !== Math.floor(this.rep * 2)) this.emit('rep', { up: v > 0 }); }
  stepCookers(dt) {
    for (const st of this.list()) {
      if (st.type === 'spit' && st.charge < 4 && (st.c += dt) >= T.spit * this.mods.cook) { st.c = 0; st.charge++; }
      if (st.type === 'volcano' && st.cool > 0 && (st.cool -= dt) <= 0) { st.cool = 0; this.emit('showready', { st: st.id }); }
      if (!COOKERS[st.type]) continue;
      if (st.fire) {
        st.fire += dt;
        if (st.fire > T.fireSpread && this.shift >= T.spreadFrom) { // spreads to a neighbor
          st.fire = 1; const p = slotPos(st.id);
          const n = this.list().find(o => BURNS.includes(o.type) && !o.fire && Math.hypot(slotPos(o.id).x - p.x, slotPos(o.id).z - p.z) < 1.6);
          if (n) this.ignite(n);
        }
        continue;
      }
      if (!st.item || !this.power && this.K.electric.includes(st.type)) continue;
      const before = st.c; st.c += dt;
      if (!st.item.burnt) {
        if (before < st.cookT && st.c >= st.cookT) this.emit('done', { st: st.id });
        const warn = this.burnAt(st) - 2.5; if (before < warn && st.c >= warn) this.emit('warn', { st: st.id });
        if (st.c >= this.burnAt(st)) { st.item.burnt = true; this.count.burnt++; this.stats.burnt++; this.emit('burnt', { st: st.id }); }
      } else if (st.c >= this.burnAt(st) + T.burntToFire && this.shift >= T.fireFrom) this.ignite(st);
    }
  }
  ignite(st) { st.fire = .01; if (st.item) { st.item.burnt = true; } this.emit('fire', { st: st.id }); }
  stepTrouble(dt) {
    for (const d of this.today.disasters) if (!d.done && this.t >= d.at && this.phase === 'open') {
      d.done = true;
      if (d.type === 'fire') { const c = this.list().filter(s => BURNS.includes(s.type) && !s.fire); const busy = c.filter(s => s.item); if (c.length) this.ignite(this.pick(busy.length ? busy : c)); }
      if (d.type === 'power') { this.power = false; this.powerT = 0; this.stations.breaker.off = true; this.emit('power', { on: false }); }
      if (d.type === 'walkin') { for (const s of this.find('bin')) if (FOOD[s.food].cold) s.dead = true; this.emit('walkin'); }
    }
    if (!this.power) { this.powerT += dt; if (this.powerT > 28) this.restorePower(); }
    if (this.today.inspector && !this.inspector && this.t > T.shiftLen * .5) { this.inspector = { mode: 'soon', t: 0, visits: [], bad: 0, x: -.5, z: -.9 }; this.emit('inspector', { soon: true }); }
    const n = this.inspector; if (!n || n.mode === 'gone') return;
    n.t += dt;
    if (n.mode === 'soon' && n.t > 10) { n.mode = 'walk'; n.t = 0; n.left = 5; this.emit('inspector', { here: true }); this.nextCheck(n); }
    else if (n.mode === 'walk') {
      const p = accessPos(n.goal), dx = p.x - n.x, dz = p.z - n.z, d = Math.hypot(dx, dz), v = 1.9 * dt; n.dir = Math.atan2(dx, dz);
      if (d <= v) { n.mode = 'look'; n.t = 0; n.x = p.x; n.z = p.z; } else { n.x += dx / d * v; n.z += dz / d * v; }
    } else if (n.mode === 'look') {
      const q = slotPos(n.goal); n.dir = Math.atan2(q.x - n.x, q.z - n.z);
      if (n.t > 2.4) {
        const why = this.violation(this.stations[n.goal]);
        if (why) { n.bad++; this.take.fines += 12; this.cash -= 12; this.addRep(-.25); }
        this.emit('check', { st: n.goal, ok: !why, why });
        if (--n.left > 0 && this.phase === 'open') { n.mode = 'walk'; n.t = 0; this.nextCheck(n); }
        else { n.mode = 'gone'; if (!n.bad) { this.addRep(.7); this.stats.inspections++; } this.emit('inspector', { done: true, bad: n.bad }); }
      }
    }
  }
  nextCheck(n) {
    let c = this.list().filter(s => (COOKERS[s.type] || ['board', 'sink', 'counter'].includes(s.type)) && !n.visits.includes(s.id));
    if (!c.length) { n.visits = []; c = this.list().filter(s => COOKERS[s.type]); }
    const s = this.pick(c); n.visits.push(s.id); n.goal = s.id;
  }
  violation(st) {
    if (!st) return '';
    if (st.fire) return 'On fire.';
    if (st.type === 'sink') return this.dirtyCount >= 3 ? 'Dirty dishes.' : '';
    if (st.type === 'counter') return st.item ? 'Food left sitting out.' : '';
    if (st.item?.burnt) return 'Burnt food.';
    return st.uses >= 4 ? 'Filthy.' : '';
  }
  restorePower() { this.power = true; this.stations.breaker.off = false; this.emit('power', { on: true }); }

  // ---------- chef ----------
  stepChef(dt) {
    const c = this.chef; c.moving = false;
    if (c.mode === 'work') {
      const w = c.work, st = this.stations[w.st]; w.t += dt;
      if (w.kind === 'chop' && (!st.item || st.item.k === 'plate')) { c.mode = 'idle'; c.work = null; return; }
      if (w.t >= w.dur) this.finishWork(w, st);
      return;
    }
    if (c.mode === 'wait') { const r = this.interact(this.stations[c.cur], true); if (r !== 'wait') { if (c.mode === 'wait') c.mode = 'idle'; } return; }
    if (c.mode === 'idle') {
      if (!c.queue.length) return;
      c.cur = c.queue[0]; c.mode = 'move';
    }
    if (c.mode === 'move') {
      if (c.queue[0] !== c.cur) { c.mode = 'idle'; return; } // cleared
      const p = c.cur === 'breaker' ? accessPos('b0') : accessPos(c.cur), dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), v = T.chefSpeed * this.mods.speed * dt;
      if (d <= v) {
        c.x = p.x; c.z = p.z; c.queue.shift(); c.mode = 'idle';
        const q = c.cur === 'breaker' ? { x: -2.5, z: -3.6 } : slotPos(c.cur); c.dir = Math.atan2(q.x - c.x, q.z - c.z);
        if (this.interact(this.stations[c.cur]) === 'wait') c.mode = 'wait';
      } else { c.x += dx / d * v; c.z += dz / d * v; c.dir = Math.atan2(dx, dz); c.moving = true; }
    }
  }
  startWork(kind, st, dur) { this.chef.mode = 'work'; this.chef.work = { kind, st: st.id, t: 0, dur }; this.emit('work', { kind, st: st.id }); }
  finishWork(w, st) {
    const c = this.chef; c.mode = 'idle'; c.work = null;
    if (w.kind === 'chop') {
      st.item.s++; this.soil(st); this.emit('chopped', { st: st.id });
      // pick it straight back up when the next move obviously wants it: potatoes to the fryer, lettuce to a waiting plate
      const nx = this.stations[c.queue[0]], raw = !this.isReady(st.item);
      if ((raw && (!nx || nx.type === this.nextStep(st.item)) || !raw && nx?.type === 'counter' && nx.item?.k === 'plate') && this.openHand()) { c.hand = st.item; st.item = null; }
    } else if (w.kind === 'wash') {
      if (this.dirtyCount > 0) { this.dirtyCount--; this.clean++; this.emit('washed'); }
      if (this.dirtyCount > 0 && !c.queue.length) this.startWork('wash', st, T.wash);
    } else if (w.kind === 'clean') { st.uses = 0; this.emit('cleaned', { st: st.id }); }
    else if (w.kind === 'scrape') { st.item = null; st.c = 0; this.soil(st); this.emit('scraped', { st: st.id }); }
    else if (w.kind === 'douse') { st.fire = 0; st.item = null; st.c = 0; st.uses = 6; this.stats.fires++; this.emit('doused', { st: st.id }); }
    else if (w.kind === 'carve') { st.charge--; const it = { k: 'pastor', s: 0, q: 2 }; if (c.hand?.k === 'plate') this.addTo(st, c.hand, it); else { c.hand = it; this.emit('grab', { k: 'pastor' }); } }
    else if (w.kind === 'show') { let n = 0; for (const t of this.tickets) if (!t.wowed) { t.wowed = true; t.t = Math.max(0, t.t - t.patience * T.showGives); n++; } st.cool = T.showEvery; this.emit('show', { st: st.id, n }); }
    else if (w.kind === 'breaker') this.restorePower();
    else if (w.kind === 'fix') { st.dead = false; this.emit('fixed', { st: st.id }); }
  }
  soil(st) { st.uses += this.mods.grime; }
  openHand() { const c = this.chef; if (!c.hand) return true; if (this.two && !c.hand2) { c.hand2 = c.hand; c.hand = null; return true; } return false; }
  addTo(st, pl, it) { pl.parts.push({ k: it.k, q: it.q || 2 }); this.emit('plated', { st: st.id, k: it.k }); }
  startCook(st, it) { st.item = it; st.c = 0; it.n = FOOD[it.k].yield || 1; st.cookT = this.cookTime(it.k, st); this.emit('cook', { st: st.id, k: it.k }); }
  takeFrom(st) { // one cooked portion; batches stay on the heat until the last one is gone
    const it = st.item, r = st.c - st.cookT, out = { k: it.k, s: it.s + 1, q: r <= this.perfectFor(it.k) ? 2 : 1 };
    if (it.n > 1) it.n--; else { st.item = null; st.c = 0; this.soil(st); }
    this.emit('pickup', { st: st.id, q: out.q, k: out.k }); return out;
  }
  takePlate(st) {
    if (this.clean <= 0) {
      if (this.paper) { this.cash -= 5; this.take.plates += 5; this.clean++; this.emit('pop', { st: st.id, text: '-$5 plate', bad: true }); }
      else { this.bump('noplates', st.id); return null; }
    }
    this.clean--; return { k: 'plate', parts: [] };
  }
  // how much good this item would do at this station, so two-handed chefs use the right hand
  useful(st, h) {
    if (!st || st.type === 'breaker' || st.fire) return 1;
    const plate = h?.k === 'plate', parts = plate ? h.parts.map(p => p.k) : [], fits = k => plate && !FOOD[k].glass && this.plateFits(parts, k), it = st.item;
    if (st.type === 'bin') { if (st.dead || !h) return h ? 0 : 2; if (plate) return !FOOD[st.food].steps.length && fits(st.food) ? 3 : 0; return h.k === st.food && h.s === 0 ? .5 : 0; }
    if (st.type === 'volcano') return 1;
    if (st.type === 'spit') return !h ? 2 : fits('pastor') ? 3 : 0;
    if (COOKERS[st.type] || st.type === 'board') {
      if (it?.burnt) return 1; if (st.type === 'board' && it && this.nextStep(it) === 'board') return !h || plate ? 1 : 0;
      if (it) return !h ? 2 : (COOKERS[st.type] || this.isReady(it)) && fits(it.k) ? 3 : 0;
      return h && this.nextStep(h) === st.type ? 3 : !h && st.uses > 0 ? 1 : 0;
    }
    if (st.type === 'counter') return !h ? it ? 2 : 0 : !it ? 1 : it.k === 'plate' && this.isReady(h) && !FOOD[h.k].glass && this.plateFits(it.parts.map(p => p.k), h.k) || this.isReady(it) && fits(it.k) ? 3 : 0;
    if (st.type === 'plates') return !h ? 2 : plate ? parts.length ? 0 : .5 : this.isReady(h) && !FOOD[h.k].glass ? 3 : 0;
    if (st.type === 'sink') return !h && this.dirtyCount > 0 ? 2 : 0;
    if (st.type === 'trash') return !h ? 0 : plate ? parts.length ? .8 : 0 : 1;
    if (st.type === 'pass') { const d = plate ? this.dishOf(parts) : h && this.isReady(h) && FOOD[h.k].glass ? this.dishOf([h.k]) : null; return d && this.ticketFor(d, 1) ? 3 : 0; }
    return 0;
  }
  interact(st, waiting = false) {
    const c = this.chef; if (this.two && !waiting && this.useful(st, c.hand2) > this.useful(st, c.hand)) [c.hand, c.hand2] = [c.hand2, c.hand];
    return this.act(st, waiting);
  }
  act(st, waiting) {
    const c = this.chef, h = c.hand, plate = h?.k === 'plate';
    if (!st) return;
    if (st.type === 'breaker') { if (!this.power) this.startWork('breaker', st, T.breaker); return; }
    if (st.fire) return this.startWork('douse', st, T.douse * this.mods.douse);
    const addTo = (pl, it) => this.addTo(st, pl, it);
    const fits = (pl, k) => this.plateFits(pl.parts.map(p => p.k), k);

    if (st.type === 'bin') {
      if (st.dead) return h ? this.bump('dead', st.id) : this.startWork('fix', st, T.refreeze);
      const f = FOOD[st.food];
      if (!h) { c.hand = { k: st.food, s: 0, q: 0 }; return this.emit('grab', { k: st.food }); }
      if (plate) { if (f.steps.length) return this.bump('raw', st.id); if (f.glass || !fits(h, st.food)) return this.bump('nofit', st.id); return addTo(h, { k: st.food, q: 2 }); }
      if (h.k === st.food && h.s === 0) { c.hand = null; return this.emit('drop'); }
      return this.bump('full', st.id);
    }
    if (st.type === 'volcano') return st.cool > 0 ? this.bump('show', st.id) : this.startWork('show', st, T.show); // full hands are fine, it is a show
    if (st.type === 'spit') {
      if (h && !plate) return this.bump('full', st.id); if (plate && !fits(h, 'pastor')) return this.bump('nofit', st.id);
      return st.charge < 1 ? 'wait' : this.startWork('carve', st, T.carve);
    }
    if (COOKERS[st.type]) {
      const cs = this.cookState(st);
      if (cs?.s === 'burnt') return this.startWork('scrape', st, T.scrape);
      if (cs?.s === 'ready') {
        if (!h) { c.hand = this.takeFrom(st); return; }
        if (plate && !FOOD[st.item.k].glass) { if (!fits(h, st.item.k)) return this.bump('nofit', st.id); return addTo(h, this.takeFrom(st)); }
        return this.bump('full', st.id);
      }
      if (cs) { // still cooking: stand there and wait for it
        if (!h || plate && fits(h, st.item.k)) return 'wait';
        return waiting ? null : this.bump('busy', st.id);
      }
      if (h && this.nextStep(h) === st.type) { c.hand = null; return this.startCook(st, h); }
      if (!h) return st.uses > 0 ? this.startWork('clean', st, T.clean) : this.bump('empty', st.id);
      return this.bump(plate ? 'empty' : 'wrong', st.id);
    }
    if (st.type === 'board') {
      const it = st.item;
      if (it && this.nextStep(it) === 'board') { if (h && !plate) return this.bump('busy', st.id); return this.startWork('chop', st, T.chop * this.mods.chop * (st.uses >= 8 ? 1.3 : 1)); }
      if (!it) {
        if (h && this.nextStep(h) === 'board') { st.item = h; c.hand = null; return this.startWork('chop', st, T.chop * this.mods.chop * (st.uses >= 8 ? 1.3 : 1)); }
        if (!h) return st.uses > 0 ? this.startWork('clean', st, T.clean) : this.bump('empty', st.id);
        return this.bump('wrong', st.id);
      }
      if (!h) { c.hand = it; st.item = null; return this.emit('grab', { k: it.k }); }
      if (plate && this.isReady(it)) { if (!fits(h, it.k)) return this.bump('nofit', st.id); st.item = null; return addTo(h, it); }
      return this.bump('busy', st.id);
    }
    if (st.type === 'counter') {
      const it = st.item;
      if (!h) { if (!it) return this.bump('empty', st.id); c.hand = it; st.item = null; return this.emit('grab', { k: it.k }); }
      if (!it) { st.item = h; c.hand = null; return this.emit('drop'); }
      if (it.k === 'plate' && this.isReady(h) && !FOOD[h.k].glass) { if (!fits(it, h.k)) return this.bump('nofit', st.id); addTo(it, h); c.hand = null; return; }
      if (plate && this.isReady(it) && !FOOD[it.k].glass) { if (!fits(h, it.k)) return this.bump('nofit', st.id); st.item = null; return addTo(h, it); }
      return this.bump('busy', st.id);
    }
    if (st.type === 'plates') {
      if (plate) { if (h.parts.length) return this.bump('full', st.id); c.hand = null; this.clean++; return this.emit('drop'); }
      if (h && (!this.isReady(h) || FOOD[h.k].glass)) return this.bump(FOOD[h.k].glass ? 'wrong' : 'full', st.id);
      const p = this.takePlate(st); if (!p) return;
      if (h) addTo(p, h); else this.emit('grab', { k: 'plate' });
      c.hand = p; return;
    }
    if (st.type === 'sink') {
      if (h) return this.bump('full', st.id);
      return this.dirtyCount > 0 ? this.startWork('wash', st, T.wash) : this.bump('empty', st.id);
    }
    if (st.type === 'trash') {
      if (!h) return this.bump('empty', st.id);
      if (plate) { if (!h.parts.length) return this.bump('empty', st.id); h.parts = []; } else c.hand = null;
      return this.emit('trash');
    }
    if (st.type === 'pass') {
      if (!h) return this.bump('empty', st.id);
      if (!plate && !(this.isReady(h) && FOOD[h.k].glass)) return this.bump('noplate', st.id);
      return this.serve(h, st);
    }
  }
  serve(h, st) {
    const parts = h.k === 'plate' ? h.parts.map(p => p.k) : [h.k], q = h.k === 'plate' ? Math.min(2, ...h.parts.map(p => p.q)) : 2;
    const dish = this.dishOf(parts), m = dish && this.ticketFor(dish, q);
    if (!m) return this.bump('noorder', st.id);
    const { t, d } = m; d.done = true; d.q = q; this.chef.hand = null;
    if (h.k === 'plate' && !this.paper) this.dirty.push(this.t + T.eat);
    const pay = DISHES[dish].price * this.repPay * this.mods.pay; t.sum += pay; this.cash += pay; this.take.sales += pay; this.stats.earned += pay;
    this.count.served++; this.stats.served++; const cooked = parts.some(p => FOOD[p].cook);
    if (q === 2 && cooked) { this.count.perfect++; this.stats.perfect++; }
    this.emit('serve', { st: st.id, pay, q, t, done: t.dishes.every(x => x.done) });
    if (!t.dishes.every(x => x.done)) return;
    this.tickets.splice(this.tickets.indexOf(t), 1);
    const left = 1 - t.t / t.patience, perfect = t.dishes.every(x => x.q === 2);
    if (t.critic) {
      if (perfect) { this.addRep(.8); this.cash += 50; this.take.bonus += 50; this.stats.critics++; this.emit('critic', { ok: true, text: '"I looked for something to hate. Nothing."' }); }
      else { this.addRep(-.5); this.emit('critic', { ok: false, text: '"Edible, in the legal sense."' }); }
    } else this.addRep((left > .5 ? .14 : left > .2 ? .08 : .03) + (perfect ? .04 : 0));
    const tip = CHEFS[this.chefId].snob && !perfect ? 0 : t.sum * T.tip * Math.max(0, left) * (perfect ? 1.5 : 1) * this.mods.tips;
    this.cash += tip; this.take.tips += tip; this.stats.earned += tip; this.emit('tip', { st: st.id, tip, perfect, t });
  }

  // ---------- crew ----------
  needs(kind) { // foods open tickets still need that are not already somewhere in the kitchen
    const want = {};
    for (const t of this.tickets) for (const d of t.dishes) if (!d.done) for (const p of DISHES[d.d].parts) want[p] = (want[p] || 0) + 1;
    const have = k => { if (want[k]) want[k]--; };
    const see = it => { if (!it) return; if (it.k === 'plate') it.parts.forEach(p => have(p.k)); else if (!it.burnt) for (let i = 0; i < (it.n || 1); i++) have(it.k); };
    for (const s of this.list()) see(s.item); see(this.chef.hand); see(this.chef.hand2); for (const c of this.crew) see(c.hand);
    return Object.keys(want).filter(k => want[k] > 0 && FOOD[k].steps[0] === kind);
  }
  stepCrew(dt) {
    for (const c of this.crew) {
      c.t += dt;
      if (c.id === 'denny') {
        if (c.nap > 0) { c.nap -= dt; if (c.nap <= 0) c.awake = 20 + this.rnd() * 8; continue; }
        c.awake -= dt; if (c.awake <= 0) { c.nap = 16; this.emit('nap'); continue; }
        c.busy = this.dirtyCount > 0;
        if (c.busy) { c.w = (c.w || 0) + dt; if (c.w > 2.1) { c.w = 0; this.dirtyCount--; this.clean++; this.emit('washed'); } }
      } else if (c.id === 'lou' || c.id === 'ricky') this.stepHelper(c, dt);
    }
  }
  walkCrew(c, id, dt) {
    const p = accessPos(id), q = slotPos(id), dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), v = 3 * dt;
    if (d <= v) { c.x = p.x; c.z = p.z; c.dir = Math.atan2(q.x - c.x, q.z - c.z); c.moving = false; return true; }
    c.x += dx / d * v; c.z += dz / d * v; c.dir = Math.atan2(dx, dz); c.moving = true; return false;
  }
  stepHelper(c, dt) {
    const lou = c.id === 'lou', types = lou ? Object.keys(COOKERS).filter(t => t !== 'blender') : ['board'];
    c.moving = false;
    if (c.mode === 'chop') {
      const st = this.stations[c.goal]; if (!st || !st.item || this.nextStep(st.item) !== 'board') { c.mode = 'idle'; return; }
      if (this.chef.work?.st === st.id) return;
      c.w += dt; if (c.w > 1.7 * this.mods.chop) {
        c.mode = 'idle'; c.t = 0; this.soil(st);
        if (this.rnd() < .2) { st.item = null; this.emit('yell', { who: 'ricky', text: this.pick(YELLS.ricky) }); } else { st.item.s++; this.emit('chopped', { st: st.id }); }
      } return;
    }
    if (c.mode === 'idle') {
      if (c.t < (lou ? 1.6 : 1.1)) return; c.t = 0;
      const guess = lou && this.rnd() < .12, opts = [];
      for (const st of this.list()) if (types.includes(st.type) && !st.item && !st.fire) for (const k of guess ? this.menu.flatMap(d => DISHES[d].parts).filter(k => FOOD[k].steps[0] === st.type) : this.needs(st.type)) if (this.find('bin', k).some(b => !b.dead)) opts.push([st, k]);
      if (!opts.length) return; const [st, k] = this.pick(opts);
      c.want = k; c.goal = st.id; c.kind = st.type; c.mode = 'fetch'; return;
    }
    if (c.mode === 'fetch') {
      const b = this.find('bin', c.want)[0]; if (!b || b.dead) { c.mode = 'idle'; return; }
      if (this.walkCrew(c, b.id, dt)) { c.hand = { k: c.want, s: 0, q: 0 }; c.mode = 'bring'; } return;
    }
    if (c.mode === 'bring') {
      const st = this.stations[c.goal];
      if (!st || st.item || st.fire) { const o = this.find(c.kind).find(s => !s.item && !s.fire); if (!o) return; c.goal = o.id; return; }
      if (this.walkCrew(c, st.id, dt)) {
        const it = c.hand; c.hand = null; c.t = 0;
        if (lou) { this.startCook(st, it); c.mode = 'idle'; if (this.rnd() < .35) this.emit('yell', { who: 'lou', text: this.pick(YELLS.lou) }); }
        else { st.item = it; st.c = 0; c.mode = 'chop'; c.w = 0; }
      }
    }
  }

  // ---------- end of the night ----------
  endShift() {
    this.phase = 'closed'; const rent = this.rent, before = this.cash;
    this.cash = Math.round(this.cash); const ok = this.cash >= rent; if (ok) this.cash -= rent;
    this.stats.best = Math.max(this.stats.best, Math.round(this.stats.earned));
    const mood = this.rep < this.repStart - .3 || this.count.walkouts > 2 && this.count.walkouts > this.count.served / 4 ? 'bad' : this.rep > this.repStart + .35 && this.count.walkouts === 0 ? 'great' : 'ok';
    this.result = { ok, rent, before: Math.round(before), after: this.cash, take: this.take, count: this.count, rep: [this.repStart, this.rep], review: this.pick(REVIEWS[mood]), short: ok ? 0 : rent - this.cash };
    if (!ok) this.over = true; else if (this.shift === 7) this.won = true;
    this.emit('closed', { result: this.result });
  }
  nextShift() { this.shift++; this.swaps = this.swapsPerNight; this.criticDone = false; this.setup(); }

  // ---------- cards and layout ----------
  eligible(id) {
    const c = CARDS[id], have = this.cards.filter(x => x === id).length;
    if (have >= (c.max || 1) || c.lock && !this.unlocked.includes(c.lock)) return false;
    if (c.cuisine && c.cuisine !== this.cuisine || c.st && !this.layout.some(l => l.type === c.st)) return false;
    const need = (c.add?.length || 0) + (c.st ? 1 : 0) + (c.dish ? this.newBins(c.dish).length + this.newGear(c.dish).length : 0);
    if (need > this.hasSpace()) return false;
    if (id === 'paper' && this.crewIds.includes('denny') || id === 'denny' && this.paper || id === 'plates' && this.paper) return false;
    if (c.crew && this.crewIds.length >= 4) return false;
    if (id === 'sprinkler' && this.shift < 2) return false;
    return true;
  }
  rollDraft() {
    const pool = Object.keys(CARDS).filter(id => this.eligible(id)), out = [], w = { gear: 1.1, crew: .95, dish: 1.05, deal: .75 };
    for (let i = 0; i < 3 && pool.length; i++) {
      const cand = pool.filter(id => !out.includes(id) && !out.some(o => CARDS[o].kind === CARDS[id].kind));
      const from = cand.length ? cand : pool.filter(id => !out.includes(id)); if (!from.length) break;
      const kinds = [...new Set(from.map(id => CARDS[id].kind))]; let r = this.rnd() * kinds.reduce((a, k) => a + w[k], 0), k = kinds[0];
      for (const x of kinds) { r -= w[x]; if (r <= 0) { k = x; break; } }
      out.push(this.pick(from.filter(id => CARDS[id].kind === k)));
    }
    return out;
  }
  newBins(d) { return DISHES[d].parts.filter(k => !FOOD[k].from && !this.layout.some(l => l.food === k)); }
  newGear(d) { return [...(DISHES[d].gear || []), ...(DISHES[d].needs || []).filter(t => !this.layout.some(l => l.type === t))]; }
  place(type, food) {
    const used = new Set(this.layout.map(l => l.slot)), slot = [...(PREF[type] || []), ...ALL_SLOTS].find(s => !used.has(s));
    if (slot) this.layout.push({ slot, type, food }); return slot;
  }
  takeCard(id) {
    const c = CARDS[id]; this.cards.push(id); const placed = [];
    for (const a of [...(c.add || []), ...(c.st ? [c.st] : [])]) placed.push(this.place(a));
    if (c.dish) { this.menu.push(c.dish); for (const k of this.newBins(c.dish)) placed.push(this.place('bin', k)); for (const g of this.newGear(c.dish)) placed.push(this.place(g)); }
    if (c.crew) this.crewIds.push(c.crew);
    if (c.plates) this.plateTotal += c.plates;
    if (c.cash) this.cash += c.cash;
    if (c.paper) { this.paper = true; this.layout = this.layout.filter(l => l.type !== 'sink'); }
    const old = this.swapsPerNight; this.recalc(); this.swaps += this.swapsPerNight - old;
    return placed;
  }
  swapSlots(a, b) {
    if (this.swaps <= 0 || a === b) return false;
    const A = this.layout.find(l => l.slot === a), B = this.layout.find(l => l.slot === b); if (!A && !B) return false;
    if (A) A.slot = b; if (B) B.slot = a; this.swaps--; this.buildStations(); this.placeCrew(); return true;
  }

  // which stations make sense for what is in hand (drives the little arrows)
  targets() { return [...new Set([...this.targetsFor(this.chef.hand), ...this.targetsFor(this.chef.hand2)])]; }
  targetsFor(h) {
    const out = []; if (!h) return out;
    for (const s of this.list()) {
      if (s.type === 'breaker' || s.fire || s.dead) continue;
      if (h.k === 'plate') {
        const parts = h.parts.map(p => p.k), dish = this.dishOf(parts);
        const wanted = k => this.tickets.some(t => t.dishes.some(d => !d.done && [...parts, k].every(p => DISHES[d.d].parts.includes(p)) && !parts.includes(k)));
        if (s.type === 'pass' && dish && this.ticketFor(dish, 1)) out.push(s.id);
        if (s.type === 'bin' && !FOOD[s.food].steps.length && !FOOD[s.food].glass && wanted(s.food) || s.type === 'spit' && wanted('pastor')) out.push(s.id);
        if (s.item && this.cookState(s)?.s !== 'burnt' && s.item.k !== 'plate' && !FOOD[s.item.k].glass && (COOKERS[s.type] || this.isReady(s.item)) && wanted(s.item.k)) out.push(s.id);
      } else if (!this.isReady(h)) { if (s.type === this.nextStep(h) && !s.item) out.push(s.id); }
      else if (FOOD[h.k].glass) { if (s.type === 'pass') out.push(s.id); }
      else if (s.type === 'plates' || s.item?.k === 'plate' && this.plateFits(s.item.parts.map(p => p.k), h.k)) out.push(s.id);
    }
    return out;
  }
}
