# Critter Kitchen

A cozy browser-based kitchen game. You play as a cute animal running around a top-down pixel art kitchen — collecting ingredients, stocking workstations, and keeping the orders flowing. Workers handle the cooking; your job is the supply chain.

## How to Play

Open `index.html` in any modern browser. No build tools or server needed.

### Controls

- **Arrow keys / WASD** — Move your character
- **That's it.** Everything else is automatic:
  - Walk on an ingredient bin — picks it up onto your tray
  - Walk on a workstation — deposits ingredients into its stock
  - Walk on the register — collects earned coins
  - Walk on the upgrade board — opens the shop
  - Walk on the dump bin — empties your tray

### The Loop

1. Check which stations are running low (workers show a red **!** when they need ingredients)
2. Run to the pantry bins along the top wall and walk over them to load your tray
3. Run to the station and walk on it to deliver
4. Workers cook and serve customers automatically
5. Coins pile up at the register — walk over it to collect
6. Spend coins at the upgrade board to unlock new stations, ingredients, and tray upgrades

### Upgrades

| Category | Examples |
|----------|---------|
| Stations | Oven, Grill, Stove, Sushi Bar — each adds a new worker and recipes |
| Ingredients | Tomato, Egg, Fish, Chicken, Nori, Avocado, Chocolate, Cream |
| Tray capacity | 4 &rarr; 6 &rarr; 8 |
| Customer flow | More customer slots, faster spawn rate |

### Recipes

Start with Rice Balls, unlock up to 15 recipes across 5 stations — from Toast and Salad to California Rolls and Chocolate Cake.

## Save System

Progress auto-saves to localStorage every 30 seconds and on tab close. Click "Reset Save" in the bottom-right corner to start over.

## Tech

Pure HTML/CSS/JS + Canvas. No frameworks, no build step. Pixel art drawn with canvas primitives (rectangles, arcs). Canvas auto-scales to fit your screen.

### Dev Dependencies

- **[Playwright](https://playwright.dev/)** — Browser automation for testing

Install with:

```
npm install
npx playwright install chromium
```

## Files

| File | Purpose |
|------|---------|
| `index.html` | Canvas element, CSS, script tags, HTML overlay |
| `data.js` | Static data: recipes, ingredients, stations, upgrades, layouts |
| `sprites.js` | Pixel art drawing functions using canvas primitives |
| `kitchen.js` | Tile map: build, lookup, render, expansion |
| `entities.js` | Player movement, worker state machines, customer lifecycle |
| `ui.js` | HUD, upgrade menu, character select |
| `game.js` | Game loop, state management, input, save/load |
