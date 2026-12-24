# Ke English 技术架构

- 版本：1.0
- 架构目标：先交付稳定的响应式网页水果商店，同时保留后续多场景、学习调度和云同步扩展能力。

## 1. 技术决策

### MVP 推荐栈
- 前端：Next.js（App Router）+ React + TypeScript。
- 样式：CSS Modules 或 Tailwind CSS（二选一，项目初始化时固定，不混用两套设计系统）。
- 3D：Three.js + React Three Fiber；先做低多边形/轻量场景，若性能或复杂度不合适则用预渲染素材和 CSS 动画降级。
- 状态管理：优先 React 状态与领域状态机；只有跨页面复杂状态出现时再引入轻量 store。
- 本地持久化：IndexedDB（可用 Dexie 封装）。
- 测试：Vitest + React Testing Library；Playwright 做端到端和多视口测试。
- 内容：版本化 JSON/TypeScript 数据文件；图片/音频使用稳定 asset ID。
- 后端：MVP 可先不依赖后端；需要跨设备同步/家长管理时再接入 API 与 PostgreSQL。

### 后端演进建议
- API：Next.js Route Handlers 或独立 FastAPI 服务，首期不同时维护两套后端。
- 数据库：PostgreSQL。
- ORM：若使用 Next.js，优先 Prisma/Drizzle 中选一种；若使用 FastAPI，SQLAlchemy。
- AI：作为可选服务层，不参与本地确定性游戏结算。

## 2. 高层架构

```text
Responsive Web App
  ├── Presentation Layer
  │    ├── World / Fruit Shop Scene
  │    ├── HUD / Order Panel / Inventory
  │    └── Parent Dashboard
  ├── Game Domain
  │    ├── Session State Machine
  │    ├── Order Rules
  │    ├── Reward Rules
  │    └── Hint Policy
  ├── Learning Domain
  │    ├── Event Recorder
  │    ├── Mastery Projection
  │    └── Review Scheduler
  ├── Content Layer
  │    ├── Vocabulary
  │    ├── Sentences / Dialogues
  │    ├── Levels
  │    └── Asset Manifest
  └── Persistence Adapter
       ├── IndexedDB (MVP)
       └── API / PostgreSQL (future)
```

## 3. 模块边界

建议按业务职责拆分：
- app：路由、页面和全局布局。
- features/player：角色创建与外观配置。
- features/fruit-shop：水果商店 UI 与场景组合。
- game-engine：会话/订单状态机、输入校验、奖励结算。
- learning：学习事件、掌握度投影、复习调度。
- content：词汇、句型、关卡、伙伴和素材 manifest。
- persistence：IndexedDB repository 与未来 API adapter。
- parent：家长门槛、学习报告和数据管理。
- shared：设计 token、通用控件、音频和可访问性工具。

游戏组件不直接操作数据库；通过 use case / repository 接口访问领域逻辑。

## 4. 关键数据流

### 一笔订单
1. Level selector 从复习队列与新词池选目标。
2. Order presenter 读取句型、语音和图片资源。
3. 用户选择商品。
4. Game domain 判断选择是否正确。
5. 错误：写入 learning_event、更新 hint level，不触碰钱包。
6. 正确：订单状态进入 delivering；幂等奖励服务写入一笔流水；订单标记 completed。
7. 学习域根据事件更新掌握度投影和复习时间。
8. UI 订阅状态变化并播放反馈动画。

### 确定性边界
- 商品正确性、订单状态、金币奖励、购买余额校验必须由确定性代码执行。
- 不调用 LLM 判断点击是否正确或计算金币。
- AI 未来只用于生成/解释/规划内容；输出必须通过词库、语法、年龄难度、音频绑定和安全校验。

## 5. 目录结构建议

```text
ke_english/
├── apps/
│   └── web/
│       ├── app/
│       │   ├── page.tsx
│       │   ├── world/
│       │   ├── games/fruit-shop/
│       │   └── parent/
│       ├── components/
│       ├── features/
│       │   ├── player/
│       │   ├── fruit-shop/
│       │   └── parent/
│       ├── game-engine/
│       ├── learning/
│       ├── content/
│       ├── persistence/
│       └── styles/
├── packages/
│   ├── domain/
│   ├── content-schema/
│   └── ui/
├── public/
│   └── assets/{images,audio,models,fonts}/
├── tests/
│   ├── unit/
│   └── e2e/
├── docs/
├── package.json
└── README.md
```

MVP 可先采用单 Next.js 应用结构，只有在模块边界稳定后再拆 packages；不为“看起来架构完整”提前引入 monorepo 复杂度。

## 6. 响应式与性能策略

- Desktop：宽屏展示店铺全景与侧边订单面板。
- Tablet：减少场景留白，保持货架和顾客清晰。
- Mobile：优先竖屏；订单区在上、货架在下，关键操作不被遮挡。
- 使用 glTF/GLB 模型并压缩纹理；限制同时渲染的模型数量。
- 延迟加载 3D 场景；首屏可先展示轻量背景和 UI。
- 监听设备能力并提供低画质/减少动画模式。
- 目标是主流中端移动设备可流畅完成核心交互；具体性能预算在首个可运行原型测量后确定。
- 支持 prefers-reduced-motion；所有关键状态不能只靠颜色表达。

## 7. 音频架构

- AudioService 统一管理语音播放、重播、静音和加载失败。
- 内容通过 audio_asset_id 引用，不在组件内硬编码路径。
- 首次播放由明确用户操作触发，处理浏览器 autoplay 限制。
- 支持字幕 fallback；加载失败可重试，不改变游戏判定。
- 音频资源可预加载当前关卡的少量内容，不一次性下载全部素材。

## 8. 测试策略

### 单元测试
- 订单状态转换。
- 正误判定。
- 错误不扣金币。
- 正确订单仅发一次奖励。
- 余额不足不能购买。
- 购买不能重复。
- 复习调度边界。
- 内容引用完整性（图片/音频/目标词 ID）。

### 组件测试
- 语音重播和字幕开关。
- 商品可点击、键盘可操作。
- 暂停/继续。
- 提示逐级变化。
- 窄屏布局下交互仍可见。

### E2E
- 从打开首页到完成一笔订单。
- 错误一次、提示后答对。
- 连续点击不重复发币。
- 解锁伙伴。
- 刷新后本地进度仍存在。
- 桌面、平板、手机视口基本流程通过。

## 9. 安全、隐私和可靠性

- 默认匿名本地档案。
- 不引入广告 SDK、追踪像素或儿童社交。
- 依赖最小化，定期审计依赖漏洞。
- 远端 API（未来）验证玩家权限和幂等键。
- 服务端绝不信任客户端提交的金币余额。
- 对儿童可见内容使用审核过的固定内容集。
- 发生错误时提供温和恢复，不丢失当前订单。

## 10. 部署

MVP 可部署到支持 Next.js 的托管平台；静态资源走 CDN。环境变量通过部署平台管理，不提交密钥。每次合并执行 lint、typecheck、unit tests、build 和 E2E smoke tests。部署预览链接用于内部验收，稳定版本再发布正式地址。
