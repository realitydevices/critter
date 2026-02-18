// game.js — Game loop (rAF + delta time), state management, input, save/load
window.CK = window.CK || {};

CK.Game = {
  canvas: null,
  ctx: null,
  lastTime: 0,
  paused: false,
  keys: {up: false, down: false, left: false, right: false},
  camera: {x: 0, y: 0}, // Camera offset in pixels
  state: {
    coins: 0,
    charId: null,       // null = needs character select
    purchased: [],      // upgrade ids
    unlockedStations: ['prep'],
    unlockedIngredients: [], // tier 2+ ingredient ids
    trayCapacity: CK.TRAY_START,
    maxCustomers: CK.MAX_CUSTOMERS,
    spawnInterval: CK.CUSTOMER_SPAWN_BASE,
    sellBonus: 0,
    playerX: null,
    playerY: null,
    workerStocks: {},   // stationId → stock
    stationLevels: {},  // stationId → level (1-5)
    pendingCoins: 0,
  },
  saveTimer: 0,

  init() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;

    // Try to load saved game
    const loaded = this.load();

    // Load image assets (non-blocking — color fallbacks until loaded)
    CK.Assets.load();

    // Build kitchen
    CK.Kitchen.init('stage1');

    if (loaded) {
      // Re-apply all purchased upgrades to rebuild kitchen state
      for (const upId of this.state.purchased) {
        const up = CK.UPGRADES.find(u => u.id === upId);
        if (up) this.applyUpgrade(up, true); // silent
      }
    }

    // Size canvas
    this.resizeCanvas();

    // Init workers for unlocked stations
    CK.Workers.init();
    for (const sid of this.state.unlockedStations) {
      CK.Workers.add(sid);
      // Restore stock if saved
      if (this.state.workerStocks[sid]) {
        CK.Workers.get(sid).stock = {...this.state.workerStocks[sid]};
      }
    }

    // Init customers
    CK.Customers.init();
    CK.Customers.maxQueue = this.state.maxCustomers;
    CK.Customers.spawnInterval = this.state.spawnInterval;
    CK.Customers.pendingCoins = this.state.pendingCoins || 0;

    // Init player — validate saved position against current layout
    const layout = CK.LAYOUTS.stage1;
    let startX = this.state.playerX != null ? this.state.playerX : layout.playerStart.x;
    let startY = this.state.playerY != null ? this.state.playerY : layout.playerStart.y;
    if (!CK.Kitchen.isWalkable(startX, startY)) {
      startX = layout.playerStart.x;
      startY = layout.playerStart.y;
    }
    CK.Player.init(this.state.charId || 'bunny', startX, startY);
    CK.Player.trayCapacity = this.state.trayCapacity;

    // Init UI
    CK.UI.init();

    // Setup input
    this.setupInput();

    // Show character select if first time
    if (!this.state.charId) {
      CK.UI.showCharSelect();
    }

    // Start loop
    this.lastTime = performance.now();
    requestAnimationFrame(t => this.loop(t));

    // Resize on window change
    window.addEventListener('resize', () => this.fitToScreen());

    // Save on tab close
    window.addEventListener('beforeunload', () => this.save());
  },

  resizeCanvas() {
    this.fitToScreen();
  },

  fitToScreen() {
    this.canvas.width = CK.VIEWPORT_WIDTH * CK.TILE;
    this.canvas.height = CK.VIEWPORT_HEIGHT * CK.TILE;
    const scale = Math.min(
      window.innerWidth / this.canvas.width,
      window.innerHeight / this.canvas.height
    );
    this.canvas.style.width = (this.canvas.width * scale) + 'px';
    this.canvas.style.height = (this.canvas.height * scale) + 'px';
  },

  setupInput() {
    const keyMap = {
      'ArrowUp': 'up', 'w': 'up', 'W': 'up',
      'ArrowDown': 'down', 's': 'down', 'S': 'down',
      'ArrowLeft': 'left', 'a': 'left', 'A': 'left',
      'ArrowRight': 'right', 'd': 'right', 'D': 'right',
    };

    document.addEventListener('keydown', e => {
      // Let UI handle first
      if (CK.UI.handleKey(e.key)) {
        e.preventDefault();
        return;
      }

      if (keyMap[e.key]) {
        this.keys[keyMap[e.key]] = true;
        e.preventDefault();
      }

      // Escape to close upgrade menu
      if (e.key === 'Escape' && CK.UI.upgradeMenuOpen) {
        CK.UI.hideUpgradeMenu();
        e.preventDefault();
      }
    });

    document.addEventListener('keyup', e => {
      if (keyMap[e.key]) {
        this.keys[keyMap[e.key]] = false;
      }
    });
  },

  loop(time) {
    const dt = Math.min((time - this.lastTime) / 1000, 0.1); // cap at 100ms
    this.lastTime = time;

    if (!this.paused) {
      this.update(dt);
    }
    this.render();

    // Auto-save timer
    this.saveTimer += dt * 1000;
    if (this.saveTimer >= CK.SAVE_INTERVAL) {
      this.saveTimer = 0;
      this.save();
    }

    requestAnimationFrame(t => this.loop(t));
  },

  update(dt) {
    CK.Player.update(dt, this.keys);
    CK.Workers.update(dt);
    CK.Customers.update(dt);
  },

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.imageSmoothingEnabled = false;

    // Update camera to center on player
    const targetCamX = CK.Player.px - (CK.VIEWPORT_WIDTH * CK.TILE) / 2 + CK.TILE / 2;
    const targetCamY = CK.Player.py - (CK.VIEWPORT_HEIGHT * CK.TILE) / 2 + CK.TILE / 2;

    // Clamp camera to map bounds
    const maxCamX = CK.Kitchen.pixelWidth() - CK.VIEWPORT_WIDTH * CK.TILE;
    const maxCamY = CK.Kitchen.pixelHeight() - CK.VIEWPORT_HEIGHT * CK.TILE;
    this.camera.x = Math.max(0, Math.min(maxCamX, targetCamX));
    this.camera.y = Math.max(0, Math.min(maxCamY, targetCamY));

    // Render layers with camera offset
    CK.Kitchen.render(ctx, this.camera);
    CK.Workers.render(ctx, this.camera);
    CK.Customers.render(ctx, this.camera);
    CK.Player.render(ctx, this.camera);
  },

  collectCoins() {
    if (CK.Customers.pendingCoins > 0) {
      // Collect a chunk at a time (one per timer tick)
      const chunk = Math.min(CK.Customers.pendingCoins, 5);
      this.state.coins += chunk;
      CK.Customers.pendingCoins -= chunk;
      CK.UI.updateCoins();
      CK.UI.showFloating(
        CK.Player.px + CK.TILE / 2,
        CK.Player.py,
        '+' + chunk,
        '#FFD700'
      );
    }
  },

  applyUpgrade(up, silent) {
    switch (up.type) {
      case 'station':
        if (!this.state.unlockedStations.includes(up.target)) {
          this.state.unlockedStations.push(up.target);
        }
        CK.Kitchen.applyExpansion(up.target);
        CK.Workers.add(up.target);
        this.resizeCanvas();
        break;

      case 'tray':
        this.state.trayCapacity = up.value;
        CK.Player.trayCapacity = up.value;
        break;

      case 'ingredient':
        if (!this.state.unlockedIngredients.includes(up.target)) {
          this.state.unlockedIngredients.push(up.target);
        }
        CK.Kitchen.addPantryBin(up.target);
        break;

      case 'maxcust':
        this.state.maxCustomers = up.value;
        CK.Customers.maxQueue = up.value;
        break;

      case 'spawnrate':
        this.state.spawnInterval = up.value;
        CK.Customers.spawnInterval = up.value;
        break;

      case 'station_level':
        if (!this.state.stationLevels) this.state.stationLevels = {};
        this.state.stationLevels[up.target] = up.level;
        break;
    }

    if (!silent) {
      CK.UI.updateTray();
      CK.UI.updateCoins();
    }
  },

  // ─── Save / Load ──────────────────────────────────────
  save() {
    // Snapshot worker stocks
    this.state.workerStocks = {};
    for (const [sid, w] of Object.entries(CK.Workers.workers)) {
      this.state.workerStocks[sid] = {...w.stock};
    }
    this.state.playerX = CK.Player.x;
    this.state.playerY = CK.Player.y;
    this.state.pendingCoins = CK.Customers.pendingCoins;

    try {
      localStorage.setItem('critter_kitchen_save', JSON.stringify(this.state));
    } catch (e) {
      // localStorage might be full or unavailable
    }
  },

  load() {
    try {
      const data = localStorage.getItem('critter_kitchen_save');
      if (data) {
        const saved = JSON.parse(data);
        // Merge with defaults
        this.state = {...this.state, ...saved};
        return true;
      }
    } catch (e) {
      // corrupt save, ignore
    }
    return false;
  },

  resetSave() {
    // Reset state to defaults first so any autosave that fires before
    // the page unloads writes clean values, not the current session.
    this.state = {
      coins: 0,
      charId: null,
      purchased: [],
      unlockedStations: ['prep'],
      unlockedIngredients: [],
      trayCapacity: CK.TRAY_START,
      maxCustomers: CK.MAX_CUSTOMERS,
      spawnInterval: CK.CUSTOMER_SPAWN_BASE,
      sellBonus: 0,
      playerX: null,
      playerY: null,
      workerStocks: {},
      stationLevels: {},
      pendingCoins: 0,
    };
    // Also zero live worker stocks so save() can't re-snapshot them
    // into localStorage before the reload completes.
    for (const w of Object.values(CK.Workers.workers)) {
      w.stock = {};
    }
    localStorage.removeItem('critter_kitchen_save');
    location.reload();
  },
};

// Boot
window.addEventListener('DOMContentLoaded', () => {
  CK.Game.init();
});
