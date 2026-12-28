# Ke English

A gentle, game-based English learning world for children. The home screen is the 奇趣英语岛 world hub, with four playable locations: 水果镇, 恐龙山谷, 方块工坊, and 鹦鹉邮局.

## Current status

- The world hub, local player profile, companion collection, and event-backed adventure quests are in place.
- Playable locations: /fruit-shop (fruit shop listening and serving), /dino-valley (dinosaur valley listening and item search), and /block-workshop (color-and-shape block building).
- 鹦鹉邮局 adds contextual greetings and polite replies with Pip, including speech, gentle hints, mastery tracking, and repeatable rewards.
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
- /fruit-shop — 水果镇：快速接单与多商品采购挑战，练习句子理解、数字和数量规划。
- /dino-valley — 恐龙山谷：听英语请求，帮助恐龙寻找物品。
- /block-workshop — 方块工坊：听懂颜色和形状指令，选择积木搭建作品。
- /parrot-post — 鹦鹉邮局：听懂日常情境，选择合适的英语问候与回信。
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
- [Age 9 gameplay revamp](./docs/AGE_9_GAMEPLAY_REVAMP.md)
- [Product design](./docs/PRODUCT_DESIGN.md)
- [Game design](./docs/GAME_DESIGN.md)
- [Database design](./docs/DATABASE_DESIGN.md)
- [Technical architecture](./docs/TECHNICAL_ARCHITECTURE.md)
- [MVP roadmap](./docs/MVP_ROADMAP.md)
