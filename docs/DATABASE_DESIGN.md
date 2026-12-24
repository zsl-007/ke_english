# 数据库与领域数据设计

- 版本：1.0
- MVP 数据策略：先定义稳定领域模型；单机原型可用 IndexedDB，接入后端时迁移到 PostgreSQL。
- 原则：学习事件不可变、奖励流水可审计、当前掌握度可重算。

## 1. 设计原则

1. 词汇、关卡、句型、音频等教学内容与游戏 UI 分离。
2. 每次学习尝试都写事件，不覆盖历史答案。
3. 掌握度是可更新的投影/汇总，不是唯一事实来源。
4. 金币余额由流水汇总得到，禁止无流水地直接修改余额。
5. 记录内容版本和算法版本，便于未来解释历史数据。
6. 儿童数据最小化；MVP 默认单设备本地档案，不要求真实姓名、生日或精确位置。

## 2. 核心实体关系

```text
Child 1---N LearningEvent N---1 Vocabulary
Child 1---N VocabularyProgress N---1 Vocabulary
Child 1---N ReviewSchedule N---1 Vocabulary
Child 1---N GameSession 1---N GameOrder
Child 1---N WalletTransaction
Child 1---N ChildPet N---1 Pet
GameLevel 1---N GameOrder
Sentence 1---N GameOrder
```

## 3. 表结构

### 3.1 children
| 字段 | 类型 | 说明 |
|---|---|---|
| id | UUID | 主键 |
| display_name | VARCHAR(40) | 游戏昵称，可选 |
| avatar_config | JSONB | 原创角色外观配置 |
| settings | JSONB | 字幕、音量、减少动画等偏好 |
| created_at / updated_at | TIMESTAMPTZ | 时间戳 |

MVP 可先生成匿名 profile UUID，避免不必要的身份信息。

### 3.2 vocabulary
| 字段 | 类型 | 说明 |
|---|---|---|
| id | VARCHAR(80) | 稳定 ID，如 fruit_apple |
| term | VARCHAR(100) | 英文词 |
| display_text | VARCHAR(100) | 展示文本 |
| category | VARCHAR(40) | fruit 等 |
| image_asset_id | VARCHAR(120) | 图片素材引用 |
| audio_asset_id | VARCHAR(120) | 发音素材引用 |
| difficulty | SMALLINT | 初始难度 |
| metadata | JSONB | 音节、词性、混淆组等 |
| content_version | VARCHAR(30) | 内容版本 |
| is_active | BOOLEAN | 是否启用 |

### 3.3 learning_events（不可变事件）
| 字段 | 类型 | 说明 |
|---|---|---|
| id | UUID | 主键 |
| child_id | UUID | 玩家 |
| session_id | UUID | 会话 |
| order_id | UUID | 订单，可空 |
| vocabulary_id | VARCHAR(80) | 目标词 |
| activity_type | VARCHAR(40) | listen_pick / picture_match / recall / sentence |
| input_mode | VARCHAR(20) | audio / image / text / mixed |
| selected_vocabulary_id | VARCHAR(80) | 玩家选择 |
| is_correct | BOOLEAN | 是否正确 |
| hint_level | SMALLINT | 作答前提示级别 |
| attempt_number | SMALLINT | 本订单第几次尝试 |
| response_time_ms | INTEGER | 响应时长，可空 |
| content_version | VARCHAR(30) | 内容版本 |
| created_at | TIMESTAMPTZ | 事件时间 |

索引建议：(child_id, created_at DESC)、(child_id, vocabulary_id, created_at DESC)、(session_id)。

### 3.4 vocabulary_progress（掌握度投影）
| 字段 | 类型 | 说明 |
|---|---|---|
| child_id | UUID | 玩家 |
| vocabulary_id | VARCHAR(80) | 词汇 |
| listening_score | NUMERIC(5,2) | 听力识别证据分 |
| image_score | NUMERIC(5,2) | 图片理解证据分 |
| recall_score | NUMERIC(5,2) | 主动回忆证据分 |
| sentence_score | NUMERIC(5,2) | 句子应用证据分 |
| confidence | NUMERIC(5,2) | 估计置信度 |
| last_seen_at | TIMESTAMPTZ | 最近出现 |
| last_correct_at | TIMESTAMPTZ | 最近正确 |
| updated_at | TIMESTAMPTZ | 更新时间 |
| PRIMARY KEY | (child_id, vocabulary_id) | 联合主键 |

这些分数是内部学习信号，不应展示成给孩子排名的分数。

### 3.5 review_schedule
| 字段 | 类型 | 说明 |
|---|---|---|
| child_id | UUID | 玩家 |
| vocabulary_id | VARCHAR(80) | 词汇 |
| due_at | TIMESTAMPTZ | 下次复习时间 |
| interval_days | NUMERIC(6,2) | 当前间隔 |
| ease_factor | NUMERIC(4,2) | 难度系数 |
| repetitions | INTEGER | 连续成功次数 |
| lapses | INTEGER | 需要重新学习次数 |
| last_result | VARCHAR(20) | correct / incorrect / hinted |
| algorithm_version | VARCHAR(30) | 调度算法版本 |
| PRIMARY KEY | (child_id, vocabulary_id) | 联合主键 |

### 3.6 game_sessions
| 字段 | 类型 | 说明 |
|---|---|---|
| id | UUID | 主键 |
| child_id | UUID | 玩家 |
| game_id | VARCHAR(50) | fruit_shop |
| started_at / ended_at | TIMESTAMPTZ | 会话时间 |
| status | VARCHAR(20) | active / paused / completed |
| summary | JSONB | 订单数、正确数等派生摘要 |

### 3.7 game_orders
| 字段 | 类型 | 说明 |
|---|---|---|
| id | UUID | 主键 |
| session_id | UUID | 会话 |
| level_id | VARCHAR(80) | 关卡 |
| target_vocabulary_id | VARCHAR(80) | 目标词 |
| sentence_id | VARCHAR(80) | 订单句型 |
| state | VARCHAR(24) | created / awaiting_selection / delivering / completed |
| attempt_count | SMALLINT | 尝试次数 |
| completed_at | TIMESTAMPTZ | 完成时间，可空 |

### 3.8 wallet_transactions（不可变流水）
| 字段 | 类型 | 说明 |
|---|---|---|
| id | UUID | 主键 |
| child_id | UUID | 玩家 |
| amount | INTEGER | 正数奖励、负数消费 |
| transaction_type | VARCHAR(30) | order_reward / pet_purchase / decoration |
| reference_id | UUID | 关联订单或购买记录 |
| idempotency_key | VARCHAR(120) | 幂等键，唯一 |
| created_at | TIMESTAMPTZ | 时间 |

余额 = SUM(amount)。必须对 idempotency_key 建唯一索引，避免重复发币。

### 3.9 pets 与 child_pets
- pets：id、name、description、asset_id、price、is_active。
- child_pets：child_id、pet_id、unlocked_at、is_equipped。
- UNIQUE(child_id, pet_id) 防止重复购买。
- 固定价格，无随机掉落，无付费入口。

### 3.10 game_levels / sentences / content_assets
关卡、句型、图片和音频使用可版本化内容文件或数据库表。每条句型包含：
- id、text、audio_asset_id、target_vocabulary_ids、level、locale、content_version。
内容校验必须确保音频、字幕和目标词一致。

## 4. 事件记录约定

每次作答产生一条 learning_event。示例：

```json
{
  "activity_type": "listen_pick",
  "input_mode": "audio",
  "vocabulary_id": "fruit_apple",
  "selected_vocabulary_id": "fruit_pear",
  "is_correct": false,
  "hint_level": 0,
  "attempt_number": 1,
  "response_time_ms": 4200
}
```

错误事件用于识别混淆与安排复习；不用于扣除游戏币。

## 5. 复习调度（MVP 简化版）

- 首次接触：短间隔再次出现。
- 连续无提示正确：逐步延长间隔。
- 错误或高提示成功：缩短间隔，安排对比辨析。
- 同一混淆组（如 pear / peach）可生成并列辨认任务。
- 不将单次答对等同于完全掌握。
- 复习算法单独版本化，未来可替换，不影响游戏代码。

建议 MVP 初始间隔：新词同会话内轻量再遇；之后按 1 天、3 天、7 天、14 天等阶梯调整。具体间隔以实际数据验证，不视为固定科学结论。

## 6. 本地优先与同步

第一阶段可以使用 IndexedDB 存储匿名玩家档案、事件队列和钱包流水。设计同步接口时采用：
- UUID 作为客户端生成的事件 ID。
- 幂等写入。
- 服务端时间戳和客户端时间戳分开。
- 冲突时保留事件，不静默覆盖。
- 离线可玩；恢复网络后同步。
- 数据导出与家长发起的清除流程。

## 7. 数据安全与保留

- 不采集精确地理位置、通讯录、广告标识符。
- 不开放儿童公开资料或陌生人互动。
- 家长可查看、导出和清除本地学习档案。
- 远端存储启用访问控制、传输加密和最小权限。
- 日志避免写入儿童昵称以外的个人信息。
