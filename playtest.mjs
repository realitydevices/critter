// playtest.mjs — Playwright script to play-test Critter Kitchen
// Usage: node playtest.mjs [scenario]
// Scenarios: quick (default), explore, earn
//
// Takes screenshots at key moments and reports what it sees.

import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFileSync, existsSync, mkdirSync } from 'fs';
import { resolve, extname } from 'path';

const GAME_DIR = new URL('.', import.meta.url).pathname;
const TESTS_DIR = resolve(GAME_DIR, 'tests', 'playtest');
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png' };

// Each run gets a timestamped folder: tests/playtest/{scenario}_{timestamp}/
function makeRunDir(scenario) {
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const dir = resolve(TESTS_DIR, `${scenario}_${ts}`);
  mkdirSync(dir, { recursive: true });
  return dir;
}

// ── Tiny static file server ──
function startServer(port = 3099) {
  return new Promise((res) => {
    const srv = createServer((req, resp) => {
      const filePath = resolve(GAME_DIR, req.url === '/' ? 'index.html' : req.url.slice(1));
      if (!existsSync(filePath)) { resp.writeHead(404); resp.end(); return; }
      const ext = extname(filePath);
      resp.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      resp.end(readFileSync(filePath));
    });
    srv.listen(port, () => res(srv));
  });
}

// ── Helpers ──
let shotIndex = 0;
let runDir = '';
async function screenshot(page, label) {
  const name = `${String(shotIndex++).padStart(2, '0')}_${label}.png`;
  const path = resolve(runDir, name);
  await page.screenshot({ path, fullPage: true });
  console.log(`  📸 ${name}`);
  return path;
}

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function holdKey(page, key, ms) {
  await page.keyboard.down(key);
  await sleep(ms);
  await page.keyboard.up(key);
}

async function getGameState(page) {
  return page.evaluate(() => ({
    coins: CK.Game.state.coins,
    tray: CK.Player.tray.slice(),
    trayCapacity: CK.Player.trayCapacity,
    playerPos: { x: CK.Player.x, y: CK.Player.y },
    paused: CK.Game.paused,
    charSelectActive: CK.UI.charSelectActive,
    upgradeMenuOpen: CK.UI.upgradeMenuOpen,
    pendingCoins: CK.Customers?.pendingCoins || 0,
    workerStocks: Object.fromEntries(
      Object.entries(CK.Workers?.workers || {}).map(([k, w]) => [k, w.stock])
    ),
  }));
}

function report(label, state) {
  console.log(`\n── ${label} ──`);
  console.log(`  Player: (${state.playerPos.x}, ${state.playerPos.y})`);
  console.log(`  Tray: [${state.tray.join(', ')}] (${state.tray.length}/${state.trayCapacity})`);
  console.log(`  Coins: ${state.coins}  Pending: ${state.pendingCoins}`);
  if (Object.keys(state.workerStocks).length) {
    for (const [sid, stock] of Object.entries(state.workerStocks)) {
      const items = Object.entries(stock).filter(([, v]) => v > 0);
      if (items.length) console.log(`  Station ${sid}: ${items.map(([k, v]) => `${k}×${v}`).join(', ')}`);
    }
  }
}

// ── Scenarios ──

async function scenarioQuick(page) {
  console.log('\n=== Scenario: Quick Smoke Test ===');

  // 1. Character select
  let state = await getGameState(page);
  if (state.charSelectActive) {
    console.log('Character select is showing — picking first character...');
    await screenshot(page, 'char_select');
    await page.click('.char-option');
    await sleep(500);
    await screenshot(page, 'after_char_select');
  }

  // 2. Look around — take initial screenshot
  state = await getGameState(page);
  report('Initial State', state);
  await screenshot(page, 'initial');

  // 3. Walk to a pantry tile (move left a few tiles to find ingredients)
  console.log('\nWalking around to pick up ingredients...');
  await holdKey(page, 'ArrowLeft', 800);
  await sleep(300);
  await holdKey(page, 'ArrowUp', 800);
  await sleep(500);
  state = await getGameState(page);
  report('After moving left+up', state);
  await screenshot(page, 'after_move_1');

  // Try walking to more tiles
  await holdKey(page, 'ArrowDown', 1200);
  await sleep(500);
  state = await getGameState(page);
  report('After moving down', state);
  await screenshot(page, 'after_move_2');

  await holdKey(page, 'ArrowRight', 1200);
  await sleep(500);
  state = await getGameState(page);
  report('After moving right', state);
  await screenshot(page, 'after_move_3');

  // 4. Try picking up ingredients by walking over pantry tiles
  // Walk in a pattern to hit pantry tiles (typically along edges)
  console.log('\nExploring kitchen edges for pantry tiles...');
  await holdKey(page, 'ArrowUp', 1500);
  await sleep(500);
  await holdKey(page, 'ArrowLeft', 1500);
  await sleep(500);
  state = await getGameState(page);
  report('After exploring', state);
  await screenshot(page, 'after_explore');

  // 5. Walk to station area
  console.log('\nHeading toward station area...');
  await holdKey(page, 'ArrowDown', 1000);
  await sleep(500);
  await holdKey(page, 'ArrowRight', 500);
  await sleep(500);
  state = await getGameState(page);
  report('Near stations', state);
  await screenshot(page, 'near_stations');

  // 6. Head to serve/register area
  console.log('\nHeading toward serve area...');
  await holdKey(page, 'ArrowRight', 1500);
  await sleep(500);
  await holdKey(page, 'ArrowDown', 1000);
  await sleep(500);
  state = await getGameState(page);
  report('Near serve area', state);
  await screenshot(page, 'near_serve');

  // 7. Wait a bit for customers to spawn, workers to cook
  console.log('\nWaiting 5s for game activity...');
  await sleep(5000);
  state = await getGameState(page);
  report('After waiting', state);
  await screenshot(page, 'after_wait');

  // 8. Final overview
  console.log('\nDone! Final state:');
  state = await getGameState(page);
  report('Final', state);
  await screenshot(page, 'final');
}

async function scenarioExplore(page) {
  console.log('\n=== Scenario: Explore All Tiles ===');

  // Select character if needed
  let state = await getGameState(page);
  if (state.charSelectActive) {
    await page.click('.char-option');
    await sleep(500);
  }

  // Get the kitchen layout to know where tiles are
  const tileInfo = await page.evaluate(() => {
    const tiles = [];
    for (const [key, tile] of CK.Kitchen.tiles) {
      const [x, y] = key.split(',').map(Number);
      tiles.push({ x, y, type: tile.type, data: tile.data });
    }
    return { tiles, width: CK.Kitchen.width, height: CK.Kitchen.height };
  });

  console.log(`Kitchen: ${tileInfo.width}×${tileInfo.height}, ${tileInfo.tiles.length} tiles`);

  // Group tiles by type
  const byType = {};
  for (const t of tileInfo.tiles) {
    byType[t.type] = byType[t.type] || [];
    byType[t.type].push(t);
  }
  for (const [type, tiles] of Object.entries(byType)) {
    const locations = tiles.slice(0, 3).map(t => `(${t.x},${t.y})`).join(' ');
    console.log(`  ${type}: ${tiles.length} tiles — ${locations}${tiles.length > 3 ? '...' : ''}`);
  }

  await screenshot(page, 'explore_overview');

  // Walk to each notable tile type
  for (const type of ['pantry', 'station', 'serve', 'register', 'upgrade', 'dump']) {
    const tiles = byType[type];
    if (!tiles?.length) continue;

    const target = tiles[0];
    console.log(`\nNavigating to ${type} at (${target.x}, ${target.y})...`);

    // Teleport player for efficient exploration
    await page.evaluate(({ x, y }) => {
      CK.Player.x = x; CK.Player.y = y;
      CK.Player.targetX = x; CK.Player.targetY = y;
      CK.Player.px = x * CK.TILE; CK.Player.py = y * CK.TILE;
      CK.Player.moving = false;
      CK.Player.standTimer = 0;
      CK.Player.onArrive();
    }, { x: target.x, y: target.y });

    await sleep(800);
    state = await getGameState(page);
    report(`At ${type} (${target.x},${target.y})`, state);
    await screenshot(page, `at_${type}`);
  }
}

async function scenarioEarn(page) {
  console.log('\n=== Scenario: Full Earn Loop ===');

  // Select character
  let state = await getGameState(page);
  if (state.charSelectActive) {
    await page.click('.char-option');
    await sleep(500);
  }

  // Get tile positions
  const tiles = await page.evaluate(() => {
    const result = {};
    for (const [key, tile] of CK.Kitchen.tiles) {
      const [x, y] = key.split(',').map(Number);
      const ttype = tile.type;
      if (!result[ttype]) result[ttype] = [];
      result[ttype].push({ x, y, data: tile.data });
    }
    return result;
  });

  // 1. Pick up ingredients from pantry
  console.log('\n1. Picking up ingredients from pantry...');
  const pantries = tiles.pantry || [];
  for (const p of pantries.slice(0, 3)) {
    await page.evaluate(({ x, y }) => {
      CK.Player.x = x; CK.Player.y = y;
      CK.Player.targetX = x; CK.Player.targetY = y;
      CK.Player.px = x * CK.TILE; CK.Player.py = y * CK.TILE;
      CK.Player.moving = false;
      CK.Player.standTimer = 0;
      CK.Player.onArrive();
    }, { x: p.x, y: p.y });
    await sleep(600);
  }
  state = await getGameState(page);
  report('After picking up ingredients', state);
  await screenshot(page, 'earn_pickup');

  // 2. Deliver to station
  console.log('\n2. Delivering to station...');
  const stations = tiles.station || [];
  if (stations.length) {
    const s = stations[0];
    await page.evaluate(({ x, y }) => {
      CK.Player.x = x; CK.Player.y = y;
      CK.Player.targetX = x; CK.Player.targetY = y;
      CK.Player.px = x * CK.TILE; CK.Player.py = y * CK.TILE;
      CK.Player.moving = false;
      CK.Player.standTimer = 0;
      CK.Player.onArrive();
    }, { x: s.x, y: s.y });
    await sleep(600);
  }
  state = await getGameState(page);
  report('After station delivery', state);
  await screenshot(page, 'earn_station');

  // 3. Wait for cooking + customers
  console.log('\n3. Waiting for cooking and customers (10s)...');
  await sleep(10000);
  state = await getGameState(page);
  report('After waiting for cooking', state);
  await screenshot(page, 'earn_cooking');

  // 4. Go to register to collect coins
  console.log('\n4. Collecting coins at register...');
  const registers = tiles.register || [];
  if (registers.length) {
    const r = registers[0];
    await page.evaluate(({ x, y }) => {
      CK.Player.x = x; CK.Player.y = y;
      CK.Player.targetX = x; CK.Player.targetY = y;
      CK.Player.px = x * CK.TILE; CK.Player.py = y * CK.TILE;
      CK.Player.moving = false;
      CK.Player.standTimer = 0;
      CK.Player.onArrive();
    }, { x: r.x, y: r.y });
    await sleep(600);
  }
  state = await getGameState(page);
  report('After register', state);
  await screenshot(page, 'earn_register');

  // 5. Repeat loop a couple times
  console.log('\n5. Running 2 more pickup-deliver-collect loops...');
  for (let loop = 0; loop < 2; loop++) {
    for (const p of pantries.slice(0, 3)) {
      await page.evaluate(({ x, y }) => {
        CK.Player.x = x; CK.Player.y = y;
        CK.Player.targetX = x; CK.Player.targetY = y;
        CK.Player.px = x * CK.TILE; CK.Player.py = y * CK.TILE;
        CK.Player.moving = false;
        CK.Player.standTimer = 0;
        CK.Player.onArrive();
      }, { x: p.x, y: p.y });
      await sleep(400);
    }
    if (stations.length) {
      const s = stations[0];
      await page.evaluate(({ x, y }) => {
        CK.Player.x = x; CK.Player.y = y;
        CK.Player.targetX = x; CK.Player.targetY = y;
        CK.Player.px = x * CK.TILE; CK.Player.py = y * CK.TILE;
        CK.Player.moving = false;
        CK.Player.standTimer = 0;
        CK.Player.onArrive();
      }, { x: s.x, y: s.y });
      await sleep(400);
    }
    await sleep(8000);
    if (registers.length) {
      const r = registers[0];
      await page.evaluate(({ x, y }) => {
        CK.Player.x = x; CK.Player.y = y;
        CK.Player.targetX = x; CK.Player.targetY = y;
        CK.Player.px = x * CK.TILE; CK.Player.py = y * CK.TILE;
        CK.Player.moving = false;
        CK.Player.standTimer = 0;
        CK.Player.onArrive();
      }, { x: r.x, y: r.y });
      await sleep(600);
    }
  }

  state = await getGameState(page);
  report('Final after earn loops', state);
  await screenshot(page, 'earn_final');
}

// ── Main ──
const scenario = process.argv[2] || 'quick';
const scenarios = { quick: scenarioQuick, explore: scenarioExplore, earn: scenarioEarn };

if (!scenarios[scenario]) {
  console.error(`Unknown scenario: ${scenario}. Available: ${Object.keys(scenarios).join(', ')}`);
  process.exit(1);
}

runDir = makeRunDir(scenario);

console.log(`Starting playtest — scenario: ${scenario}`);
console.log(`Artifacts: ${runDir}`);

const server = await startServer();
console.log('Server running on http://localhost:3099');

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });

// Clear localStorage so we start fresh
await page.goto('http://localhost:3099');
await page.evaluate(() => localStorage.clear());
await page.reload();
await sleep(1000);

console.log('Game loaded.');

try {
  await scenarios[scenario](page);
} catch (err) {
  console.error('Playtest error:', err);
  await screenshot(page, 'error');
}

await browser.close();
server.close();
console.log(`\nPlaytest complete. Artifacts in ${runDir}`);
