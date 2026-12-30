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
| `/fruit-shop` | Fruit ordering, multi-item basket, unit prices, budget and exact change | 12 challenges across 4 persistent shifts; first shift E2E verified |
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

Market decorations are implemented in `src/game/decorations.ts`: ownership derives from the one-time `market-shift:<shift-id>` wallet ledger entries; equip state is stored in `ke-english.equipped-decoration.v1`. The world hub shows locked/owned/equipped states, and the parent dashboard includes the collection in its export and clears equip state when local progress is cleared. The first morning-shift unlock/equip/reload path is covered by desktop + Pixel 5 E2E. The equipped item is not yet rendered as a 3D prop in the Three.js island; that is the next product task.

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

- Latest verified feature head: `3c4287c366fe02e4b3e4e8fbdf2db8a8ef222638`. Quality run `52471716445` passed (dependency audit, lint, typecheck, unit tests, production build); Browser run `52471716449` passed (desktop Chromium and Pixel 5 mobile).
- The browser flow completes all three morning orders with reloads between them, checks stable wallet references and the one-time 8-coin shift bonus, revisits the shop, and confirms the first decoration unlock, equip action and equipped state after reload.
- The continuous NPC navigation flow passed on the preceding verified feature head; the test waits for each dialog to close before navigating to the next NPC.
- Decoration ownership derives from the market-shift reward ledger. Parent export includes the collection and equipped ID; clearing local progress clears the equipped ID. Parent export/clear decoration-specific browser assertions remain to be added.

## Latest continuation (2026-12-29)

- The equipped-decoration scene mesh was already implemented in the Three.js island; the continuation added an E2E-visible scene-state probe and a browser test proving the equipped mesh group becomes visible.
- Fixed the latest Browser CI regression: the pet-adoption test's `addInitScript` was reapplying the original wallet seed on every navigation. It now seeds only an empty browser, so the purchased pet and reduced balance persist when navigating to `/adventure`.
- Parent dashboard export and clear-data E2E assertions for decoration ownership/equipment are present.
- Follow-up commits: `ab90d9035e5f21ce8b912d9dcdbaa767f405aa16`, `9b6bf878ef3bdbb1242dd26e9860439482d93555`, `65937293939bd9a2a11fd75563f27164eece4f96`.
- CI for the latest follow-up head is not yet verified. Do not invite acceptance until both workflows pass on the exact latest `main` SHA.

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
3. Render the equipped market decoration in the Three.js island and add parent export/clear E2E assertions for decoration fields.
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


## Latest verified continuation (2026-12-29)

- Current `main`: `fae79d0a3581832e1ced56892a248992e9bc81d5`.
- Quality checks: [run 52479561564](https://github.com/zsl-007/ke_english/actions/runs/52479561564) — success (`verify` job).
- Browser smoke tests: [run 52479561589](https://github.com/zsl-007/ke_english/actions/runs/52479561589) — success (`e2e` job).
- Verified continuation scope: pet adoption seed persists across navigation; equipped decoration is confirmed visible in the Three.js island scene by E2E; parent export and clear-data decoration assertions are present.
- The earlier “CI not yet verified” statements above are historical handoff notes and superseded by this latest verification entry.
- Suitable for user acceptance of this scoped continuation. Do not imply the entire roadmap is finished. Follow-up work includes a committed npm lockfile and `npm ci` migration, broader accessibility/real-device regression, deeper NPC/parrot-post interactions, and further parent reporting.


## Current diagnostic focus — Three.js browser startup (2026-12-29)

- The user’s Edge browser reports hardware-accelerated WebGL in `about:gpu`; a page-console probe successfully creates a WebGL 2.0 context. This narrows the investigation but does not prove that the application’s Three.js renderer and scene initialize successfully.
- Do not use the Vite-only `/node_modules/.vite/deps/three.js` URL in this Next.js project; its 404 is unrelated to WebGL support.
- Commit `a11c280a948ae34dca8c70213767a39d98ce419e` improves `src/features/adventure/adventure-world.tsx`: logs and displays the actual WebGLRenderer construction exception, and reports WebGL context-lost/restored events. CI verification is pending.
- Next: obtain the exact initialization exception from the user after they pull this commit. Diagnose from that error before changing GPU compatibility or rendering code. Do not state that hardware acceleration is disabled.


## Latest WebGL fix — 2026-12-30

- User's independent WebGL2 precision probe succeeds (vertex/fragment HIGH_FLOAT precision 23, rangeMax 127); the same failure occurs in Edge InPrivate.
- Root cause: `AdventureWorld` cleanup called `renderer.forceContextLoss()`. React Strict Mode's development effect replay reuses the mounted canvas after cleanup, so the second renderer initialization attempted to use the deliberately lost context.
- Commit `93fa51572a264854e2ade44776b90be701d845a5` removes `forceContextLoss()` while retaining renderer disposal and geometry/material cleanup.
- Next: user pulls latest main, restarts `npm run dev`, and verifies `/adventure`. If failure persists, collect the new `[Adventure 3D]` exception. CI verification for this commit is pending.


## 2026-12-30 — Unified 3D game UI (G1)

- Read `docs/3D_WORLD_INTEGRATION_PLAN.md` for the repository-wide audit and phased target architecture.
- G1 implementation: `AdventureWorld` now has a stage-contained menu for companion collection/adoption/following, main/side quests and navigation, decoration collection/equip, and location shortcuts. The long below-stage duplicate mission/pet/quest panels were removed. Root `/` redirects to `/adventure`; parent tools remain at `/parents`.
- Relevant commits: `9d43393255682870ac49b62ea1a3e17fcbd8cc69`, `40de97f8182779f70f9c483b9fe629316304abe9`, `a1dd2833ae50baa65eb1e92f02bd4ea6524f7c6a`, `3c3d28a74cf309b48fecb00bbc62698887f5ed36`, `323123671020104ee5458e15454b6852307f2e16`, `86f3b379446270224f24aa64f118805298a86257`.
- Important scope note: the four location minigames still live on their existing routes and are not yet in-world 3D-stage scenes. Do not describe G1 as complete 3D migration. G2 character settings/follow persistence; G3 location gameplay migration; G4 cleanup and full E2E acceptance.
- Await final CI and user verification of stage overlay interactions and responsive layout.


## 2026-12-30 — Stage consolidation follow-up

- Following pet selection persists under `ke-english.following-pet.v1` and restores on reload.
- Fruit Shop, Dino Valley, Block Workshop and Parrot Post now launch as an overlay inside the 3D island stage; closing the overlay returns to the island. Existing mini-game logic and progress ledger remain the source of truth.
- The location integration currently uses same-origin iframe hosting as a migration bridge; it is not yet native Three.js geometry/interaction for each mini-game. Do not overstate this as full native 3D conversion.
- Updated Playwright tests: root route redirects to the island, companion adoption/follow persists, and all four locations open/close in the stage.
- Latest code commits in this pass: `75e9704f8cbeab987f0adb2a4783212b5b48e8a4`, `7ed40d6f4195227d5df83a236274a118e9f26bff`, `a91d7729e1497ca7f1d8d56d617d41713d4024d7`, `0b8573e81159e3392ea70e383b42438efd09fbe3`.
- Verify the newest Quality and Browser workflows before inviting the user to test. CI uses production build/start and covers desktop Chromium + Pixel 5 emulation; physical-device validation remains outstanding.
