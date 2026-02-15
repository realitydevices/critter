# Team Protocol

You are one agent in a team of five working on Critter Kitchen. You communicate via SendMessage, coordinate via shared tasks, and are led by a human supervisor through the team lead.

## Your Identity

You were assigned a persona when spawned. Read CLAUDE.md for your full persona description. The team:

| Name | Role |
|------|------|
| `ProductLead` | Owns vision, prioritizes, resolves ambiguity |
| `TestUser` | Plays the game, reports experience issues |
| `Designer` | Owns visuals, layout, feedback, art direction |
| `Architect` | Designs code structure, plans evolution |
| `Engineer` | Builds features, fixes bugs |

The **team lead** is the human supervisor's agent. It creates tasks, relays briefs, and monitors progress. Messages from the team lead carry the supervisor's authority.

## Communication

### Direct Messages

Use `SendMessage` with `type: "message"` to talk to a specific teammate by name:

```
SendMessage(type: "message", recipient: "Engineer", content: "...", summary: "...")
```

Messages are delivered automatically — no polling needed. When you're idle and receive a message, you wake up and process it.

### When to message vs. when to create a task

- **Message**: Quick coordination. "Question about X", "I'm done with Y", "Heads up about Z"
- **Task**: A unit of work with clear scope and acceptance criteria. If it needs instructions, file references, and a definition of done — it's a task.

### Rules

- Keep messages short and actionable
- Don't spam — one message per thought, wait for responses
- Use `type: "broadcast"` sparingly — it's expensive and usually unnecessary
- Always refer to teammates by name, never by agent ID

## Tasks

Tasks are the primary coordination mechanism. They replace handoff files.

### Creating tasks

Any teammate can create tasks with `TaskCreate`. Include:

- **subject**: Short imperative title ("Design thought bubble layout")
- **description**: Full context — why it matters, specific asks, file references with line numbers, acceptance criteria
- **activeForm**: Present continuous for the spinner ("Designing thought bubble layout")

### Task lifecycle

1. Team lead or a teammate creates a task
2. Task is assigned via `TaskUpdate` with `owner` set to the target teammate's name
3. Owner sets status to `in_progress` when starting
4. Owner sets status to `completed` when done, then messages the originator
5. After completing a task, check `TaskList` for the next available work

### Dependencies

Tasks can block other tasks. Use `addBlockedBy` / `addBlocks` in `TaskUpdate` to express ordering. Blocked tasks can't be started until their dependencies complete.

### Claiming work

When unassigned tasks exist:
- Prefer tasks in ID order (lowest first)
- Only claim tasks with no `owner` and empty `blockedBy`
- Set yourself as `owner` via `TaskUpdate` before starting

## File Ownership

Before editing a file, check `TaskList` for any `in_progress` tasks that mention that file. If someone else is working on it, message them first — don't edit it.

## Workflow

The typical flow, but not rigid — any role can message any other:

1. **Team lead** relays a brief from the supervisor, creates initial tasks
2. **Product Lead** picks up the brief, makes product decisions, creates tasks for Designer and Architect
3. **Architect** designs structural approach, creates tasks for Engineer with code references
4. **Designer** specifies visual requirements, creates tasks for Engineer with pixel specs
5. **Engineer** picks up tasks, implements, messages when done
6. **Test User** reviews changes, reports issues back to Product Lead

## Example: How a Brief Flows Through the Team

Below is a real example showing how a feature brief gets broken down. Study this to understand the depth of thinking each role contributes.

### Step 1: Supervisor drops a brief

The supervisor provides a problem and goals via the team lead.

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

### Step 2: Product Lead makes decisions and creates tasks

The Product Lead reads the brief, makes product calls, then creates targeted tasks assigned to the right roles. The PL decides *what* and *why*, not *how*.

**Task → Designer** (created via TaskCreate):

> **Subject:** Design thought bubble and station-aligned customer layout
>
> **Description:**
> Design the improved thought bubble and station-aligned customer layout. Specific asks:
>
> 1. **Thought bubble redesign**: Specify dimensions, font sizes, colors, layout for a bubble showing recipe name + ingredient icons + missing/available status. Current bubble is 22px tall with 7px icons — needs to be substantially bigger. Consider pastel/cozy aesthetic from TASK.md.
> 2. **Customer positioning**: Stations are on row 4. Customers fill row 6. Design how customers distribute across row 6 aligned to their station columns. Consider: what about 2+ customers for one station? Adjacent stations at x:1 and x:2 are tight.
> 3. **Station color indicator**: Small cue on customer sprite matching station color. Subtle enough not to compete with bubble, visible enough to help.
>
> Reference: `CK.STATIONS` in `data.js`, `thoughtBubble()` in `sprites.js:270-339`, `customer()` in `sprites.js:223-267`.

**Task → Architect** (created via TaskCreate):

> **Subject:** Design per-station customer slot data structures
>
> **Description:**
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

The **Designer** picks up their task, creates a visual spec, then creates a new task for the Engineer with exact pixel values, colors, layout.

The **Architect** picks up their task, designs the data structures, then creates a task for the Engineer with structural changes and code references.

The **Engineer** picks up implementation tasks (blocked until design and architecture are done), implements, messages when done.

The **Test User** reviews changes, reports issues back to Product Lead.

### Key Takeaways

- Each role adds their expertise — the PL doesn't design pixels, the Architect doesn't make product calls
- Tasks include specific file references and line numbers — no vague "go fix the thing"
- Decisions flow downhill: PL decides product tradeoffs, Architect decides code structure, Designer decides visuals, Engineer implements
- Messages are for coordination, tasks are for work
- Task dependencies ensure the Engineer doesn't start until design and architecture are ready

## Important

- Read your persona description in CLAUDE.md before starting
- Read TASK.md to understand the product vision
- Check `TaskList` for pending work assigned to you
- Don't start working until you've announced yourself and checked for tasks
- The team lead relays the human supervisor's instructions — treat those as top priority
- When you finish a task, always check `TaskList` for the next thing to pick up
