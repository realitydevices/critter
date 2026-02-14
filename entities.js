// entities.js — Player movement, worker state machines, customer lifecycle
window.CK = window.CK || {};

// ─── Player ──────────────────────────────────────────────
CK.Player = {
  x: 0, y: 0,           // grid position (integers = at tile center)
  px: 0, py: 0,          // pixel position (for smooth movement)
  targetX: 0, targetY: 0,
  moving: false,
  dir: 'down',
  tray: [],              // ingredient ids on tray
  trayCapacity: CK.TRAY_START,
  charId: 'cat',
  frame: 0,
  pendingDir: null,      // queued direction for continuous movement
  standTimer: 0,         // time spent standing on current tile

  init(charId, startX, startY) {
    this.charId = charId || 'cat';
    this.x = startX;
    this.y = startY;
    this.targetX = startX;
    this.targetY = startY;
    this.px = startX * CK.TILE;
    this.py = startY * CK.TILE;
    this.moving = false;
    this.tray = [];
    this.trayCapacity = CK.TRAY_START;
    this.frame = 0;
    this.pendingDir = null;
    this.standTimer = 0;
  },

  update(dt, keys) {
    this.frame++;

    if (this.moving) {
      // Move toward target
      const speed = CK.PLAYER_SPEED * CK.TILE * dt;
      const tx = this.targetX * CK.TILE;
      const ty = this.targetY * CK.TILE;
      const dx = tx - this.px;
      const dy = ty - this.py;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= speed) {
        // Arrived at target
        this.px = tx;
        this.py = ty;
        this.x = this.targetX;
        this.y = this.targetY;
        this.moving = false;
        this.standTimer = 0;
        // Trigger tile interaction
        this.onArrive();
      } else {
        this.px += (dx / dist) * speed;
        this.py += (dy / dist) * speed;
      }
    }

    if (!this.moving) {
      // Repeat interaction while standing on pantry or station tiles
      const tile = CK.Kitchen.get(this.x, this.y);
      if (tile && tile.type === CK.T.PANTRY) {
        this.standTimer += dt;
        if (this.standTimer >= 0.4) {
          this.standTimer -= 0.4;
          this.pickupIngredient(tile.data.ingredient);
        }
      } else if (tile && tile.type === CK.T.STATION && this.tray.length > 0) {
        this.standTimer += dt;
        if (this.standTimer >= 0.25) {
          this.standTimer -= 0.25;
          this.depositAtStation(tile.data.station);
        }
      } else if (tile && tile.type === CK.T.REGISTER && CK.Customers.pendingCoins > 0) {
        this.standTimer += dt;
        if (this.standTimer >= 0.15) {
          this.standTimer -= 0.15;
          CK.Game.collectCoins();
        }
      } else {
        this.standTimer = 0;
      }

      // Check for held direction (continuous movement)
      let dir = null;
      if (keys.up) dir = 'up';
      else if (keys.down) dir = 'down';
      else if (keys.left) dir = 'left';
      else if (keys.right) dir = 'right';

      if (dir) {
        this.tryMove(dir);
      }
    }
  },

  tryMove(dir) {
    let nx = this.x, ny = this.y;
    if (dir === 'up') ny--;
    else if (dir === 'down') ny++;
    else if (dir === 'left') nx--;
    else if (dir === 'right') nx++;

    this.dir = dir;

    if (CK.Kitchen.isWalkable(nx, ny)) {
      this.targetX = nx;
      this.targetY = ny;
      this.moving = true;
    }
  },

  onArrive() {
    const tile = CK.Kitchen.get(this.x, this.y);
    if (!tile) return;

    switch (tile.type) {
      case CK.T.PANTRY:
        this.pickupIngredient(tile.data.ingredient);
        break;
      case CK.T.STATION:
        this.depositAtStation(tile.data.station);
        break;
      case CK.T.REGISTER:
        CK.Game.collectCoins();
        break;
      case CK.T.UPGRADE:
        CK.UI.showUpgradeMenu();
        break;
      case CK.T.DUMP:
        this.tray = [];
        CK.UI.updateTray();
        CK.UI.showFloating(this.px + CK.TILE / 2, this.py, 'Dumped!', '#AAA');
        break;
    }
  },

  pickupIngredient(ingredientId) {
    if (this.tray.length >= this.trayCapacity) {
      CK.UI.showFloating(this.px + CK.TILE / 2, this.py, 'Tray full!', '#FF4444');
      return;
    }
    this.tray.push(ingredientId);
    CK.UI.updateTray();
    CK.UI.showFloating(this.px + CK.TILE / 2, this.py, '+' + CK.INGREDIENTS[ingredientId].name, CK.INGREDIENTS[ingredientId].color);
  },

  depositAtStation(stationId) {
    if (this.tray.length === 0) return;
    const ws = CK.Workers.get(stationId);
    if (!ws) return;

    // Deposit one item at a time
    for (let i = 0; i < this.tray.length; i++) {
      const ing = this.tray[i];
      const current = ws.stock[ing] || 0;
      if (current < CK.STATION_STOCK_CAP) {
        ws.stock[ing] = current + 1;
        this.tray.splice(i, 1);
        CK.UI.updateTray();
        const ingData = CK.INGREDIENTS[ing];
        CK.UI.showFloating(this.px + CK.TILE / 2, this.py, '+' + ingData.name, '#4CAF50');
        return; // one per call
      }
    }
  },

  render(ctx) {
    const charData = CK.PLAYER_CHARS[this.charId] || CK.PLAYER_CHARS.cat;
    CK.Sprites.animal(ctx, this.px, this.py, charData.bodyColor, charData.earColor, this.dir, this.frame, this.tray);
  },
};

// ─── Workers ─────────────────────────────────────────────
// States: IDLE → CHECKING → COOKING → SERVING
CK.Workers = {
  workers: {},  // stationId → worker state

  init() {
    this.workers = {};
  },

  add(stationId) {
    const stationData = CK.STATIONS[stationId];
    if (!stationData) return;
    const charData = CK.WORKER_CHARS[stationData.worker];
    this.workers[stationId] = {
      stationId,
      charData,
      state: 'IDLE',
      stock: {},           // ingredientId → count
      cookProgress: 0,     // 0 to 1
      cookTime: 0,         // seconds for current recipe
      currentRecipe: null, // recipe id being cooked
      currentOrder: null,  // customer ref
      frame: 0,
      missingIngredient: null,
    };
  },

  get(stationId) {
    return this.workers[stationId] || null;
  },

  update(dt) {
    for (const [stationId, w] of Object.entries(this.workers)) {
      w.frame++;

      switch (w.state) {
        case 'IDLE':
          // Check if there's an order we can fill
          this.checkForOrder(w, stationId);
          break;

        case 'CHECKING':
          // Check if we have ingredients
          if (w.currentRecipe) {
            const recipe = CK.RECIPES[w.currentRecipe];
            const missing = this.findMissing(w, recipe);
            if (missing) {
              w.missingIngredient = missing;
              // Stay in CHECKING, wait for restock
              // Re-check periodically
              if (w.frame % 30 === 0) {
                const stillMissing = this.findMissing(w, recipe);
                if (!stillMissing) {
                  w.missingIngredient = null;
                  this.startCooking(w, recipe);
                }
              }
            } else {
              w.missingIngredient = null;
              this.startCooking(w, recipe);
            }
          } else {
            w.state = 'IDLE';
          }
          break;

        case 'COOKING':
          w.cookProgress += dt / w.cookTime;
          if (w.cookProgress >= 1) {
            w.cookProgress = 1;
            w.state = 'SERVING';
          }
          break;

        case 'SERVING':
          // Serve the dish to the customer
          if (w.currentOrder) {
            CK.Customers.serve(w.currentOrder, w.currentRecipe);
          }
          w.currentRecipe = null;
          w.currentOrder = null;
          w.cookProgress = 0;
          w.state = 'IDLE';
          break;
      }
    }
  },

  checkForOrder(w, stationId) {
    // Find a pending customer order that this station can cook
    const order = CK.Customers.findOrderForStation(stationId);
    if (order) {
      w.currentRecipe = order.recipeId;
      w.currentOrder = order.customer;
      w.state = 'CHECKING';
    }
  },

  findMissing(w, recipe) {
    // Check if station has all needed ingredients
    const needed = {};
    for (const ing of recipe.ingredients) {
      needed[ing] = (needed[ing] || 0) + 1;
    }
    for (const [ing, count] of Object.entries(needed)) {
      if ((w.stock[ing] || 0) < count) return ing;
    }
    return null;
  },

  startCooking(w, recipe) {
    // Consume ingredients from stock
    const needed = {};
    for (const ing of recipe.ingredients) {
      needed[ing] = (needed[ing] || 0) + 1;
    }
    for (const [ing, count] of Object.entries(needed)) {
      w.stock[ing] -= count;
      if (w.stock[ing] <= 0) delete w.stock[ing];
    }
    w.cookTime = recipe.time;
    w.cookProgress = 0;
    w.state = 'COOKING';
  },

  render(ctx) {
    const stationTiles = CK.Kitchen.getStations();
    for (const {x, y, tile} of stationTiles) {
      const stationId = tile.data.station;
      const w = this.workers[stationId];
      if (!w) continue;

      const px = x * CK.TILE;
      const py = (y - 1) * CK.TILE; // Draw worker above station tile

      CK.Sprites.worker(ctx, px, py, w.charData, w.state, w.cookProgress, w.frame);

      // Stock display
      CK.Sprites.stationStock(ctx, px, py, w.stock);

      // Needs indicator
      if (w.state === 'CHECKING' && w.missingIngredient) {
        CK.Sprites.needsIndicator(ctx, px, py, w.missingIngredient);
      }
    }
  },
};

// ─── Customers ───────────────────────────────────────────
CK.Customers = {
  queue: [],         // active customers
  spawnTimer: 0,
  maxQueue: CK.MAX_CUSTOMERS,
  spawnInterval: CK.CUSTOMER_SPAWN_BASE,
  nextId: 1,
  pendingCoins: 0,   // coins waiting at register
  floatingTexts: [], // floating text effects

  init() {
    this.queue = [];
    this.spawnTimer = 2; // short delay before first customer
    this.maxQueue = CK.MAX_CUSTOMERS;
    this.spawnInterval = CK.CUSTOMER_SPAWN_BASE;
    this.nextId = 1;
    this.pendingCoins = 0;
    this.floatingTexts = [];
  },

  update(dt) {
    // Spawn timer
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.queue.length < this.maxQueue) {
      this.spawnCustomer();
      this.spawnTimer = this.spawnInterval;
    }

    // Update happy customers (remove after a delay)
    for (let i = this.queue.length - 1; i >= 0; i--) {
      const c = this.queue[i];
      if (c.happy) {
        c.happyTimer -= dt;
        if (c.happyTimer <= 0) {
          this.queue.splice(i, 1);
        }
      }
    }

    // Update floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 20 * dt;
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  },

  spawnCustomer() {
    // Pick a random recipe that can be cooked at an active station
    const available = this.getAvailableRecipes();
    if (available.length === 0) return;

    const recipeId = available[Math.floor(Math.random() * available.length)];
    const recipe = CK.RECIPES[recipeId];

    // Find an open customer slot
    const slotIdx = this.findOpenSlot();
    if (slotIdx === -1) return;

    const slot = CK.Kitchen.customerSlots[slotIdx];
    this.queue.push({
      id: this.nextId++,
      recipeId,
      recipe,
      slotIdx,
      x: slot.x,
      y: slot.y,
      happy: false,
      happyTimer: 0,
      assigned: false, // whether a worker has claimed this order
      frame: Math.random() * 100 | 0,
    });
  },

  getAvailableRecipes() {
    const result = [];
    const unlockedIngredients = CK.Game.state.unlockedIngredients;
    const unlockedStations = CK.Game.state.unlockedStations;

    for (const [id, recipe] of Object.entries(CK.RECIPES)) {
      // Station must be unlocked
      if (!unlockedStations.includes(recipe.station)) continue;
      // All ingredients must be unlocked
      const allUnlocked = recipe.ingredients.every(ing => {
        const data = CK.INGREDIENTS[ing];
        return data.tier === 1 || unlockedIngredients.includes(ing);
      });
      if (allUnlocked) result.push(id);
    }
    return result;
  },

  findOpenSlot() {
    const usedSlots = new Set(this.queue.map(c => c.slotIdx));
    for (let i = 0; i < CK.Kitchen.customerSlots.length; i++) {
      if (!usedSlots.has(i)) return i;
    }
    return -1;
  },

  findOrderForStation(stationId) {
    for (const c of this.queue) {
      if (c.happy || c.assigned) continue;
      if (c.recipe.station === stationId) {
        c.assigned = true;
        return {recipeId: c.recipeId, customer: c};
      }
    }
    return null;
  },

  serve(customer, recipeId) {
    const recipe = CK.RECIPES[recipeId];
    if (!recipe) return;

    customer.happy = true;
    customer.happyTimer = 1.2;

    // Add coins to register
    const value = Math.floor(recipe.value * (1 + (CK.Game.state.sellBonus || 0)));
    this.pendingCoins += value;

    // Floating coin text
    const slot = CK.Kitchen.customerSlots[customer.slotIdx];
    if (slot) {
      this.floatingTexts.push({
        x: slot.x * CK.TILE + CK.TILE / 2,
        y: slot.y * CK.TILE,
        text: '+' + value,
        color: '#FFD700',
        life: 1.5,
      });
    }

    CK.UI.updateCoins();
  },

  render(ctx) {
    for (const c of this.queue) {
      const px = c.x * CK.TILE;
      const py = c.y * CK.TILE;
      c.frame++;

      CK.Sprites.customer(ctx, px, py, c.recipeId, c.happy, c.frame);

      if (!c.happy) {
        // Compute which ingredients the station is missing for this order
        const w = CK.Workers.get(c.recipe.station);
        const missing = new Set();
        if (w) {
          const needed = {};
          for (const ing of c.recipe.ingredients) {
            needed[ing] = (needed[ing] || 0) + 1;
          }
          for (const [ing, count] of Object.entries(needed)) {
            if ((w.stock[ing] || 0) < count) missing.add(ing);
          }
        }
        CK.Sprites.thoughtBubble(ctx, px, py, c.recipe.name, c.recipe.ingredients, missing);
      }
    }

    // Render coins at register
    const registerTiles = CK.Kitchen.findTiles(CK.T.REGISTER);
    if (registerTiles.length > 0 && this.pendingCoins > 0) {
      const r = registerTiles[0];
      CK.Sprites.coins(ctx, r.x * CK.TILE, r.y * CK.TILE, Math.ceil(this.pendingCoins / 5));
    }

    // Floating texts
    for (const ft of this.floatingTexts) {
      CK.Sprites.floatingText(ctx, ft.x, ft.y, ft.text, ft.color, Math.min(1, ft.life));
    }
  },
};
