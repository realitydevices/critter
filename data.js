// data.js — Static data: recipes, ingredients, stations, upgrades, kitchen layouts
window.CK = window.CK || {};

CK.TILE = 32;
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
// Stage 1: Compact starter kitchen (10 wide x 10 tall)
CK.LAYOUTS = {};

CK.LAYOUTS.stage1 = {
  width: 10,
  height: 10,
  tiles: [
    // Top wall
    ...Array.from({length: 10}, (_, i) => ({x: i, y: 0, type: CK.T.WALL})),
    // Left/right walls (rows 1-8)
    ...Array.from({length: 8}, (_, i) => ({x: 0, y: i + 1, type: CK.T.WALL})),
    ...Array.from({length: 8}, (_, i) => ({x: 9, y: i + 1, type: CK.T.WALL})),
    // Bottom wall
    ...Array.from({length: 10}, (_, i) => ({x: i, y: 9, type: CK.T.WALL})),

    // Pantry bins (row 1)
    {x: 1, y: 1, type: CK.T.PANTRY, data: {ingredient: 'rice'}},
    {x: 2, y: 1, type: CK.T.PANTRY, data: {ingredient: 'bread'}},
    {x: 3, y: 1, type: CK.T.PANTRY, data: {ingredient: 'lettuce'}},
    {x: 4, y: 1, type: CK.T.PANTRY, data: {ingredient: 'cheese'}},
    // Empty bin slots on row 1 (become pantry bins when tier 2 ingredients unlock)
    {x: 5, y: 1, type: CK.T.FLOOR}, {x: 6, y: 1, type: CK.T.FLOOR},
    {x: 7, y: 1, type: CK.T.FLOOR}, {x: 8, y: 1, type: CK.T.FLOOR},

    // Row 2 — walkable path to reach pantry (tier 3 bins replace some of these)
    {x: 1, y: 2, type: CK.T.PATH}, {x: 2, y: 2, type: CK.T.PATH},
    {x: 3, y: 2, type: CK.T.PATH}, {x: 4, y: 2, type: CK.T.PATH},
    {x: 5, y: 2, type: CK.T.PATH}, {x: 6, y: 2, type: CK.T.PATH},
    {x: 7, y: 2, type: CK.T.PATH}, {x: 8, y: 2, type: CK.T.PATH},

    // Row 3 — walkable path
    ...Array.from({length: 8}, (_, i) => ({x: i + 1, y: 3, type: CK.T.PATH})),

    // Row 4 — prep station + empty space for oven
    {x: 1, y: 4, type: CK.T.STATION, data: {station: 'prep'}},
    {x: 2, y: 4, type: CK.T.FLOOR},
    {x: 3, y: 4, type: CK.T.FLOOR},
    {x: 4, y: 4, type: CK.T.FLOOR},
    {x: 5, y: 4, type: CK.T.FLOOR}, {x: 6, y: 4, type: CK.T.FLOOR},
    {x: 7, y: 4, type: CK.T.FLOOR}, {x: 8, y: 4, type: CK.T.FLOOR},

    // Row 5 — walkable path
    ...Array.from({length: 8}, (_, i) => ({x: i + 1, y: 5, type: CK.T.PATH})),

    // Row 6 — serving window + customer area
    {x: 1, y: 6, type: CK.T.SERVE},
    {x: 2, y: 6, type: CK.T.FLOOR},
    {x: 3, y: 6, type: CK.T.DOOR}, // customers stand here
    {x: 4, y: 6, type: CK.T.DOOR},
    {x: 5, y: 6, type: CK.T.DOOR},
    {x: 6, y: 6, type: CK.T.DOOR},
    {x: 7, y: 6, type: CK.T.DOOR},
    {x: 8, y: 6, type: CK.T.FLOOR},

    // Row 7 — walkable path
    ...Array.from({length: 8}, (_, i) => ({x: i + 1, y: 7, type: CK.T.PATH})),

    // Row 8 — register + upgrade board
    {x: 1, y: 8, type: CK.T.REGISTER},
    {x: 2, y: 8, type: CK.T.FLOOR},
    {x: 3, y: 8, type: CK.T.UPGRADE},
    {x: 4, y: 8, type: CK.T.DUMP, data: {label: 'Dump'}},
    {x: 5, y: 8, type: CK.T.FLOOR}, {x: 6, y: 8, type: CK.T.FLOOR},
    {x: 7, y: 8, type: CK.T.FLOOR}, {x: 8, y: 8, type: CK.T.FLOOR},
  ],
  playerStart: {x: 4, y: 5},
  customerSlots: {
    prep: [{x: 1, y: 6}, {x: 2, y: 6}],
  },
};

// Expansion patches — tiles to add/replace when upgrades are purchased
CK.EXPANSIONS = {
  oven: {
    tiles: [
      {x: 4, y: 4, type: CK.T.STATION, data: {station: 'oven'}},
    ],
    customerSlots: { oven: [{x: 4, y: 6}, {x: 5, y: 6}] },
  },
  grill: {
    tiles: [
      {x: 6, y: 4, type: CK.T.STATION, data: {station: 'grill'}},
    ],
    customerSlots: { grill: [{x: 6, y: 6}, {x: 7, y: 6}] },
  },
  stove: {
    tiles: [
      {x: 8, y: 4, type: CK.T.STATION, data: {station: 'stove'}},
    ],
    customerSlots: { stove: [{x: 8, y: 6}] },
  },
  sushi: {
    tiles: [
      {x: 2, y: 4, type: CK.T.STATION, data: {station: 'sushi'}},
    ],
    customerSlots: { sushi: [{x: 3, y: 6}] },
  },
};

// Ingredient unlock patches — add pantry bin when ingredient is unlocked
CK.INGREDIENT_TILES = {
  tomato:    {x: 5, y: 1},
  egg:       {x: 6, y: 1},
  fish:      {x: 7, y: 1},
  chicken:   {x: 8, y: 1},
  nori:      {x: 1, y: 2},
  avocado:   {x: 2, y: 2},
  chocolate: {x: 3, y: 2},
  cream:     {x: 4, y: 2},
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
