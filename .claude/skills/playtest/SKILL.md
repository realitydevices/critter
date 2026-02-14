---
name: playtest
description: Run Critter Kitchen playtests via Playwright and visually inspect the results. Invoke with /playtest followed by a scenario name.
disable-model-invocation: true
argument-hint: "[quick|explore|earn]"
allowed-tools: Bash(node *), Read, Glob
---

# Playtest Critter Kitchen

Run the Playwright-based playtest script and visually inspect the screenshots it produces.

## Scenario

Run the requested scenario (default: `quick`):

```
node playtest.mjs $ARGUMENTS
```

If no argument is given, run `quick`.

Available scenarios:
- **quick** — Keyboard-driven smoke test: character select, walk around, pick up ingredients, visit stations and serve area
- **explore** — Teleport to every tile type and map the kitchen layout
- **earn** — Full gameplay loop: pickup → deliver → cook → collect coins, repeated multiple times

## After Running

1. Parse the console output for the artifacts directory path (printed as `Artifacts: tests/playtest/{scenario}_{timestamp}/`)
2. List the screenshots in that directory with Glob
3. Read each screenshot image with the Read tool to visually inspect it
4. Report findings as a **Test User** (per CLAUDE.md):
   - What looks right and what looks wrong visually
   - Whether the game state reported in console output makes sense (tray contents, coins, station stocks)
   - Any rendering issues, misaligned sprites, missing UI elements, or unclear feedback
   - Compare against expectations from TASK.md

Do NOT propose code fixes — only report what you observe from the player's perspective.
