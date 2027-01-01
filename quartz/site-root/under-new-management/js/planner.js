// Works out a sensible next tap. Used for the first-shift coaching arrow, and by the balance bot.
import { FOOD, DISHES } from './data.js';
import { accessPos, COOKERS } from './sim.js';

export function plan(g, held = null) {
  const c = g.chef, h = c.hand || c.hand2, all = g.list();
  if (g.two && !held && h && !(c.hand && c.hand2) && h.k !== 'plate' && !g.isReady(h) && !all.some(s => s.fire) && all.some(s => s.type === g.nextStep(h) && !s.item)) { // a free hand: fetch the next raw thing on the way
    const p = plan(Object.create(g, { chef: { value: { ...c, hand: null, hand2: null } } }), h); if (p && g.stations[p]?.type === 'bin' && FOOD[g.stations[p].food].steps.length) return p;
  }
  const near = a => a.filter(Boolean).sort((p, q) => dist(p) - dist(q))[0]?.id ?? null;
  const dist = s => { const p = s.id === 'breaker' ? accessPos('b0') : accessPos(s.id); return Math.hypot(p.x - c.x, p.z - c.z); };
  const of = (t, f) => all.filter(s => s.type === t && (!f || f(s)));
  const fire = all.filter(s => s.fire); if (fire.length) return near(fire);
  if (!g.power && !h) return 'breaker';
  const show = of('volcano', s => s.cool <= 0); if (show.length && (g.tickets.some(t => !t.wowed && 1 - t.t / t.patience < .42) || g.tickets.filter(t => !t.wowed && 1 - t.t / t.patience < .6).length > 2)) return show[0].id;
  const left = s => s.cookT - s.c, ready = s => g.cookState(s)?.s === 'ready';
  const open = []; for (const t of [...g.tickets].sort((a, b) => (a.patience - a.t) - (b.patience - b.t))) for (const d of t.dishes) if (!d.done) open.push({ dish: d.d, parts: DISHES[d.d].parts, t });
  const counterFree = () => near(of('counter', s => !s.item));
  const src = k => { // somewhere this part can be collected right now
    if (FOOD[k].from) return near(of(FOOD[k].from, s => s.charge > 0)) || near(of(FOOD[k].from));
    if (!FOOD[k].steps.length) return near(of('bin', s => s.food === k && !s.dead));
    return near(all.filter(s => s.item?.k === k && !s.item.burnt && !s.fire && (ready(s) || !COOKERS[s.type] && g.isReady(s.item))));
  };
  const soon = (k, w) => all.find(s => s.item?.k === k && !s.item.burnt && s.cookT && !ready(s) && COOKERS[s.type] && g.nextStep(s.item) === s.type && left(s) < w)?.id;

  // a dish is worth plating when every cooked part it still needs is done, or about to be
  const glass = o => FOOD[o.parts[0]].glass;
  const go = (o, have, w = 2.2) => !glass(o) && o.parts.every(k => have.includes(k) || !FOOD[k].steps.length || src(k) || soon(k, w));
  if (h?.k === 'plate') {
    const have = h.parts.map(p => p.k), dish = g.dishOf(have);
    if (dish && g.ticketFor(dish, 1)) return near(of('pass'));
    const fits = open.filter(o => have.every(p => o.parts.includes(p)));
    for (const o of [...fits.filter(o => go(o, have)), ...(have.length ? fits.filter(o => go(o, have, 5)) : [])]) {
      const miss = o.parts.filter(p => !have.includes(p)); let id = null;
      for (const k of miss) if (FOOD[k].steps.length && (id = src(k))) return id;
      for (const k of miss) if (!FOOD[k].steps.length && (id = src(k))) return id;
      for (const k of miss) if ((id = soon(k, 5))) return id;
    }
    if (!have.length) { // nothing complete, but something done is worth getting off the heat and parking
      for (const o of fits) for (const k of o.parts) if (FOOD[k].steps.length && !FOOD[k].glass) { const id = src(k); if (id && counterFree()) return id; }
      return near(of('plates'));
    }
    for (const o of fits) for (const k of o.parts) if (!have.includes(k) && FOOD[k].steps.length) { const id = src(k); if (id) return id; } // grab whatever else is done before parking it
    return counterFree() || (fits.length ? null : near(of('trash')));
  }
  if (h && !g.isReady(h)) {
    const s = g.nextStep(h);
    return near(of(s, x => !x.item)) || near(of(s, x => g.cookState(x)?.s === 'burnt')) || counterFree() || (h.s === 0 ? near(of('bin', b => b.food === h.k && !b.dead)) : null) || near(of('trash'));
  }
  if (h) {
    if (FOOD[h.k].glass) return open.some(o => o.parts.includes(h.k)) ? near(of('pass')) : near(of('trash'));
    return near(all.filter(s => s.item?.k === 'plate' && g.plateFits(s.item.parts.map(p => p.k), h.k) && open.some(o => [...s.item.parts.map(p => p.k), h.k].every(p => o.parts.includes(p)))))
      || (g.clean > 0 || g.paper ? near(of('plates')) : null) || counterFree() || near(of('trash'));
  }
  // empty hands
  const burnt = all.filter(s => s.item?.burnt); if (burnt.length) return near(burnt);
  const stock = {}; const add = (k, s) => (stock[k] ||= []).push(s);
  for (const s of all) if (s.item && s.item.k !== 'plate' && !s.item.burnt) for (let i = 0; i < (s.item.n || 1); i++) add(s.item.k, s);
  if (held) add(held.k, null);
  for (const cr of g.crew) if (cr.hand) add(cr.hand.k, null);
  const plates = all.filter(s => s.type === 'counter' && s.item?.k === 'plate');
  const busy = {}; let act = null;
  for (const o of open.slice(0, 7)) {
    let have = [], pl = null; const pi = plates.findIndex(s => s.item.parts.length && s.item.parts.every(p => o.parts.includes(p.k)));
    if (pi >= 0) { pl = plates.splice(pi, 1)[0]; have = pl.item.parts.map(p => p.k); }
    if (glass(o)) { const s = src(o.parts[0]) || soon(o.parts[0], 1); if (s) return s; }
    else if (go(o, have)) return pl ? pl.id : g.clean > 0 || g.paper ? near(of('plates')) : g.dirtyCount > 0 ? near(of('sink')) : null;
    const stuck = o.parts.filter(k => !have.includes(k) && FOOD[k].steps.length && !src(k)).map(k => FOOD[k].steps.at(-1)), doneOn = o.parts.map(k => !have.includes(k) && FOOD[k].steps.length ? g.stations[src(k)] : null).filter(s => s && g.cookState(s));
    if (!glass(o) && doneOn.some(s => stuck.includes(s.type) && !of(s.type, x => !x.item).length || g.cookState(s).p > .3) && (pl || counterFree())) return pl ? pl.id : g.clean > 0 || g.paper ? near(of('plates')) : g.dirtyCount > 0 ? near(of('sink')) : null;
    for (const k of o.parts) {
      if (have.includes(k) || !FOOD[k].steps.length) continue;
      const s = stock[k]?.shift();
      if (s === undefined) {
        const step = FOOD[k].steps[0], free = of(step, x => !x.item).length - (busy[step] || 0), bin = near(of('bin', b => b.food === k));
        if (free > 0 && bin && !act) act = bin; busy[step] = (busy[step] || 0) + 1;
      } else if (s && !act && !g.cookState(s) && !g.isReady(s.item) && (s.type === 'board' && g.nextStep(s.item) === 'board' || of(g.nextStep(s.item), x => !x.item).length)) act = s.id;
    }
  }
  // something is about to burn with nobody asking for it yet: rescue it onto a plate or bin it
  const late = all.find(s => g.cookState(s)?.s === 'ready' && g.cookState(s).p > .75 && !(FOOD[s.item.k].yield > 1)); if (late && !act) return late.id;
  if (act) return act;
  if (g.dirtyCount > 1 && g.clean < 3) return near(of('sink'));
  const dirty = all.filter(s => s.uses >= (g.today.inspector ? 3 : 6) && !s.item && (COOKERS[s.type] || s.type === 'board')); if (dirty.length) return near(dirty);
  if (g.dirtyCount > 0) return near(of('sink'));
  return null;
}
