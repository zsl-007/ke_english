# 水果商店游戏设计文档（GDD）

- 版本：1.0
- 对应产品：Ke English MVP
- 核心玩法：听懂顾客英语订单，完成水果配货与交付

## 1. 游戏体验目标

玩家扮演水果店小店长，帮助友善顾客找到他们想要的水果。英语是完成店铺工作的工具，而不是独立于游戏之外的试卷。

体验关键词：温暖、明亮、可探索、轻松、有回应、有成就感。

## 2. 场景与镜头

### 2.1 场景组成
- 店铺招牌与入口。
- 顾客等候区。
- 水果展示货架（可点击/触摸）。
- 订单气泡/购物清单。
- 收银/交付台。
- 角色与伙伴展示位。
- 金币和暂停入口。

### 2.2 视觉风格
采用原创的儿童模拟经营 3D 卡通：圆润比例、柔和光照、清晰色块、低复杂度几何、夸张但克制的动画。避免过度写实、强闪烁、快速镜头运动和视觉噪声。

MVP 采用轻量 3D/2.5D：优先用 Three.js / React Three Fiber 或经过验证的轻量渲染层；UI、按钮、字幕和交互控件仍由 HTML/CSS 实现，保证响应式和可访问性。若设备性能不佳，切换为静态/简化渲染，不影响玩法。

## 3. 核心回合流程

```text
READY
  -> CUSTOMER_ARRIVES
  -> ORDER_AUDIO
  -> PLAYER_SELECTS_ITEM
       -> INCORRECT: gentle_feedback -> hint_level_up -> PLAYER_SELECTS_ITEM
       -> CORRECT: deliver_item -> customer_reacts -> reward_coins
  -> ORDER_COMPLETE
  -> NEXT_CUSTOMER or PAUSE
```

每个订单只在成功交付后结算一次。订单具有唯一 ID，防止重复点击造成重复发币。

## 4. 订单与语言内容

### 4.1 MVP 词汇表
| ID | 词汇 | 订单句型示例 |
|---|---|---|
| fruit_apple | apple | An apple, please. |
| fruit_banana | banana | A banana, please. |
| fruit_orange | orange | An orange, please. |
| fruit_grape | grape | Some grapes, please. |
| fruit_pear | pear | A pear, please. |
| fruit_peach | peach | A peach, please. |
| fruit_strawberry | strawberry | A strawberry, please. |
| fruit_watermelon | watermelon | A watermelon, please. |
| fruit_pineapple | pineapple | A pineapple, please. |
| fruit_mango | mango | A mango, please. |
| fruit_lemon | lemon | A lemon, please. |
| fruit_cherry | cherry | Some cherries, please. |

音频应由英语母语或高质量标准英语 TTS 生成并经人工抽检。句型、音频、字幕和目标词必须来自同一内容记录，避免错配。

### 4.2 顾客语言样例
- “Hello! I want an apple, please.”
- “Can I have a banana?”
- “Two oranges, please.”（后续数量关卡）
- “Thank you!”

首版先控制句型范围，确保语法、冠词和单复数与目标内容一致。

## 5. 难度配置

每个关卡配置：
- 可用词汇集合。
- 候选商品数量。
- 干扰项选择策略。
- 句型 ID 和音频 ID。
- 提示等级。
- 订单奖励。
- 关卡目标与完成条件。

难度由候选数量、语句长度、词汇相似度、提示强度决定；不通过时间限制或生命值决定。

## 6. 错误反馈与渐进提示

### 6.1 第一次错误
- 商品轻轻弹回原位或短暂摇动。
- 目标区域出现温和提示。
- 不扣币、不扣分、不打断语音。
- 可播放简短鼓励，如 “Let's try again!”

### 6.2 第二次错误
- 突出目标图片/商品轮廓。
- 可播放目标词的慢速版本。
- 适当减少干扰项或增加图片线索。

### 6.3 仍然困难
- 示范正确商品并解释/播放一次。
- 随后给一个相近但更容易的成功机会。
- 记录提示等级，供学习引擎判断该词仍需复习。

提示不能变成惩罚，也不能暗示孩子“不聪明”。

## 7. 奖励规则

- 成功交付一笔订单发放配置好的金币。
- 一笔订单只允许结算一次。
- 错误不扣币；提示、重播、暂停不扣币。
- 奖励发放与学习事件记录分离，但通过 order_id / session_id 关联。
- 伙伴解锁使用固定价格；余额不足时给出友善说明，不诱导付费。

## 8. 伙伴与个性化

首批建议：
1. 鹦鹉：店铺助手，可做轻微待机动作。
2. 小恐龙：探索伙伴，未来可连接原创方块探索主题。
3. 兔子：友善的收集伙伴。

MVP 只需伙伴预览、固定金币解锁、拥有状态和简单展示。玩家角色可使用基础外观配置，角色与伙伴数据不得与学习成绩绑定。

## 9. 动画与声音规范

- 顾客到店：轻缓入场，不突然跳出。
- 订单播放：顾客说话时有轻量声波/气泡反馈。
- 选中商品：轻微抬起/描边。
- 正确交付：商品沿短路径移动，顾客开心回应，金币飞入余额。
- 错误：小幅弹回/轻抖，不红屏、不爆炸、不播放刺耳声音。
- 所有音效可静音；语音可重播。
- 尊重浏览器自动播放限制：由用户首次点击启动音频上下文。

## 10. 交互规范

- 所有货架商品均支持鼠标点击与触屏点按。
- 不依赖 hover 才能发现核心操作。
- 提供字幕开关和语音重播按钮。
- 提供暂停/继续。
- 避免双击、连点产生多次结算。
- 操作反馈应尽可能即时；若动画较长，先显示选择状态。
- 适配竖屏：必要时改为顾客/订单在上、货架在下的布局。

## 11. 状态机与领域规则

核心状态建议：
- SessionState: idle | playing | paused | completed
- OrderState: created | presenting | awaiting_selection | delivering | completed
- HintLevel: 0 | 1 | 2 | 3

必须保证：
- completed 订单不可再次结算。
- 非 awaiting_selection 状态不接受商品选择。
- 错误选择只增加尝试记录和提示等级。
- 正确选择触发一次交付和一次奖励。
- 暂停时不丢失订单状态。
- 音频播放失败不改变正确性或奖励。

## 12. 可用性与儿童友好验收

- 孩子能通过图标和示范理解如何开始。
- 一轮订单中，重播语音和字幕开关容易找到。
- 任何错误都不会清空进度或扣资源。
- 连续错误后一定能获得更清晰的帮助。
- 在窄屏下货架商品仍可点中，不发生遮挡。
- 动画减少/低性能模式下仍可完成订单。
