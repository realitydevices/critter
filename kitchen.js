// kitchen.js — Tile map: build from layout data, lookup, render, expansion
window.CK = window.CK || {};

CK.Kitchen = {
  tiles: new Map(),    // "x,y" → {type, data}
  width: 0,
  height: 0,
  customerSlots: {},  // stationId → [{x, y}, ...]

  init(layoutId) {
    this.tiles.clear();
    const layout = CK.LAYOUTS[layoutId || 'stage1'];
    this.width = layout.width;
    this.height = layout.height;
    this.customerSlots = {};
    for (const [stationId, slots] of Object.entries(layout.customerSlots)) {
      this.customerSlots[stationId] = slots.map(s => ({...s}));
    }

    for (const t of layout.tiles) {
      this.set(t.x, t.y, t.type, t.data);
    }
  },

  key(x, y) {
    return x + ',' + y;
  },

  set(x, y, type, data) {
    this.tiles.set(this.key(x, y), {type, data: data || null});
  },

  get(x, y) {
    return this.tiles.get(this.key(x, y)) || null;
  },

  isWalkable(x, y) {
    const tile = this.get(x, y);
    if (!tile) return false;
    return tile.type !== CK.T.WALL;
  },

  // Apply expansion patch (adding station, new tiles)
  applyExpansion(expansionId) {
    const exp = CK.EXPANSIONS[expansionId];
    if (!exp) return;
    for (const t of exp.tiles) {
      this.set(t.x, t.y, t.type, t.data);
    }
    if (exp.customerSlots) {
      for (const [stationId, slots] of Object.entries(exp.customerSlots)) {
        if (!this.customerSlots[stationId]) {
          this.customerSlots[stationId] = [];
        }
        this.customerSlots[stationId].push(...slots.map(s => ({...s})));
      }
    }
  },

  // Add pantry bin for unlocked ingredient
  addPantryBin(ingredientId) {
    const pos = CK.INGREDIENT_TILES[ingredientId];
    if (!pos) return;
    this.set(pos.x, pos.y, CK.T.PANTRY, {ingredient: ingredientId});
  },

  // Render all tiles
  render(ctx, camera) {
    camera = camera || {x: 0, y: 0};

    // Clear viewport
    ctx.fillStyle = '#2C2416';
    ctx.fillRect(0, 0, CK.VIEWPORT_WIDTH * CK.TILE, CK.VIEWPORT_HEIGHT * CK.TILE);

    // Only render visible tiles
    const startX = Math.floor(camera.x / CK.TILE);
    const startY = Math.floor(camera.y / CK.TILE);
    const endX = startX + CK.VIEWPORT_WIDTH + 1;
    const endY = startY + CK.VIEWPORT_HEIGHT + 1;

    for (const [key, tile] of this.tiles) {
      const [x, y] = key.split(',').map(Number);
      if (x >= startX && x <= endX && y >= startY && y <= endY) {
        CK.Sprites.tile(ctx, x, y, tile.type, tile.data, camera);
      }
    }
  },

  // Find all tiles of a given type
  findTiles(type, filterFn) {
    const results = [];
    for (const [key, tile] of this.tiles) {
      if (tile.type === type) {
        if (!filterFn || filterFn(tile)) {
          const [x, y] = key.split(',').map(Number);
          results.push({x, y, tile});
        }
      }
    }
    return results;
  },

  // Get all station tiles
  getStations() {
    return this.findTiles(CK.T.STATION);
  },

  // Get canvas pixel dimensions
  pixelWidth() { return this.width * CK.TILE; },
  pixelHeight() { return this.height * CK.TILE; },
};
