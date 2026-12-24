# Ke English

A gentle, game-based English learning world for children. The first playable experience is a fruit shop where children listen to customer requests and serve the right fruit.

## Current status

- Product and engineering baseline: see [docs/](./docs/).
- Phase 0 foundation and first Fruit Shop interaction prototype are in progress. The current scene uses temporary emoji art to validate the learning loop; original 3D assets and a richer scene are a later, deliberate milestone.
- Local-first; no account, ads, analytics trackers, or AI API required.

## Requirements

- Node.js 20.9+
- npm 10+

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Quality checks

The project targets the maintained Next.js 16.5.3 security release and Node.js 22. The browser smoke test workflow is maintained separately from the fast quality workflow.

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Product principles

- Mistakes never remove coins or progress.
- No countdown, lives, shame, or failure screens.
- A completed order can reward coins only once.
- Learning evidence is recorded separately from game rewards.
- The core loop remains playable without network services.

## Documentation

- [Product design](./docs/PRODUCT_DESIGN.md)
- [Game design](./docs/GAME_DESIGN.md)
- [Database design](./docs/DATABASE_DESIGN.md)
- [Technical architecture](./docs/TECHNICAL_ARCHITECTURE.md)
- [MVP roadmap](./docs/MVP_ROADMAP.md)
