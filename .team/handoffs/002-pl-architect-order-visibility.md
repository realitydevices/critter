# Per-Station Customer Slots — Structural Design

**From:** ProductLead
**To:** Architect
**Status:** pending

## Context

Customer order visibility requires customers to line up near their target station instead of in a generic queue. This means the flat `customerSlots` array needs to become station-aware, and the spawning/slot-finding logic needs to route customers to station-specific positions.

Reference: `briefs/customer-order-visibility.md`, TASK.md § Customer System.

## Instructions

### 1. Data Structure for Station Slots

Currently `CK.Kitchen.customerSlots` is a flat array of `{x, y}` used by `CK.Customers.findOpenSlot()`. Design a replacement that:
- Maps each station to its own set of customer slot positions
- Lives in `data.js` (alongside existing layout/expansion data)
- Supports variable slot counts per station (some stations may get more customer capacity than others)

### 2. Customer Spawning Flow

Currently `spawnCustomer()` in `entities.js` (~line 375–399):
1. Picks a random recipe from available recipes
2. Finds any open slot via `findOpenSlot()`
3. Creates customer at that slot

Redesign this so:
1. Recipe is still picked randomly from available
2. The target station is determined from the recipe
3. A slot is found from that station's slot pool specifically
4. If no slot is available for that station, the customer doesn't spawn (or specify alternative behavior)

Trace through `entities.js:375-436` and specify exactly what changes.

### 3. Expansion Compatibility

When a station unlocks via `applyExpansion()` in `kitchen.js` (~line 10–50), its customer slots should become available. Currently expansions push to a generic `customerSlots` array. Design how:
- Expansion data in `data.js` includes per-station slot definitions
- `applyExpansion()` registers those slots for the newly unlocked station
- The initial kitchen setup (stage 1) also uses this same pattern for the starter station(s)

## Files Involved

- `data.js` — layouts (~line 112–217), expansions, new slot definitions
- `kitchen.js` — `init()`, `applyExpansion()` (~line 10–50)
- `entities.js` — `spawnCustomer()`, `findOpenSlot()` (~line 375–436)

Architect does NOT modify these files — output is a structural design that the Engineer implements.

## Acceptance Criteria

- Design specifies the new data structure with concrete field names and example values
- Design traces through the spawn flow and specifies each function change
- Design covers how expansions register station slots
- Design addresses edge case: what happens when a station's slots are full?
- Design is compatible with the Designer's positioning work (customers on row 6, aligned to station columns)

## Notes

Product decisions already made (don't revisit):
- Generic customerSlots array is being replaced — this is confirmed
- Spatial grouping is the primary UX signal for order routing
- Designer is working on the visual positioning in parallel (handoff 001) — coordinate on row 6 slot positions if needed
