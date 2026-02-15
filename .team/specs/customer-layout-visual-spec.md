# Visual Spec: Thought Bubble Redesign & Station-Aligned Customers

## 1. Thought Bubble Redesign

### Current State
- 22px tall, 7px ingredient squares, 5px font
- No recipe name shown
- Hard to read at a glance

### New Layout

The bubble has two rows: recipe name on top, ingredient icons on bottom.

```
+------------------------+
|    Rice Ball           |  <- recipe name row (8px font)
|  [■] [■] [■]          |  <- ingredient icons row (10px squares)
+------------------------+
     \/ (tail)
```

### Dimensions

| Property | Value | Notes |
|----------|-------|-------|
| Bubble width | `max(60, ingCount * 14 + 12)` px | Min 60px so short names fit; 14px per ingredient + padding |
| Bubble height | 34px | 14px name row + 14px icon row + 6px padding (3px top, 3px middle) |
| Corner radius | 6px | Slightly rounder than current 4px for cozy feel |
| Tail height | 6px | Triangle below bubble pointing to customer |
| Bubble Y offset | `py - 44` | 34px bubble + 6px tail + 4px gap above head |

### Recipe Name Row

| Property | Value |
|----------|-------|
| Font | `bold 8px monospace` |
| Color | `#5D4037` (warm brown) |
| Alignment | center, baseline at `bubbleY + 12` |
| Truncation | None needed — longest name "Deluxe Sushi Platter" at 8px bold fits ~80px; bubble width accommodates |

### Ingredient Icons Row

| Property | Value |
|----------|-------|
| Icon size | 10px x 10px (up from 7px) |
| Spacing | 14px center-to-center (10px icon + 4px gap) |
| Y position | `bubbleY + 20` (3px below name row) |
| X start | centered in bubble: `cx - (ingCount * 14) / 2 + 2` |

### Ingredient Icon States

**Available** (station has this ingredient):
- Fill: ingredient's `color` from `CK.INGREDIENTS`
- Border: 1px `#6B8E5B` (muted sage green) — softer than current `#4CAF50`
- No overlay

**Missing** (station needs this ingredient):
- Fill: ingredient's `color` at 40% opacity — `ctx.globalAlpha = 0.4` then restore
- Border: 1.5px `#D32F2F` (muted red)
- Red X overlay: 1.5px strokes, `#D32F2F`, from corner insets (1px, 1px) to (9px, 9px)

### Bubble Colors

| Element | Color | Notes |
|---------|-------|-------|
| Background fill | `#FFFDF5` | Warm white, not pure white — cozy |
| Border stroke | `#C9B99A` | Warm tan border, not grey — matches pastel kitchen |
| Border width | 1px | |
| Tail fill | Same as background `#FFFDF5` | |
| Tail stroke | Same as border `#C9B99A` | |

### Drop Shadow (subtle)

Before drawing the bubble, draw a shadow:
- `ctx.shadowColor = 'rgba(0,0,0,0.1)'`
- `ctx.shadowBlur = 3`
- `ctx.shadowOffsetX = 1`
- `ctx.shadowOffsetY = 1`
- Reset shadow after drawing bubble background (before drawing contents)

---

## 2. Station-Aligned Customer Positioning

### Principle

Customers line up on row 6 in columns aligned with their target station on row 4. This spatial relationship is the primary signal for which station needs ingredients.

### Station Positions (row 4)

| Station | Column (x) | Unlocked |
|---------|-----------|----------|
| Prep Counter | 1 | Start |
| Sushi Bar | 2 | Expansion |
| Oven | 4 | Expansion |
| Grill | 6 | Expansion |
| Stove | 8 | Expansion |

### Customer Slot Assignments (row 6)

Each station gets 2 slots. Primary slot is directly below the station column. Secondary slot is one tile to the right (+1 x). This handles the common case of 2 customers ordering from the same station.

| Station | Slot 1 (x, y) | Slot 2 (x, y) | Notes |
|---------|---------------|---------------|-------|
| Prep | (1, 6) | (2, 6) | Slot 2 overlaps sushi primary — OK because sushi unlocks later |
| Sushi | (2, 6) | (3, 6) | Shares slot with prep secondary when both active — see overflow rules |
| Oven | (4, 6) | (5, 6) | Clean, no overlap |
| Grill | (6, 6) | (7, 6) | Clean, no overlap |
| Stove | (8, 6) | (8, 6) | Only 1 slot (wall at x:9). Stove gets fewer customers — late game station, high-value dishes |

### Overlap Resolution (Prep + Sushi at x:2)

When both Prep and Sushi are unlocked, x:2 is claimed by both. Resolution:
- Sushi primary gets x:2. Prep secondary shifts to x:3.
- Updated prep slots when sushi is active: (1, 6) and (3, 6).
- The Architect should handle this in expansion logic: when sushi unlocks, reassign prep's secondary slot.

### Slot Availability Rules

- Slots only exist for unlocked stations
- At game start, only Prep slots (1,6) and (2,6) are available, plus the generic DOOR slots (3-7) for overflow
- As stations unlock, their slots become available
- Customers always try their station's slots first. If both are full, the customer does not spawn (wait for a slot to open)

### Visual Column Alignment

To reinforce the station-customer connection, draw a subtle vertical guide:
- A 1px dashed line (or dotted) from below the station tile (y=4, bottom) to above the customer row (y=6, top)
- Color: station's color at 15% opacity
- Only drawn when a customer is present in that station's column
- **Deferred** — implement only if the spatial alignment alone isn't clear enough in playtesting

---

## 3. Station Color Indicator on Customer

### Design

A small colored dot on the customer's body that matches their target station's color. Positioned as a "badge" on the upper-right of the body circle.

### Specs

| Property | Value |
|----------|-------|
| Shape | Filled circle |
| Radius | 3px |
| Position | `(cx + 5, by - 3)` — upper-right of body circle (body center is cx, by with r=8) |
| Fill color | `CK.STATIONS[recipe.station].color` |
| Border | 1px white (`#FFF`) stroke around the dot — makes it pop against any body color |

### Why a dot, not a stripe or hat

- Minimal footprint — doesn't compete with the thought bubble above
- Badge pattern is universally readable (notification dot)
- The white border ensures contrast against all body colors
- At scaled-up canvas size (2x-3x), a 3px dot renders as 6-9px — clearly visible

---

## 4. Implementation Notes for Engineer

### File changes

1. **`sprites.js:270-339`** — Rewrite `thoughtBubble()` with new dimensions, two-row layout, warm colors
2. **`sprites.js:223-267`** — Add station color dot to `customer()` after drawing body, before drawing head
3. **`data.js:155-162`** — Change DOOR tiles and `customerSlots` to per-station positions (coordinate with Architect's data structure)
4. **`data.js:180-205`** — Update expansion `customerSlots` to add station-specific slots

### `thoughtBubble()` signature change

Current: `thoughtBubble(ctx, px, py, recipeName, ingredients, missingSet)`

Add station parameter: `thoughtBubble(ctx, px, py, recipeName, ingredients, missingSet, stationId)`

The `stationId` isn't used in the bubble itself (recipe name is the label), but future iterations might use it. **Actually, skip this** — YAGNI. Keep current signature.

### `customer()` signature change

Current: `customer(ctx, px, py, recipe, happy, frame)`

The `recipe` param is currently just the recipe ID string used for color hashing. To draw the station dot, the Engineer needs the station ID. Options:
- Pass the full recipe object instead of just the ID
- Pass stationId as an additional parameter

Recommend: pass `stationId` as a new parameter: `customer(ctx, px, py, recipe, happy, frame, stationId)`

The call site in `entities.js:471` has access to `c.recipe.station` (via the customer's recipe object), so this is straightforward.

### Bubble overflow / clipping

Bubbles for customers at x:1 might extend past the left canvas edge. Add a clamp:
```
const bubbleX = Math.max(1, cx - bubbleW / 2);
```
Similarly for right edge — clamp to `canvasWidth - bubbleW - 1`. The canvas width is `CK.Kitchen.pixelWidth()`.

### Z-ordering

Thought bubbles should draw on top of everything in the customer row. Current draw order already handles this (customers draw after kitchen). No change needed, but verify bubbles from adjacent customers don't overlap badly. With 14px spacing per ingredient and min 32px between customers (one tile), bubbles for 2-ingredient recipes won't overlap. 5-ingredient recipes (Deluxe Sushi: ~82px wide) will overhang into adjacent tiles — acceptable since it's the premium recipe and visually signals importance.
