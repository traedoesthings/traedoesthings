// Everything a designer would want to change lives here: food, menu, cards, chefs, tuning, jokes.

export const TILE_COLS = 6, TILE_ROWS = 7; // counters run around the edge, floor is the 4x5 middle

// steps = stations the ingredient visits before it can go on a plate.
// ready / perfect stretch or shrink those windows, yield = portions from one cook, glass = served without a plate
export const FOOD = {
  // diner
  bun:     { name: 'Bun',      steps: [], cold: false },
  beef:    { name: 'Patty',    steps: ['grill'], cook: 8.5, cold: true },
  lettuce: { name: 'Lettuce',  steps: ['board'], cold: true },
  potato:  { name: 'Fries',    steps: ['board', 'fryer'], cook: 7.5, raw: 'Potato' },
  egg:     { name: 'Egg',      steps: ['grill'], cook: 5.5, cold: true },
  batter:  { name: 'Pancakes', steps: ['grill'], cook: 6.5, raw: 'Batter' },
  bacon:   { name: 'Bacon',    steps: ['grill'], cook: 6.5, cold: true },
  chicken: { name: 'Chicken',  steps: ['fryer'], cook: 9, cold: true },
  milk:    { name: 'Shake',    steps: ['blender'], cook: 5, cold: true, raw: 'Milk', glass: true },
  // taqueria
  tortilla:{ name: 'Tortilla', steps: [] },
  asada:   { name: 'Asada',    steps: ['grill'], cook: 8, cold: true, raw: 'Steak', yield: 2, ready: 2 },
  cilantro:{ name: 'Cilantro', steps: ['board'], cold: true },
  quesa:   { name: 'Quesadilla', steps: ['grill'], cook: 5.5 },
  chips:   { name: 'Chips',    steps: ['fryer'], cook: 6, raw: 'Masa', yield: 2, ready: 2 },
  salsa:   { name: 'Salsa',    steps: [], cold: true },
  pastor:  { name: 'Pastor',   steps: [], from: 'spit' },
  pina:    { name: 'Pineapple', steps: [], cold: true },
  fish:    { name: 'Fish',     steps: ['fryer'], cook: 7, cold: true },
  corn:    { name: 'Corn',     steps: ['grill'], cook: 7 },
  queso:   { name: 'Queso',    steps: [], cold: true },
  guac:    { name: 'Guac',     steps: ['board'], raw: 'Avocado' },
  horchata:{ name: 'Horchata', steps: [], cold: true, glass: true },
  // italian
  pasta:   { name: 'Pasta',    steps: ['pot'], cook: 7.5, yield: 2, ready: 2 },
  sauce:   { name: 'Marinara', steps: ['stove'], cook: 7, cold: true, raw: 'Tomato', yield: 2, ready: 2 },
  pizza:   { name: 'Pizza',    steps: ['board', 'oven'], cook: 9, raw: 'Dough', cut: 'Pizza' },
  basil:   { name: 'Basil',    steps: [], cold: true },
  bread:   { name: 'Garlic bread', steps: ['oven'], cook: 5.5, raw: 'Bread' },
  meatball:{ name: 'Meatballs', steps: ['stove'], cook: 8, cold: true },
  pancetta:{ name: 'Pancetta', steps: ['stove'], cook: 6, cold: true },
  yolk:    { name: 'Yolk',     steps: [], cold: true },
  prosc:   { name: 'Prosciutto', steps: [], cold: true },
  mozz:    { name: 'Mozzarella', steps: ['board'], cold: true },
  lasagna: { name: 'Lasagna',  steps: ['oven'], cook: 13, cold: true, yield: 3, ready: 2.4 },
  tira:    { name: 'Tiramisu', steps: [], cold: true },
  // lodge
  venison: { name: 'Venison',  steps: ['grill'], cook: 9, cold: true, ready: .7, perfect: .7 },
  shroom:  { name: 'Mushrooms', steps: ['grill'], cook: 5, yield: 2, ready: 2 },
  spud:    { name: 'Potatoes', steps: ['oven'], cook: 8, yield: 2, ready: 2 },
  trout:   { name: 'Trout',    steps: ['grill'], cook: 5, cold: true, ready: .8 },
  lemon:   { name: 'Lemon',    steps: ['board'] },
  chili:   { name: 'Chili',    steps: ['pot'], cook: 13, cold: true, raw: 'Chili meat', yield: 4, ready: 3.5, perfect: 3.5 },
  duck:    { name: 'Duck',     steps: ['grill'], cook: 11.5, cold: true, ready: .7, perfect: .7 },
  cherry:  { name: 'Cherry sauce', steps: [], cold: true },
  cornbread:{ name: 'Cornbread', steps: ['oven'], cook: 7.5, yield: 2, ready: 2 },
  elk:     { name: 'Elk patty', steps: ['grill'], cook: 8.5, cold: true, ready: .8 },
  cider:   { name: 'Hot cider', steps: [], glass: true },
  // hibachi
  hsteak:  { name: 'Steak',    steps: ['grill'], cook: 8, cold: true, ready: .9 },
  hshrimp: { name: 'Shrimp',   steps: ['grill'], cook: 5, cold: true, ready: .9 },
  frice:   { name: 'Fried rice', steps: ['grill'], cook: 7, raw: 'Day-old rice', yield: 2, ready: 2 },
  veg:     { name: 'Veggies',  steps: ['board', 'grill'], cook: 5.5, cold: true, raw: 'Veggies', yield: 2, ready: 2 },
  rice:    { name: 'Rice',     steps: ['pot'], cook: 10, raw: 'Dry rice', yield: 4, ready: 4, perfect: 4 },
  salmon:  { name: 'Salmon',   steps: ['board'], cold: true },
  tuna:    { name: 'Tuna',     steps: ['board'], cold: true },
  nori:    { name: 'Nori',     steps: [] },
  ebi:     { name: 'Tempura',  steps: ['fryer'], cook: 5, cold: true, raw: 'Tempura' },
  gyoza:   { name: 'Gyoza',    steps: ['grill'], cook: 7, cold: true, yield: 2, ready: 2 },
  yaki:    { name: 'Yakitori', steps: ['grill'], cook: 7, cold: true, ready: .8, perfect: .65 },
};

export const DISHES = {
  burger:  { name: 'Burger',           parts: ['bun', 'beef', 'lettuce'], price: 15 },
  fries:   { name: 'Fries',            parts: ['potato'], price: 8 },
  eggs:    { name: 'Egg, over whatever', short: 'Egg', parts: ['egg'], price: 8 },
  stack:   { name: 'Short stack',      parts: ['batter'], price: 11 },
  baconegg:{ name: 'Bacon and egg', short: 'Bacon + egg', parts: ['bacon', 'egg'], price: 17 },
  basket:  { name: 'Chicken basket', short: 'Basket', parts: ['chicken', 'potato'], price: 25, gear: ['fryer'] },
  blue:    { name: 'Blue plate',       parts: ['beef', 'egg', 'potato'], price: 30 },
  hangover:{ name: 'Hangover burger', short: 'Hangover', parts: ['bun', 'beef', 'egg'], price: 21 },
  shake:   { name: 'Milkshake',        parts: ['milk'], price: 11, gear: ['blender'] },

  asadat:  { name: 'Asada taco', short: 'Asada', parts: ['tortilla', 'asada', 'cilantro'], price: 13 },
  quesad:  { name: 'Quesadilla',       parts: ['quesa'], price: 8 },
  chipsal: { name: 'Chips and salsa', short: 'Chips', parts: ['chips', 'salsa'], price: 9 },
  pastort: { name: 'Al pastor taco', short: 'Al pastor', parts: ['tortilla', 'pastor', 'pina'], price: 14, gear: ['spit'] },
  fisht:   { name: 'Fish taco',        parts: ['tortilla', 'fish', 'cilantro'], price: 17 },
  elote:   { name: 'Elote',            parts: ['corn', 'queso'], price: 14 },
  nachos:  { name: 'Nachos',           parts: ['chips', 'asada', 'queso'], price: 21 },
  guacd:   { name: 'Chips and guac', short: 'Guac', parts: ['chips', 'guac'], price: 15 },
  horch:   { name: 'Horchata',         parts: ['horchata'], price: 6 },

  spag:    { name: 'Spaghetti',        parts: ['pasta', 'sauce'], price: 13 },
  marg:    { name: 'Margherita',       parts: ['pizza', 'basil'], price: 16 },
  garlic:  { name: 'Garlic bread', short: 'Garlic br.', parts: ['bread'], price: 8 },
  spagball:{ name: 'Spaghetti and meatballs', short: 'Meatballs', parts: ['pasta', 'sauce', 'meatball'], price: 25, gear: ['stove'] },
  carb:    { name: 'Carbonara',        parts: ['pasta', 'pancetta', 'yolk'], price: 22 },
  proscp:  { name: 'Prosciutto pizza', short: 'Prosciutto', parts: ['pizza', 'prosc'], price: 21 },
  caprese: { name: 'Caprese',          parts: ['mozz', 'basil'], price: 13 },
  lasag:   { name: 'Lasagna',          parts: ['lasagna'], price: 16 },
  tirad:   { name: 'Tiramisu',         parts: ['tira'], price: 8 },

  steak:   { name: 'Venison steak', short: 'Venison', parts: ['venison', 'shroom', 'spud'], price: 34 },
  troutd:  { name: 'Pan-seared trout', short: 'Trout', parts: ['trout', 'lemon'], price: 19 },
  chilid:  { name: 'Venison chili', short: 'Chili', parts: ['chili'], price: 13 },
  duckd:   { name: 'Duck breast', short: 'Duck', parts: ['duck', 'cherry'], price: 34 },
  cornb:   { name: 'Skillet cornbread', short: 'Cornbread', parts: ['cornbread'], price: 10 },
  chilicorn:{ name: 'Chili and cornbread', short: 'Chili + corn', parts: ['chili', 'cornbread'], price: 24 },
  elkb:    { name: 'Elk burger',       parts: ['bun', 'elk', 'shroom'], price: 27 },
  steakegg:{ name: 'Venison and eggs', short: 'Venison + egg', parts: ['venison', 'egg'], price: 29 },
  ciderd:  { name: 'Hot cider', short: 'Cider', parts: ['cider'], price: 8 },

  // needs = stations that come along only if the kitchen does not have one yet
  hibsteak:{ name: 'Hibachi steak', short: 'Steak', parts: ['hsteak', 'frice'], price: 21 },
  hibshrimp:{ name: 'Hibachi shrimp', short: 'Shrimp', parts: ['hshrimp', 'veg'], price: 18 },
  friedr:  { name: 'Fried rice',       parts: ['frice'], price: 8 },
  combo:   { name: 'Hibachi combo', short: 'Combo', parts: ['hsteak', 'hshrimp', 'frice'], price: 31 },
  nigiri:  { name: 'Salmon nigiri', short: 'Nigiri', parts: ['rice', 'salmon'], price: 17, needs: ['pot'] },
  roll:    { name: 'Tuna roll',        parts: ['rice', 'tuna', 'nori'], price: 20, needs: ['pot'] },
  temp:    { name: 'Shrimp tempura', short: 'Tempura', parts: ['ebi'], price: 13, needs: ['fryer'] },
  gyozad:  { name: 'Gyoza',            parts: ['gyoza'], price: 11 },
  yakid:   { name: 'Yakitori',         parts: ['yaki'], price: 14 },
};

export const STATION_NAMES = {
  grill: 'Flat top', fryer: 'Fryer', board: 'Board', sink: 'Sink', plates: 'Plates', pass: 'Pass', stove: 'Burner', pot: 'Pot', oven: 'Oven', spit: 'Trompo', volcano: 'Volcano',
  trash: 'Trash', counter: 'Counter', blender: 'Mixer', breaker: 'Breaker', free: '',
};
const BASICS = [['b0', 'counter'], ['b1', 'plates'], ['b2', 'pass'], ['b3', 'counter'], ['l1', 'sink'], ['l2', 'trash'], ['l3', 'board']];
const bins = (...f) => f.map((food, i) => [['f0', 'f1', 'f2', 'f3', 'f4', 'f5', 'r5', 'l5'][i], 'bin', food]);

// rent scales with what each kitchen earns; crowd > 1 means tickets arrive faster
export const CUISINES = {
  diner: { name: 'The diner', line: 'Burgers, fries, eggs. Everyone knows what they want and wants it now.', trait: 'Fast and simple. A good place to fail first.',
    menu: ['burger', 'fries', 'eggs'], layout: [...BASICS, ['b4', 'grill'], ['b5', 'grill'], ['r1', 'fryer'], ...bins('lettuce', 'bun', 'beef', 'egg', 'potato')],
    names: {}, electric: ['fryer', 'blender'], outage: 'Fryer is down.', rent: 1, crowd: 1, patience: 1, two: 0, three: 0 },
  taqueria: { name: 'The taqueria', line: 'Tacos, chips, more tacos. Cheap plates, and a lot of them.', trait: 'Big tickets, small prices. One steak fills two tacos.', lock: 'taqueria',
    menu: ['asadat', 'quesad', 'chipsal'], layout: [...BASICS, ['b4', 'grill'], ['b5', 'grill'], ['r1', 'fryer'], ...bins('cilantro', 'tortilla', 'asada', 'quesa', 'chips', 'salsa')],
    names: { grill: 'Plancha' }, electric: ['fryer'], outage: 'Fryer is down.', rent: 1, crowd: .95, patience: 1.08, two: .18, three: .12 },
  italian: { name: 'The Italian place', line: 'Pasta, red sauce, a pizza oven with opinions.', trait: 'Long cook times. Get everything going early.', lock: 'italian',
    menu: ['spag', 'marg', 'garlic'], layout: [...BASICS, ['b4', 'stove'], ['b5', 'pot'], ['r1', 'oven'], ['r2', 'oven'], ...bins('basil', 'pasta', 'sauce', 'pizza', 'bread')],
    names: { pot: 'Pasta pot', oven: 'Pizza oven' }, electric: ['oven'], outage: 'The ovens are down.', rent: 1, crowd: .95, patience: 1.1, two: 0, three: 0 },
  lodge: { name: 'The game lodge', line: 'Venison, trout, a pot of chili. People drove two hours for this.', trait: 'Few tickets, big money, bigger rent. Overcooked meat costs you.', lock: 'lodge',
    menu: ['steak', 'troutd', 'chilid'], layout: [...BASICS, ['b4', 'grill'], ['b5', 'grill'], ['r1', 'oven'], ['r2', 'pot'], ...bins('lemon', 'trout', 'venison', 'shroom', 'spud', 'chili')],
    names: { grill: 'Cast iron', oven: 'Hearth', pot: 'Stew pot' }, electric: [], outage: 'Nothing here needs power except the lights.', rent: 1.7, crowd: .78, patience: 1.3, two: -.08, three: -.04 },
  hibachi: { name: 'The hibachi grill', line: 'Steak, shrimp, fried rice, and a chef who is supposed to be fun.', trait: 'Steep rent. Light the onion volcano to win back restless tables.', lock: 'hibachi',
    menu: ['hibsteak', 'hibshrimp', 'friedr'], layout: [...BASICS, ['b4', 'grill'], ['b5', 'grill'], ['r1', 'grill'], ['r2', 'volcano'], ...bins('veg', 'hshrimp', 'hsteak', 'frice')],
    names: { grill: 'Teppan', pot: 'Rice cooker' }, electric: ['pot', 'fryer'], outage: 'Anything with a plug is down.', rent: 1.35, crowd: .92, patience: 1, two: 0, three: 0 },
};

// slot ids: b0-b5 back wall, f0-f5 front, l1-l5 left, r1-r5 right
export const PREF = { // where new equipment lands, first free slot wins
  bin: ['f5', 'r5', 'l5', 'r4', 'l4', 'r3', 'r2'],
  ...Object.fromEntries(['grill', 'fryer', 'stove', 'pot', 'oven'].map(t => [t, ['r2', 'r3', 'r4', 'l4', 'r5', 'l5', 'f5']])), spit: ['l4', 'l5', 'r4', 'r3', 'r2', 'r5', 'f5'], volcano: ['r2', 'r3', 'l4', 'r4', 'l5', 'r5', 'f5'],
  blender: ['l4', 'l5', 'r4', 'r3', 'r2', 'r5', 'f5'], board: ['l4', 'l5', 'r4', 'r3', 'r2', 'r5', 'f5'],
  counter: ['l4', 'r3', 'l5', 'r4', 'r2', 'r5', 'f5'],
};

export const TUNE = {
  chefSpeed: 5.4, chop: 1.3, wash: 1.0, clean: 0.8, douse: 1.6, scrape: 0.55, breaker: 1.1, refreeze: 0.8, carve: 0.55, spit: 4.5, show: 1.3, showEvery: 28, showGives: 0.25,
  readyFor: 10, perfectFor: 4, burntToFire: 16, fireFrom: 3, spreadFrom: 4, fireSpread: 18, // no fires at all before shift 3, no spreading before shift 4
  eat: 13, plates: 5, startCash: 40, startRep: 2,
  shiftLen: 105, maxTickets: 6,
  interval: [14, 13.7, 13, 12.1, 11.2, 10.3, 9.5],
  two: [0, .12, .22, .31, .39, .45, .5], three: [0, 0, 0, .02, .05, .09, .13],
  calm: [1.35, 1.28, 1.21, 1.15, 1.11, 1.08, 1.06], // how much longer guests wait, night by night
  patience: 44, perDish: 15,
  rent: [60, 95, 135, 190, 265, 355, 460], endlessRent: 1.2,
  tip: 0.4, walkout: 0.25,
};
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const CHEFS = {
  dot: { name: 'Dot Kowalski', line: '41 years on the line. Has never once been impressed.', perk: 'Perfect timing lasts 60% longer.', catch: 'Bad knee. Walks 10% slower.', mods: { perfect: 1.6, speed: 0.9 } },
  gus: { name: 'Gus Ferrante', line: 'Fired from nicer places than this.', perk: 'Moves 20% faster.', catch: 'People talk. Starts half a star lower.', mods: { speed: 1.2 }, rep: -0.5 },
  marisol: { name: 'Marisol Vega', line: '14 years cooking on cruise ships. Still leans when she turns.', perk: 'Carries two things at once.', catch: 'Sea legs. Walks 10% slower.', mods: { speed: 0.9 }, hands: 2, lock: 'marisol' },
  brayden: { name: 'Brayden', line: '212 thousand followers. No last name, on purpose.', perk: 'Crowds 15% bigger, tips 60% bigger.', catch: 'It is all online. Reputation swings twice as hard.', mods: { crowd: 1.15, tips: 1.6, repUp: 2, repDown: 2 }, lock: 'brayden' },
  terrence: { name: 'Terrence', line: "The landlord's nephew. He would like you to know that.", perk: 'Family rate. Rent is 15% lower.', catch: 'Never wiped anything. Stations get dirty twice as fast.', mods: { rent: 0.85, grime: 2 }, lock: 'terrence' },
  colette: { name: 'Colette Marchetti', line: 'Dropped out of fine dining. Did not leave it behind.', perk: 'Prices 25% higher.', catch: 'Only perfect tickets tip at all.', mods: { pay: 1.25 }, snob: true, lock: 'colette' },
};

// kind: gear | crew | dish | deal.  lock = id in UNLOCKS
export const CARDS = {
  // st = extra station. The name follows whatever this kitchen calls it
  burner:   { kind: 'gear', st: 'grill', mods: { cook: 0.9 }, cost: 45, max: 2 },
  fryer2:   { kind: 'gear', st: 'fryer', mods: { cook: 0.9 }, cost: 45, max: 1 },
  stove2:   { kind: 'gear', st: 'stove', mods: { cook: 0.9 }, cost: 45, max: 2 },
  oven2:    { kind: 'gear', st: 'oven', mods: { cook: 0.9 }, cost: 50, max: 1 },
  pot2:     { kind: 'gear', st: 'pot', mods: { cook: 0.9 }, cost: 40, max: 1 },
  knives:   { kind: 'gear', name: 'Good knives', text: 'Chop 50% faster. Do not let Ricky touch these.', mods: { chop: 0.5 }, cost: 35 },
  shoes:    { kind: 'gear', name: 'Non-slip shoes', text: 'Move 18% faster. Ugly on purpose.', mods: { speed: 1.18 }, cost: 40 },
  lamps:    { kind: 'gear', name: 'Heat lamps', text: 'Cooked food takes 60% longer to burn.', mods: { ready: 1.6 }, cost: 40 },
  gasline:  { kind: 'gear', name: 'Real gas line', text: 'Everything cooks 22% faster. Probably up to code.', mods: { cook: 0.78 }, cost: 50 },
  plates:   { kind: 'gear', name: 'Restaurant auction', text: 'Four more plates. None of them match.', plates: 4, cost: 25 },
  counter2: { kind: 'gear', name: 'Folding table', text: 'One more counter to put things on and forget.', add: ['counter'], cost: 25, max: 2 },
  mover:    { kind: 'gear', name: "Contractor's number", text: 'Move three more stations every night.', swaps: 3, cost: 20 },
  sprinkler:{ kind: 'gear', name: 'Fire suppression', text: 'Putting out fires takes a third of the time.', mods: { douse: 0.33 }, cost: 30, lock: 'fires' },
  timer:    { kind: 'gear', name: 'Egg timer', text: 'Perfect timing lasts twice as long.', mods: { perfect: 2 }, cost: 45, lock: 'perfects' },

  denny:    { kind: 'crew', name: 'Denny, dishwasher', text: 'Washes plates on his own.', quirk: 'Falls asleep standing up. Tap him to yell.', crew: 'denny', cost: 55 },
  ricky:    { kind: 'crew', name: 'Cousin Ricky, prep', text: 'Fetches and chops whatever tickets need.', quirk: 'Eats one in five.', crew: 'ricky', cost: 60 },
  lou:      { kind: 'crew', name: 'Lou, line cook', text: 'Puts food on the heat without being asked.', quirk: 'Never takes anything off. Guesses wrong sometimes.', crew: 'lou', cost: 60 },
  bev:      { kind: 'crew', name: 'Bev, server', text: 'Guests wait 25% longer. She knows their mothers.', quirk: 'Upsells. One in four tickets gets another dish.', crew: 'bev', mods: { patience: 1.25 }, cost: 55, lock: 'shift4' },

  d_stack:  { kind: 'dish', cuisine: 'diner', dish: 'stack', text: 'Batter, flat top, plate.', cost: 30 },
  d_bacon:  { kind: 'dish', cuisine: 'diner', dish: 'baconegg', text: 'Two flat tops at once.', cost: 35 },
  d_basket: { kind: 'dish', cuisine: 'diner', dish: 'basket', text: 'Comes with its own fryer.', cost: 40 },
  d_blue:   { kind: 'dish', cuisine: 'diner', dish: 'blue', text: 'Patty, egg and fries.', cost: 40 },
  d_hang:   { kind: 'dish', cuisine: 'diner', dish: 'hangover', text: 'Bun, patty, egg. No lettuce, no judgment.', cost: 35 },
  d_shake:  { kind: 'dish', cuisine: 'diner', dish: 'shake', text: 'No plate needed. Comes with a mixer.', cost: 35 },
  d_pastor: { kind: 'dish', cuisine: 'taqueria', dish: 'pastort', text: 'Comes with a trompo. Carve it as you need it. It never burns.', cost: 40 },
  d_fish:   { kind: 'dish', cuisine: 'taqueria', dish: 'fisht', text: 'Fish in the fryer, cilantro on top.', cost: 35 },
  d_elote:  { kind: 'dish', cuisine: 'taqueria', dish: 'elote', text: 'Corn on the plancha, queso all over it.', cost: 30 },
  d_nachos: { kind: 'dish', cuisine: 'taqueria', dish: 'nachos', text: 'Chips, asada, queso. Structurally unsound.', cost: 40 },
  d_guac:   { kind: 'dish', cuisine: 'taqueria', dish: 'guacd', text: 'Avocado, board, chips. Yes, it is extra.', cost: 35 },
  d_horch:  { kind: 'dish', cuisine: 'taqueria', dish: 'horch', text: 'Already poured. No plate. Grab it and go.', cost: 25 },
  d_balls:  { kind: 'dish', cuisine: 'italian', dish: 'spagball', text: 'Comes with another burner. You will need it.', cost: 40 },
  d_carb:   { kind: 'dish', cuisine: 'italian', dish: 'carb', text: 'Pasta, pancetta, yolk. No cream. Do not ask.', cost: 40 },
  d_prosc:  { kind: 'dish', cuisine: 'italian', dish: 'proscp', text: 'Same pizza, better ham.', cost: 30 },
  d_capr:   { kind: 'dish', cuisine: 'italian', dish: 'caprese', text: 'Mozzarella, board, basil. No heat at all.', cost: 30 },
  d_lasag:  { kind: 'dish', cuisine: 'italian', dish: 'lasag', text: 'Slow in the oven. One tray feeds three.', cost: 35 },
  d_tira:   { kind: 'dish', cuisine: 'italian', dish: 'tirad', text: 'Already made. By someone better.', cost: 25 },
  d_duck:   { kind: 'dish', cuisine: 'lodge', dish: 'duckd', text: 'Slowest thing on the iron, with cherry sauce.', cost: 45 },
  d_cornb:  { kind: 'dish', cuisine: 'lodge', dish: 'cornb', text: 'From the hearth. One skillet, two plates.', cost: 30 },
  d_chcorn: { kind: 'dish', cuisine: 'lodge', dish: 'chilicorn', text: 'A bowl from the pot, a slab from the hearth.', cost: 35 },
  d_elk:    { kind: 'dish', cuisine: 'lodge', dish: 'elkb', text: 'Bun, elk, mushrooms. Tastes like October.', cost: 40 },
  d_stegg:  { kind: 'dish', cuisine: 'lodge', dish: 'steakegg', text: 'Breakfast for people who were up at four.', cost: 40 },
  d_cider:  { kind: 'dish', cuisine: 'lodge', dish: 'ciderd', text: 'No plate. Hand it over and look sincere.', cost: 25 },
  d_combo:  { kind: 'dish', cuisine: 'hibachi', dish: 'combo', text: 'Steak, shrimp and fried rice. The whole show.', cost: 45 },
  d_nigiri: { kind: 'dish', cuisine: 'hibachi', dish: 'nigiri', text: 'Rice and sliced salmon. Includes a rice cooker if you need one.', cost: 35 },
  d_roll:   { kind: 'dish', cuisine: 'hibachi', dish: 'roll', text: 'Rice, sliced tuna, nori. Includes a rice cooker if you need one.', cost: 40 },
  d_temp:   { kind: 'dish', cuisine: 'hibachi', dish: 'temp', text: 'In and out of the fryer. Includes the fryer.', cost: 35 },
  d_gyoza:  { kind: 'dish', cuisine: 'hibachi', dish: 'gyozad', text: 'One pan, two plates. Crispy side up.', cost: 30 },
  d_yaki:   { kind: 'dish', cuisine: 'hibachi', dish: 'yakid', text: 'Skewers on the teppan. Look away and they are charcoal.', cost: 35 },

  paper:    { kind: 'deal', name: 'Sell the dish pit', text: 'All tips doubled.', quirk: 'No sink. 10 paper plates a shift, then $5 each.', mods: { tips: 2 }, paper: true, cost: 30 },
  sal:      { kind: 'deal', name: 'Loan from Uncle Sal', text: '$150 right now.', quirk: 'Rent goes up $25 every night. Forever.', cash: 150, mods: { rentAdd: 25 }, cost: 0 },
  hot:      { kind: 'deal', name: 'Crank the gas', text: 'Food cooks 45% faster.', quirk: 'And burns 40% sooner.', mods: { cook: 0.55, ready: 0.6 }, cost: 30 },
  coupon:   { kind: 'deal', name: 'Coupon in the paper', text: 'Crowds 25% bigger, plus $60 from the paper.', quirk: 'Prices 5% lower.', cash: 60, mods: { crowd: 1.25, pay: 0.95 }, cost: 20 },
  uninsured:{ kind: 'deal', name: 'Cancel the insurance', text: 'Every plate pays 25% more.', quirk: 'Something breaks every single shift.', mods: { pay: 1.25, disasters: 1 }, cost: 30, lock: 'shift5' },
  openkit:  { kind: 'deal', name: 'Open kitchen', text: 'Reputation gains doubled.', quirk: 'Reputation losses doubled.', mods: { repUp: 2, repDown: 2 }, cost: 25, lock: 'critic' },
  michelin: { kind: 'deal', name: 'Tablecloths', text: 'Prices 45% higher.', quirk: 'Guests wait 25% less. They have standards now.', mods: { pay: 1.45, patience: 0.75 }, cost: 40, lock: 'win' },
};

export const UNLOCKS = {
  shift4:   { need: 'Survive shift 3', test: m => m.bestShift >= 4 },
  fires:    { need: 'Put out 3 fires', test: m => m.fires >= 3 },
  perfects: { need: 'Serve 25 perfect plates', test: m => m.perfect >= 25 },
  critic:   { need: 'Impress the critic', test: m => m.critics >= 1 },
  shift5:   { need: 'Survive shift 4', test: m => m.bestShift >= 5 },
  win:      { need: 'Survive the whole week', test: m => m.wins >= 1 },
  taqueria: { need: 'Survive shift 2', test: m => m.bestShift >= 3 },
  italian:  { need: 'Survive shift 3', test: m => m.bestShift >= 4 },
  lodge:    { need: 'Survive shift 4', test: m => m.bestShift >= 5 },
  hibachi:  { need: 'Survive shift 5', test: m => m.bestShift >= 6 },
  marisol:  { need: 'Serve 40 plates in total', test: m => m.served >= 40 },
  terrence: { need: 'Get shut down twice', test: m => m.runs >= 2 },
  colette:  { need: 'Serve 40 perfect plates', test: m => m.perfect >= 40 },
  brayden:  { need: 'Reach four stars', test: m => (m.topRep || 0) >= 4 },
};

export const NOTES = [
  'Says he knows the owner. There is no owner.', 'First date. It is not going well.', 'Wants it "how my mother made it." Bad mother.',
  'Asked if the ice is local.', 'Has a coupon from 1994.', 'Brought their own ketchup. Watching us.', 'No onions. No conversation.',
  'Celebrating a divorce. Yours.', 'Said "no rush." Lied.', 'Used the word "chef" sarcastically.', 'Sent back the water.',
  'Allergic to waiting.', 'Is filming this.', 'Wants to speak to the last manager.', 'Regular. Never tips. Never leaves.',
  'Asked what is good here. Nobody answered.', 'Kid drew on the table. It is the best art in here.',
  'Says the chair is damp. It is.', 'Wants the lunch price. It is night.', 'Pointed at the menu and sighed.', 'Will be paying in coins.',
];
export const LOCAL_NOTES = {
  diner: ['Ordered in French. We are in a diner.', 'Wants breakfast. It is always breakfast.', 'Called the server "doll."', 'Is putting ketchup on the eggs. Look away.'],
  taqueria: ['Asked if we have hard shells.', 'Wants it "not spicy, but spicy."', 'Says the salsa is fine. His eyes are watering.', 'Fourth taco. Still says he is not that hungry.', 'Pronounced every word wrong with total confidence.'],
  italian: ['Broke the spaghetti in half. Out loud.', 'Asked for ranch.', 'Studied abroad once. Has notes.', 'Says his nonna made it better. Everyone\'s did.', 'Wants pineapple. Table is not to be trusted.'],
  lodge: ['Is telling a story about a buck. It keeps growing.', 'Wants the venison well done. Pray for it.', 'Wore full camo. We can still see him.', 'Asked if the trout had a name.', 'Says he had one bigger than that. In his truck.', 'Vegetarian. Lost, apparently.'],
  hibachi: ['It is his birthday. It was his birthday last week too.', 'Ducked when the shrimp came. Now wants another shrimp.', 'Has been asked twice not to touch the grill.', 'Wants the volcano again. It has been nine seconds.', 'Brought eleven people. Said table for two.'],
};
export const BUMPS = {
  full: ['Hands are full.', 'Two hands. Both busy.', 'Put something down first.'],
  raw: ['That is raw. On a plate. Bold.', 'Cook it first, maybe.'],
  noorder: ['Nobody ordered that.', 'Wrong plate. Read the ticket.'],
  noplate: ['Needs a plate. We are not animals.'],
  empty: ['Nothing here.', 'Still nothing.'],
  busy: ['Something is on there.', 'Occupied.'],
  nofit: ['That does not go with that.', 'No dish has both of those.'],
  noplates: ['Out of plates.', 'No clean plates. Try the sink.'],
  dead: ['That bin is dead. Empty your hands and fix it.'],
  show: ['The onion needs a minute.', 'Not yet. Even onions get tired.'],
  wrong: ['Wrong station.', 'That does not go there.'],
};
export const REVIEWS = {
  great: ['"I have eaten here nine times under nine managers. This is the first one who seemed awake."', '"Hot food. On a plate. In that order. Five stars."', '"I cried a little. The good kind, I think."', '"Better than it has any right to be."'],
  ok: ['"It was food."', '"I have been to worse. Not recently."', '"My wife liked it. I am looking into that."', '"The fries arrived. So did the bill. No complaints."'],
  bad: ['"I waited so long I became a regular."', '"Something was on fire and nobody mentioned it."', '"We left. They waved."', '"The bread was a bun and the bun was cold."'],
};
export const EPITAPHS = [
  'The sign goes back up tomorrow.', 'The lease has outlived another one.', 'The landlord did not look up from his crossword.',
  'They are keeping your apron. For the wall.', 'A new manager starts Monday.',
];
export const YELLS = {
  denny: ['I was resting my eyes!', 'I was counting plates!', "I'm up! I'm up!"],
  lou: ['Something is down!', 'I think that was egg!', 'Dropping one!', 'Trust me!'],
  ricky: ['Quality control!', 'That one was bad. I checked.', 'Chop chop!'],
  bev: ['He wants fries too!', 'Talked them into another!', 'They said no. I heard yes.'],
  chefServe: ['Hands!', 'Order up!', 'Take it!', 'Go, go!'],
  show: ['Volcano!', 'Watch this!', 'Please clap.'],
  chefFire: ['FIRE!', 'That is on fire!'],
  chefBurn: ['Who was watching that?', 'It is burning!'],
  walkout: ['They left.', 'Table walked!'],
};

export const stationName = (cuisine, type) => CUISINES[cuisine]?.names[type] || STATION_NAMES[type];
// a card's name and text as this kitchen would say it
export function cardInfo(id, cuisine) {
  const c = CARDS[id];
  if (c.dish) return { ...c, name: DISHES[c.dish].name, text: `${c.text} Sells for $${DISHES[c.dish].price}.` };
  if (c.st) { const n = stationName(cuisine, c.st); return { ...c, name: `Extra ${n.toLowerCase()}`, text: `One more ${n.toLowerCase()}, and everything cooks 10% faster.` }; }
  return c;
}
