// Every object in the kitchen, built from simple shapes.
import { T, material } from './ink.js';
import { FOOD } from './data.js';

export const C = {
  red: 0xd64238, redD: 0xb02f2c, steel: 0xdfe5e6, steelD: 0xaebbc0, dark: 0x3c4149, white: 0xfbf8ef, cream: 0xf4ead0, teal: 0x2f9c95, tealL: 0xa9d9cf, butter: 0xf5c651,
  wood: 0xd9a566, woodD: 0xa9733f, bun: 0xe0a04f, bunL: 0xf3d3a0, beefRaw: 0xe07a72, beef: 0x7d4a2f, burnt: 0x2c2627, leaf: 0x6fb544, leafD: 0x4b8f36, spud: 0xb98a55, spudIn: 0xf4e3a6, fry: 0xf2b632,
  yolk: 0xf8a91f, pancake: 0xdb9a45, syrup: 0x8a4a1c, bacon: 0xb8402f, baconL: 0xf0b39b, chickRaw: 0xf4c3b2, chick: 0xcf812c, milk: 0xf2f5f7, blue: 0x4f86c6, pink: 0xf09aa8, oil: 0xe9a52b, water: 0x79bfd6, flame: 0xff7a1f, flameL: 0xffd23f,
  skin1: 0xf0c19b, skin2: 0xc98c62, skin3: 0x8f5b3c, gray: 0xb9bcc4, black: 0x2b2b35, navy: 0x35507e, mustard: 0xd8a02a, purple: 0x7d5ba6, orange: 0xe8772e,
  gold: 0xeab04a, char: 0x4a2a1c, tort: 0xf7e2ae, magenta: 0xe0457b, marigold: 0xf2a81d, aqua: 0x63c6c1, green: 0x2f6b46, olive: 0xcdd6b0, brick: 0xb5573a, brickD: 0x8c3f2a, log: 0xb98350, logD: 0x7a4e2c, pine: 0x35603f, tomato: 0xd8402c, sauce: 0xc23a22, game: 0x8e2f33,
};
// ---------- one building, four restaurants ----------
export const THEMES = {
  diner:    { front: C.red, pass: C.teal, wall: C.white, trim: C.teal, post: C.red, floor: [0xf6f1e2, 0xb5dcd3], stripe: C.white, wash: [.965, .80, .42] },
  taqueria: { front: C.magenta, pass: C.marigold, wall: C.aqua, trim: C.marigold, post: C.magenta, floor: [0xfaeed6, 0xefb18e], stripe: C.marigold, wash: [.98, .70, .55] },
  italian:  { front: C.green, pass: 0xb8322f, wall: 0xf6e4ba, trim: C.green, post: 0xb8322f, floor: [0xf7f1e3, C.olive], stripe: 0xf6e4ba, wash: [.80, .88, .70] },
  lodge:    { front: C.logD, pass: C.pine, wall: C.log, trim: 0x5b3a22, post: C.pine, floor: [0xe0bb88, 0xd2a870], stripe: C.log, wash: [.66, .82, .84] },
  hibachi:  { front: 0x343c6e, pass: 0xc8322b, wall: 0xfaf3e0, trim: 0x4a3026, post: 0xc8322b, floor: [0xf6ead0, 0xe7cfa4], stripe: 0xc8322b, wash: [.98, .79, .83] },
};
let TH = THEMES.diner; export const setTheme = id => { TH = THEMES[id]; };
const rnd = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s) - .5; };

export class Kit {
  constructor(wonk = .014) { this.p = []; this.n = []; this.c = []; this.a = []; this.u = []; this.id = 1; this.wonk = wonk; }
  add(geo, color, [x = 0, y = 0, z = 0] = [], { r = [0, 0, 0], s = [1, 1, 1], same = false, glow = false } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo, m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...s)), col = new T.Color(); col.setHex(color, T.LinearSRGBColorSpace);
    const nm = m.clone().invert().transpose(), v = new T.Vector3(), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
    if (!same) this.id++;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); const w = this.wonk, k = a => Math.round(a * 60) / 60, a = k(v.x), b = k(v.y), d = k(v.z);
      this.p.push(v.x + rnd(a, b, d) * w * 2, v.y + rnd(b, d, a) * w * 1.4, v.z + rnd(d, a, b) * w * 2);
      v.fromBufferAttribute(N, i).transformDirection(nm); this.n.push(v.x, v.y, v.z); this.c.push(col.r, col.g, col.b); this.a.push(glow ? -this.id : this.id); this.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
    }
    return this;
  }
  box(w, h, d, color, pos, o) { return this.add(new T.BoxGeometry(w, h, d), color, pos, o); }
  cyl(r1, r2, h, color, pos, o = {}) { return this.add(new T.CylinderGeometry(r1, r2, h, o.seg || 18), color, pos, o); }
  ball(r, color, pos, o = {}) { return this.add(new T.SphereGeometry(r, o.seg || 14, o.seg2 || 10), color, pos, o); }
  cap(r, l, color, pos, o) { return this.add(new T.CapsuleGeometry(r, l, 4, 10), color, pos, o); }
  tor(R, r, color, pos, o) { return this.add(new T.TorusGeometry(R, r, 8, 20), color, pos, o); }
  geo() { const g = new T.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new T.Float32BufferAttribute(a, k)); f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('aid', this.a, 1); f('uv', this.u, 2); return g; }
  mesh(opts) { return new T.Mesh(this.geo(), material(opts)); }
}

// ---------- food ----------
const cache = {};
const FOODS = {
  bun: k => { k.cyl(.2, .19, .07, C.bunL, [0, .035, 0]).ball(.21, C.bun, [0, .1, 0], { s: [1, .72, 1] }); for (const [x, z] of [[.05, .06], [-.08, .03], [.02, -.09], [-.04, .12], [.11, -.03]]) k.ball(.018, C.cream, [x, .24 - (x * x + z * z) * 2.2, z], { seg: 6, seg2: 4 }); },
  beef_raw: k => k.cyl(.19, .2, .09, C.beefRaw, [0, .05, 0]), beef: k => k.cyl(.19, .2, .09, C.beef, [0, .05, 0]).box(.3, .012, .03, C.burnt, [0, .1, .05]).box(.3, .012, .03, C.burnt, [0, .1, -.05]),
  lettuce_raw: k => { k.ball(.19, C.leaf, [0, .17, 0], { s: [1, .9, 1] }); for (let i = 0; i < 5; i++) { const a = i * 1.257; k.ball(.12, i % 2 ? C.leaf : C.leafD, [Math.cos(a) * .13, .11, Math.sin(a) * .13], { s: [1, .9, .55], r: [0, -a + 1.57, 0] }); } },
  lettuce: k => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .035 + i * .015; k.box(.13, .03, .09, i % 3 ? C.leaf : C.leafD, [Math.cos(a) * r, .03 + (i % 3) * .035, Math.sin(a) * r], { r: [rnd(i, 1, 2) * .7, a, rnd(i, 3, 1) * .7] }); } },
  potato_raw: k => k.ball(.16, C.spud, [-.03, .13, 0], { s: [1.25, .85, .9], r: [0, .4, 0] }).ball(.02, C.woodD, [.05, .24, .06], { seg: 6 }).ball(.02, C.woodD, [-.1, .22, .08], { seg: 6 }),
  potato_cut: k => { for (let i = 0; i < 9; i++) k.box(.05, .05, .3, C.spudIn, [(i % 3 - 1) * .075 + rnd(i, 1, 1) * .03, .03 + Math.floor(i / 3) * .055, rnd(i, 2, 2) * .06], { r: [0, rnd(i, 5, 1) * .9, 0] }); },
  potato: k => { for (const [x, z, h, a, b] of [[-.13, 0, .3, .1, .35], [-.05, .06, .36, -.12, .12], [.05, .05, .33, .1, -.1], [.13, 0, .29, 0, -.38], [-.08, -.08, .4, .1, .05], [.06, -.08, .38, -.05, -.2], [0, .13, .22, .35, .05]]) k.box(.075, h, .075, h > .32 ? C.fry : 0xf7c553, [x, h / 2 + .01, z], { r: [a, 0, b] }); },
  egg_raw: k => k.ball(.13, C.white, [0, .14, 0], { s: [.9, 1.2, .9] }), egg: k => k.ball(.21, C.white, [0, .02, 0], { s: [1, .14, .88] }).ball(.1, C.white, [.13, .02, .08], { s: [1, .25, 1], same: true }).ball(.085, C.yolk, [-.02, .05, 0], { s: [1, .65, 1] }),
  batter_raw: k => k.cyl(.13, .15, .28, C.cream, [0, .15, 0]).cyl(.05, .1, .1, C.orange, [0, .34, 0]).box(.2, .1, .02, C.orange, [0, .15, .145]),
  batter: k => k.cyl(.2, .2, .05, C.pancake, [0, .03, 0]).cyl(.2, .2, .05, C.pancake, [.015, .085, .01]).cyl(.19, .2, .05, C.pancake, [-.01, .14, 0]).cyl(.12, .13, .02, C.syrup, [0, .172, 0]).box(.07, .04, .07, C.butter, [0, .2, 0], { r: [0, .5, 0] }),
  bacon_raw: k => bacon(k, C.baconL, C.beefRaw), bacon: k => bacon(k, C.baconL, C.bacon),
  chicken_raw: k => drum(k, C.chickRaw), chicken: k => drum(k, C.chick),
  milk_raw: k => k.box(.2, .26, .2, C.milk, [0, .14, 0]).box(.2, .1, .2, C.blue, [0, .31, 0], { s: [1, 1, .5] }).box(.21, .09, .21, C.blue, [0, .12, 0]),
  milk: k => k.cyl(.13, .08, .3, C.pink, [0, .17, 0]).cyl(.07, .1, .03, C.steel, [0, .015, 0]).ball(.12, C.white, [0, .35, 0], { s: [1, .8, 1] }).ball(.045, C.red, [0, .47, 0]).cyl(.015, .015, .26, C.red, [.07, .44, 0], { r: [0, 0, -.35], seg: 6 }),
  // taqueria
  tortilla: k => { k.cyl(.23, .23, .025, C.tort, [0, .02, 0]); for (const [x, z] of [[.08, .05], [-.09, .02], [.01, -.1], [-.03, .13]]) k.ball(.03, 0xdba75e, [x, .034, z], { s: [1.3, .2, 1], seg: 8 }); },
  asada_raw: k => k.ball(.21, C.game, [0, .06, 0], { s: [1.1, .32, .8] }).ball(.07, C.baconL, [.13, .08, .06], { s: [1.4, .3, .7] }),
  asada: k => { for (let i = 0; i < 6; i++) k.box(.075, .06, .26, i % 2 ? 0x8a4a2c : 0x6e3820, [-.17 + i * .068, .05 + (i % 3) * .02, rnd(i, 4, 4) * .07], { r: [0, rnd(i, 1, 6) * .5, rnd(i, 2, 6) * .4] }); },
  cilantro_raw: k => { k.cyl(.05, .07, .2, 0x7db85a, [0, .06, .12], { r: [1.35, 0, 0], seg: 8 }); for (const [x, z, r] of [[-.1, -.04, .11], [.1, -.03, .11], [0, -.12, .12]]) k.ball(r, x ? C.leaf : 0x4fa03a, [x, .1, z], { s: [1, .7, 1] }); },
  cilantro: k => { for (let i = 0; i < 9; i++) k.ball(.055, i % 3 === 0 ? C.white : i % 2 ? C.leaf : 0x4fa03a, [Math.cos(i * 2.4) * (.02 + i * .017), .035 + (i % 2) * .03, Math.sin(i * 2.4) * (.02 + i * .017)], { s: [1.15, .5, .9], r: [0, i, 0], seg: 8 }); },
  quesa_raw: k => half(k, C.tort, 0xfff0c4), quesa: k => half(k, C.gold, 0xffc83a),
  chips_raw: k => tri(k, 0xf6e7bb, 0xefdca6), chips: k => tri(k, C.fry, 0xe39a2a),
  salsa: k => { k.cyl(.19, .13, .12, 0x55504f, [0, .07, 0]).cyl(.155, .155, .02, C.tomato, [0, .13, 0]); for (let i = 0; i < 5; i++) k.box(.035, .02, .03, i % 2 ? C.leaf : C.white, [Math.cos(i * 1.9) * .09, .145, Math.sin(i * 1.9) * .09], { r: [0, i, 0] }); },
  pastor: k => { for (let i = 0; i < 7; i++) k.box(.13, .03, .1, i % 2 ? 0xe0672a : 0xbf4a1f, [Math.cos(i * 2.2) * .09, .03 + i * .016, Math.sin(i * 2.2) * .09], { r: [rnd(i, 1, 7) * .6, i * 1.3, rnd(i, 2, 7) * .6] }); },
  pina: k => { for (let i = 0; i < 6; i++) k.box(.085, .07, .085, i % 2 ? 0xffd44a : 0xf7bd2c, [Math.cos(i * 1.05) * (i ? .11 : 0), .05 + (i % 2) * .03, Math.sin(i * 1.05) * (i ? .11 : 0)], { r: [0, i * .7, 0] }); },
  fish_raw: k => k.ball(.2, 0xf7d9cc, [0, .06, 0], { s: [1.15, .3, .62] }).ball(.09, 0xf0c4b4, [.05, .09, 0], { s: [1.3, .3, .6] }),
  fish: k => k.cap(.065, .24, C.gold, [-.07, .07, 0], { r: [1.57, 0, .25] }).cap(.065, .22, 0xdb9836, [.08, .07, 0], { r: [1.57, 0, -.2] }),
  corn_raw: k => corn(k, true), corn: k => corn(k, false),
  queso: k => { for (let i = 0; i < 6; i++) k.box(.1, .085, .1, i % 2 ? C.white : 0xf6ecc9, [Math.cos(i * 1.26) * (i ? .11 : 0), .05 + (i ? 0 : .07), Math.sin(i * 1.26) * (i ? .11 : 0)], { r: [0, i * .8, 0] }); },
  guac_raw: k => { for (const s of [-1, 1]) k.ball(.14, 0x3f5b2a, [s * .1, .09, s * .04], { s: [.85, .65, 1.2] }).ball(.115, 0xc9dc7a, [s * .1, .125, s * .04], { s: [.85, .55, 1.2] }); k.ball(.055, 0x7a4a26, [-.1, .18, -.02]); },
  guac: k => { k.cyl(.17, .12, .1, 0x55504f, [0, .06, 0]).ball(.15, 0x9cc24e, [0, .1, 0], { s: [1, .45, 1] }); for (let i = 0; i < 4; i++) k.box(.03, .02, .03, i % 2 ? C.tomato : C.leafD, [Math.cos(i * 1.6) * .07, .165, Math.sin(i * 1.6) * .07]); },
  horchata: k => k.cyl(.11, .085, .3, 0xf5ead2, [0, .16, 0]).cyl(.115, .115, .02, C.white, [0, .315, 0]).ball(.05, 0xa8683a, [.01, .325, 0], { s: [1.2, .15, 1.2] }).cyl(.014, .014, .3, 0x9a5a30, [.05, .38, 0], { r: [0, 0, -.3], seg: 6 }),
  // italian
  pasta_raw: k => { for (let i = 0; i < 4; i++) k.box(.055, .06, .46, i % 2 ? 0xf0cb68 : 0xf7dd8c, [-.085 + i * .056, .04 + (i % 2) * .015, 0], { r: [0, (i - 1.5) * .05, 0] }); k.box(.27, .085, .07, C.tomato, [0, .05, 0]); },
  pasta: k => { k.ball(.22, 0xf5d885, [0, .05, 0], { s: [1, .42, 1] }).tor(.15, .035, 0xf9e3a0, [0, .1, 0], { r: [1.57, .12, 0], same: true }).tor(.07, .035, 0xfdeebb, [.01, .14, 0], { r: [1.5, 0, 0], same: true }); },
  sauce_raw: k => { for (const [x, z, r] of [[-.1, .03, .12], [.1, .05, .115], [0, -.1, .11]]) k.ball(r, C.tomato, [x, r * .85, z], { s: [1, .85, 1] }).box(.09, .015, .025, C.leafD, [x, r * 1.7, z], { r: [0, x * 9, 0] }).box(.025, .015, .09, C.leafD, [x, r * 1.7, z], { r: [0, x * 9, 0], same: true }); },
  sauce: k => { k.cyl(.17, .2, .05, C.sauce, [0, .03, 0]); for (let i = 0; i < 4; i++) k.ball(.045, C.tomato, [Math.cos(i * 1.7) * .09, .055, Math.sin(i * 1.7) * .09], { s: [1, .5, 1], seg: 8 }); k.box(.05, .012, .03, C.leaf, [.02, .075, 0]); },
  pizza_raw: k => k.ball(.17, 0xf8ecd0, [0, .12, 0], { s: [1.05, .78, 1.05] }),
  pizza_cut: k => pie(k, 0xf6e6c2, 0xdd5a44, C.white), pizza: k => pie(k, 0xd99a4c, 0xcf4526, 0xfbe7a8),
  basil: k => { for (let i = 0; i < 5; i++) k.ball(.09, i % 2 ? 0x3f9a3c : 0x5bb648, [Math.cos(i * 1.257) * .08, .05 + (i % 2) * .025, Math.sin(i * 1.257) * .08], { s: [1.25, .22, .72], r: [0, -i * 1.257, .25] }); },
  bread_raw: k => loaf(k, 0xefd6a4, 0xfbf0d6, 0), bread: k => loaf(k, 0xc9873e, 0xf6cf74, 1),
  meatball_raw: k => balls(k, 0xd87a70), meatball: k => balls(k, 0x7a4227),
  pancetta_raw: k => cubes(k, 0xe99a92, C.baconL), pancetta: k => cubes(k, 0xb5502f, 0xe8a878),
  yolk: k => k.cyl(.12, .07, .09, 0xf1dcc4, [0, .05, 0]).ball(.09, C.yolk, [0, .11, 0], { s: [1, .75, 1] }),
  prosc: k => { for (let i = 0; i < 4; i++) k.box(.1, .02, .27, i % 2 ? 0xe88d86 : 0xf2b3a8, [-.15 + i * .075, .04 + (i % 2) * .03, rnd(i, 1, 3) * .08], { r: [rnd(i, 2, 3) * .5, rnd(i, 3, 3) * .9, (i % 2 ? 1 : -1) * .4] }); },
  mozz_raw: k => k.ball(.14, C.white, [-.06, .12, 0], { s: [1, .85, 1] }).ball(.1, 0xf5f0e2, [.13, .085, .05]),
  mozz: k => { for (let i = 0; i < 5; i++) k.cyl(.1, .1, .035, i % 2 ? C.tomato : C.white, [-.16 + i * .08, .06, 0], { r: [0, 0, .75], seg: 14 }); },
  lasagna_raw: k => k.box(.46, .12, .36, C.steelD, [0, .07, 0]).box(.41, .02, .31, 0xf7e7bd, [0, .135, 0]).box(.12, .012, .08, C.tomato, [.06, .15, .04]),
  lasagna: k => { for (let i = 0; i < 5; i++) k.box(.34, .035, .28, i % 2 ? C.sauce : 0xf4d68a, [0, .03 + i * .036, 0]); k.box(.345, .03, .285, 0xd98a35, [0, .21, 0]).ball(.05, 0xf8e3a6, [.06, .225, .04], { s: [1.4, .25, 1] }); },
  tira: k => { for (let i = 0; i < 4; i++) k.box(.3, .05, .24, i % 2 ? 0xc79a63 : 0xfbf1da, [0, .035 + i * .05, 0]); k.box(.305, .02, .245, 0x6b4226, [0, .235, 0]).ball(.03, 0x3c2416, [.05, .255, .03]); },
  // lodge
  venison_raw: k => k.ball(.22, C.game, [0, .07, 0], { s: [1.05, .4, .8] }).ball(.06, 0xc8686a, [-.08, .13, .02], { s: [1.6, .25, .6] }),
  venison: k => { for (let i = 0; i < 5; i++) k.box(.07, .13, .28 - Math.abs(i - 2) * .035, 0x5a3022, [-.17 + i * .083, .075, 0], { r: [0, 0, -.35] }).box(.045, .008, .2 - Math.abs(i - 2) * .035, 0xc95a58, [-.15 + i * .083, .142, 0], { r: [0, 0, -.35] }); },
  shroom_raw: k => shrooms(k, 0xe9d3b2, 0xc79a6b), shroom: k => shrooms(k, 0xc08a55, 0x84522e),
  spud_raw: k => { for (const [x, z, r] of [[-.1, .04, .11], [.1, .06, .1], [0, -.1, .105]]) k.ball(r, 0xc58a62, [x, r * .85, z], { s: [1.15, .85, .9], r: [0, x * 6, 0] }); },
  spud: k => { for (let i = 0; i < 6; i++) { const a = i * 1.05, q = i ? .13 : 0; k.ball(.085, 0xb87333, [Math.cos(a) * q, .045, Math.sin(a) * q], { s: [1.1, .65, .9], r: [0, a, 0] }).ball(.07, 0xf5c95c, [Math.cos(a) * q, .07, Math.sin(a) * q], { s: [1.1, .6, .9], r: [0, a, 0] }); } },
  trout_raw: k => trout(k, 0x9fb0a0, 0xdd9a94), trout: k => trout(k, 0xc98a45, 0x8a5226),
  lemon_raw: k => k.ball(.13, 0xffdc3c, [0, .12, 0], { s: [1.25, .92, .92] }).ball(.035, 0xf2c52a, [.16, .12, 0]),
  lemon: k => { for (const [x, z, a] of [[-.09, .02, 0], [.09, .05, .3], [0, -.1, -.2]]) k.cyl(.1, .1, .03, 0xffd52e, [x, .035, z], { r: [a, 0, a], seg: 14 }).cyl(.078, .078, .034, 0xfff3b0, [x, .036, z], { r: [a, 0, a], seg: 14 }); },
  chili_raw: k => { for (const [x, z, r, c] of [[-.1, .04, .1, 0xc25548], [.09, .07, .09, 0xb3463c], [.02, -.1, .1, 0xcf6a5a], [0, .02, .08, 0xb3463c]]) k.ball(r, c, [x, r * .8 + (x ? 0 : .07), z], { s: [1.1, .8, 1] }); },
  chili: k => { k.cyl(.2, .13, .13, C.pine, [0, .08, 0]).cyl(.17, .17, .02, 0x9a3a1f, [0, .145, 0]); for (let i = 0; i < 6; i++) k.box(.035, .02, .035, [C.butter, C.leaf, 0x5e2f2a][i % 3], [Math.cos(i * 1.1) * .09, .165, Math.sin(i * 1.1) * .09], { r: [0, i, 0] }); },
  chili_pot: k => { k.cyl(.27, .27, .02, 0x9a3a1f, [0, .02, 0]); for (let i = 0; i < 7; i++) k.ball(.045, i % 2 ? 0x7a2f1c : 0x5e2f2a, [Math.cos(i * 1.9) * .15, .03, Math.sin(i * 1.9) * .15], { s: [1, .5, 1], seg: 8 }); },
  duck_raw: k => k.ball(.21, 0xf0b7a6, [0, .07, 0], { s: [1.1, .4, .72] }).ball(.18, 0xfbead2, [0, .1, 0], { s: [1.1, .3, .7] }),
  duck: k => { for (let i = 0; i < 5; i++) k.box(.068, .11, .26 - Math.abs(i - 2) * .04, 0xd98a86, [-.16 + i * .08, .065, 0], { r: [0, 0, -.4] }).box(.05, .025, .265 - Math.abs(i - 2) * .04, 0xa1521f, [-.135 + i * .08, .125, 0], { r: [0, 0, -.4] }); },
  cherry: k => { k.cyl(.16, .1, .11, C.white, [0, .065, 0]).cyl(.13, .13, .02, 0x7c1530, [0, .12, 0]); for (let i = 0; i < 4; i++) k.ball(.045, 0xa81e3a, [Math.cos(i * 1.6) * .065, .14, Math.sin(i * 1.6) * .065]); },
  cornbread_raw: k => k.cyl(.21, .18, .07, C.dark, [0, .045, 0]).cyl(.18, .18, .02, 0xf7dc84, [0, .08, 0]).box(.06, .03, .2, C.dark, [0, .06, .28]),
  cornbread: k => k.box(.26, .12, .22, 0xf0bd48, [-.03, .07, -.03]).box(.265, .025, .225, 0xc98630, [-.03, .135, -.03]).box(.2, .1, .18, 0xf0bd48, [.09, .06, .13], { r: [0, .5, 0] }).box(.205, .02, .185, 0xc98630, [.09, .115, .13], { r: [0, .5, 0] }).box(.07, .035, .07, 0xffef9e, [-.03, .165, -.03]),
  elk_raw: k => k.cyl(.19, .2, .1, C.game, [0, .055, 0]), elk: k => k.cyl(.19, .2, .1, 0x5f3526, [0, .055, 0]).box(.3, .012, .03, C.burnt, [0, .11, .05]).box(.3, .012, .03, C.burnt, [0, .11, -.05]),
  // hibachi
  hsteak_raw: k => k.box(.34, .1, .24, 0xc4434a, [0, .06, 0], { r: [0, .2, 0] }).box(.2, .006, .03, 0xf6cfc6, [-.02, .112, .04], { r: [0, .7, 0], same: true }).box(.16, .006, .03, 0xf6cfc6, [.05, .112, -.05], { r: [0, -.3, 0], same: true }),
  hsteak: k => { for (let i = 0; i < 7; i++) { const x = Math.cos(i * 1.05) * (i ? .13 : 0), z = Math.sin(i * 1.05) * (i ? .13 : 0), y = i ? .055 : .12; k.box(.11, .1, .1, i % 2 ? 0x6e3a24 : 0x844a2c, [x, y, z], { r: [0, i * .7, 0] }); if (i % 2 === 0) k.box(.07, .008, .06, 0xd06a66, [x, y + .053, z], { r: [0, i * .7, 0] }); } },
  hshrimp_raw: k => k.add(new T.TorusGeometry(.105, .078, 12, 20, 3.7), 0xd9e2e4, [0, .085, 0], { r: [1.57, 0, .4] }).ball(.078, 0xd9e2e4, [Math.cos(.4) * .105, .085, Math.sin(.4) * .105], { same: true }).ball(.065, 0x8fb3c4, [Math.cos(4.1) * .15, .085, Math.sin(4.1) * .15], { s: [1.6, .5, 1.2], r: [0, -.9, 0] }), hshrimp: k => shrimp(k, 0xf79a72, 0xe2552f),
  frice_raw: k => k.cyl(.19, .12, .12, 0xc8322b, [0, .07, 0]).ball(.17, 0xfbf7ea, [0, .12, 0], { s: [1, .6, 1] }),
  frice: k => { k.ball(.22, 0xe3b873, [0, .03, 0], { s: [1, .55, 1] }); for (let i = 0; i < 10; i++) { const r = [.03, .1, .165][i % 3], y = .03 + .121 * Math.sqrt(1 - (r / .22) ** 2); k.ball(.034, [0xf28c28, 0x4fa03a, 0xffe066][i % 3], [Math.cos(i * 2.1) * r, y + .004, Math.sin(i * 2.1) * r], { s: [1.3, .45, 1], seg: 10, seg2: 6, same: true }); } },
  veg_raw: k => k.cap(.06, .24, 0x4f9a3f, [-.06, .07, .03], { r: [1.57, 0, .3] }).ball(.1, 0xf7efdc, [.12, .09, -.03], { s: [1, .9, 1] }).box(.02, .05, .02, 0xcdb98a, [.12, .19, -.03]),
  veg_cut: k => vegs(k, 0x6fb544, 0xe9f2bf, 0xfbf6e6), veg: k => vegs(k, 0x5c8f35, 0xe6c777, 0xe9c48a),
  rice_raw: k => k.box(.34, .2, .24, 0xe9dcc0, [0, .11, 0]).box(.2, .11, .02, 0xc8322b, [0, .11, .125]).ball(.07, 0xe9dcc0, [0, .23, 0], { s: [1.4, .5, 1] }),
  rice: k => k.ball(.19, 0xfdfaf0, [0, .03, 0], { s: [1, .7, 1] }).ball(.07, 0xf4eedd, [.08, .11, .06], { s: [1, .7, 1] }).ball(.06, 0xf4eedd, [-.08, .11, -.03], { s: [1, .7, 1] }),
  rice_pot: k => k.cyl(.27, .27, .03, 0xfdfaf0, [0, .02, 0]).ball(.08, 0xf4eedd, [.08, .035, .05], { s: [1, .4, 1] }).ball(.07, 0xf4eedd, [-.1, .035, -.04], { s: [1, .4, 1] }),
  salmon_raw: k => fillet(k, 0xf6875a, 0xfcd3bd), salmon: k => slices(k, 0xf6875a, 0xfcd3bd), tuna_raw: k => fillet(k, 0xb3273a, 0xd65a68), tuna: k => slices(k, 0xb3273a, 0xd65a68),
  nori: k => { for (let i = 0; i < 4; i++) k.box(.3, .018, .3, i % 2 ? 0x26402f : 0x31523c, [rnd(i, 1, 1) * .05, .02 + i * .026, rnd(i, 2, 1) * .05], { r: [0, rnd(i, 3, 3) * .35, 0] }); },
  ebi_raw: k => { for (const [x, r] of [[-.08, .15], [.09, -.12]]) k.cap(.075, .22, 0xfbe9cd, [x, .09, 0], { r: [1.57, 0, r] }).ball(.05, 0xe98f78, [x + Math.sin(r) * .2, .09, -.2], { s: [1.4, .5, 1.2] }); }, ebi: k => tempura(k, 0xeeb24a, 0xe2552f),
  gyoza_raw: k => dumplings(k, 0xfaf0d6, 0xf0e0b8), gyoza: k => dumplings(k, 0xf3d9a0, 0xb9712f),
  yaki_raw: k => { k.cyl(.014, .014, .58, C.wood, [.03, .08, 0], { r: [0, 0, 1.57], seg: 6 }); for (let i = 0; i < 3; i++) k.ball(.085, i === 1 ? 0x8cc65a : 0xf5bcae, [-.15 + i * .145, .085, 0], { s: [.85, .9, 1.1] }); }, yaki: k => skewers(k, 0xa4551f, 0x6f9a3c),
  cider: k => k.cyl(.125, .115, .22, 0xc9713a, [0, .12, 0]).tor(.065, .02, 0xc9713a, [.15, .13, 0]).cyl(.105, .105, .015, 0xe0a23c, [0, .232, 0]).cyl(.014, .014, .22, 0x7a4526, [-.03, .28, 0], { r: [0, 0, .35], seg: 6 }).ball(.035, 0xf2b84a, [.04, .24, .03], { s: [1, .3, 1] }),
};
function half(k, c, ooze) { k.add(new T.CylinderGeometry(.25, .25, .065, 18, 1, false, -1.57, 3.14), c, [0, .045, -.09]).box(.47, .04, .03, ooze, [0, .045, -.085]); for (const [x, z] of [[-.1, .03], [.08, .06], [0, -.02]]) k.ball(.03, 0xb9742c, [x, .08, z], { s: [1.4, .15, 1], seg: 8 }); }
function shrimp(k, c, d) { for (const [x, z, r] of [[-.1, .08, 0], [.11, .05, 2.2], [0, -.11, 4]]) k.add(new T.TorusGeometry(.068, .05, 10, 16, 3.9), c, [x, .06, z], { r: [1.57, 0, r] }).ball(.05, c, [x + Math.cos(r) * .068, .06, z + Math.sin(r) * .068], { same: true }).ball(.04, d, [x + Math.cos(r + 3.9) * .1, .06, z + Math.sin(r + 3.9) * .1], { s: [1.5, .5, 1.1], r: [0, -r, 0] }); }
function vegs(k, rim, mid, onion) { for (const [x, z, a] of [[-.11, .06, .25], [.1, .09, -.2], [.02, -.1, .15]]) k.cyl(.095, .095, .05, rim, [x, .045, z], { r: [a, 0, a] }).cyl(.07, .07, .054, mid, [x, .046, z], { r: [a, 0, a], same: true }); for (const [x, z] of [[.15, -.06], [-.12, -.11]]) k.ball(.065, onion, [x, .05, z], { s: [1, .7, 1] }); k.ball(.06, onion, [0, .09, .02], { s: [1, .7, 1] }); }
function fillet(k, c, fat) { k.box(.38, .1, .2, c, [0, .06, 0], { r: [0, .15, 0] }); for (let i = 0; i < 3; i++) k.box(.025, .006, .17, fat, [-.1 + i * .1, .112, .01], { r: [0, .5, 0], same: true }); }
function slices(k, c, fat) { for (let i = 0; i < 3; i++) k.box(.13, .045, .26, c, [-.13 + i * .125, .055, 0], { r: [0, .12, -.3] }).box(.022, .006, .2, fat, [-.13 + i * .125, .08, 0], { r: [0, .4, -.3], same: true }); }
function tempura(k, c, tail) { for (const [x, r] of [[-.1, .18], [.02, -.05], [.13, -.25]]) k.cap(.05, .24, c, [x, .065, 0], { r: [1.57, 0, r] }).ball(.035, tail, [x + Math.sin(r) * .2, .065, -.19], { s: [1.4, .5, 1.3] }); }
function dumplings(k, c, d) { for (const [x, z, a] of [[-.11, .06, .3], [.11, .07, -.3], [0, -.1, 0]]) k.ball(.108, d, [x, .04, z], { s: [1.15, .36, .78], r: [0, a, 0] }).ball(.1, c, [x, .065, z], { s: [1.15, .6, .7], r: [0, a, 0] }).box(.15, .03, .03, c, [x, .12, z], { r: [0, a, 0] }); }
function skewers(k, c, g) { for (const z of [-.08, .07]) { k.cyl(.01, .01, .56, C.wood, [.02, .06, z], { r: [0, 0, 1.57], seg: 6 }); for (let i = 0; i < 5; i++) if (i % 2) k.cyl(.04, .04, .05, g, [-.16 + i * .08, .06, z], { r: [0, 0, 1.57], seg: 8 }); else k.box(.085, .085, .1, c, [-.16 + i * .08, .06, z], { r: [.2 * i, 0, 0] }); } }
function tri(k, a, b) { for (let i = 0; i < 9; i++) k.cyl(.11, .11, .018, i % 2 ? a : b, [Math.cos(i * 2.4) * (.02 + i * .016), .025 + i * .02, Math.sin(i * 2.4) * (.02 + i * .016)], { r: [rnd(i, 1, 2) * .8, i * 1.1, rnd(i, 2, 2) * .8], seg: 3 }); }
function corn(k, raw) { k.cap(.075, .28, 0xffd23c, [0, .08, 0], { r: [0, 0, 1.57] }); if (!raw) for (let i = 0; i < 4; i++) k.box(.02, .01, .1, C.char, [-.11 + i * .075, .152, .01]); if (raw) for (const s of [-1, 1]) k.ball(.09, C.leaf, [.13, .06, s * .06], { s: [1.7, .5, .6], r: [0, -s * .3, 0] }); else k.cyl(.018, .018, .14, C.wood, [.26, .08, 0], { r: [0, 0, 1.57], seg: 6 }); }
function pie(k, crust, red, cheese) { k.cyl(.27, .27, .035, crust, [0, .03, 0], { seg: 24 }).tor(.25, .028, crust, [0, .045, 0], { r: [1.57, 0, 0], same: true }).cyl(.225, .225, .02, red, [0, .048, 0], { seg: 22 }); for (let i = 0; i < 6; i++) k.ball(.055, cheese, [Math.cos(i * 1.05) * (i ? .14 : 0), .058, Math.sin(i * 1.05) * (i ? .14 : 0)], { s: [1.15, .22, 1], seg: 10 }); }
function loaf(k, crust, crumb, herb) { for (const s of [-1, 1]) { k.box(.42, .07, .13, crust, [0, .045, s * .085], { r: [0, s * .08, 0] }).box(.39, .025, .1, crumb, [0, .088, s * .085], { r: [0, s * .08, 0] }); if (herb) for (let i = 0; i < 4; i++) k.box(.03, .012, .025, C.leafD, [-.14 + i * .09, .105, s * .085 + rnd(i, s, 1) * .05]); } }
function balls(k, c) { for (const [x, z] of [[-.09, .05], [.09, .06], [0, -.08]]) k.ball(.095, c, [x, .09, z]); }
function cubes(k, a, b) { for (let i = 0; i < 8; i++) k.box(.08, .06, .07, i % 3 ? a : b, [Math.cos(i * 2.4) * (.03 + i * .016), .04 + (i % 3) * .03, Math.sin(i * 2.4) * (.03 + i * .016)], { r: [0, i * 1.7, 0] }); }
function shrooms(k, stem, cap) { for (const [x, z, h] of [[-.1, .05, 1], [.1, .04, .9], [0, -.09, 1.1]]) k.cyl(.035, .045, .1 * h, stem, [x, .05 * h, z], { seg: 8 }).ball(.095 * h, cap, [x, .11 * h, z], { s: [1, .62, 1] }); }
function trout(k, c, mark) { k.ball(.15, c, [-.03, .07, 0], { s: [1.6, .48, .72] }).add(new T.ConeGeometry(.1, .15, 4), c, [.25, .07, 0], { r: [0, 0, 1.57], s: [1, 1, .4], same: true }).ball(.018, C.black, [-.2, .11, .05], { seg: 6 }); for (let i = 0; i < 4; i++) k.box(.02, .012, .11, mark, [-.12 + i * .075, .142 - Math.abs(i - 1.3) * .006, 0], { r: [0, .3, 0] }); }
export const RAWTINT = { beef: [.88, .48, .45], chicken: [.96, .76, .7], bacon: [.94, .7, .62], potato: [.96, .9, .68], batter: [.97, .92, .78], egg: [.96, .96, .9], milk: [.95, .96, .97], asada: [.72, .25, .26], quesa: [.97, .89, .68], chips: [.97, .92, .76], fish: [.97, .86, .8], corn: [1, .84, .3], pasta: [.98, .9, .62], sauce: [.9, .35, .25], pizza: [.97, .91, .78], bread: [.95, .86, .68], meatball: [.85, .48, .44], pancetta: [.92, .62, .58], lasagna: [.97, .91, .75], venison: [.6, .2, .22], shroom: [.92, .84, .72], spud: [.86, .62, .46], trout: [.66, .72, .66], chili: [.72, .3, .26], duck: [.95, .75, .68], hsteak: [.78, .28, .3], hshrimp: [.78, .82, .84], frice: [.98, .96, .9], veg: [.86, .92, .7], rice: [.93, .88, .78], ebi: [.95, .86, .76], gyoza: [.98, .94, .84], yaki: [.94, .7, .64], cornbread: [.98, .88, .55], elk: [.6, .2, .22] };
function bacon(k, a, b) { for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { k.box(.085, .025, .06, b, [-.17 + i * .085, .035 + (i % 2) * .028, -.09 + j * .17], { r: [0, 0, (i % 2 ? 1 : -1) * .35], same: i > 0 }); k.box(.085, .027, .025, a, [-.17 + i * .085, .037 + (i % 2) * .028, -.09 + j * .17], { r: [0, 0, (i % 2 ? 1 : -1) * .35], same: i > 0 }); } }
function drum(k, c) { for (const s of [-1, 1]) k.ball(.12, c, [s * .08, .1, s * .05], { s: [1.15, .85, .9], r: [0, s * .7, 0] }).cyl(.025, .025, .16, C.white, [s * .22, .1, -s * .02 + .02], { r: [0, 0, 1.57], seg: 8 }).ball(.035, C.white, [s * .3, .1, -s * .02 + .02]); }
export function foodKey(it, cooking) { const f = FOOD[it.k]; if (it.burnt) return it.k + '!'; if (cooking && FOODS[it.k + '_pot']) return it.k + '_pot'; if (it.s >= f.steps.length || cooking) return it.k; if (it.s > 0 && FOODS[it.k + '_cut']) return it.k + '_cut'; return FOODS[it.k + '_raw'] ? it.k + '_raw' : it.k; }
export function foodGeo(key) {
  if (cache[key]) return cache[key]; const burnt = key.endsWith('!'), k = new Kit(.01); FOODS[burnt ? key.slice(0, -1) : key](k); const g = k.geo();
  if (burnt) { const c = g.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * .12 + .1, c.getY(i) * .1 + .08, c.getZ(i) * .1 + .09); }
  return cache[key] = g;
}
export const food = key => new T.Mesh(foodGeo(key), material());
export const plateGeo = () => cache.plate ||= new Kit(.006).cyl(.33, .22, .05, C.white, [0, .03, 0], { seg: 26 }).cyl(.31, .31, .012, C.teal, [0, .056, 0], { seg: 26 }).cyl(.27, .27, .016, C.white, [0, .058, 0], { seg: 26 }).geo();
export const stackGeo = () => cache.stack ||= new Kit(.004).cyl(.33, .27, .055, C.white, [0, .03, 0], { seg: 26 }).geo();
export function plated(parts) {
  const g = new T.Group(); g.add(new T.Mesh(plateGeo(), material())); const put = (key, x, y, z, s = 1, ry = 0) => { const m = food(key); m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.y = ry; g.add(m); };
  const whole = { 'rice,salmon': 1, 'nori,rice,tuna': 2 }[[...parts].sort().join()];
  if (whole) { // the two sushi plates are drawn finished, not as a pile
    const k = new Kit(.005);
    if (whole === 1) for (const s of [-1, 1]) k.cap(.075, .13, 0xfdfaf0, [s * .11, .12, 0], { r: [1.57, 0, 0] }).box(.15, .045, .3, 0xf6875a, [s * .11, .205, 0], { r: [0, 0, s * .06] }).box(.13, .01, .02, 0xfcd3bd, [s * .11, .23, .06], { r: [0, .4, 0], same: true }).box(.13, .01, .02, 0xfcd3bd, [s * .11, .23, -.04], { r: [0, .4, 0], same: true });
    else for (const [x, z] of [[-.11, -.09], [.1, -.1], [-.1, .11], [.12, .1]]) k.cyl(.095, .095, .13, 0x26402f, [x, .125, z], { seg: 16 }).cyl(.08, .08, .012, 0xfdfaf0, [x, .192, z], { seg: 16 }).cyl(.038, .038, .014, 0xb3273a, [x, .196, z], { seg: 10 });
    g.add(k.mesh()); return g;
  }
  const stack = parts.includes('bun'), under = parts.find(p => ['tortilla', 'pasta', 'pizza'].includes(p)), rest = under ? [] : parts.filter(p => !stack || !['bun', 'beef', 'lettuce', 'egg', 'elk', 'shroom'].includes(p));
  if (under) { // things that go on top of other things
    put(under, 0, .06, 0, under === 'pizza' ? 1.12 : 1.2); const top = parts.filter(p => p !== under), y = { tortilla: .09, pasta: .245, pizza: .13 }[under];
    top.forEach((k, i) => { const a = i / top.length * 6.283 + .4, q = top.length > 1 ? .085 : 0; put(k, Math.cos(a) * q, y + i * .035, Math.sin(a) * q, under === 'pizza' ? .8 : .74, i); });
  }
  if (stack) {
    let y = .06; const b = new T.Mesh(cache.bunB ||= new Kit(.006).cyl(.2, .19, .07, C.bunL, [0, .035, 0]).geo(), material()); b.position.y = y; g.add(b); y += .07;
    for (const k of ['lettuce', 'beef', 'elk', 'shroom', 'egg']) if (parts.includes(k)) { put(k, 0, y - .01, 0, k === 'lettuce' ? 1.25 : 1.04); y += k === 'egg' ? .05 : .085; }
    if (parts.length > 1) { const t = new T.Mesh(cache.bunT ||= new Kit(.006).ball(.21, C.bun, [0, 0, 0], { s: [1, .62, 1] }).ball(.018, C.cream, [.05, .125, .04]).ball(.018, C.cream, [-.06, .12, .05]).ball(.018, C.cream, [0, .13, -.06]).geo(), material()); t.position.y = y + .035; g.add(t); }
  }
  rest.forEach((k, i) => { const n = rest.length, a = i / n * 6.283 + .5, r = n > 1 ? .13 : 0; put(k, Math.cos(a) * r, .06, Math.sin(a) * r, n > 2 ? .68 : n > 1 ? .8 : 1.08, i); });
  return g;
}
export function itemMesh(it, cooking) { return it.k === 'plate' ? plated(it.parts.map(p => p.k)) : food(foodKey(it, cooking)); }
export const itemSig = (it, cooking) => !it ? '' : it.k === 'plate' ? 'P' + it.parts.map(p => p.k).join() : foodKey(it, cooking);

// ---------- stations ----------
const TOP = .8;
function base(k, front = TH.front) { k.box(1, .7, 1, front, [0, .35, 0]).box(1.004, .07, 1.004, TH.stripe, [0, .2, 0]).box(1.03, .1, 1.03, C.steel, [0, .75, 0]); return k; }
export function station(type, f) {
  const g = new T.Group(), k = new Kit();
  if (type === 'trash') { k.cyl(.36, .3, .78, C.teal, [0, .39, 0]).cyl(.4, .4, .09, C.steelD, [0, .78, 0]).cyl(.3, .3, .02, C.black, [0, .83, 0]).box(.2, .2, .02, C.white, [0, .45, .33], { r: [-.08, 0, 0] }).ball(.1, C.spudIn, [.08, .84, -.05]).box(.2, .02, .1, C.leafD, [-.1, .85, .08], { r: [.3, .5, 0] }); }
  else base(k, type === 'pass' ? TH.pass : type === 'oven' ? C.brick : ['grill', 'fryer', 'stove', 'pot', 'spit', 'volcano'].includes(type) ? C.steelD : TH.front);
  if (type === 'grill') { k.box(.88, .05, .82, C.dark, [0, .81, .03]).box(.9, .16, .06, C.steelD, [0, .88, -.44]); for (const x of [-.25, 0, .25]) k.cyl(.055, .055, .06, C.black, [x, .52, .52], { r: [1.57, 0, 0], seg: 10 }); k.box(.5, .02, .08, C.steel, [.0, .845, .36]); }
  if (type === 'fryer') { k.box(.86, .12, .84, C.steel, [0, .84, 0]).box(.68, .02, .62, C.oil, [0, .905, .03], { glow: false }).box(.9, .3, .1, C.steelD, [0, .95, -.44]).cyl(.05, .05, .06, C.red, [.28, .52, .52], { r: [1.57, 0, 0], seg: 10 }).box(.1, .1, .03, C.black, [-.2, .52, .51]); for (const s of [-1, 1]) k.box(.04, .1, .62, C.steelD, [s * .3, .93, .03]); k.box(.6, .1, .04, C.steelD, [0, .93, .33]).box(.06, .05, .34, C.black, [0, .99, .5]); }
  if (type === 'stove') { k.box(.84, .03, .78, C.dark, [0, .81, 0]).tor(.27, .025, C.black, [0, .84, .02], { r: [1.57, 0, 0] }).cyl(.31, .27, .07, 0x4b525c, [0, .875, .02], { seg: 22 }).cyl(.27, .27, .01, 0x33383f, [0, .912, .02], { seg: 22 }).box(.07, .04, .3, C.black, [.12, .9, .44], { r: [0, .35, 0] }); for (const x of [-.25, .25]) k.cyl(.055, .055, .06, C.red, [x, .52, .52], { r: [1.57, 0, 0], seg: 10 }); }
  if (type === 'pot') { k.box(.84, .03, .78, C.dark, [0, .81, 0]).cyl(.37, .35, .36, C.steel, [0, 1.0, 0], { seg: 24 }).tor(.365, .022, C.steelD, [0, 1.18, 0], { r: [1.57, 0, 0] }).cyl(.33, .33, .02, 0xb9dbe0, [0, 1.186, 0], { seg: 24 }); for (const s of [-1, 1]) k.box(.09, .04, .14, C.black, [s * .41, 1.09, 0]); k.cyl(.055, .055, .06, C.red, [0, .52, .52], { r: [1.57, 0, 0], seg: 10 }); }
  if (type === 'oven') { k.box(.96, .04, .94, C.brickD, [0, .81, 0]).box(.72, .02, .78, 0x3a2c2c, [0, .835, .06]); for (const s of [-1, 1]) k.box(.14, .2, .92, C.brick, [s * .42, .92, 0]); k.box(.98, .26, .14, C.brick, [0, .95, -.42]).box(.98, .07, .26, C.brickD, [0, 1.1, -.36]); for (let i = 0; i < 5; i++) k.ball(.06, i % 2 ? C.flame : C.flameL, [-.26 + i * .13, .87, -.28], { s: [1, .7, .7], glow: true, seg: 8 }); }
  if (type === 'volcano') { k.box(.92, .05, .88, C.dark, [0, .81, 0]); [[.36, .11], [.285, .11], [.21, .11], [.135, .1]].forEach(([R, h], i) => k.cyl(R * .88, R, h, i % 2 ? 0xf1dfae : 0xfdf7e6, [0, .89 + i * .108, .02], { seg: 18 })); k.cyl(.07, .07, .01, 0xe8772e, [0, 1.266, .02], { seg: 10 }); }
  if (type === 'spit') { k.box(.86, .05, .8, C.steel, [0, .82, 0]).box(.56, .56, .07, C.steelD, [0, 1.11, -.38]); for (let i = 0; i < 2; i++) k.box(.44, .09, .03, C.flame, [0, 1.0 + i * .22, -.33], { glow: true }); k.cyl(.02, .02, .7, C.steelD, [0, 1.15, .02], { seg: 6 }).cyl(.3, .3, .02, 0xc9713a, [0, .85, .02]); }
  if (type === 'board') k.box(.8, .07, .66, C.wood, [0, .835, .02], { r: [0, .05, 0] }).box(.34, .02, .1, C.steel, [.12, .885, -.22], { r: [0, .3, 0] }).box(.2, .045, .06, C.black, [-.15, .89, -.14], { r: [0, .3, 0] });
  if (type === 'counter') k.box(.36, .03, .26, C.tealL, [.24, .815, -.28], { r: [0, .15, 0] }).box(.36, .012, .04, C.white, [.24, .836, -.28], { r: [0, .15, 0] });
  if (type === 'sink') k.box(.9, .06, .84, C.steel, [0, .82, 0]).box(.7, .02, .56, C.water, [0, .855, .08]).cyl(.04, .04, .34, C.steelD, [0, .98, -.36], { seg: 8 }).box(.07, .07, .34, C.steelD, [0, 1.14, -.22]).ball(.05, C.white, [.2, .87, .1]).ball(.07, C.white, [.12, .87, .18]).ball(.05, C.white, [-.22, .87, .24]);
  if (type === 'plates') k.box(.86, .03, .8, C.woodD, [0, .815, 0]);
  if (type === 'pass') { k.box(1.0, .05, .9, C.white, [0, .82, 0]).cyl(.09, .11, .04, C.butter, [.34, .86, .26], { seg: 12 }).ball(.09, C.butter, [.34, .88, .26], { s: [1, .8, 1] }).ball(.025, C.black, [.34, .97, .26]); }
  if (type === 'blender') { k.box(.44, .07, .5, C.tealL, [0, .83, 0]).box(.24, .7, .16, C.tealL, [0, 1.15, -.17]).box(.36, .2, .42, C.tealL, [0, 1.46, -.04]).cyl(.025, .025, .32, C.steelD, [0, 1.24, .08], { seg: 6 }).cyl(.06, .06, .03, C.red, [0, 1.46, .18], { r: [1.57, 0, 0] }); }
  if (type === 'bin') {
    const f2 = FOOD[f], h = .16; k.box(.86, .02, .8, f2.cold ? C.water : C.woodD, [0, .815, 0]); const col = f2.cold ? C.steelD : C.wood;
    for (const s of [-1, 1]) { k.box(.05, h, .84, col, [s * .42, .87, 0]); k.box(.88, h, .05, col, [0, .87, s * .4]); }
    g.add(k.mesh()); const spots = f === 'milk' || f === 'batter' ? [[-.2, -.12], [.2, -.14], [0, .16]] : f === 'lettuce' ? [[-.2, -.12], [.2, -.1], [0, .18]] : [[-.2, -.18], [.18, -.2], [-.18, .16], [.2, .14], [0, 0]];
    spots.forEach(([x, z], i) => { const m = food(FOODS[f + '_raw'] ? f + '_raw' : f); m.position.set(x, .82 + (i === 4 ? .13 : 0), z); m.rotation.y = i * 1.9; m.scale.setScalar(.98); g.add(m); });
    if (f2.cold) { const fly = new Kit(); for (let i = 0; i < 9; i++) fly.ball(.028, C.black, [rnd(i, 1, 2) * .8, 1.05 + rnd(i, 2, 2) * .3, rnd(i, 3, 2) * .7], { seg: 6, seg2: 4 }); const m = fly.mesh(); m.visible = false; g.add(m); g.userData.flies = m; }
    return g;
  }
  g.add(k.mesh());
  if (type === 'volcano') { const f = new T.Group(); for (let i = 0; i < 5; i++) { const q = new Kit(.015), h = .85 + (i % 3) * .35; q.add(new T.ConeGeometry(.2, h, 7), i % 2 ? C.flame : C.flameL, [0, h / 2, 0], { glow: true }); const m = q.mesh(); m.position.set(rnd(i, 1, 5) * .2, 1.22, .02 + rnd(i, 2, 5) * .18); f.add(m); } f.visible = false; g.add(f); g.userData.show = f; }
  if (type === 'spit') { const m = new T.Group(); for (let i = 0; i < 5; i++) { const q = new Kit(.01), R = .13 + i * .028; q.cyl(R + .025, R, .115, i % 2 ? 0xd85f27 : 0xb9441d, [0, 0, 0], { seg: 14 }); const d = q.mesh(); d.position.y = .93 + i * .11; m.add(d); } const pn = new Kit(.01); pn.ball(.13, C.butter, [0, 0, 0], { s: [1, .85, 1] }).box(.04, .12, .04, C.leafD, [0, .15, 0]); const pm = pn.mesh(); pm.position.y = 1.53; m.add(pm); m.position.set(0, .2, .02); m.scale.y = .76; g.add(m); g.userData.meat = m; }
  if (['grill', 'fryer', 'board', 'blender', 'sink', 'stove', 'oven', 'pot'].includes(type)) { const q = new Kit(.03); for (let i = 0; i < 7; i++) q.ball(.09 + rnd(i, 9, 2) * .06, i % 2 ? 0x6b5a2e : 0x54471f, [rnd(i, 1, 4) * .8, type === 'fryer' ? .92 : type === 'pot' ? .83 : .85, rnd(i, 2, 5) * .7 + (type === 'pot' ? .12 : 0)], { s: [1.3, .12, 1], seg: 8 }); const m = q.mesh(); m.visible = false; g.add(m); g.userData.grime = m; }
  if (type === 'plates' || type === 'sink') g.userData.stack = [];
  return g;
}
export const itemY = type => ({ grill: .84, fryer: .9, board: .87, blender: .84, counter: .81, stove: .915, pot: 1.195, oven: .845 }[type] ?? TOP);
export function flames() { const g = new T.Group(); for (let i = 0; i < 6; i++) { const k = new Kit(.02), h = .75 + (i % 3) * .28; k.add(new T.ConeGeometry(.21, h, 7), i % 2 ? C.flame : C.flameL, [0, h / 2, 0], { glow: true }); const m = k.mesh(); m.position.set(rnd(i, 1, 1) * .7, .8, rnd(i, 2, 1) * .6); g.add(m); } return g; }

export function room(signTex, blobs, id = 'diner') {
  const g = new T.Group(), f = new Kit(0), t = THEMES[id];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) {
    if (id === 'lodge') for (const s of [0, 1, 2]) f.box(1, .1, .332, [t.floor[0], t.floor[1], 0xc9995f][(i * 2 + j * 3 + s) % 3], [i - 2.5, -.05, j - 3.333 + s * .333]);
    else f.box(1, .1, 1, t.floor[(i + j + 1) % 2], [i - 2.5, -.05, j - 3]);
  }
  g.add(f.mesh({ floor: true, blobs, id: 3 }));
  const w = new Kit(.01), z = -3.62; // back wall, with the pass window over slot b2
  if (id === 'lodge') { for (let i = 0; i < 8; i++) { const y = .13 + i * .26, gap = y > .82 && y < 1.6, c = i % 2 ? C.log : 0xa87242; if (gap) k2(w, -2.03, 2.05, y, z, c), k2(w, 1.55, 3.02, y, z, c); else k2(w, 0, 6.14, y, z, c); } }
  else w.box(2.05, 2.0, .16, t.wall, [-2.03, 1, z]).box(3.02, 2.0, .16, t.wall, [1.55, 1, z]).box(1.06, .82, .16, t.wall, [-.5, .41, z]).box(1.06, .42, .16, t.wall, [-.5, 1.79, z]);
  if (id === 'hibachi') for (const [x0, x1] of [[-3.0, -1.05], [.1, 3.0]]) { for (let x = x0; x <= x1 + .01; x += (x1 - x0) / Math.round((x1 - x0) / .48)) w.box(.035, .78, .19, t.trim, [x, 1.6, z]); w.box(x1 - x0, .035, .19, t.trim, [(x0 + x1) / 2, 1.58, z]); }
  w.box(6.2, .12, .24, t.trim, [0, 2.04, z]); if (id !== 'lodge') for (const [x, l] of [[-2.03, 2.05], [1.55, 3.02]]) w.box(l, .09, .18, t.trim, [x, 1.16, z]);
  for (const s of [-1, 1]) w.box(.09, .86, .24, t.post, [-.5 + s * .53, 1.21, z]); w.box(1.16, .09, .24, t.post, [-.5, 1.62, z]);
  for (let i = 0; i < 2; i++) w.cyl(.02, .02, .2, C.black, [-.75 + i * .5, 1.5, z + .25], { seg: 6 }).cyl(.05, .13, .12, C.butter, [-.75 + i * .5, 1.36, z + .25], { seg: 10 });
  g.add(w.mesh({ id: 11 }));
  const d = new Kit(.006), x = -1.55, zz = z + .14; // something on the wall to remember the place by
  if (id === 'diner') d.cyl(.24, .24, .06, C.red, [x, 1.62, zz], { r: [1.57, 0, 0] }).cyl(.2, .2, .07, C.white, [x, 1.62, zz + .01], { r: [1.57, 0, 0] }).box(.025, .15, .02, C.black, [x, 1.68, zz + .06]).box(.11, .025, .02, C.black, [x + .05, 1.62, zz + .06]);
  if (id === 'taqueria') { const cs = [C.magenta, C.marigold, C.white, 0x4fa03a, 0x7d5ba6, C.orange]; for (let i = 0; i < 15; i++) d.box(.32, .24, .02, cs[i % 6], [-2.87 + i * .41, 1.87 - (i % 2) * .02, z + .2]).box(.12, .06, .025, [C.white, C.magenta, C.orange, C.butter, C.white, C.butter][i % 6], [-2.87 + i * .41, 1.88 - (i % 2) * .02, z + .205]); d.cyl(.1, .08, .14, C.orange, [x, 1.3, zz + .06]).cap(.07, .16, 0x4fa03a, [x, 1.46, zz + .06]).cap(.035, .06, 0x4fa03a, [x + .11, 1.48, zz + .06]).cap(.035, .06, 0x4fa03a, [x - .11, 1.44, zz + .06]); }
  if (id === 'italian') { d.box(.95, .05, .2, C.logD, [x, 1.34, zz + .06]); [0x2c5a34, 0x6b1f2c, 0x2c5a34, 0xb7862b].forEach((c, i) => d.cyl(.07, .075, .26, c, [x - .33 + i * .19, 1.49, zz + .06]).cyl(.025, .03, .13, c, [x - .33 + i * .19, 1.68, zz + .06], { same: true }).box(.09, .09, .02, C.cream, [x - .33 + i * .19, 1.48, zz + .14])); for (let i = 0; i < 4; i++) d.ball(.055, C.white, [x + .4, 1.44 + i * .1, zz + .08], { s: [1, .85, 1] }); }
  if (id === 'hibachi') { for (const lx of [.45, 1.15, 1.85, 2.55]) d.cyl(.012, .012, .1, C.black, [lx, 1.96, z + .26], { seg: 6 }).cyl(.05, .05, .03, C.black, [lx, 1.91, z + .26]).ball(.115, 0xe0402f, [lx, 1.8, z + .26], { s: [1, .95, 1] }).cyl(.05, .05, .03, C.black, [lx, 1.69, z + .26]);
    d.box(.62, .05, .2, t.trim, [x, 1.33, zz + .06]).ball(.14, C.white, [x, 1.47, zz + .07], { s: [1, 1.05, .85] }).ball(.115, C.white, [x, 1.68, zz + .08]).cyl(.11, .12, .035, 0xe0402f, [x, 1.58, zz + .07]).ball(.03, C.butter, [x, 1.56, zz + .19]).cap(.035, .1, C.white, [x + .14, 1.66, zz + .09]); for (const s of [-1, 1]) d.add(new T.ConeGeometry(.045, .08, 4), C.white, [x + s * .065, 1.79, zz + .08]).ball(.014, C.black, [x + s * .042, 1.69, zz + .185], { seg: 6 }); }
  if (id === 'lodge') { d.ball(.17, C.logD, [x, 1.42, zz], { s: [1, 1.25, .35] }); for (const s of [-1, 1]) { d.cap(.026, .2, C.cream, [x + s * .12, 1.6, zz + .08], { r: [0, 0, -s * .9] }).cap(.024, .22, C.cream, [x + s * .27, 1.77, zz + .1], { r: [0, 0, -s * .1] }).cap(.018, .1, C.cream, [x + s * .2, 1.75, zz + .1], { r: [0, 0, s * .1] }).cap(.018, .1, C.cream, [x + s * .35, 1.74, zz + .1], { r: [0, 0, -s * .7] }); } }
  g.add(d.mesh({ id: 17 }));
  const s = new T.PlaneGeometry(2.86, .5), sk = new Kit(0); sk.add(s, 0xffffff, [1.58, id === 'taqueria' ? 1.44 : id === 'hibachi' ? 1.37 : 1.6, z + .15]); g.add(sk.mesh({ map: signTex, id: 23 }));
  const b = new Kit(.006); b.box(.5, .62, .1, C.gray, [-2.5, 1.5, z + .12]).box(.38, .5, .03, C.steel, [-2.5, 1.5, z + .18]); g.add(b.mesh({ id: 31 }));
  const lv = new Kit(.004); lv.box(.09, .24, .07, C.red, [0, .1, 0]).cyl(.05, .05, .05, C.black, [0, 0, 0], { r: [1.57, 0, 0], seg: 8 }); const lever = lv.mesh({ id: 37 }); lever.position.set(-2.5, 1.48, z + .24); g.add(lever);
  return { g, lever };
}
const k2 = (w, x, l, y, z, c) => w.cyl(.135, .135, l, c, [x, y, z], { r: [0, 0, 1.57], seg: 10 });

// ---------- people ----------
const LOOK = {
  dot: { skin: C.skin1, h: .92, w: 1.16, shirt: C.teal, apron: C.white, hat: 'paper', hair: C.gray, bun: true, glasses: C.red, legs: C.cream, shoe: C.white },
  gus: { skin: C.skin2, h: 1.12, w: .9, shirt: C.white, apron: C.white, hat: 'bandana', hatC: C.red, hair: C.black, stache: C.black, legs: C.black, shoe: C.black },
  marisol: { skin: C.skin2, h: .98, w: 1, shirt: C.white, apron: C.navy, hat: 'sailor', hair: C.black, bun: true, legs: C.navy, shoe: C.white, stripes: C.navy },
  brayden: { skin: C.skin1, h: 1.06, w: .88, shirt: 0xc9b6ea, apron: C.pink, hat: 'swoosh', hatC: 0xf3d27a, hair: 0xf3d27a, legs: 0xe9e4d6, shoe: C.white, glasses: C.magenta },
  terrence: { skin: C.skin1, h: 1.02, w: 1.06, shirt: 0x7cc06a, apron: 0, notie: true, hat: 'visor', hatC: C.white, hair: C.woodD, legs: 0xd8c08a, shoe: C.white },
  colette: { skin: C.skin3, h: 1.1, w: .88, shirt: C.white, apron: C.black, hat: 'toque', hair: C.black, legs: C.black, shoe: C.black, buttons: true },
  denny: { skin: C.skin1, h: 1.06, w: .82, shirt: C.blue, apron: C.butter, hat: 'net', hair: C.woodD, legs: C.navy, shoe: C.black, gloves: C.butter },
  ricky: { skin: C.skin2, h: .98, w: .98, shirt: C.white, apron: C.purple, hat: 'cap', hatC: C.purple, hair: C.black, legs: C.navy, shoe: C.red },
  lou: { skin: C.skin3, h: 1.04, w: 1.24, shirt: C.mustard, apron: C.dark, hair: 0, stache: C.gray, legs: C.black, shoe: C.black },
  bev: { skin: C.skin1, h: 1, w: .95, shirt: C.pink, apron: C.white, hat: 'hive', hatC: C.orange, hair: C.orange, legs: C.cream, shoe: C.white, glasses: C.teal },
  inspector: { skin: C.skin1, h: 1.08, w: .95, shirt: 0x8d93a3, apron: 0, hat: 'fedora', hatC: 0x6d7284, hair: C.woodD, stache: C.woodD, legs: 0x6d7284, shoe: C.black, clip: true },
};
export function person(id) {
  const L = LOOK[id], g = new T.Group(), body = new T.Group(); g.add(body); const y0 = .3 * L.h;
  const t = new Kit(.006); t.add(new T.CylinderGeometry(.17 * L.w, .23 * L.w, .42 * L.h, 14), L.shirt, [0, y0 + .22 * L.h, 0]);
  if (L.apron) t.box(.32 * L.w, .3 * L.h, .04, L.apron, [0, y0 + .15 * L.h, .205 * L.w], { r: [-.1, 0, 0] }).cyl(.215 * L.w, .222 * L.w, .035, L.apron, [0, y0 + .25 * L.h, 0]);
  if (L.stripes) for (let i = 0; i < 3; i++) t.cyl(.196 * L.w + i * .008, .2 * L.w + i * .008, .03, L.stripes, [0, y0 + (.37 - i * .06) * L.h, 0]);
  if (L.buttons) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) t.ball(.02, C.black, [s * .055, y0 + (.33 + i * .06) * L.h, .178 * L.w], { seg: 6 });
  if (L.notie) t.box(.16, .05, .06, C.white, [0, y0 + .41 * L.h, .13 * L.w]);
  if (!L.apron && !L.notie) t.box(.05, .26, .03, C.red, [0, y0 + .26 * L.h, .19 * L.w]);
  body.add(t.mesh());
  const hd = new Kit(.006), H = new T.Group(); H.position.y = y0 + .44 * L.h; const R = .215;
  hd.ball(R, L.skin, [0, R * .9, 0], { s: [1, 1.02, .96], seg: 18, seg2: 14 }).ball(.045, L.skin, [0, R * .8, R * .98]);
  for (const s of [-1, 1]) { hd.ball(.03, C.black, [s * .078, R * 1.05, R * .87], { s: [1, 1.35, .6], seg: 8, seg2: 6 }); if (L.glasses) hd.tor(.062, .014, L.glasses, [s * .08, R * 1.05, R * .92]); }
  if (L.stache) for (const s of [-1, 1]) hd.ball(.065, L.stache, [s * .055, R * .56, R * .9], { s: [1.15, .5, .6], r: [0, 0, -s * .35] });
  if (L.hair && L.hat !== 'hive') hd.ball(R * 1.06, L.hair, [0, R * 1.02, -.04], { s: [1.02, .95, .95] });
  if (L.bun) hd.ball(.1, L.hair, [0, R * 1.75, -.14]);
  if (L.hat === 'paper') hd.box(.3, .13, .16, C.white, [0, R * 2.02, .03], { r: [.1, 0, 0] }).box(.305, .04, .165, C.red, [0, R * 1.86, .03], { r: [.1, 0, 0] });
  if (L.hat === 'bandana') hd.ball(R * 1.1, L.hatC, [0, R * 1.3, -.01], { s: [1, .72, 1] }).ball(.06, L.hatC, [.05, R * 1.1, -.25]).box(.05, .16, .03, L.hatC, [.1, R * .75, -.25], { r: [0, 0, .4] });
  if (L.hat === 'sailor') hd.cyl(.2, .17, .09, C.white, [0, R * 1.95, 0]).cyl(.13, .17, .08, C.white, [0, R * 2.25, 0]).cyl(.175, .175, .03, C.navy, [0, R * 1.76, 0]);
  if (L.hat === 'swoosh') hd.ball(.15, L.hatC, [.05, R * 1.95, .08], { s: [1.3, .7, 1], r: [0, 0, .35] }).ball(.1, L.hatC, [.17, R * 2.1, .1], { s: [1.1, .7, .9], r: [0, 0, .6] });
  if (L.hat === 'visor') hd.tor(R * 1.04, .03, L.hatC, [0, R * 1.42, 0], { r: [1.57, 0, 0] }).box(.28, .03, .18, L.hatC, [0, R * 1.42, .26], { r: [.12, 0, 0] });
  if (L.hat === 'toque') hd.cyl(.17, .165, .17, C.white, [0, R * 2.05, 0]).ball(.22, C.white, [0, R * 2.75, 0], { s: [1, .62, 1] });
  if (L.hat === 'net') hd.ball(R * 1.1, C.steelD, [0, R * 1.25, -.02], { s: [1, .8, 1] });
  if (L.hat === 'cap') hd.ball(R * 1.08, L.hatC, [0, R * 1.3, 0], { s: [1, .75, 1] }).box(.24, .035, .16, L.hatC, [0, R * 1.35, -.27]);
  if (L.hat === 'hive') hd.ball(R * 1.1, L.hatC, [0, R * 1.15, -.05], { s: [1, .95, .95] }).ball(R * .9, L.hatC, [0, R * 1.95, -.05]).ball(R * .62, L.hatC, [0, R * 2.6, -.05]);
  if (L.hat === 'fedora') hd.cyl(.32, .32, .03, L.hatC, [0, R * 1.62, 0]).cyl(.17, .2, .17, L.hatC, [0, R * 2.05, 0]).cyl(.205, .205, .04, C.black, [0, R * 1.76, 0]);
  H.add(hd.mesh()); body.add(H);
  const arms = [], legs = [];
  for (const s of [-1, 1]) {
    const a = new T.Group(), ak = new Kit(.004); ak.cap(.052, .14, L.shirt, [0, -.09, 0]).cap(.044, .1, L.gloves || L.skin, [0, -.22, 0]).ball(.058, L.gloves || L.skin, [0, -.31, 0]);
    if (L.clip && s > 0) ak.box(.24, .3, .02, C.woodD, [-.02, -.34, .08], { r: [-1.2, 0, 0] }).box(.2, .25, .022, C.white, [-.02, -.33, .085], { r: [-1.2, 0, 0] });
    a.add(ak.mesh()); a.position.set(s * .2 * L.w, y0 + .37 * L.h, .02); a.rotation.z = s * .22; body.add(a); arms.push(a);
    const l = new T.Group(), lk = new Kit(.004); lk.cap(.062, .1 * L.h, L.legs, [0, -.09 * L.h, 0]).ball(.085, L.shoe, [0, -.24 * L.h, .035], { s: [.85, .6, 1.35] }); l.add(lk.mesh()); l.position.set(s * .1 * L.w, y0, 0); g.add(l); legs.push(l);
  }
  const hold = new T.Group(); hold.position.set(0, y0 + .22 * L.h, .4); body.add(hold); const hold2 = new T.Group(); hold2.position.set(0, y0 + .22 * L.h, .36); body.add(hold2);
  Object.assign(g.userData, { body, head: H, arms, legs, hold, hold2, L, walk: 0 }); g.scale.setScalar(1.38);
  return g;
}
