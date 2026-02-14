# Brief: Customer Order Visibility

**Author:** Product Lead
**Priority:** High — this blocks the core loop
**Date:** 2025-02-15

## Problem

Players can't tell what customers are ordering. The thought bubbles are too small (7px icons, 5px font) and the recipe name isn't shown at all. Additionally, all customers line up in one generic row regardless of which station cooks their order, so there's no spatial hint about where food needs to come from.

For a kids' game, this is a core loop blocker: if you can't read orders, you can't prioritize restocking.

## Goals

1. **Orders should be readable at a glance.** Recipe name visible, ingredients legible, missing-vs-available status obvious.
2. **Customers should line up near their target station.** The spatial relationship between "customer" and "station" should be the primary signal — no decoding needed.

## Scope — This Iteration

- Redesign thought bubbles to be larger and show the recipe name
- Move customer spawn positions to align with their target station's column
- Each station gets its own customer slot(s) on the customer row
- Add a small station color indicator on the customer sprite as a secondary cue

## Deferred

- Customer patience timers / anger states
- Queue overflow handling (too many orders for one station)
- Customer walk-in animations

## Decisions Made

- **Lining up at the station wins over labeling the station in the bubble.** Spatial grouping is more intuitive for kids than reading text labels. The bubble focuses on "what they want" while position tells you "where it goes."
- **Recipe name shown in bubble.** The dish name ("Onigiri", "Toast") is more meaningful to players than a raw ingredient list.
- **Generic customerSlots array goes away.** Replaced by per-station slot definitions.

---

## Handoff → Designer

Design the improved thought bubble and station-aligned customer layout. Specific asks:

1. **Thought bubble redesign**: Specify dimensions, font sizes, colors, and layout for a bubble that shows recipe name + ingredient icons + missing/available status. Current bubble is 22px tall with 7px icons — it needs to be substantially bigger. Consider the pastel/cozy aesthetic from TASK.md.

2. **Customer positioning**: Stations are on row 4 at x positions: prep(1), sushi(2), oven(4), grill(6), stove(8). Customers currently fill row 6 (x:3-7). Design how customers distribute across row 6 aligned to their station columns. Consider: what happens when a station has 2+ waiting customers? How do you avoid overlap between adjacent stations (prep at x:1 and sushi at x:2 are tight)?

3. **Station color indicator on customer**: Small visual cue on the customer sprite that matches the station color. Should be subtle enough not to compete with the thought bubble but visible enough to help.

Reference: `CK.STATIONS` colors in `data.js`, current `thoughtBubble()` in `sprites.js:270-339`, current `customer()` in `sprites.js:223-267`.

---

## Handoff → Architect

Design the structural changes to support per-station customer slots. Specific asks:

1. **Data structure for station slots**: Currently `CK.Kitchen.customerSlots` is a flat array of `{x, y}` used by `CK.Customers.findOpenSlot()`. This needs to become station-aware. Design where this mapping lives (likely `data.js`) and how it interacts with the expansion system (stations unlock via `CK.EXPANSIONS`).

2. **Customer spawning flow**: Currently `spawnCustomer()` picks a random recipe, then finds any open slot. It needs to pick a slot from the *target station's* slots. Trace through `entities.js:375-399` and specify what changes.

3. **Expansion compatibility**: When a station is unlocked via `applyExpansion()` in `kitchen.js`, its customer slots should become available. Currently expansions add to a generic `customerSlots` array. Design the new pattern.

Reference: `data.js:112-217` (layouts + expansions), `kitchen.js:10-50` (init + expansion), `entities.js:375-436` (customer spawning + slot logic).
