# Duel review findings: research note

Three automated review comments left on merged PRs #88 and #89, fixed together on main `5398662`.

## Findings

| PR | File | Finding |
| --- | --- | --- |
| #89 (P1) | `duel/ink-duel-engine.mjs`, upkeep loop of `stepMatch` | Upkeep, or the burst cost charged in `spawn`, can empty a reserve, but the loop keeps casting other seals and runs effects before `finishIfInkEmpty`. The loser casts once more, or the opponent also empties and the loss becomes a draw. |
| #88 (P2) | `duel/ink-duel-engine.mjs`, `effects()` | Heat on ink, seal nodes and wells is recorded before the solid obstacle sets `e.life=0`, so fire damages a well behind a wall on the interception tick. |
| #88 (P2) | `duel/ink-duel-reactions.mjs` | Wind steers every non-solid effect, including light, repetition and stasis fields, while the rules limit it to fluids. |

## Where I looked

- `docs/ink-duel-reactions.md` (this repo): "Les réactions précèdent désormais tous les dégâts"; wind "dévie les effets fluides"; obstacles intercept "feu, eau, vent, air et fumée"; "les autres rencontres restent neutres", meta spells included.
- `docs/ink-duel-vital-ink.md` and `duel/ink-duel-vital-ink.mjs`: a reserve at 0 ends the match and cannot be revived; `tests/duel-shared-ink.test.mjs` already pins this for drawing ("spending the last ink ends preparation immediately").
- The engine's own pattern: `stepMatch` already calls `finishIfInkEmpty` after `ai`/`repair` and after effects; reactions run before damage in `effects()`.
- No external prior art searched: these are ordering bugs against rules the repo already documents, and the fixes follow those rules.

## Fixes and why they follow the pattern

1. Call `finishIfInkEmpty` right after each seal's upkeep and spawn. Same check, same place in the order as the existing calls; the first reserve to reach 0 decides the winner.
2. Resolve obstacle contact before recording heat, and skip the damage pass for a packet the obstacle stopped. Same rule as "reactions before damage"; the obstacle itself still takes fire damage, as the table says.
3. Steer and cool only an explicit set of fluid families (`fire`, `unburning-fire`, `water`, `wind`, `whorling-wind`, `air`, `smoke`) that are not solid. This matches the doc's fluid list; light and meta fields stay neutral.

## Tests

One test per fix, each failing on `5398662` and passing with the fix (run 2026-11-30). Full suite: 776 pass.
