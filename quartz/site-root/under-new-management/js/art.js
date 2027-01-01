// Little pictures for tickets and cards, drawn from the same models as the kitchen.
import { Kit, C, food, plated, person, station, flames, stackGeo } from './models.js';
import { T, material } from './ink.js';
import { DISHES, CARDS, FOOD } from './data.js';

const PROPS = {
  knives: k => { for (const s of [-1, 1]) k.box(.09, .62, .02, C.steel, [s * .12, .55, 0], { r: [0, 0, s * .5] }).box(.09, .3, .05, C.black, [-s * .1, .16, 0], { r: [0, 0, s * .5] }); },
  shoes: k => { for (const s of [-1, 1]) k.ball(.2, C.black, [s * .24, .16, .12], { s: [.85, .7, 1.5] }).cyl(.15, .17, .3, C.black, [s * .24, .3, -.1]).box(.3, .07, .62, C.white, [s * .24, .04, .08]).box(.12, .03, .2, C.white, [s * .24, .33, .16], { r: [.5, 0, 0] }); },
  lamps: k => { for (const s of [-1, 1]) k.cyl(.02, .02, .4, C.black, [s * .25, .85, 0], { seg: 6 }).cyl(.07, .23, .24, C.red, [s * .25, .6, 0]).ball(.1, C.flameL, [s * .25, .47, 0], { glow: true }); k.box(.95, .06, .5, C.steel, [0, .03, 0]); },
  gasline: k => k.cyl(.1, .1, .8, C.butter, [-.25, .45, 0]).cyl(.1, .1, .6, C.butter, [.05, .8, 0], { r: [0, 0, 1.57] }).cyl(.15, .15, .1, C.steelD, [-.25, .12, 0]).tor(.17, .035, C.red, [.1, .8, .2]).cyl(.03, .03, .2, C.steelD, [.1, .8, .1], { r: [1.57, 0, 0] }),
  mover: k => k.box(.1, .95, .05, C.red, [-.2, .55, 0], { r: [0, 0, .2] }).box(.55, .05, .3, C.red, [.05, .08, 0]).box(.42, .36, .32, C.wood, [.12, .3, 0]).box(.32, .28, .28, C.wood, [.08, .63, 0], { r: [0, .3, 0] }).cyl(.11, .11, .06, C.black, [-.12, .1, .2], { r: [1.57, 0, 0] }),
  sprinkler: k => k.cyl(.19, .19, .62, C.red, [0, .35, 0]).ball(.19, C.red, [0, .66, 0], { s: [1, .7, 1] }).cyl(.06, .06, .14, C.black, [0, .84, 0]).box(.28, .05, .07, C.black, [.08, .92, 0]).cyl(.035, .035, .45, C.black, [.24, .62, .05], { r: [0, 0, .25] }).box(.2, .2, .02, C.white, [0, .38, .19]),
  timer: k => k.ball(.33, C.white, [0, .42, 0], { s: [.92, 1.2, .92] }).cyl(.31, .31, .05, C.red, [0, .4, 0]).ball(.04, C.black, [0, .55, .28]).box(.03, .16, .03, C.black, [.03, .62, .25], { r: [-.3, 0, -.4] }),
  sal: k => { k.box(.85, .34, .55, C.woodD, [0, .18, 0]).box(.85, .5, .05, C.woodD, [0, .55, -.3], { r: [-.25, 0, 0] }); for (let i = 0; i < 6; i++) k.box(.22, .08, .4, i % 2 ? 0x8fc27a : 0xa9d694, [-.26 + (i % 3) * .26, .37 + Math.floor(i / 3) * .07, .02], { r: [0, (i % 3 - 1) * .08, 0] }); },
  coupon: k => k.box(.9, .05, .66, C.white, [0, .05, 0], { r: [0, .15, 0] }).box(.9, .05, .66, 0xe9e4d6, [.03, .1, 0], { r: [0, .02, 0] }).box(.36, .02, .26, C.red, [.2, .14, .12]).box(.3, .02, .05, C.dark, [-.2, .14, -.16]).box(.3, .02, .03, C.dark, [-.2, .14, -.02]).box(.3, .02, .03, C.dark, [-.2, .14, .08]).box(.3, .02, .03, C.dark, [-.2, .14, .18]),
  uninsured: k => k.box(.6, .03, .8, C.white, [-.12, .08, 0], { r: [.1, .2, .1] }).box(.34, .03, .6, C.white, [.3, .16, .05], { r: [.2, -.5, -.2] }).box(.36, .02, .06, C.red, [-.14, .12, -.2], { r: [.1, .2, .1] }),
  michelin: k => k.cyl(.48, .48, .04, C.steelD, [0, .06, 0]).add(new T.SphereGeometry(.4, 20, 12, 0, 6.3, 0, 1.57), C.steel, [0, .08, 0]).ball(.06, C.butter, [0, .52, 0]),
};
const cache = {};
export function makeArt(ink, theme) { // theme() names the kitchen being drawn, so its stations match
  const memo = (k, f) => cache[k] ||= f(), stat = t => { const tall = ['oven', 'spit', 'blender', 'pot', 'volcano'].includes(t); return ink.thumb(station(t), { size: 110, zoom: tall ? .58 : .74, y: tall ? .78 : .55, pitch: .6, yaw: .55 }); };
  const prop = f => { const k = new Kit(.008); f(k); const g = new T.Group(); g.add(k.mesh({ double: true })); return g; };
  const art = {
    food: k => memo('f' + k, () => { const tall = ['milk', 'milk_raw', 'horchata', 'cider', 'batter_raw'].includes(k), mid = ['potato', 'lettuce_raw', 'egg_raw', 'chili', 'guac', 'salsa', 'cherry', 'lasagna', 'tira', 'yolk', 'pizza_raw', 'chips', 'chips_raw'].includes(k); return ink.thumb(food(k), { size: 46, zoom: tall ? 2 : mid ? 2.3 : ['pizza', 'pizza_cut', 'lasagna_raw', 'cornbread_raw', 'trout', 'trout_raw', 'chicken', 'chicken_raw', 'yaki', 'yaki_raw'].includes(k) ? 2.05 : 2.5, y: tall ? .22 : mid ? .12 : .07, pitch: tall ? .5 : .75, yaw: .4, px: 2.5 }); }),
    plate: parts => memo('p' + parts.join(), () => ink.thumb(plated(parts), { size: 92, zoom: 1.5, y: .13, pitch: .75, yaw: .3 })),
    dish: d => FOOD[DISHES[d].parts[0]].glass ? memo('dg' + d, () => ink.thumb(food(DISHES[d].parts[0]), { size: 92, zoom: 1.75, y: .24, pitch: .45 })) : art.plate(DISHES[d].parts),
    person: id => memo('c' + id, () => ink.thumb(person(id), { size: 110, zoom: id === 'colette' ? .74 : id === 'bev' ? .82 : .95, y: id === 'colette' ? 1.34 : id === 'bev' ? 1.25 : 1.12, pitch: .16, yaw: .35 })),
    station: t => memo('s' + theme() + t, () => stat(t)),
    fire: () => memo('fire', () => { const g = flames(); g.children.forEach(c => c.position.y -= .8); return ink.thumb(g, { size: 110, zoom: .95, y: .5, pitch: .2 }); }),
    item: it => !it ? '' : it.k === 'plate' ? art.plate(it.parts.map(p => p.k)) : art.food(it.key),
    card: id => CARDS[id].st ? art.station(CARDS[id].st) : memo('k' + id, () => { const c = CARDS[id]; if (c.crew) return art.person(c.crew); if (c.dish) return art.dish(c.dish); if (id === 'counter2') return stat('counter'); if (id === 'plates' || id === 'paper') { const g = new T.Group(); for (let i = 0; i < (id === 'paper' ? 9 : 6); i++) { const m = new T.Mesh(stackGeo(), material()); m.position.set((i % 2) * .05, i * .085, 0); g.add(m); } return ink.thumb(g, { size: 110, zoom: 1.15, y: .3 }); } if (id === 'hot') return art.fire(); if (id === 'openkit') return stat('pass'); return ink.thumb(prop(PROPS[id]), { size: 110, zoom: ['coupon', 'uninsured'].includes(id) ? 1.05 : .98, y: ['coupon', 'uninsured'].includes(id) ? .1 : id === 'sal' ? .35 : id === 'shoes' ? .22 : id === 'michelin' ? .25 : .48, pitch: id === 'michelin' ? .4 : ['coupon', 'uninsured'].includes(id) ? .9 : .4, yaw: .45 }); }),
  };
  return art;
}
