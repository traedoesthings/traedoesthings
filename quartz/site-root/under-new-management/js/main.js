// Ties it together: screens, taps, saving, and turning game events into noise and pictures.
import { Game } from './sim.js';
import { View } from './view.js';
import { Sound } from './audio.js';
import { plan } from './planner.js';
import { makeArt } from './art.js';
import { foodKey } from './models.js';
import { FOOD, DISHES, CUISINES, CHEFS, CARDS, UNLOCKS, DAYS, TUNE, YELLS, EPITAPHS, cardInfo, stationName } from './data.js';

const $ = id => document.getElementById(id), any = a => a[Math.floor(Math.random() * a.length)], money = v => (v < 0 ? '-$' : '$') + Math.abs(Math.round(v));
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: play on without saving */ } } };
const META = 'unm-meta-v1', SAVE = 'unm-save-v1';
const meta = Object.assign({ runs: 0, wins: 0, bestShift: 0, bestEarned: 0, served: 0, perfect: 0, fires: 0, critics: 0, topRep: 0, by: {}, all: false, unlocked: [], chef: 'dot', sound: true, music: true, labels: true, arrows: true }, store.get(META) || {});
const keep = () => store.set(META, meta);
const testing = !/(^|\.)traedoesthings\.com$/.test(location.hostname); // the unlock-all switch never shows on the live site
const has = u => !u || testing && meta.all || meta.unlocked.includes(u), openCuisines = () => Object.keys(CUISINES).filter(c => has(CUISINES[c].lock));
const earn = () => { const fresh = Object.keys(UNLOCKS).filter(u => !meta.unlocked.includes(u) && UNLOCKS[u].test(meta)); meta.unlocked.push(...fresh); return fresh; };
const prize = u => { const ch = Object.values(CHEFS).find(c => c.lock === u), k = Object.values(CUISINES).find(c => c.lock === u), c = Object.values(CARDS).find(c => c.lock === u); return ch ? ['New chef', ch.name] : k ? ['New kitchen', k.name] : c ? ['New card in the deck', c.name] : null; };

let view, art, g, mode = 'title', demo = false, paused = false, snd = new Sound(), last = 0, acc = 0, says = null, sayT = 0, coachLeft = 0, chopT = 0, stepT = 0, botT = 0, startStats = null, closedT = 0;
const tk = new Map();
const chefSay = (list, delay) => { if (!demo) view.say('chef', any(list), delay); };
const tell = (text, bad = false, t = 2.4) => { says = { text, bad }; sayT = t; };
const toast = (text, good = false, t = 1900) => { const e = document.createElement('span'); e.textContent = text; $('toast').className = good ? 'good' : ''; $('toast').replaceChildren(e); clearTimeout(toast.t); toast.t = setTimeout(() => $('toast').replaceChildren(), t); };

// ---------- layout ----------
function layout() {
  const w = innerWidth, h = innerHeight, side = w >= 1120 && h >= 640; let r;
  if (mode === 'title') { const b = $('title').getBoundingClientRect(), c = document.querySelector('#screen .card')?.getBoundingClientRect(); r = { x: 10, y: b.bottom + 14, w: w - 20, h: (c ? c.top : h) - b.bottom - 30 }; if (r.h < 150) r = { x: 10, y: b.bottom - 10, w: w - 20, h: Math.max(190, h * .34) }; }
  else if (mode === 'edit') { const c = document.querySelector('#screen .card').getBoundingClientRect(); r = { x: 8, y: 70, w: w - 16, h: c.top - 90 }; }
  else { const top = $('rail').getBoundingClientRect().bottom + 6, bot = $('strip').getBoundingClientRect().top || h - 64, pad = side ? 290 : 6; r = { x: pad, y: top, w: w - pad * 2, h: bot - top - 8 }; }
  view.resize(w, h, r);
}
const showHud = on => { $('hud').hidden = $('strip').hidden = !on; $('menu').hidden = $('house').hidden = !on; };
function screen(html, mid = false) { const s = $('screen'); s.className = mid ? 'mid' : ''; s.innerHTML = html; s.hidden = !html; s.querySelectorAll('[data-do]').forEach(b => b.addEventListener('click', () => { snd.start(); acts[b.dataset.do](b.dataset.arg, b); })); }

// ---------- title ----------
function demoKitchen() { // the kitchen runs itself behind the title
  g = new Game({ seed: 77 + Math.floor(Math.random() * 999), chef: meta.chef, cuisine: any(openCuisines()) }); g.shift = 3; g.takeCard('denny'); g.setup(); g.today = { disasters: [] }; g.begin(); view.setGame(g); view.labels = view.arrows = false; view.coach = null; view.edit = null;
}
function title() {
  mode = 'title'; demo = true; paused = false; snd.mode = 'menu'; showHud(false); $('title').hidden = false; $('toast').replaceChildren(); clearTickets(); tell('');
  demoKitchen();
  const sv = store.get(SAVE);
  screen(`<div class="card"><div class="roster">${Object.entries(CHEFS).map(([id, c]) => `<button data-do="chef" data-arg="${id}" class="${has(c.lock) ? '' : 'locked'}" aria-pressed="${id === meta.chef}" aria-label="${c.name}${has(c.lock) ? '' : ', locked'}"><img src="${art.person(id)}" alt=""></button>`).join('')}</div><div id="who"></div>
  <div class="row"><button class="go" id="go" data-do="run">${sv ? 'New run' : 'Take the keys'}</button>${sv ? `<button class="go" style="background:var(--teal)" data-do="resume">Back to shift ${sv.shift}</button>` : ''}</div>
  ${nextKitchen()}<p class="fine">${meta.runs ? `Manager no. ${meta.runs + 1}. Best run: shift ${Math.max(1, meta.bestShift)}, ${money(meta.bestEarned)} earned.` : 'Seven shifts. Make rent every night. Nobody has so far.'}</p>${testing ? `<div class="opts"><label for="o-all">Unlock everything (testing)<input type="checkbox" id="o-all" ${meta.all ? 'checked' : ''}></label></div>` : ''}</div>`);
  $('o-all')?.addEventListener('change', e => { meta.all = e.target.checked; keep(); title(); }); if (!has(CHEFS[meta.chef].lock)) meta.chef = 'dot'; who(meta.chef);
  layout();
}
function who(id) {
  const c = CHEFS[id], ok = has(c.lock); document.querySelectorAll('.roster button').forEach(b => b.setAttribute('aria-pressed', b.dataset.arg === id)); $('go').disabled = !ok;
  $('who').innerHTML = ok ? `<h3>${c.name}</h3><p>${c.line}</p><p><em>${c.perk}</em> <i>${c.catch}</i></p>` : `<h3>Not hired yet</h3><p>${UNLOCKS[c.lock].need} to meet this one.</p>`;
}
function nextKitchen() { const k = Object.values(CUISINES).find(c => !has(c.lock)); return k ? `<p class="fine">Next kitchen: <b>${k.name}</b>. ${UNLOCKS[k.lock].need}.</p>` : ''; }
function draw() { // pick from two kitchens
  const all = openCuisines(); if (all.length < 2) return newRun(all[0]);
  mode = 'draw'; const two = testing && meta.all ? [...all] : []; while (two.length < 2) { const c = any(all.filter(c => !two.includes(c) && (two.length || all.length < 3 || c !== meta.last))); two.push(c); }
  screen(`<div class="card draft"><h2>${two.length > 2 ? 'Every lease on the table' : 'Two leases on the table'}</h2><p>Same building either way.</p><div class="picks two">${two.map(id => { const c = CUISINES[id], b = meta.by[id]; return `<button class="pick lease" data-do="lease" data-arg="${id}"><img src="${art.dish(c.menu[0])}" alt=""><b>${c.name}</b><p>${c.line}<em>${c.trait}</em></p><u>${b ? b.wins ? `Won ${b.wins}` : `Best: shift ${Math.min(b.shift, 99)}` : 'New'}</u></button>`; }).join('')}</div>${two.length > 2 ? '' : nextKitchen()}<div class="row"><button data-do="title">Back</button></div></div>`, true);
}
// ---------- before the doors open ----------
function brief() {
  mode = 'brief'; demo = false; snd.mode = 'menu'; $('title').hidden = true; showHud(true); clearTickets(); view.setGame(g); const fresh = !meta.by[g.cuisine]; snd.band = g.cuisine; view.labels = meta.labels || fresh; view.arrows = meta.arrows; view.edit = null; view.coach = null; sidePanels(); hud(true); store.set(SAVE, g.save());
  const d = g.today, w = [], first = g.shift === 1 && meta.runs === 0;
  if (first) w.push([art.station('grill'), 'Tap a station', 'Your chef walks there and does the obvious thing. Tap ahead to queue moves.'], [art.food('beef'), 'Grab it at the star', 'Gold star means perfect. After that it is on its way to burning.'], [art.plate(['bun', 'beef', 'lettuce']), 'Plate it, then hit the pass', 'Match the ticket. Red arrows will walk you through the first few.']);
  else if (g.shift === 1 && fresh) for (const x of g.menu) w.push([art.dish(x), `${DISHES[x].name}, $${DISHES[x].price}`, steps(x) + '.']);
  if (g.shift === 1 && fresh && g.find('volcano').length) w.push([art.station('volcano'), 'Onion volcano', 'Light it when tables get restless and they will wait longer. Works once per table.']);
  if (d.critic) w.push([art.dish(g.menu[0]), 'Food critic tonight', 'Gold ticket. Every cooked item on it has to be perfect.']);
  if (d.inspector) w.push([art.person('inspector'), 'Health inspector tonight', 'Shows up halfway through. Wipe down stations and clear the counters. $12 a violation.']);
  if (d.disasters.length) w.push([art.fire(), d.disasters.length > 1 ? 'Things will break' : 'Something will break', g.mods.disasters ? 'You did cancel the insurance.' : 'It is that kind of building.']);
  screen(`<div class="card"><h2>${g.shift > 7 ? `Overtime, shift ${g.shift}` : `${DAYS[g.shift - 1]}, shift ${g.shift} of 7`}</h2>${g.shift === 1 && !first ? `<p style="margin-bottom:6px">${g.K.name}. ${g.K.trait}</p>` : ''}<p>Rent tonight is <b>${money(g.rent)}</b>. You have <b>${money(g.cash)}</b>.</p>
  ${w.length ? `<ul class="warnings">${w.map(([i, b, t]) => `<li><img src="${i}" alt=""><span><b>${b}</b>${t}</span></li>`).join('')}</ul>` : ''}
  <div class="row"><button class="go" data-do="open">Open the doors</button>${first ? '' : `<button data-do="edit" ${g.swaps ? '' : 'disabled'}>Move stations (${g.swaps})</button>`}</div></div>`);
  layout();
}
function edit() { mode = 'edit'; view.edit = { sel: null }; showHud(false); editCard(); layout(); }
function editCard() { screen(`<div class="card"><h2>Move stations</h2><p>${g.swaps ? `Tap one station, then where it should go. Two stations trade places. ${g.swaps} move${g.swaps > 1 ? 's' : ''} left tonight.` : 'That is all the lifting anyone will do tonight.'}</p><div class="row"><button class="go" data-do="editdone">Done</button></div></div>`); }

// ---------- during the shift ----------
function open() { mode = 'play'; screen(''); startStats = { ...g.stats }; coachLeft = g.shift === 1 && !meta.by[g.cuisine] ? 3 : 0; g.begin(); snd.mode = 'rush'; snd.play('bell'); toast('Doors open', true, 1100); layout(); }
function clearTickets() { tk.clear(); $('rail').replaceChildren(); }
function drawTickets() {
  for (const t of g.tickets) {
    let e = tk.get(t.id);
    if (!e) {
      e = document.createElement('div'); e.className = `tk${t.critic ? ' crit' : ''}${t.dishes.length > 2 ? ' three' : t.dishes.length === 1 ? ' one' : ''}`;
      e.innerHTML = `<div class="bar"><i></i></div><div class="no"><span>${t.critic ? 'CRITIC' : 'Table ' + t.table}</span></div>` + t.dishes.map(d => `<div class="d"><div class="ic">${DISHES[d.d].parts.map(p => `<img src="${art.food(p)}" alt="${FOOD[p].name}">`).join('')}</div><b>${DISHES[d.d].short || DISHES[d.d].name}</b></div>`).join('');
      $('rail').append(e); tk.set(t.id, e); e._bar = e.querySelector('.bar i'); e._d = [...e.querySelectorAll('.d')];
    }
    const p = 1 - t.t / t.patience; e._bar.style.transform = `scaleX(${Math.max(0, p).toFixed(3)})`; e.classList.toggle('mid', p < .5 && p >= .22); e.classList.toggle('low', p < .22); e.classList.toggle('hurry', p < .22); t.dishes.forEach((d, i) => e._d[i].classList.toggle('done', d.done));
  }
}
function dropTicket(t, lost) { const e = tk.get(t.id); if (!e) return; tk.delete(t.id); const r = e.getBoundingClientRect(), b = $('rail').getBoundingClientRect(); e.style.left = r.left - b.left + 'px'; e.style.width = r.width + 'px'; e.getBoundingClientRect(); e.classList.add('gone'); if (lost) e.classList.add('lost'); setTimeout(() => e.remove(), 380); }
const STAR = '<path d="M9 1l2.5 5.4 5.9.7-4.4 4 1.2 5.8L9 14l-5.2 2.9L5 11.1.6 7.1l5.9-.7z" stroke="#211f33" stroke-width="1.6" stroke-linejoin="round"/>', stars = f => `<svg viewBox="0 0 90 18" fill="${f}">${[0, 1, 2, 3, 4].map(i => `<g transform="translate(${i * 18} 0)">${STAR}</g>`).join('')}</svg>`;
let hudKey = ''; const sig = h => h ? h.k + h.s + (h.parts ? h.parts.map(p => p.k) : '') : '', pic = h => h.k === 'plate' ? art.plate(h.parts.map(p => p.k)) : art.food(foodKey(h));
function hud(force) {
  const left = Math.max(0, Math.ceil(TUNE.shiftLen - g.t)), h = g.chef.hand || g.chef.hand2, h2 = g.chef.hand ? g.chef.hand2 : null, msg = says && sayT > 0 ? says.text : '', key = [Math.round(g.cash), g.rent, g.rep.toFixed(2), left, g.phase, msg, sig(h), sig(h2)].join('|'); if (key === hudKey && !force) return; hudKey = key;
  const ok = g.cash >= g.rent; $('cash').textContent = money(g.cash); $('due').textContent = ok ? `rent covered (${money(g.rent)})` : `of ${money(g.rent)} rent`; $('rent').className = ok ? 'ok' : ''; $('rent').firstElementChild.style.transform = `scaleX(${Math.max(0, Math.min(1, g.cash / g.rent)).toFixed(3)})`;
  $('stars').innerHTML = stars('#fffaf0') + `<span style="width:${g.rep / 5 * 100}%">${stars('#f5a51f')}</span>`; $('stars').title = `Reputation ${g.rep.toFixed(1)} of 5`; $('when').textContent = g.shift > 7 ? `Shift ${g.shift}` : `Shift ${g.shift} of 7`;
  $('clock').textContent = g.phase === 'lastcall' ? 'Last call' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  $('strip').className = says?.bad && msg ? 'warn' : ''; $('say').textContent = msg || (h2 ? `${handText(h)} ${handText(h2)}` : handText(h)); $('hand2').hidden = !h2; if (h2 && $('hand2').getAttribute('src') !== pic(h2)) $('hand2').src = pic(h2); const src = h ? pic(h) : art.person(g.chefId); if ($('hand').getAttribute('src') !== src) $('hand').src = src;
}
function handText(h) {
  if (!h) return g.power ? 'Hands free.' : 'Lights are out. Hit the breaker.';
  if (h.k === 'plate') { const p = h.parts.map(x => x.k); if (!p.length) return 'Empty plate.'; const d = g.dishOf(p), n = p.map(k => FOOD[k].name.toLowerCase()).join(', '); return d && g.ticketFor(d, 1) ? `${DISHES[d].name}. Take it to the pass.` : `Plate: ${n}.`; }
  const st = g.nextStep(h), f = FOOD[h.k]; if (st) return `${h.s ? f.cut ? 'Raw ' + f.cut.toLowerCase() : 'Cut ' + (f.raw || f.name).toLowerCase() : f.raw || 'Raw ' + f.name.toLowerCase()}. Needs the ${stationName(g.cuisine, st).toLowerCase()}.`; return f.glass ? `${f.name}. Take it to the pass.` : `${f.name}. Needs a plate.`;
}
function sidePanels() {
  $('menu').innerHTML = '<h3>Tonight\'s menu</h3>' + g.menu.map(d => `<div><img src="${art.dish(d)}" alt=""><span><b>${DISHES[d].name}, $${DISHES[d].price}</b>${steps(d)}</span></div>`).join('');
  $('house').innerHTML = `<h3>The house</h3><div><img src="${art.person(g.chefId)}" alt=""><span><b>${CHEFS[g.chefId].name}</b>${CHEFS[g.chefId].perk}</span></div>` + [...new Set(g.cards)].filter(c => CARDS[c].kind !== 'dish').map(c => `<div><img src="${art.card(c)}" alt=""><span><b>${cardInfo(c, g.cuisine).name}</b>${CARDS[c].quirk || cardInfo(c, g.cuisine).text}</span></div>`).join('');
}
const steps = d => DISHES[d].parts.map(k => FOOD[k].steps.length ? `${FOOD[k].name} (${FOOD[k].steps.map(s => stationName(g.cuisine, s).toLowerCase()).join(', ')})` : FOOD[k].from ? `${FOOD[k].name} (${stationName(g.cuisine, FOOD[k].from).toLowerCase()})` : FOOD[k].name).join(', ');

function hear() {
  for (const e of g.events.splice(0)) {
    const st = view.st[e.st] || e.st === 'breaker' ? e.st : g.chef.cur in view.st ? g.chef.cur : 'b2', S = (n, p) => { if (!demo) snd.play(n, p); };
    switch (e.type) {
      case 'tap': S('tap'); break;
      case 'grab': S(e.k === 'plate' ? 'plate' : 'grab'); break;
      case 'drop': case 'trash': S('drop'); view.bumpSt(g.chef.cur); break;
      case 'plated': S('plated'); view.bumpSt(st); break;
      case 'cook': S('sear'); view.bumpSt(st); break;
      case 'done': S('ding'); break;
      case 'warn': S('warn'); if (!demo) view.pop(st, 'Hurry!', '#d64238'); break;
      case 'pickup': if (e.q === 2) { view.puff(view.st[st].g.position.x, 1.2, view.st[st].g.position.z, 'star', 5); if (!demo) view.pop(st, 'Perfect', '#a86400'); } S('grab'); break;
      case 'burnt': S('burnt'); view.pop(st, 'Burnt', '#d64238'); view.puff(view.st[st].g.position.x, 1.2, view.st[st].g.position.z, 'smoke', 7); if (Math.random() < .6) chefSay(YELLS.chefBurn, .2); break;
      case 'scraped': S('drop'); break;
      case 'chopped': S('chop'); break;
      case 'washed': S('wash'); break;
      case 'cleaned': S('ok'); view.pop(st, 'Clean', '#237f79'); break;
      case 'fixed': S('ok'); view.pop(st, 'Cold again', '#237f79'); break;
      case 'bump': if (demo) break; S('bump'); tell(e.text, false, 1.9); view.bumpSt(st); break;
      case 'ticket': S('ticket'); if (demo) break; if (e.critic) { toast('The critic just sat down'); tell(e.t.note, true, 5); S('bad'); } else if (e.t.note && sayT <= 0) tell(`Table ${e.t.table}: ${e.t.note}`, false, 3.6); break;
      case 'serve': S('bell'); S('cash'); view.pop(st, '+' + money(e.pay), '#2f7d4f', 1); view.bumpSt(st); if (e.q === 2) S('perfect'); if (Math.random() < .3) chefSay(YELLS.chefServe); if (coachLeft && !demo) coachLeft--; break;
      case 'tip': if (e.tip >= 1) view.pop(st, `+${money(e.tip)} tip`, '#a86400'); dropTicket(e.t); break;
      case 'walkout': S('walkout'); dropTicket(e.t, true); if (!demo) { tell(`Table ${e.t.table} gave up and left. Your reputation went with them.`, true, 3); if (Math.random() < .5) chefSay(YELLS.walkout); } break;
      case 'critic': if (demo) break; toast(e.ok ? 'The critic is impressed. +$50' : 'The critic is not impressed', e.ok, 2600); tell(e.text, !e.ok, 5); S(e.ok ? 'win' : 'bad'); break;
      case 'fire': S('fire'); view.shake = 1; chefSay(YELLS.chefFire); if (!demo) tell(g.shift >= TUNE.spreadFrom ? 'Fire. Tap it to put it out before it spreads.' : 'Fire. Tap it to put it out.', true, 4); break;
      case 'doused': S('douse'); view.pop(st, 'Out', '#237f79', 1); break;
      case 'power': S(e.on ? 'poweron' : 'poweroff'); if (!e.on) { toast('Power cut'); tell(`${g.K.outage} Breaker is on the back wall, top left.`, true, 5); } else toast('Lights on', true, 900); break;
      case 'walkin': S('poweroff'); toast('The walk-in died'); tell('Cold bins are spoiling. Tap each one with empty hands to fix it.', true, 6); break;
      case 'inspector': if (e.soon) { toast('Inspector parking outside'); tell('Ten seconds. Clear the counters, wipe the stations.', true, 6); S('bad'); } else if (e.here) { view.say('inspector', 'Do not mind me.'); } else if (e.done) { toast(e.bad ? `Inspection: ${e.bad} violation${e.bad > 1 ? 's' : ''}` : 'Passed inspection', !e.bad, 2400); S(e.bad ? 'bad' : 'win'); } break;
      case 'check': view.pop(st, e.ok ? 'Fine.' : e.why, e.ok ? '#237f79' : '#d64238', e.ok ? 0 : 1); S(e.ok ? 'ok' : 'stamp'); break;
      case 'yell': if (!demo) view.say(e.who, e.text, e.delay || 0); break;
      case 'show': S('show'); view.pop(st, e.n ? 'Ooooh!' : 'Nobody saw that', '#a86400', 1); chefSay(YELLS.show); break;
      case 'showready': S('ding'); break;
      case 'nap': if (!demo) tell('Denny fell asleep. Tap him.', false, 3); break;
      case 'work': chopT = 0; break;
      case 'rep': if (!demo && !e.up) S('bump'); break;
      case 'lastcall': if (!demo) { toast('Last call', true, 1300); S('bell'); } break;
      case 'closed': if (demo) { demoKitchen(); return; } closedT = 1.1; snd.mode = 'menu'; break;
    }
  }
}

// ---------- after the shift ----------
function results() {
  const r = g.result; mode = 'results'; view.coach = null; $('toast').replaceChildren(); sayT = 0; clearTickets(); hud(true);
  const d = k => g.stats[k] - (startStats?.[k] || 0); for (const k of ['served', 'perfect', 'fires', 'critics']) meta[k] += d(k);
  meta.bestShift = Math.max(meta.bestShift, g.shift + (r.ok ? 1 : 0)); meta.bestEarned = Math.max(meta.bestEarned, Math.round(g.stats.earned)); if (g.won && g.shift === 7) meta.wins++;
  meta.topRep = Math.max(meta.topRep, g.stats.topRep || 0); const by = meta.by[g.cuisine] ||= { shift: 0, wins: 0 }; by.shift = Math.max(by.shift, g.shift + (r.ok ? 1 : 0)); if (g.won && g.shift === 7) by.wins++;
  if (!r.ok) meta.runs++; const fresh = earn(); g.unlocked = [...new Set([...g.unlocked, ...fresh])]; keep();
  const news = fresh.map(prize).filter(Boolean), line = (a, v, c = '') => `<dt class="${c}">${a}</dt><dd class="${c}">${v}</dd>`;
  store.set(SAVE, r.ok ? { ...g.save(), settled: true } : null);
  screen(`<div class="card receipt"><h2>${g.shift > 7 ? 'Shift ' + g.shift : DAYS[g.shift - 1]}</h2><dl>${line(`${r.count.served} plates`, money(r.take.sales))}${line('Tips', money(r.take.tips))}${r.take.bonus ? line('Critic', money(r.take.bonus)) : ''}${r.take.fines ? line('Violations', '-' + money(r.take.fines)) : ''}${r.take.plates ? line('Paper plates', '-' + money(r.take.plates)) : ''}${line('In the drawer', money(r.before), 'sum')}${line('Rent', '-' + money(r.rent))}${r.ok ? line('Left over', money(r.after), 'sum') : line('Short', money(r.short), 'sum')}</dl>
  <p class="quote">${r.count.perfect} perfect, ${r.count.burnt} burnt, ${r.count.walkouts} walked out. Reputation ${r.rep[1] >= r.rep[0] ? 'up' : 'down'} to ${r.rep[1].toFixed(1)}.</p><p class="quote">${r.review}</p>${news.map(([a, b]) => `<p class="new">${a}: <b>${b}</b></p>`).join('')}
  <div class="row"><button class="go" data-do="${r.ok ? g.won && g.shift === 7 ? 'win' : 'draft' : 'over'}">${r.ok ? 'Pay the rent' : 'Oh no'}</button></div></div>`, true); snd.play(r.ok ? 'cash' : 'bad');
}
let offer = [], sold = [], rolls = 0;
function draft() { mode = 'draft'; offer = g.rollDraft(); sold = []; rolls = 0; if (!offer.length) return nextMorning(); drawDraft(); }
function drawDraft() {
  const free = !sold.length, next = g.rentFor(g.shift + 1), rr = 15 + rolls * 15;
  screen(`<div class="card draft"><h2>${free ? 'Pick one. It is on the house.' : 'Anything else is cash.'}</h2><p>You have <b>${money(g.cash)}</b>. Tomorrow's rent is <b>${money(next)}</b>.</p><div class="picks">${offer.map((id, i) => { const c = cardInfo(id, g.cuisine), s = sold.includes(i), poor = !free && c.cost > g.cash; return `<button class="pick ${c.kind}${s ? ' sold' : ''}${poor ? ' poor' : ''}" data-do="pick" data-arg="${i}" ${s || poor ? 'disabled' : ''}><img src="${art.card(id)}" alt=""><b>${c.name}</b><p>${c.text}${c.quirk ? `<i>${c.quirk}</i>` : ''}</p><u>${s ? 'Yours' : free ? 'Free' : c.cost ? '$' + c.cost : 'Free'}</u></button>`; }).join('')}</div>
  <div class="row"><button data-do="reroll" ${g.cash < rr ? 'disabled' : ''}>New cards, $${rr}</button><button class="go" data-do="morning" ${free ? 'disabled' : ''}>Go home, sleep badly</button></div></div>`, true);
}
function nextMorning() { g.nextShift(); brief(); }
function win() {
  mode = 'win'; snd.play('win'); const s = g.stats;
  screen(`<div class="card notice" style="border-color:var(--teal)"><h2 style="color:var(--teal);font-size:50px">Still in business</h2><p>A full week. The landlord came by to see it for himself. He took a mint and left.</p>${statRow(s)}<div class="row"><button class="go" data-do="draft">Keep going</button><button data-do="retire">Retire undefeated</button></div><p class="fine">Overtime: rent climbs every night until it wins.</p></div>`, true);
}
const statRow = s => `<div class="stats"><div><b>${money(s.earned)}</b>earned</div><div><b>${s.served}</b>plates</div><div><b>${s.perfect}</b>perfect</div><div><b>${s.walkouts}</b>walkouts</div><div><b>${s.burnt}</b>burnt</div><div><b>${s.fires}</b>fires out</div></div>`;
function over() {
  mode = 'over'; store.set(SAVE, null); snd.play('stamp'); const locked = Object.keys(UNLOCKS).filter(u => !meta.unlocked.includes(u)), next = any(locked.length ? locked : [null]), hint = next && prize(next);
  screen(`<div class="card notice"><h2>Closed</h2><p>${g.result?.ok ?? true ? 'You handed back the keys yourself. Nobody does that.' : `${CHEFS[g.chefId].name} kept ${g.K.name.replace('The', 'the')} open until ${g.shift > 7 ? 'overtime, shift ' + g.shift : `${DAYS[g.shift - 1]}, shift ${g.shift}`}, and came up ${money(g.result.short)} short.`} ${any(EPITAPHS)}</p>${statRow(g.stats)}${hint ? `<p class="new">${hint[0].replace('New', 'Next').replace(' in the deck', '')}: <b>${hint[1]}</b>. ${UNLOCKS[next].need}.</p>` : ''}<div class="row"><button class="go" data-do="again">Refire</button><button data-do="title">Change chef</button></div></div>`, true);
}
function pause(on) {
  if (mode !== 'play' && on) return; paused = on; snd.hush(on); if (!on) { screen(''); last = 0; return; }
  const o = (k, t) => `<label for="o-${k}">${t}<input type="checkbox" id="o-${k}" ${meta[k] ? 'checked' : ''}></label>`;
  screen(`<div class="card"><h2>Smoke break</h2><div class="row"><button class="go" data-do="unpause">Back to work</button><button data-do="quit">Quit run</button></div><div class="opts">${o('sound', 'Sound')}${o('music', 'Music')}${o('labels', 'Station names')}${o('arrows', 'Arrows for what goes where')}</div><div class="recipes">${g.menu.map(d => `<div><img src="${art.dish(d)}" alt=""><span><b>${DISHES[d].name}</b>${steps(d)}</span></div>`).join('')}</div></div>`, true);
  for (const k of ['sound', 'music', 'labels', 'arrows']) $('o-' + k).addEventListener('change', e => { meta[k] = e.target.checked; keep(); snd.setOn(meta.sound); snd.setMusic(meta.music); view.labels = meta.labels; view.arrows = meta.arrows; });
}
const newRun = cuisine => { meta.last = cuisine; keep(); g = new Game({ chef: meta.chef, cuisine, unlocked: testing && meta.all ? Object.keys(UNLOCKS) : meta.unlocked }); brief(); };
const acts = {
  chef(id) { who(id); snd.play('card'); if (!has(CHEFS[id].lock)) return; meta.chef = id; keep(); g.chefId = id; g.chef.hand2 = null; g.recalc(); view.rebuild(); },
  lease: id => { snd.play('stamp'); newRun(id); },
  run: () => { snd.play('ok'); draw(); }, again: () => { snd.play('ok'); draw(); },
  resume() { const s = store.get(SAVE); if (!s) return draw(); g = new Game({ save: s }); snd.band = g.cuisine; if (s.drafted) nextMorning(); else if (s.settled) { view.setGame(g); $('title').hidden = true; demo = false; showHud(true); hud(true); sidePanels(); layout(); g.won && g.shift === 7 ? win() : draft(); } else brief(); },
  open, edit, editdone: () => { view.edit = null; view.rebuild(); brief(); },
  draft, win, over, title, morning: nextMorning, unpause: () => pause(false),
  retire: () => { meta.runs++; keep(); over(); },
  quit: () => { paused = false; snd.hush(false); store.set(SAVE, null); meta.runs++; keep(); title(); },
  pick(i) { i = +i; const id = offer[i], c = CARDS[id]; if (sold.length) { if (g.cash < c.cost) return; g.cash -= c.cost; } if (!g.eligible(id)) { return; } g.takeCard(id); sold.push(i); snd.play('card'); snd.play('cash'); store.set(SAVE, { ...g.save(), settled: true, drafted: true }); drawDraft(); },
  reroll() { g.cash -= 15 + rolls * 15; rolls++; const n = g.rollDraft(); offer = n; sold = sold.length ? [-1] : []; snd.play('ticket'); drawDraft(); },
};

// ---------- taps and keys ----------
function onTap(ev) {
  snd.start(); if (paused || demo) return; const r = view.pick(ev.clientX, ev.clientY);
  if (mode === 'edit') { const s = r?.st; if (!s || g.layout.find(l => l.slot === s)?.type === 'pass') return; if (view.edit.sel && view.edit.sel !== s) { if (g.swapSlots(view.edit.sel, s)) { snd.play('drop'); view.rebuild(); } view.edit.sel = null; editCard(); } else { view.edit.sel = view.edit.sel === s || !g.layout.find(l => l.slot === s) || !g.swaps ? null : s; snd.play('tap'); } return; }
  if (mode !== 'play') return; view.tapAt(ev.clientX, ev.clientY, !!(r.st || r.crew));
  if (r.crew) g.poke(r.crew); else g.tap(r.st || null);
}
addEventListener('keydown', e => { if (e.repeat) return; if (e.key === 'p' || e.key === 'Escape') { if (mode === 'play') pause(!paused); } if (e.key === 'm') { meta.sound = !meta.sound; keep(); snd.setOn(meta.sound); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play' && !paused) pause(true); else snd.hush(true); } else if (!paused) snd.hush(false); });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => view && layout(), 80); });

// ---------- the loop ----------
function tick(now) {
  requestAnimationFrame(tick); const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; if (paused) return;
  const live = g.phase === 'open' || g.phase === 'lastcall';
  if (live && (mode === 'play' || demo)) {
    if (demo && (botT -= dt) <= 0 && g.chef.mode === 'idle' && !g.chef.queue.length) { const p = plan(g); if (p) g.tap(p); botT = .25; }
    acc += dt; while (acc > 1 / 60) { g.update(1 / 60); acc -= 1 / 60; } hear(); if (demo && mode !== 'title') return;
    if (!demo) {
      sayT -= dt; hud(); drawTickets(); const w = g.chef.mode === 'work' ? g.chef.work.kind : ''; if (w === 'chop' && (chopT -= dt) <= 0) { snd.play('chop'); chopT = .13; } if (g.chef.moving && (stepT -= dt) <= 0) { snd.play('step'); stepT = .17; }
      const heat = Math.min(1, g.tickets.reduce((a, t) => a + .13 + .16 * Math.pow(t.t / t.patience, 2), 0) + (g.list().some(s => s.fire) ? .35 : 0)); snd.heat += (heat - snd.heat) * Math.min(1, dt); snd.update({ grill: [...g.find('grill'), ...g.find('stove')].filter(s => s.item && !s.fire).length, fryer: g.power ? g.find('fryer').filter(s => s.item && !s.fire).length : 0, pot: g.find('pot').filter(s => s.item).length, blender: g.power && g.find('blender').some(s => s.item && s.c < s.cookT), fire: g.list().some(s => s.fire) });
      if (coachLeft > 0) { view.coachT = (view.coachT || 0) - dt; if (view.coachT <= 0) { view.coach = g.chef.queue.length || g.chef.mode === 'work' || g.chef.mode === 'wait' || g.chef.mode === 'move' ? null : plan(g); view.coachT = .12; } } else view.coach = null;
    }
  } else if (mode === 'play' && g.phase === 'closed') { snd.update({ grill: 0, fryer: 0 }); hud(); if ((closedT -= dt) <= 0) results(); }
  document.body.classList.toggle('dark', !demo && !g.power && live); view.frame(dt);
}
async function boot() {
  await Promise.all(['900 40px "Londrina Solid"', '400 20px "Londrina Solid"', '20px "Patrick Hand"'].map(f => document.fonts.load(f, 'Under $0').catch(() => {})));
  view = new View($('gl'), $('fx')); art = makeArt(view.ink, () => view.theme); if (meta.runs && !meta.by.diner) meta.by.diner = { shift: meta.bestShift, wins: meta.wins }; // records from before there were other kitchens
  earn(); keep(); view.onSay = (who, text) => { if (!demo) snd.speak(who === 'chef' ? g.chefId : who, text); };
  snd.setOn(meta.sound); snd.setMusic(meta.music); $('gl').addEventListener('pointerdown', onTap); $('pause').addEventListener('click', () => { snd.start(); pause(true); });
  title(); $('fail').remove(); requestAnimationFrame(tick); window.__unm = { get g() { return g; }, view, meta, acts, plan, snd, get mode() { return mode; } };
}
boot().catch(e => { console.error(e); $('failmsg').textContent = 'The kitchen could not open. This game needs WebGL 2, which this browser has switched off or does not support.'; });
