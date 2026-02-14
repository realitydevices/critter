# Critter Kitchen

A cozy, browser-based kitchen game where you control a cute animal character, running around a top-down kitchen to collect ingredients, cook dishes, serve customers, and collect money. For kids — free and shareable.

## Core Concept

You play as a little animal runner in a top-down pixel art kitchen. Walk over marked floor tiles to automatically pick up and put down items — no buttons needed beyond movement. Your job is to **keep the workstations stocked with ingredients**. Each station has a worker (chef) with their own local ingredient stock. When a customer orders, the worker checks their local stock, cooks from it, and serves automatically. If they run out, they wait. You keep them supplied by running ingredients from the main pantry to the stations. The busier the kitchen, the more running you do. Hire helper runners who work autonomously (but slower). When you're away, helpers keep restocking.

## Look & Feel

- **Pixel art** style — small, charming sprites with minimal animation (walk cycle, carry animation, happy emote)
- **Top-down view** — kitchen as a tile map the player walks around
- **Pastel palette** — soft, cozy colors. Warm kitchen vibes
- **Marked tiles** — glowing/pulsing floor markers show where to stand for auto-interactions
- **Tech** — web-based (HTML/CSS/JS + Canvas), localStorage for save/load

## Controls

- **Arrow keys / WASD** — move your character around the kitchen
- **That's it.** Everything else is automatic:
  - Stand on an ingredient tile → auto-picks up that ingredient onto your tray
  - Stand on a workstation tile → auto-deposits ingredients from your tray into station's local stock
  - Stand on cash register tile → auto-collects coins
  - Stand on upgrade board tile → opens upgrade menu (arrow keys to navigate, Enter to buy)
- Workers handle cooking and serving entirely on their own
- Player character moves smoothly on the tile map
- **Tray system** — player carries ingredients to restock stations. Walk over Rice, Rice, Rice → tray has 3 Rice. Or walk over Rice, Fish, Nori → tray has one of each. Deliver to a station to top up its local stock

## Kitchen Layout (Top-Down)

The kitchen physically grows as you unlock stations. Starts tiny, expands room by room.

### Stage 1 (Starter Kitchen)
```
+---------------------------+
|  [Rice] [Bread]           |  <- Pantry bins (top wall)
|  [Lettuce] [Cheese]       |
|    .                      |
|  [Prep Counter + Worker]  |
|    .                      |
|  [Serving Window]  ☺ ☺ ☺  |  <- Customers waiting
|    .                      |
|  [Register]  [Upgrades]   |
+---------------------------+
  . = marked floor tile (walk path)
```

### Stage 2 (First Expansion)
```
+----------------------------------------+
|  [Rice][Bread][Lettuce][Cheese]         |
|  [Fish][Chicken][Tomato][Egg]           |  <- Tier 2 unlocked
|    .           .                        |
|  [Prep Counter]    [Oven]               |  <- New station
|    .           .                        |
|  [Serving Window]  ☺ ☺ ☺ ☺ ☺           |  <- More customers
|    .                                    |
|  [Register]  [Upgrades]                 |
+----------------------------------------+
```

### Stage 3+ (Full Kitchen)
```
+--------------------------------------------------+
|  [Rice][Bread][Lettuce][Cheese]                   |
|  [Fish][Chicken][Tomato][Egg]                     |
|  [Nori][Avocado][Chocolate][Cream]                |  <- Tier 3
|    .        .        .        .                   |
|  [Prep]   [Oven]   [Grill]  [Stove]              |
|    .        .        .        .                   |
|                [Sushi Bar]                        |
|                    .                              |
|  [Serving Window]  ☺ ☺ ☺ ☺ ☺ ☺ ☺ ☺              |
|    .                                              |
|  [Register]  [Upgrades]                           |
+--------------------------------------------------+
```

## Gameplay Mechanics

### The Core Loop (Movement Only)

1. **Check stations** — See which stations are running low on ingredients (visual indicator: stock icons deplete, warning when empty)
2. **Grab ingredients** — Walk over ingredient tiles at the Pantry. Each tile you step on adds that ingredient to your tray. Walk over Rice 3 times → 3 Rice on your tray
3. **Restock a station** — Walk onto the station's marked tile. Ingredients auto-drop from your tray into the station's local stock
4. **Workers handle the rest** — When a customer orders, the worker checks local stock, pulls ingredients, cooks (progress bar), and serves the finished dish to the Serving Window automatically
5. **Collect coins** — Coins accumulate visibly at the Cash Register (little coin sprites pile up). Walk over the register tile to auto-collect
6. **Upgrade** — Walk onto the Upgrade Board tile to open the shop menu

**The player never touches finished dishes or serves customers directly.** Your role is supply chain — keep the ingredients flowing so the workers can keep cooking. The better you keep stations stocked, the faster orders get filled.

### Customer System

- Customers arrive at the Serving Window in a queue
- Each customer has a **thought bubble** showing the dish they want
- They wait patiently (no timer, no failure) — but more customers waiting = more potential income
- Customer arrival rate increases as your kitchen grows
- Orders are routed to the appropriate station automatically
- When a worker finishes a dish, it's served to the customer automatically (worker walks/slides it to the window, or it appears there)
- Customers show a **happy emote** when served, then leave
- Coins are deposited at the Register

### Station Workers & Local Stock

- Each workstation has a **worker animal** and a **local ingredient stock**
- Workers **don't move** — they stand at their station
- **Auto-cook loop:** Worker checks order queue → checks local stock → if ingredients available, starts cooking → finishes → serves to customer → repeats
- If local stock is missing an ingredient, worker **waits** with a visual indicator (thought bubble showing what they need, or a red "!" icon)
- **Local stock display:** Small ingredient icons with counts shown next to each station (e.g., Rice x3, Fish x1). Depletes visibly as workers use them
- **Stock capacity:** Each station has a max local stock (e.g., 5 of each ingredient at level 1, upgradeable). Prevents hoarding infinite ingredients
- The player's entire job is reading what's needed and keeping stations supplied

### Tray / Carrying

- The player carries a **tray** that holds multiple ingredients (not limited to one recipe)
- Walking over ingredient bins auto-adds to the tray (one per step-on, or hold to keep adding?)
- **Tray capacity** — starts at 4, upgradeable (6, 8, etc.). Bigger tray = fewer trips = more efficient
- Visual feedback: ingredients appear as small icons following the player or stacked on sprite
- Walk onto a station tile → all relevant ingredients auto-deposit into that station's local stock
- If you pick up wrong ingredients, walk onto a "reset" tile at the pantry to dump your tray back
- Strategy: load up your tray with what multiple stations need, then do a delivery run

### Idle / Helper System

- **Helper runners** — additional animal characters you can hire to do what you do: run ingredients from the pantry to stations
- Helpers are the idle mechanic — when you close the game, helpers keep restocking stations, workers keep cooking, coins keep flowing
- **Player is always faster** — active play earns 3-5x more. Incentivizes playing without punishing being away
- **Helper upgrades** — speed, tray capacity, which stations they prioritize
- Helpers navigate the kitchen autonomously, reading station stock levels and restocking the most depleted ones

## Ingredients (~12)

Unlocked in tiers. Each ingredient gets its own bin tile at the Pantry wall.

| Tier | Ingredients | Unlock Cost |
|------|------------|-------------|
| 1 (Starter) | Rice, Bread, Lettuce, Cheese | Free / tutorial |
| 2 (Mid) | Fish, Chicken, Tomato, Egg | ~50-200 coins |
| 3 (Late) | Nori (seaweed), Avocado, Chocolate, Cream | ~500-2000 coins |

## Recipes (~15)

Predefined recipe book. Recipes become available when you have the required ingredients unlocked and the right station built.

| Recipe | Ingredients | Station | Sell Value | Cook Time |
|--------|-----------|---------|------------|-----------|
| Rice Ball | Rice | Prep Counter | 5 | 3s |
| Toast | Bread | Oven | 5 | 3s |
| Salad | Lettuce + Tomato | Prep Counter | 15 | 5s |
| Grilled Cheese | Bread + Cheese | Grill | 20 | 6s |
| Omelette | Egg + Cheese | Stove | 25 | 6s |
| Egg Sandwich | Bread + Egg + Lettuce | Prep Counter | 35 | 8s |
| Grilled Chicken | Chicken + Tomato | Grill | 40 | 8s |
| Avocado Toast | Bread + Avocado | Prep Counter | 45 | 7s |
| Sushi Roll | Rice + Fish + Nori | Sushi Bar | 50 | 10s |
| Chicken Sandwich | Bread + Chicken + Lettuce + Tomato | Prep Counter | 55 | 10s |
| California Roll | Rice + Fish + Avocado + Nori | Sushi Bar | 70 | 12s |
| Chicken Salad | Lettuce + Chicken + Tomato + Egg | Prep Counter | 60 | 10s |
| Fish Stew | Fish + Tomato + Egg | Stove | 65 | 12s |
| Chocolate Cake | Egg + Chocolate + Cream | Oven | 80 | 15s |
| Deluxe Sushi Platter | Rice + Fish + Avocado + Nori + Egg | Sushi Bar | 100 | 18s |

## Workstations (5)

Each comes with its own worker animal. Kitchen physically expands when you buy a new station.

| Station | Unlock Cost | Worker | Recipes |
|---------|------------|--------|---------|
| Prep Counter | Free (starter) | Cat | Rice Ball, Salad, Egg Sandwich, Avocado Toast, Chicken Sandwich, Chicken Salad |
| Oven | 100 coins | Hamster | Toast, Chocolate Cake |
| Grill | 200 coins | Raccoon | Grilled Cheese, Grilled Chicken |
| Stove | 350 coins | Penguin | Omelette, Fish Stew |
| Sushi Bar | 500 coins | Otter | Sushi Roll, California Roll, Deluxe Sushi Platter |

Station upgrades (levels 1-5):
- Faster cook time (-15% per level)
- Higher sell value (+10% per level)
- Upgrade costs scale exponentially

## Characters

**Player character:** Pick at game start from: Cat, Fox, Bunny, Red Panda

**Station workers:** Fixed animals at each station (see table above). They're always there, they just cook. They have idle animations and react when food is delivered or finished.

**Helper runners:** Unlockable animals that run ingredients/dishes like the player does. ~3-4 available to hire as you progress.

## Progression Flow

1. **Tutorial** — Tiny kitchen. Prep Counter + Cat worker. Customer wants a Rice Ball. Cat needs Rice. Walk to Rice bin, walk to Prep Counter to deliver. Cat cooks and serves automatically. Walk to Register to collect coins. Done!
2. **Early game** — More customers arrive. Unlock Tier 2 ingredients. Buy Oven (kitchen expands!). Juggling two stations
3. **Mid game** — Buy Grill and Stove. Hire first helper runner. Kitchen is getting busy. Higher-value recipes available
4. **Late game** — Sushi Bar unlocked. Tier 3 ingredients. Multiple helpers running around. Player focuses on the premium orders

## Save System

- Auto-save to localStorage every 30s + on tab close
- Calculate idle earnings on return based on helper throughput
- "Welcome back!" screen showing what helpers earned while away

## Open Questions

- [ ] Game name — "Critter Kitchen" working title
- [ ] Tray capacity — starting at 4 feels right? Upgradeable to 6, 8?
- [ ] Station stock capacity — how much can each station hold locally? (5 per ingredient type?)
- [ ] Kitchen layout — exact tile positions need design. How big is each stage?
- [ ] Pixel art scope for v1 — minimum sprite list: player (4-dir walk + carry), 5 worker animals (idle + cooking), ~12 ingredient icons, ~15 dish icons, station sprites, customer sprites, UI elements
- [ ] Sound — add later or v1?
- [ ] Mobile — touch/virtual d-pad as stretch goal?
