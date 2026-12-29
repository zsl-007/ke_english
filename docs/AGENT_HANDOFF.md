# Agent Handoff — Ke English / 柯背单词

Last updated: 2026-12-29 (Asia/Shanghai)
Repository: https://github.com/zsl-007/ke_english
Default branch: `main`

## Mission

Build an original, child-friendly English-learning game world for a 9-year-old learner (Grade 3). The experience is a Chinese-first web game with English used in learning prompts, vocabulary and speech. The child explores a Three.js island, talks to NPCs, completes contextual tasks, earns predictable coins, and adopts a companion.

Do not reduce this to a worksheet or a sequence of trivial multiple-choice quizzes. Continue adding meaningful multi-step play, exploration, and variety while protecting learning quality.

## Non-negotiable product rules

- Mistakes never deduct coins, lives, items, or progress. No countdowns, lives, shame, or failure screens.
- Give progressive hints after repeated attempts.
- English audio/text belongs to the learning activity; navigation, instructions and system UI should be Chinese-first.
- No open-ended child chat. NPC interactions use authored, bounded dialogue and answer sets.
- AI is not used to judge answers, calculate coins, or mutate authoritative progress.
- Local-first: clearly disclose that progress is stored in the current browser/device and is not cloud-synced.
- Do not use unlicensed Minecraft assets, characters, textures, audio, or branding. Use original block-world styling.
- Coins and milestone rewards must be deterministic and idempotent.
- Learning evidence must remain distinct from non-learning game rewards. Never fabricate vocabulary events for a decorative or campaign milestone.
- Desktop, tablet and mobile layouts matter. CI currently covers desktop Chromium and Pixel 5 mobile emulation; this is not a claim of physical-device manual testing.
- Three.js island uses procedural geometry / placeholder art. Do not describe it as finished commercial-grade 3D art.

## Current product surface

| Route | Purpose | State |
|---|---|---|
| `/` | 奇趣英语岛 hub, player profile, location cards, quests, companion collection | Implemented |
| `/adventure` | Three.js free-roam island, NPC quests, portals, companion follower, invitation hunt | First playable version |
| `/fruit-shop` | Fruit ordering, multi-item basket, unit prices, budget and exact change | 12 challenges; shift progression in progress |
| `/dino-valley` | Listen to dinosaur requests and find objects | Playable |
| `/block-workshop` | Listen to color + shape instructions and build | Playable |
| `/parrot-post` | Contextual greetings, polite replies and short messages | Playable; 16 scenarios |
| `/parents` | Parent gate, mastery overview, export and local data clear | Implemented; gate is a child-deterrent, not security |

## Architecture map

- `src/content/`: authored learning content (fruits, market challenges, dinosaurs, blocks, parrot messages, companions).
- `src/game/progress.ts`: version-1 local progress model, learning-event ledger, wallet transaction ledger, pet purchases, idempotent rewards and storage subscription.
- `src/game/mastery.ts`: evidence-based vocabulary mastery projection and spaced review queue.
- `src/game/market-challenge.ts`: basket quantities, totals, budget, expected change and answer validation.
- `src/game/market-shift.ts`: 4 shifts × 3 market orders; progress derives from wallet transaction references.
- `src/game/adventure.ts`: authored NPC quests, campaign milestone and invitation hunt identifiers.
- `src/features/fruit-shop/market-challenge.tsx`: fruit-market challenge UI and transaction orchestration.
- `src/features/adventure/adventure-world.tsx`: Three.js scene, movement, NPC proximity, portal navigation, collection and pet follower.
- `src/features/parent-dashboard/parent-dashboard.tsx`: local learning report and data management.
- `tests/e2e/`: browser workflows for desktop Chromium and Pixel 5 mobile emulation.
- `.github/workflows/quality.yml`: audit, lint, typecheck, unit tests and production build.
- `.github/workflows/e2e.yml`: Playwright browser tests.

## Progress and wallet invariants

`PlayerProgress` is stored under `ke-english.progress.v1` in localStorage.

- `learningEvents` are evidence for mastery; use unique event IDs for each attempt.
- `walletTransactions` are the source of truth for balance. Balance is derived from transaction amounts when parsing.
- `order_reward` / `activity_reward` are positive; `pet_purchase` is negative.
- Transaction IDs and (type, referenceId) pairs are deduplicated.
- Owned pets derive from `pet_purchase` references.
- Adventure campaign and other non-learning milestones use `awardActivityReward`; do not create learning events for them.
- Fruit market completed-order IDs currently derive from `activity_reward` references prefixed `market-order:`.
- Market shift bonus references use `market-shift:<shift-id>`, making the bonus idempotent.
- A completed market order is currently persisted via its successful activity reward transaction; the 3-order shift catalog is in `src/game/market-shift.ts`.

Important: a shift's `decorationId` is catalog metadata only at this point. The decoration reward is mentioned in UI copy, but a user-facing decoration inventory/equip surface is not yet implemented. Do not claim decorations are unlocked/usable until that system exists. Either implement it end-to-end (including persistence, UI, export/clear, tests) or change the copy to describe only the coin milestone until then.

## Development and verification

Requirements: Node.js 22+, npm 10+.

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npx playwright test
```

Playwright intentionally starts a production build and `next start`, not `next dev`; this avoids dev HMR causing client-hydration/interactivity timing failures in browser tests.

Current CI status must always be checked on GitHub Actions for the exact latest `main` SHA. Do not infer success from a prior commit. Do not push another commit while the required runs for the current SHA are still executing unless fixing a known failure is necessary.

### Latest verification update (2026-12-29)

- Commit `458c7a165bdc72a3d24e0a32a800c84eab4ffb0a`: Browser run `52468083762` and Quality run `52468083813` both passed. The continuous NPC navigation browser flow now explicitly waits for each dialog to close after answering, fixing the previously observed desktop timeout without weakening assertions.
- Commit `705937d0ff168795d3b1c765277fc8f53b01a594` extends the full morning market shift test to revisit Fruit Shop after reload and recheck the 23-coin balance and exactly one shift bonus. Its CI is pending; verify before claiming this additional assertion passed.
- The full market-shift test runs in desktop Chromium and Pixel 5 mobile emulation. It completes three orders with reloads between them, validates transaction references and the 8-coin bonus, then revisits the shop.
- Decoration IDs are still metadata only. Unsupported decoration-unlock copy was removed in `e11606a177b0f1e548787b06742b941764c6c7e0`; do not advertise an inventory/equip feature until implemented.

## Current in-flight work (2026-12-29)

Fruit-town continuous business shifts:
- 12 existing market challenges are grouped into 4 shifts, 3 orders per shift.
- Shift progress derives from completed market order reward transactions.
- Shift bonuses: 8 / 10 / 12 / 15 coins, one-time per shift.
- Market-order IDs are stable across sessions (`market-order:<challenge-id>`).
- Learning-event IDs include a session UUID and attempt index to avoid collisions after reload.
- A React effect used to synchronously set initial state; latest fix replaces it with `useSyncExternalStore` and derived selection.
- Legacy E2E expected old `:market:` reward reference; latest test fix now asserts `market-order:`.

### Known blocker at handoff

The CI run for commit `f46f89654e44c9f287cddeb50d52a5871ae6f267` failed:
1. Lint: `react-hooks/set-state-in-effect` in market challenge initialization.
2. Desktop + mobile E2E: legacy assertion searched for a reward reference containing `:market:`, while current stable references are `market-order:<id>`.

Fix commits now on main:
- `6775e5dc947989e580a7e5517b0c1d92a483db30`: subscribe to persisted market shift progress via `useSyncExternalStore`.
- `7762b308719a5baa2825cc2d2f8c57baf19a0875`: align E2E wallet-reference assertion with the stable market-order reference.

Those fixes were followed by a new CI run on `c540205...`, which exposed two additional issues: Vitest lacked the `@/` alias (unit-test module resolution), and the world hub still counted legacy `:market:` references (campaign progress did not reflect the new `market-order:` ledger). The latest fixes are recorded in `docs/PROGRESS_LOG.md`: `7daca80` (Vitest alias), `24e5984` (world-hub reference filter), and `648e7ea` (unused import cleanup). A fresh CI run on the latest main SHA is required before considering this chain resolved.

## Next actions (recommended order)

1. Poll latest CI runs; inspect job logs if either fails. Preserve meaningful assertions; do not delete tests or weaken them merely to get green.
2. Add an end-to-end flow that completes all 3 orders in one shift, reloads mid-shift, verifies order progress, verifies exactly one shift bonus, and verifies no duplicate bonus after revisiting.
3. Implement actual market decorations or remove premature “decoration unlocked” claims. If implemented, derive unlocks from `market-shift:<id>` wallet transactions (or a carefully versioned explicit inventory), add an owned/equipped UI, and include it in parent export/clear.
4. Ensure shift selection guides the player to the next incomplete order after reload and that manual “next order” navigation cannot make progress misleading.
5. Add package-lock and switch CI from `npm install` to `npm ci` only after validating the lockfile against Node 22/npm 10.
6. Deepen parrot-post beyond isolated reply selection: authored multi-turn branching or message ordering, still bounded and safe.
7. Continue island exploration tasks and NPC dialogue chains; test continuous NPC navigation and mobile touch behavior.
8. Revisit parent reporting so it distinguishes practice events, completed activity orders, campaign rewards, and shift bonuses clearly.

## Handoff discipline

At the end of every substantial work session:
- Update `docs/PROGRESS_LOG.md` with date, commits, verified changes, CI run IDs/results, and unresolved failures.
- Update this file if architecture, commands, routes, or current blockers changed.
- Update README and design docs when user-visible behavior changes.
- State exactly what is verified versus planned.
- Never send a formal acceptance invitation while critical CI is failing/pending or core progression, persistence, reward idempotency, accessibility, or mobile flows remain unverified.
