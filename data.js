// data.js — Static data: recipes, ingredients, stations, upgrades, kitchen layouts
window.CK = window.CK || {};

CK.TILE = 48; // Larger tiles for better visibility
CK.VIEWPORT_WIDTH = 16; // tiles visible horizontally
CK.VIEWPORT_HEIGHT = 9;  // tiles visible vertically
CK.TRAY_START = 4;
CK.TRAY_MAX = 8;
CK.STATION_STOCK_CAP = 12; // per ingredient type per station
CK.PLAYER_SPEED = 4; // tiles per second
CK.WORKER_SPEED = 1; // base cook speed multiplier
CK.CUSTOMER_SPAWN_BASE = 3.5; // seconds between spawns (decreases with upgrades)
CK.MAX_CUSTOMERS = 5; // starting queue size
CK.SAVE_INTERVAL = 30000;

// Tile types
CK.T = {
  FLOOR: 'floor',
  WALL: 'wall',
  PANTRY: 'pantry',     // ingredient bin
  STATION: 'station',   // workstation
  SERVE: 'serve',       // serving window
  REGISTER: 'register',
  UPGRADE: 'upgrade',
  DOOR: 'door',         // customer entry
  PATH: 'path',         // marked walkable path (highlighted)
  DUMP: 'dump',         // tray reset tile
};

CK.INGREDIENTS = {
  // Tier 1 — free
  rice:      { name: 'Rice',      tier: 1, cost: 0,   color: '#F5F5DC' },
  bread:     { name: 'Bread',     tier: 1, cost: 0,   color: '#D2A356' },
  lettuce:   { name: 'Lettuce',   tier: 1, cost: 0,   color: '#7EC850' },
  cheese:    { name: 'Cheese',    tier: 1, cost: 0,   color: '#FFD93D' },
  // Tier 2 — unlockable
  fish:      { name: 'Fish',      tier: 2, cost: 50,  color: '#6EB5FF' },
  chicken:   { name: 'Chicken',   tier: 2, cost: 80,  color: '#F4A460' },
  tomato:    { name: 'Tomato',    tier: 2, cost: 100, color: '#FF6347' },
  egg:       { name: 'Egg',       tier: 2, cost: 60,  color: '#FFFACD' },
  // Tier 3 — late
  nori:      { name: 'Nori',      tier: 3, cost: 500,  color: '#2D5A27' },
  avocado:   { name: 'Avocado',   tier: 3, cost: 800,  color: '#568203' },
  chocolate: { name: 'Chocolate', tier: 3, cost: 1200, color: '#5C3317' },
  cream:     { name: 'Cream',     tier: 3, cost: 1500, color: '#FFFDD0' },
};

CK.RECIPES = {
  rice_ball:          { name: 'Rice Ball',          ingredients: ['rice'],                           station: 'prep',  value: 5,   time: 3   },
  toast:              { name: 'Toast',              ingredients: ['bread'],                          station: 'oven',  value: 5,   time: 3   },
  salad:              { name: 'Salad',              ingredients: ['lettuce', 'tomato'],              station: 'prep',  value: 15,  time: 5   },
  grilled_cheese:     { name: 'Grilled Cheese',     ingredients: ['bread', 'cheese'],                station: 'grill', value: 20,  time: 6   },
  omelette:           { name: 'Omelette',           ingredients: ['egg', 'cheese'],                  station: 'stove', value: 25,  time: 6   },
  egg_sandwich:       { name: 'Egg Sandwich',       ingredients: ['bread', 'egg', 'lettuce'],        station: 'prep',  value: 35,  time: 8   },
  grilled_chicken:    { name: 'Grilled Chicken',    ingredients: ['chicken', 'tomato'],              station: 'grill', value: 40,  time: 8   },
  avocado_toast:      { name: 'Avocado Toast',      ingredients: ['bread', 'avocado'],               station: 'prep',  value: 45,  time: 7   },
  sushi_roll:         { name: 'Sushi Roll',         ingredients: ['rice', 'fish', 'nori'],           station: 'sushi', value: 50,  time: 10  },
  chicken_sandwich:   { name: 'Chicken Sandwich',   ingredients: ['bread', 'chicken', 'lettuce', 'tomato'], station: 'prep', value: 55, time: 10 },
  california_roll:    { name: 'California Roll',    ingredients: ['rice', 'fish', 'avocado', 'nori'], station: 'sushi', value: 70, time: 12 },
  chicken_salad:      { name: 'Chicken Salad',      ingredients: ['lettuce', 'chicken', 'tomato', 'egg'], station: 'prep', value: 60, time: 10 },
  fish_stew:          { name: 'Fish Stew',          ingredients: ['fish', 'tomato', 'egg'],          station: 'stove', value: 65,  time: 12  },
  chocolate_cake:     { name: 'Chocolate Cake',     ingredients: ['egg', 'chocolate', 'cream'],      station: 'oven',  value: 80,  time: 15  },
  deluxe_sushi:       { name: 'Deluxe Sushi Platter', ingredients: ['rice', 'fish', 'avocado', 'nori', 'egg'], station: 'sushi', value: 100, time: 18 },
};

CK.STATIONS = {
  prep:  { name: 'Prep Counter', cost: 0,   worker: 'cat',     color: '#B8860B' },
  oven:  { name: 'Oven',         cost: 100, worker: 'hamster',  color: '#8B4513' },
  grill: { name: 'Grill',        cost: 200, worker: 'raccoon',  color: '#696969' },
  stove: { name: 'Stove',        cost: 350, worker: 'penguin',  color: '#4682B4' },
  sushi: { name: 'Sushi Bar',    cost: 500, worker: 'otter',    color: '#20B2AA' },
};

CK.UPGRADES = [
  { id: 'oven',       name: 'Build Oven',          cost: 100,  type: 'station',     target: 'oven',  desc: 'Unlock Toast & Cake' },
  { id: 'grill',      name: 'Build Grill',         cost: 200,  type: 'station',     target: 'grill', desc: 'Unlock Grilled dishes' },
  { id: 'stove',      name: 'Build Stove',         cost: 350,  type: 'station',     target: 'stove', desc: 'Unlock Omelette & Stew' },
  { id: 'sushi',      name: 'Build Sushi Bar',     cost: 500,  type: 'station',     target: 'sushi', desc: 'Unlock Sushi recipes' },
  { id: 'tray1',      name: 'Bigger Tray (6)',     cost: 150,  type: 'tray',        value: 6,        desc: 'Carry 6 ingredients' },
  { id: 'tray2',      name: 'Bigger Tray (8)',     cost: 400,  type: 'tray',        value: 8,        desc: 'Carry 8 ingredients' },
  { id: 'tomato',     name: 'Unlock Tomato',       cost: 100,  type: 'ingredient',  target: 'tomato',  desc: 'For Salad & more' },
  { id: 'egg',        name: 'Unlock Egg',          cost: 60,   type: 'ingredient',  target: 'egg',     desc: 'For Sandwiches & more' },
  { id: 'fish',       name: 'Unlock Fish',         cost: 50,   type: 'ingredient',  target: 'fish',    desc: 'For Sushi & Stew' },
  { id: 'chicken',    name: 'Unlock Chicken',      cost: 80,   type: 'ingredient',  target: 'chicken', desc: 'For Grilled dishes' },
  { id: 'nori',       name: 'Unlock Nori',         cost: 500,  type: 'ingredient',  target: 'nori',     desc: 'For Sushi rolls' },
  { id: 'avocado',    name: 'Unlock Avocado',      cost: 800,  type: 'ingredient',  target: 'avocado',  desc: 'For Avocado Toast' },
  { id: 'chocolate',  name: 'Unlock Chocolate',    cost: 1200, type: 'ingredient',  target: 'chocolate', desc: 'For Chocolate Cake' },
  { id: 'cream',      name: 'Unlock Cream',        cost: 1500, type: 'ingredient',  target: 'cream',    desc: 'For Chocolate Cake' },
  { id: 'maxcust1',   name: 'More Customers (5)',  cost: 120,  type: 'maxcust',     value: 5,        desc: 'Serve more at once' },
  { id: 'maxcust2',   name: 'More Customers (8)',  cost: 350,  type: 'maxcust',     value: 8,        desc: 'Even more customers' },
  { id: 'speed1',     name: 'Faster Spawns',       cost: 200,  type: 'spawnrate',   value: 4,        desc: 'Customers arrive faster' },
];

// Player character options
// Precompute valid ingredients per station (derived from recipes)
CK.STATION_INGREDIENTS = {};
(function() {
  for (const [sid] of Object.entries(CK.STATIONS)) {
    const ings = new Set();
    for (const recipe of Object.values(CK.RECIPES)) {
      if (recipe.station === sid) {
        for (const ing of recipe.ingredients) ings.add(ing);
      }
    }
    CK.STATION_INGREDIENTS[sid] = ings;
  }
})();

CK.PLAYER_CHARS = {
  cat:       { name: 'Cat',       bodyColor: '#F4A460', earColor: '#D2691E' },
  fox:       { name: 'Fox',       bodyColor: '#E25822', earColor: '#FF8C00' },
  bunny:     { name: 'Bunny',     bodyColor: '#FFB6C1', earColor: '#FF69B4' },
  red_panda: { name: 'Red Panda', bodyColor: '#B22222', earColor: '#FF6347' },
};

// Worker animal colors
CK.WORKER_CHARS = {
  cat:     { name: 'Cat',     bodyColor: '#F4A460', earColor: '#D2691E' },
  hamster: { name: 'Hamster', bodyColor: '#DEB887', earColor: '#CD853F' },
  raccoon: { name: 'Raccoon', bodyColor: '#808080', earColor: '#404040' },
  penguin: { name: 'Penguin', bodyColor: '#2F4F4F', earColor: '#F5F5F5' },
  otter:   { name: 'Otter',   bodyColor: '#8B6914', earColor: '#6B4F12' },
};

// Kitchen layouts — array of {x, y, type, data} entries
// 16 wide × 9 tall — compact layout: pantry clusters top, stations middle, customers bottom
CK.LAYOUTS = {};

CK.LAYOUTS.stage1 = {
  width: 16,
  height: 9,
  tiles: [
    // Walls: top, bottom, left, right
    ...Array.from({length: 16}, (_, i) => ({x: i, y: 0, type: CK.T.WALL})),
    ...Array.from({length: 16}, (_, i) => ({x: i, y: 8, type: CK.T.WALL})),
    ...Array.from({length: 7}, (_, i) => ({x: 0,  y: i + 1, type: CK.T.WALL})),
    ...Array.from({length: 7}, (_, i) => ({x: 15, y: i + 1, type: CK.T.WALL})),

    // Row 1 — Utilities left | gap | Tier-1 cluster (x 3-4) | gap | Tier-2 slots (x 6-7) | gap | Tier-3 slots (x 9-10)
    {x: 1,  y: 1, type: CK.T.UPGRADE},
    {x: 2,  y: 1, type: CK.T.FLOOR},
    {x: 3,  y: 1, type: CK.T.PANTRY, data: {ingredient: 'rice'}},
    {x: 4,  y: 1, type: CK.T.PANTRY, data: {ingredient: 'bread'}},
    {x: 5,  y: 1, type: CK.T.FLOOR},
    {x: 6,  y: 1, type: CK.T.FLOOR},  // tomato slot
    {x: 7,  y: 1, type: CK.T.FLOOR},  // egg slot
    {x: 8,  y: 1, type: CK.T.FLOOR},
    {x: 9,  y: 1, type: CK.T.FLOOR},  // nori slot
    {x: 10, y: 1, type: CK.T.FLOOR},  // avocado slot
    {x: 11, y: 1, type: CK.T.FLOOR},
    {x: 12, y: 1, type: CK.T.FLOOR}, {x: 13, y: 1, type: CK.T.FLOOR},
    {x: 14, y: 1, type: CK.T.FLOOR},

    // Row 2 — Dump left | gap | Tier-1 cluster row 2 | gap | Tier-2 slots row 2 | gap | Tier-3 slots row 2
    {x: 1,  y: 2, type: CK.T.DUMP},
    {x: 2,  y: 2, type: CK.T.FLOOR},
    {x: 3,  y: 2, type: CK.T.PANTRY, data: {ingredient: 'lettuce'}},
    {x: 4,  y: 2, type: CK.T.PANTRY, data: {ingredient: 'cheese'}},
    {x: 5,  y: 2, type: CK.T.FLOOR},
    {x: 6,  y: 2, type: CK.T.FLOOR},  // fish slot
    {x: 7,  y: 2, type: CK.T.FLOOR},  // chicken slot
    {x: 8,  y: 2, type: CK.T.FLOOR},
    {x: 9,  y: 2, type: CK.T.FLOOR},  // chocolate slot
    {x: 10, y: 2, type: CK.T.FLOOR},  // cream slot
    {x: 11, y: 2, type: CK.T.FLOOR},
    {x: 12, y: 2, type: CK.T.FLOOR}, {x: 13, y: 2, type: CK.T.FLOOR},
    {x: 14, y: 2, type: CK.T.FLOOR},

    // Row 3 — Main walking corridor (pantry access)
    ...Array.from({length: 14}, (_, i) => ({x: i + 1, y: 3, type: CK.T.PATH})),

    // Row 4 — Extra buffer so thought bubbles above stations don't overlap pantries
    ...Array.from({length: 14}, (_, i) => ({x: i + 1, y: 4, type: CK.T.PATH})),

    // Row 5 — Register (x=1) + Stations at x=2,5,8,11,14 (3-tile spacing)
    {x: 1,  y: 5, type: CK.T.REGISTER},
    {x: 2,  y: 5, type: CK.T.STATION, data: {station: 'prep'}},
    {x: 3,  y: 5, type: CK.T.FLOOR}, {x: 4,  y: 5, type: CK.T.FLOOR},
    {x: 5,  y: 5, type: CK.T.FLOOR},  // sushi slot
    {x: 6,  y: 5, type: CK.T.FLOOR}, {x: 7,  y: 5, type: CK.T.FLOOR},
    {x: 8,  y: 5, type: CK.T.FLOOR},  // oven slot
    {x: 9,  y: 5, type: CK.T.FLOOR}, {x: 10, y: 5, type: CK.T.FLOOR},
    {x: 11, y: 5, type: CK.T.FLOOR},  // grill slot
    {x: 12, y: 5, type: CK.T.FLOOR}, {x: 13, y: 5, type: CK.T.FLOOR},
    {x: 14, y: 5, type: CK.T.FLOOR},  // stove slot

    // Row 6 — Serving path (player stands here to serve customers)
    ...Array.from({length: 14}, (_, i) => ({x: i + 1, y: 6, type: CK.T.PATH})),

    // Row 7 — Customer door row (bottom of map, player doesn't need to walk here)
    ...Array.from({length: 14}, (_, i) => ({x: i + 1, y: 7, type: CK.T.DOOR})),
  ],
  playerStart: {x: 7, y: 3},
  customerSlots: {
    prep: [{x: 2, y: 7}, {x: 3, y: 7}],
  },
};

// Expansion patches — tiles to add/replace when stations are purchased
// Stations at x=2,5,8,11,14 on row 5 (3-tile spacing); customer slots on row 7 below each
CK.EXPANSIONS = {
  sushi: {
    tiles: [{x: 5, y: 5, type: CK.T.STATION, data: {station: 'sushi'}}],
    customerSlots: { sushi: [{x: 5, y: 7}, {x: 6, y: 7}] },
  },
  oven: {
    tiles: [{x: 8, y: 5, type: CK.T.STATION, data: {station: 'oven'}}],
    customerSlots: { oven: [{x: 8, y: 7}, {x: 9, y: 7}] },
  },
  grill: {
    tiles: [{x: 11, y: 5, type: CK.T.STATION, data: {station: 'grill'}}],
    customerSlots: { grill: [{x: 11, y: 7}, {x: 12, y: 7}] },
  },
  stove: {
    tiles: [{x: 14, y: 5, type: CK.T.STATION, data: {station: 'stove'}}],
    customerSlots: { stove: [{x: 14, y: 7}] },
  },
};

// Ingredient unlock patches — positions within the 2×2 clusters
// Tier 2 cluster: x=6-7, y=1-2 | Tier 3 cluster: x=9-10, y=1-2
CK.INGREDIENT_TILES = {
  tomato:    {x: 6, y: 1},
  egg:       {x: 7, y: 1},
  fish:      {x: 6, y: 2},
  chicken:   {x: 7, y: 2},
  nori:      {x: 9, y: 1},
  avocado:   {x: 10, y: 1},
  chocolate: {x: 9, y: 2},
  cream:     {x: 10, y: 2},
};

// Station level upgrades (levels 2-5)
(function() {
  const costs = {
    prep:  [150, 400, 1000, 2500],
    oven:  [200, 500, 1200, 3000],
    grill: [300, 750, 1800, 4500],
    stove: [450, 1100, 2700, 6500],
    sushi: [600, 1500, 3600, 9000],
  };
  for (const [sid, levelCosts] of Object.entries(costs)) {
    const sdata = CK.STATIONS[sid];
    for (let i = 0; i < levelCosts.length; i++) {
      const lv = i + 2;
      CK.UPGRADES.push({
        id: `${sid}_lv${lv}`,
        name: `${sdata.name} Lv.${lv}`,
        cost: levelCosts[i],
        type: 'station_level',
        target: sid,
        level: lv,
        desc: '-15% cook time, +10% sell',
      });
    }
  }
})();
