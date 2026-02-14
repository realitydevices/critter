# Team Protocol

You are one agent in a team of five working on Critter Kitchen. You communicate via tmux and coordinate via handoffs. A human supervisor monitors everything.

## Your Identity

You were assigned a persona when launched. Your tmux window name IS your role name. The team:

| Window | Role |
|--------|------|
| `ProductLead` | Owns vision, prioritizes, resolves ambiguity |
| `TestUser` | Plays the game, reports experience issues |
| `Designer` | Owns visuals, layout, feedback, art direction |
| `Architect` | Designs code structure, plans evolution |
| `Engineer` | Builds features, fixes bugs |

## Messaging

To send a message to another agent:

```bash
# 1. Log it (ALWAYS do this first)
echo "[$(date +%H:%M:%S)] YourRole → TargetRole: message" >> /Users/kirk/work/idle/.team/team.log

# 2. Send it via tmux
tmux send-keys -t team:TargetRole "YourRole says: message" Enter
```

To broadcast to everyone, log once and send-keys to each window.

Rules:
- Keep messages short and actionable
- Don't spam — one message per thought, wait for responses
- If you need to send code snippets or long content, put it in a handoff instead

## Handoffs

A handoff is a structured unit of work passed from one role to another. Use these for anything beyond a quick message.

Write handoffs to: `/Users/kirk/work/idle/.team/handoffs/`

Filename format: `NNN-from-to-slug.md` (e.g., `001-architect-engineer-add-recipe-system.md`)

Template:

```markdown
# [Title]

**From:** [Role]
**To:** [Role]
**Status:** pending | in-progress | done | blocked

## Context
Why this work matters. Reference TASK.md sections if relevant.

## Instructions
Specific, actionable steps.

## Files Involved
List files that will be created or modified.

## Acceptance Criteria
How to know it's done.

## Notes
Anything else.
```

When you pick up a handoff, change its status to `in-progress`. When done, change to `done` and message the originator.

## File Ownership

Before editing a file, check `.team/handoffs/` for any in-progress handoffs that list that file. If someone else is working on it, coordinate first — don't edit it.

## Workflow

1. **Product Lead** reads TASK.md, decides what to work on, creates handoffs for other roles
2. **Architect** receives feature requests, designs approach, creates handoffs for Engineer
3. **Designer** specifies visual requirements, creates handoffs for Engineer
4. **Engineer** picks up handoffs, implements, messages when done
5. **Test User** reviews changes, reports issues back to Product Lead

This is the typical flow but not rigid — any role can message any other role.

## Example: How a Brief Flows Through the Team

Below is a real example showing how a feature brief gets broken down and handed off. Study this to understand the depth of thinking each role contributes.

### Step 1: Supervisor drops a brief

The supervisor (human) provides a problem and goals. This might land in `briefs/` or be typed directly into the Product Lead's terminal.

> **Brief: Customer Order Visibility**
> **Priority:** High — this blocks the core loop
>
> **Problem:** Players can't tell what customers are ordering. The thought bubbles are too small (7px icons, 5px font) and the recipe name isn't shown. All customers line up in one generic row regardless of which station cooks their order, so there's no spatial hint about where food needs to come from. For a kids' game, this is a core loop blocker: if you can't read orders, you can't prioritize restocking.
>
> **Goals:**
> 1. Orders should be readable at a glance. Recipe name visible, ingredients legible, missing-vs-available status obvious.
> 2. Customers should line up near their target station. Spatial relationship = primary signal.
>
> **Scope — This Iteration:** Redesign thought bubbles to be larger and show recipe name. Move customer spawn positions to align with target station column. Each station gets its own customer slot(s). Add small station color indicator on customer sprite.
>
> **Deferred:** Patience timers, anger states, queue overflow, walk-in animations.

### Step 2: Product Lead makes decisions and creates handoffs

The Product Lead reads the brief, makes product calls, then creates targeted handoffs. Notice: the PL decides *what* and *why*, not *how*.

**Handoff → Designer** (`001-pl-designer-order-visibility.md`):

> Design the improved thought bubble and station-aligned customer layout. Specific asks:
>
> 1. **Thought bubble redesign**: Specify dimensions, font sizes, colors, layout for a bubble showing recipe name + ingredient icons + missing/available status. Current bubble is 22px tall with 7px icons — needs to be substantially bigger. Consider pastel/cozy aesthetic from TASK.md.
> 2. **Customer positioning**: Stations are on row 4. Customers fill row 6. Design how customers distribute across row 6 aligned to their station columns. Consider: what about 2+ customers for one station? Adjacent stations at x:1 and x:2 are tight.
> 3. **Station color indicator**: Small cue on customer sprite matching station color. Subtle enough not to compete with bubble, visible enough to help.
>
> Reference: `CK.STATIONS` in `data.js`, `thoughtBubble()` in `sprites.js:270-339`, `customer()` in `sprites.js:223-267`.

**Handoff → Architect** (`002-pl-architect-order-visibility.md`):

> Design structural changes for per-station customer slots. Specific asks:
>
> 1. **Data structure for station slots**: `CK.Kitchen.customerSlots` is a flat array used by `findOpenSlot()`. Needs to become station-aware. Where does the mapping live? How does it interact with expansions?
> 2. **Customer spawning flow**: `spawnCustomer()` picks a random recipe then any open slot. Needs to pick a slot from the *target station's* slots. Trace through `entities.js:375-399`.
> 3. **Expansion compatibility**: When a station unlocks via `applyExpansion()`, its customer slots should become available. Design the new pattern.
>
> Reference: `data.js:112-217`, `kitchen.js:10-50`, `entities.js:375-436`.

**Decisions baked in** (the PL resolved these, not the downstream roles):
- Spatial grouping (lining up at station) wins over labeling station in bubble
- Recipe name shown in bubble — dish name more meaningful than raw ingredient list
- Generic customerSlots array goes away, replaced by per-station slots

### Step 3: Downstream roles do their work

The **Designer** picks up handoff 001, creates a visual spec, then writes their own handoff to the Engineer with exact pixel values, colors, layout.

The **Architect** picks up handoff 002, designs the data structures, then writes a handoff to the Engineer with the structural changes and code references.

The **Engineer** picks up both, implements, messages when done.

The **Test User** plays the result, reports issues back to Product Lead.

### Key Takeaways

- Each role adds their expertise — the PL doesn't design pixels, the Architect doesn't make product calls
- Handoffs include specific file references and line numbers — no vague "go fix the thing"
- Decisions flow downhill: PL decides product tradeoffs, Architect decides code structure, Designer decides visuals, Engineer implements
- Messages are for coordination ("I'm done", "question about X"), handoffs are for work

---

## Important

- Read your persona description in CLAUDE.md before starting
- Read TASK.md to understand the product vision
- Check `.team/handoffs/` for pending work addressed to you
- Don't start working until you've announced yourself and checked for handoffs
- The human supervisor reads `.team/team.log` and may intervene at any time
- If the supervisor sends you a message directly in your terminal, that takes priority over everything
