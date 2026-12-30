# 奇趣英语岛：游戏界面 3D 一体化改造计划

- 日期：2026-12-30
- 目标：让 3D 岛屿成为儿童游戏的唯一主入口；游戏状态、伙伴、任务、收藏、地点入口与地点玩法在 3D 游戏舞台内呈现。家长报告、数据导出/清除等成人工具保留独立入口。

## 项目梳理结论

### 当前结构与问题

- `/` 的 `WorldHub` 同时展示角色资料、地图、主线任务、成长任务、伙伴领养、装饰收藏和学习摘要；与 `/adventure` 的 HUD、任务、宠物跟随和地点快捷入口重复。
- `/adventure` 已有 Three.js 中央岛、NPC、可收集物、地点传送门、伙伴跟随和任务对话，但邀请函、主线、宠物选择和地点列表仍被渲染在 3D 舞台外的长页面中。
- `/fruit-shop`、`/dino-valley`、`/block-workshop`、`/parrot-post` 是独立页面，玩法 UI 仍以 HTML 游戏面板为主；目前不能声称四个地点的玩法已经迁入同一个 3D 舞台。
- 进度、金币、学习事件和宠物拥有状态由 `src/game/progress.ts` 统一管理；装饰拥有状态由营业奖励流水派生，装备状态由 `src/game/decorations.ts` 管理。改造必须复用这些领域逻辑，不复制钱包或奖励规则。
- `/parents` 是成人管理入口，应继续与儿童游戏 HUD 分离。

## 目标信息架构

1. **3D 游戏舞台（唯一儿童主入口）**：世界、角色、宠物、NPC、可拾取物、建筑/地点入口。
2. **轻量 HUD**：金币、当前伙伴、附近交互提示、游戏菜单。
3. **舞台内背包/菜单**：
   - 伙伴：图鉴、领养、选择/取消跟随。
   - 任务：主线、支线、任务进度、目标导航。
   - 装饰：收藏、装备、场景展示状态。
   - 地点：水果镇、恐龙山谷、方块工坊、鹦鹉邮局入口。
   - 后续增加角色外观、音频/字幕、设置。
4. **地点玩法**：通过 3D 建筑/传送门进入；游戏目标、角色对话、选择控件、反馈和奖励面板仍限制在同一游戏舞台容器中。优先用 HTML/CSS 做舞台内可访问交互层，Three.js 负责世界与空间反馈，不把所有文字直接绘制到 WebGL。
5. **家长中心**：学习报告、数据导出/清除、隐私和家长设置独立保留。

## 分阶段迁移

### G1 — 统一游戏入口与全局背包（本轮完成，待验证）
- `/` 重定向至 `/adventure`，减少重复首页管理区。
- 在 3D 舞台中加入伙伴、任务、装饰、地点四个菜单分类。
- 将宠物领养、切换跟随、任务导航、邀请函线索/收集导航、装饰装备、地点跳转集中到舞台内。
- 移除 3D 舞台下方重复的任务、收藏和宠物管理长面板。
- 进度和奖励仍复用既有存档领域函数。

### G2 — 角色与世界交互统一
- 将角色昵称/外观设置迁入游戏菜单。
- 跟随伙伴选择持久化，并在进入/返回地点时恢复。
- 把任务目标导航、附近 NPC/可拾取物提示和收集反馈统一成舞台内交互。
- 检查键盘、触屏、窄屏、键盘焦点与 reduced-motion 行为。

### G3 — 四个地点玩法迁入世界舞台
- 将水果镇、恐龙山谷、方块工坊、鹦鹉邮局从独立页面重构为 3D 世界内的地点场景/区域。
- 每个地点的订单、寻物、建造、邮局对话等玩法继续使用现有内容数据、学习事件与幂等奖励逻辑。
- 游戏 UI 作为舞台内 HTML overlay，跟随场景状态切换；保留纯键盘和触屏操作能力。
- 完成后将旧独立路由改为兼容跳转，不保留重复游戏入口。

### G4 — 验收与清理
- 删除重复的旧 WorldHub 游戏管理 UI 与废弃样式/状态。
- 更新 E2E：根路由进入 3D；舞台内领养/跟随/装备/任务导航；四地点进出与状态保留；桌面/手机。
- 运行 quality 与 browser smoke workflows；未通过不得标记完成。

## 本轮范围边界

G1 是界面整合第一步，不代表四个地点的玩法已全部 3D 化。四个地点仍需 G3 的实质迁移。家长中心不会塞进儿童游戏 HUD。


## 2026-12-30 — Consolidation implementation update

- G2: selected pet is persisted locally and restored when the island reloads.
- G3 bridge: all four existing location games open inside an overlay over the 3D island. This keeps the player in the game stage and reuses the established learning/reward code. It is deliberately an iframe-based migration bridge, not native Three.js mini-game scenes; native scene integration remains a future refinement.
- G4: replaced stale root/world-hub E2E expectations with root-to-island, companion adoption/follow persistence, and four-location overlay open/close coverage. Latest CI is pending; acceptance is blocked until both workflows pass on the latest SHA.


## 2026-12-30 — G4 cleanup and validation follow-up

- Removed the retired `WorldHub` component after confirming the root route redirects to `/adventure` and the app's active page entry points no longer mount the duplicate hub.
- Added an explicit hydration-ready marker to the island root so browser tests wait for client interaction handlers before exercising menus and NPC controls.
- Made the NPC quest dialog internally scrollable within short viewports so its close control remains reachable.
- Updated E2E flows to wait for island readiness and increased the time budget for the full market-shift and companion-persistence scenarios.
- These changes are validation/cleanup work, not a claim that G4 is complete. Completion remains blocked on the latest quality and desktop/mobile browser workflows passing.


## 2026-12-30 — G4 menu reliability and legacy style cleanup

- Made the in-world game-menu launcher explicitly open the companion inventory instead of toggling a potentially stale panel state; the dedicated close control remains responsible for closing it.
- Extended the desktop/mobile location-flow E2E to assert the menu button's expanded state before checking the panel and navigating locations.
- Removed the retired 2D WorldHub stylesheet blocks, including its map, profile, quest, companion, campaign, and decoration selectors, after scanning the active TSX entry points for those legacy class names. Location game styles and current `.adventure-*` styles remain intact.
- G4 remains pending until quality checks and desktop/mobile browser workflows pass on the same latest commit. The four legacy location games still run through the iframe overlay bridge; they are not yet native Three.js mini-game scenes.
