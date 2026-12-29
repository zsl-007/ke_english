# Development Progress Log

All times use Asia/Shanghai. This file records verified repository state, not intentions.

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
