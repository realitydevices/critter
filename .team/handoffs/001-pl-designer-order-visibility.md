# Thought Bubble Redesign & Station-Aligned Customer Layout

**From:** ProductLead
**To:** Designer
**Status:** pending

## Context

Players can't tell what customers are ordering. The thought bubbles are too small (7px icons, 5px font) and the recipe name isn't shown. All customers line up in one generic row regardless of which station cooks their order. For a kids' game, this is a core loop blocker: if you can't read orders, you can't prioritize restocking.

Reference: `briefs/customer-order-visibility.md`, TASK.md § Customer System, TASK.md § Look & Feel.

## Instructions

### 1. Thought Bubble Redesign

Specify dimensions, font sizes, colors, and layout for a bubble that shows:
- **Recipe name** (e.g., "Rice Ball", "Toast") — this is the primary info
- **Ingredient icons** — small but legible, showing what the dish needs
- **Missing vs. available status** — visual distinction so the player knows at a glance whether the station has what it needs

Current bubble is 22px tall with 7px icons — needs to be substantially bigger. Work within the pastel/cozy aesthetic from TASK.md.

### 2. Customer Positioning

Stations sit on row 4 at these x positions: prep(1), sushi(2), oven(4), grill(6), stove(8). Customers currently fill row 6 as a flat queue (x:3–7).

Design how customers distribute across row 6 aligned to their target station's column. Address:
- What happens when a station has 2+ waiting customers? (horizontal stacking? offset?)
- How do you avoid overlap between adjacent stations? (prep at x:1 and sushi at x:2 are tight)
- How does this look when only 1–2 stations are unlocked vs. all 5?

### 3. Station Color Indicator on Customer Sprite

Small visual cue on the customer sprite matching the station's color. Should be subtle enough not to compete with the thought bubble but visible enough to help at a glance. Specify: what element (hat? outline? badge?), what color source, placement.

## Files Involved

- `sprites.js` — current `thoughtBubble()` (~line 270–339), current `customer()` (~line 223–267)
- `data.js` — `CK.STATIONS` color definitions

Designer does NOT modify these files — output is a visual spec that the Engineer implements.

## Acceptance Criteria

- Spec includes exact pixel dimensions, font sizes, and hex colors for the new thought bubble
- Spec includes a positioning scheme for per-station customer slots on row 6, with overflow handling
- Spec includes station color indicator design with placement and color mapping
- All specs are concrete enough that the Engineer doesn't need to make aesthetic judgments

## Notes

Product decisions already made (don't revisit):
- Spatial grouping (lining up at station) is the primary signal, not labeling the station in the bubble
- Recipe name is shown in the bubble — dish name over raw ingredient list
- Generic customerSlots array is being replaced by per-station slots (Architect is designing that structure separately)
