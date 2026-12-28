# Ke English

A gentle, game-based English learning world for children. The home screen is the 奇趣英语岛 world hub; the first playable location is 水果镇, where children listen to customer requests and serve the right fruit.

## Current status

- Product and engineering baseline: see [docs/](./docs/).
- World hub foundation is in progress. The fruit shop remains playable at `/fruit-shop`; the root route is now the world home. The current scene uses temporary emoji art to validate the learning loop; original 3D assets and a richer scene are a later, deliberate milestone.
- Local-first; no account, ads, analytics trackers, or AI API required.

## Requirements

- Node.js 22+
- npm 10+

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Routes

- `/` — 奇趣英语岛世界首页：角色、地图、任务和伙伴收藏。
- `/fruit-shop` — 水果镇：第一个可玩的英语经营地点。
- `/parents` — 家长中心。

## Quality checks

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

- [World design blueprint](./docs/WORLD_DESIGN.md)
- [Product design](./docs/PRODUCT_DESIGN.md)
- [Game design](./docs/GAME_DESIGN.md)
- [Database design](./docs/DATABASE_DESIGN.md)
- [Technical architecture](./docs/TECHNICAL_ARCHITECTURE.md)
- [MVP roadmap](./docs/MVP_ROADMAP.md)
