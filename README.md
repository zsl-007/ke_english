# Ke English

A gentle, game-based English learning world for children. 奇趣英语岛 now has a first Three.js free-roam 3D island alongside four playable English activity locations: 水果镇, 恐龙山谷, 方块工坊, and 鹦鹉邮局.

## Current status

- The world hub, local player profile, companion collection, and event-backed adventure quests are in place.
- Playable locations: /fruit-shop (fruit shop listening, multi-item shopping and budget planning), /dino-valley (dinosaur valley listening and item search), /block-workshop (color-and-shape block building), and /parrot-post (contextual greetings and polite replies with Pip).
- 水果镇的 12 个采购挑战包含多商品、单价、购物预算、购物篮总价与准确找零；当前正在完善 4 个连续营业班次（每班 3 单）和可验证的里程碑奖励。
- Learning evidence is tracked across locations, with mastery and spaced review; mistakes never remove coins or progress.
- `/adventure` is the first playable Three.js 3D island: free movement, click-to-move, nearby NPC interaction, three English quests connected by the Sunny Fruit Festival story goal, a one-time 10-coin campaign milestone, and selectable pet followers. Campaign milestone rewards use wallet transactions without creating fake vocabulary-learning events. The island currently uses procedural geometry, not final character/environment assets.
- Local-first; no account, ads, analytics trackers, or AI API required.

## Requirements

- Node.js 22+
- npm 10+

## Run locally

    npm install
    npm run dev

Open http://localhost:3000.

## Routes

- / — 奇趣英语岛世界首页：角色、地图、跨地点任务和伙伴收藏；主入口进入 3D 冒险岛。
- /adventure — Three.js 3D 自由探索：WASD/方向键、点击移动、NPC 对话任务、金币奖励与宠物跟随。
- /fruit-shop — 水果镇：快速接单、多商品采购、单价与预算规划。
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

- [Agent handoff guide](./docs/AGENT_HANDOFF.md)\n- [Development progress log](./docs/PROGRESS_LOG.md)\n- [World design blueprint](./docs/WORLD_DESIGN.md)
- [Age 9 gameplay revamp](./docs/AGE_9_GAMEPLAY_REVAMP.md)
- [Product design](./docs/PRODUCT_DESIGN.md)
- [Game design](./docs/GAME_DESIGN.md)
- [Database design](./docs/DATABASE_DESIGN.md)
- [Technical architecture](./docs/TECHNICAL_ARCHITECTURE.md)
- [MVP roadmap](./docs/MVP_ROADMAP.md)
