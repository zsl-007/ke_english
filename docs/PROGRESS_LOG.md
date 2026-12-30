# Development Progress Log

## 2026-12-29 — Fix companion E2E fixture and verify 3D decoration rendering

- Diagnosed the latest Browser smoke failure on `917927963f87372a22894e09fa3eece82e5763ac`: both desktop and Pixel 5 failed only in the pet-adoption flow. `page.addInitScript` re-seeded the original 23-coin wallet on every full navigation, overwriting the purchase ledger before `/adventure` loaded. The test now seeds only when no progress record exists, preserving the 20-coin post-purchase state across navigation.
- Added a scene-level getter for the currently visible market-decoration group and an E2E assertion that an equipped morning-shift awning is actually visible in the Three.js scene (not merely shown in the HTML status label).
- Parent dashboard E2E coverage for decoration export (owned + equipped IDs) and clearing (equipped storage key removed, wallet reset) is present.
- Commits: `ab90d9035e5f21ce8b912d9dcdbaa767f405aa16` (stable wallet seed across navigation), `9b6bf878ef3bdbb1242dd26e9860439482d93555` (scene visibility test hook), `65937293939bd9a2a11fd75563f27164eece4f96` (3D decoration E2E).
- Verification: Quality checks passed on preceding SHA `917927963f87372a22894e09fa3eece82e5763ac` (run `52477640882`). Browser smoke on that SHA failed with 64 passed / 2 skipped / 2 failed; both failures were the same stale E2E fixture reset described above. CI for the three follow-up commits is pending and must be checked on the latest resulting main SHA before acceptance.
- Remaining: verify exact latest Quality + Browser runs; fix any real failures without weakening assertions. Then perform final product/UX review, with particular attention to parent data reset, 3D decoration visibility, and mobile touch navigation.

## 2026-12-29 — Decoration feature CI verification and catalog integrity

- Latest feature head `3c4287c366fe02e4b3e4e8fbdf2db8a8ef222638`: Quality run `52471716445` passed all steps (production dependency audit, lint, typecheck, unit tests, production build).
- Same head: Browser run `52471716449` passed the desktop Chromium and Pixel 5 mobile Playwright suites, including the morning-shift decoration unlock, equip and reload-persistence flow.
- Added a catalog integrity unit test to ensure all four decoration IDs map to their intended market shift IDs without duplicates. This test is in the current follow-up commit and will be validated by the next CI run.
- Updated `docs/AGENT_HANDOFF.md` to remove obsolete claims that decorations are metadata-only and to record the exact verified CI runs.
- Remaining decoration work: render the equipped item as a visible prop in the Three.js island; add parent export/clear E2E assertions; cover the remaining three shift unlock/equip paths.

## 2026-12-29 — Decoration collection and equip feature

### Verified baseline before this work

- Commit `fad3f9289fe3b55008df1e20e65c95290d57bd28`: Quality checks run `52470379863` passed (dependency audit, lint, typecheck, unit tests, production build); Browser smoke tests run `52470379864` passed (desktop Chromium and Pixel 5 mobile).
- The corrected market-shift revisit assertions are now green on that exact head.

### Implemented in this iteration

- `2b796be87c9ed3ff2c6810a90aa18aa9c8a6ada3` — add `src/game/decorations.ts`. Decoration ownership is derived from the existing one-time `market-shift:<shift-id>` wallet ledger entries, so rewards cannot be duplicated by a second inventory counter. The equipped decoration is stored separately under `ke-english.equipped-decoration.v1`.
- `1231a07f27bd706d19288bff323207eb0c9d2066` — add the decoration collection to the world hub, with locked/owned/equipped states and equip controls.
- `ada2401771cd8ab06ca28ab5464af3bc885ebd5f` — include owned/equipped decorations in parent export and dashboard; clearing local progress also clears the equipped decoration.
- `4bf526d523d62190ebe322ed1abbb9a82bb36f2a` — add responsive decoration collection styling.
- `ffbdfe65837f7cadda03884ad7876a57f5507aad` — add unit tests for shift-ledger unlocks, restoration, and unrelated-reward isolation.
- `c285e6369f9b67a04881b24a8f26e3d7699c693f` — extend full-shift E2E to verify one decoration unlocks, can be equipped, and remains equipped after reload.

### Verification status

- The decoration implementation and its expanded tests have been committed, but the latest-head Quality and Browser workflows have not yet completed. Do not claim this feature is verified until both are green.
- The feature is local-browser only, consistent with the rest of progress storage. It does not synchronize across devices.

### Remaining work

1. Verify both workflows for the latest head, fix failures without weakening assertions.
2. Add/verify parent export and clear-data coverage for decoration state.
3. Generate and commit a reproducible npm lockfile, then switch CI from `npm install` to `npm ci` only after validating the lockfile with Node 22.
4. Continue final desktop/mobile and accessibility regression checks before formal acceptance.

## 2026-12-29 — Market revisit assertion correction

### Browser CI diagnosis

- Latest head before this correction, `3c8e483d339f996393e85ca4e4290631c1d33396`: Quality checks run `52469586404` passed; Browser smoke tests run `52469586479` failed with 56 passed, 2 skipped, 2 failed (the same market spec on desktop and Pixel 5 mobile).
- The failure was an incorrectly placed assertion, not a progression defect: the single-order test completed only the first morning order, then incorrectly expected the *next* shift and the full-shift 23-coin balance. The true full-shift test is the one that completes all three orders and earns the 8-coin milestone.
- `ccbc6fae3929d7b2995469c779fb25a7a436247b` — correct the single-order revisit expectations (morning shift remains active, 5 coins, no shift bonus) and put the post-completion home/shop revisit assertions in the full-shift test (summer market, 23 coins, one bonus transaction).
- `05949a20d647074b3c334b2c81c0c9f9c50d6738` — remove the remaining unsupported “exclusive decoration” reward wording. Decoration inventory/equip remains unimplemented; shift reward copy now claims coins only.
- The corrected assertions have not yet been verified by a completed CI run on this latest head.

### Next

1. Verify Quality and Browser workflows for the latest head.
2. Continue with a real decoration inventory/equip feature only after designing persistence, migration, parent export/reset, unit tests and E2E coverage.
3. Add a reproducible npm lockfile and migrate CI to `npm ci` when the lockfile can be generated and verified.
4. Do not send formal acceptance invitation until the complete latest CI and key product flows are green.

All times use Asia/Shanghai. This file records verified repository state, not intentions.

## 2026-12-29 — Full shift and continuous NPC verification

### Verified CI

- Commit `458c7a165bdc72a3d24e0a32a800c84eab4ffb0a`: Browser smoke tests run `52468083762` passed; Quality checks run `52468083813` passed.
- The continuous three-NPC desktop/mobile browser flow now waits for the dialog to close before moving to the next NPC. The previous desktop timeout no longer reproduces in this CI run.
- Quality workflow completed dependency audit, lint, TypeScript, unit tests and production build successfully.

### Additional regression coverage

- `705937d0ff168795d3b1c765277fc8f53b01a594` — extend the full morning-shift browser test to revisit Fruit Shop after completion and assert the 23-coin balance and single shift-bonus transaction remain unchanged.
- The full-shift test exercises three orders, refreshes between orders, validates each stable order reference, checks the one-time 8-coin shift bonus, then reloads and revisits the shop. Playwright runs this spec in desktop Chromium and Pixel 5 mobile projects.
- CI for `705937d...` is pending at the time of this entry; do not treat the new revisit assertion as verified until both workflows finish.

### Product accuracy

- `e11606a...` removed unsupported claims that shift completion unlocks usable decorations. Decoration IDs remain catalog metadata only; there is still no player-facing decoration inventory/equip system. Do not announce decoration unlocks.

### Remaining work

1. Verify both workflows for `705937d...`.
2. Continue checking shift progression and mobile interaction behavior.
3. Add a reproducible npm lockfile before switching CI to `npm ci`; no lockfile has been generated/committed yet.
4. Do not send formal acceptance invitation until the latest full CI and all key flows are green.

## 2026-12-29 — Fruit market shift progression and handoff preparation

### Implemented and committed

- `f8e394245ece49927e197c1d60d7052f1cc82ec5` — define four persistent fruit-market business shifts, each containing three of the existing twelve challenges.
- `fe7811900433f5fcc274597b906774018ae10aef` — add unit coverage for shift mapping/progress/reward invariants.
- `6bbf7cd5d91eea52b682c880c0dcc313bb371c0b` — connect shift progression to the fruit-market UI and award one-time shift milestone coins.
- `f46f89654e44c9f287cddeb50d52a5871ae6f267` — make market learning-event IDs unique across reloads and use stable market-order references.
- `6775e5dc947989e580a7e5517b0c1d92a483db30` — replace synchronous state updates inside an effect with a `useSyncExternalStore` subscription; derive completed market orders from persisted progress.
- `7762b308719a5baa2825cc2d2f8c57baf19a0875` — update the browser assertion to the current `market-order:` transaction reference.

### CI observations

- For `f46f896...`, Quality checks failed on `react-hooks/set-state-in-effect` in `market-challenge.tsx`.
- For `f46f896...`, Browser smoke tests had 54 passed, 2 skipped, 2 failed (same legacy market reward-reference assertion in desktop and mobile).
- Production dependency audit itself reported 0 production vulnerabilities; npm install printed 5 total dependency advisories including development dependencies.
- The two fix commits above were pushed after those failures. Their own CI results are pending verification; do not mark the branch green until the exact latest SHA has successful Quality and Browser workflows.

### Product state

- 4 shifts × 3 orders; shift bonus values are 8, 10, 12 and 15 coins.
- Progress and bonus idempotency are backed by wallet transaction references.
- Market order reward references are stable across sessions.
- The shift catalog includes decoration IDs, but a player-facing decoration inventory/equip feature is not yet implemented. Current “decoration unlocked” copy is ahead of the actual feature and must be corrected or completed before acceptance.
- No formal acceptance invitation yet.

### Next

1. Poll latest CI for `7762b308...` (or newer main SHA).
2. Add browser E2E for completing a full shift and reloading between orders.
3. Implement real decoration ownership/equip UI or remove decoration claims.
4. Add lockfile and migrate CI to `npm ci`.
5. Keep this log and `AGENT_HANDOFF.md` current.

## 2026-12-29 — CI diagnosis and follow-up fixes

### Failure diagnosis for `c540205...`

- Quality checks: lint and typecheck passed; unit tests failed because Vitest had no `@/` source alias, so importing `market-shift.ts` from its test failed during module resolution. Production dependency audit found 0 production vulnerabilities.
- Browser tests: 54 passed, 2 skipped, 2 failed (same assertion on desktop and mobile). The home-page campaign still searched for legacy `:market:` references while the new market ledger uses `market-order:<challenge-id>`. The market challenge itself correctly persisted the order reward.
- The browser assertion expected the campaign to show `1 / 4` after a market order. That is still the intended product behavior; the bug was the hub's stale reference filter, not the test's expected progress.

### Fixes pushed after diagnosis

- `7daca808d4f6ca4d202fa6ed8b5e8101535ccb0e` — configure Vitest `@` alias to the repository `src` directory.
- `24e5984629a204122b407f9a550053eebf9a2b18` — make world-hub campaign progress count stable `market-order:` references.
- `648e7eae3eb4b07948104127cb708deff4f13231` — remove an unused helper import from the market challenge UI.

These fixes need a fresh full CI run on the latest main SHA before being considered verified.


## 2026-12-29 — Latest continuation CI verified

- Verified current `main` points to `fae79d0a3581832e1ced56892a248992e9bc81d5`.
- Quality checks run [52479561564](https://github.com/zsl-007/ke_english/actions/runs/52479561564): **success**; verify job completed successfully.
- Browser smoke tests run [52479561589](https://github.com/zsl-007/ke_english/actions/runs/52479561589): **success**; E2E job completed successfully (desktop Chromium and Pixel 5 mobile project).
- The continuation changes recorded above are therefore verified on the exact latest main SHA: pet-adoption seed only initializes an empty browser store; equipped market decoration visibility is asserted against the actual Three.js decoration group; parent export/clear decoration assertions remain covered by the existing dashboard E2E.
- Acceptance invitation is now appropriate for this scoped continuation. This is not a claim that the entire product roadmap is complete: npm lockfile/CI reproducibility, broader accessibility and real-device validation, deeper NPC/parrot-post flows, and further parent reporting remain follow-up work.


## 2026-12-29 — Diagnose browser-specific Three.js startup failures

- User-provided Edge `about:gpu` reports hardware-accelerated WebGL; a separate page-console probe successfully created a WebGL 2.0 context (`WebGL 2.0 (OpenGL ES 3.0 Chromium)`). This rules out a blanket lack of WebGL2 support, but does not prove that Three.js renderer construction or the full scene succeeds.
- The earlier suggested dynamic import path was Vite-specific and returned 404 under this Next.js app; it was not a valid Three.js test and is explicitly excluded from diagnosis.
- `a11c280a948ae34dca8c70213767a39d98ce419e` — replace the generic “enable hardware acceleration” message with the actual `WebGLRenderer` initialization exception in the UI and console; add WebGL context-lost/restored diagnostics and listener cleanup.
- Verification is pending on this commit. Ask the user to pull the commit, restart/reload the app, and share the exact new 3D error text plus console stack if initialization still fails. Do not claim a root cause until the real exception is observed.


## 2026-12-30 — Fix WebGL context loss during React Strict Mode effect replay

- User confirmed the WebGL2 precision probe succeeds: vertex and fragment HIGH_FLOAT precision are both 23 with rangeMax 127. Edge InPrivate reproduces the same Three.js initialization failure, making browser extensions an unlikely cause.
- Root cause identified in `AdventureWorld` effect cleanup: it called `renderer.forceContextLoss()`. React development Strict Mode replays effects (setup → cleanup → setup) on the same mounted canvas. The cleanup therefore deliberately lost the canvas context before the replayed setup constructed a new `WebGLRenderer`, which then received null shader precision information from the lost context.
- `93fa51572a264854e2ade44776b90be701d845a5` — remove the forced context-loss call; retain `renderer.dispose()` and explicit geometry/material disposal. This allows the canvas context to remain usable across Strict Mode effect replay.
- Awaiting user verification in local Edge. CI status not yet confirmed for this commit. Ask user to pull latest main, restart dev server, and verify the island renders; inspect any remaining `[Adventure 3D]` errors if not.


## 2026-12-30 — G1: unify game management inside the 3D island

- User confirmed the Three.js island and pet rendering/following now work, and requested that game-related information/actions move into the 3D play area to reduce UI clutter.
- Audited `WorldHub`, `AdventureWorld`, all four location feature routes, progress/decorations domain modules, and world/game design docs. Findings and phased plan recorded in `docs/3D_WORLD_INTEGRATION_PLAN.md`.
- `9d43393255682870ac49b62ea1a3e17fcbd8cc69` — added an in-stage game menu with companion collection/adoption/follow selection, main/side quest progress and navigation, decoration collection/equip, and location shortcuts; removed the large below-stage mission/collection/task panels.
- `40de97f8182779f70f9c483b9fe629316304abe9` — added compact responsive stage-overlay styling.
- `a1dd2833ae50baa65eb1e92f02bd4ea6524f7c6a` and `3c3d28a74cf309b48fecb00bbc62698887f5ed36` — make `/` redirect to `/adventure` and keep the parent center as a separate adult entry.
- G1 does not yet migrate the actual four location minigames into the 3D stage. Fruit Shop, Dino Valley, Block Workshop, and Parrot Post remain separate routes; G2/G3 in the plan cover character settings/persistence and the in-world location scene migration.
- CI verification is pending for the final tree. User acceptance should check in-stage adoption/follow, quests, decoration equip, locations, and narrow-screen usability.


## 2026-12-30 — G2/G3/G4 consolidation pass

- Persisted the selected following companion in `ke-english.following-pet.v1`; the stage menu restores the selected pet on reload while continuing to derive ownership and coins from the existing progress ledger.
- Learning locations now open in an in-stage modal iframe above the Three.js island rather than navigating the top-level browser away from the island. Closing the overlay returns to the same island session. The existing learning mini-games, speech prompts, rewards and progress logic are reused without duplication.
- Added responsive overlay styling and Playwright coverage for opening all four locations inside the stage and returning to the island. Replaced obsolete world-hub E2E assumptions with root-to-island, in-stage companion adoption/follow persistence tests.
- This is a pragmatic G3 integration bridge, not a claim that the four minigames have been rebuilt as native Three.js scene systems: each existing learning experience is hosted in a same-origin iframe inside the stage. A later iteration can replace this bridge with native scene modules while preserving each domain/game module.
- G4 verification is running on the newest main SHA; do not call the phase accepted until Quality and Browser smoke both pass on that exact SHA.
