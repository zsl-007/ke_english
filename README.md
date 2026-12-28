# Ke English

A gentle, game-based English learning world for children. The home screen is the 奇趣英语岛 world hub, with two playable locations: 水果镇, where children run a fruit shop, and 恐龙山谷, where they help dinosaur friends by understanding spoken English requests.

## Current status

- The world hub, local player profile, companion collection, and event-backed adventure quests are in place.
- Playable locations: /fruit-shop (fruit shop listening and serving) and /dino-valley (dinosaur valley listening and item search).
- 方块工坊 and 鹦鹉邮局 remain clearly marked as under construction until their complete learning loops are ready.
- Scenes currently use responsive 2D layouts and temporary emoji/CSS art. 3D production is deliberately out of scope for this phase.
- Local-first; no account, ads, analytics trackers, or AI API required.

## Requirements

- Node.js 22+
- npm 10+

## Run locally

    npm install
    npm run dev

Open http://localhost:3000.

## Routes

- / — 奇趣英语岛世界首页：角色、地图、跨地点任务和伙伴收藏。
- /fruit-shop — 水果镇：听顾客点单、选择水果并经营商店。
- /dino-valley — 恐龙山谷：听英语请求，帮助恐龙寻找物品。
- /parents — 家长中心：查看学习成长、导出或清除本机数据。

## Quality checks

    npm run lint
    npm run typecheck
    npm test
    npm run build
    npx playwright test

## Product principles

- Mistakes never remove coins or progress.
- No countdown, lives, shame, or failure screens.
- Each completed activity can award coins only once.
- Learning evidence is recorded separately from game rewards and shared across locations.
- The core loop remains playable without network services.

## Documentation

- [World design blueprint](./docs/WORLD_DESIGN.md)
- [Product design](./docs/PRODUCT_DESIGN.md)
- [Game design](./docs/GAME_DESIGN.md)
- [Database design](./docs/DATABASE_DESIGN.md)
- [Technical architecture](./docs/TECHNICAL_ARCHITECTURE.md)
- [MVP roadmap](./docs/MVP_ROADMAP.md)
