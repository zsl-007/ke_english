"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { COMPANIONS } from "@/content/companions";
import { projectVocabularyMastery } from "@/game/mastery";
import { getProgressSnapshot, getServerProgressSnapshot, purchasePet, saveProgress, subscribeProgress } from "@/game/progress";
import { equipDecoration, getEquippedDecorationSnapshot, getOwnedDecorationIds, getServerEquippedDecorationSnapshot, MARKET_DECORATIONS, subscribeEquippedDecoration } from "@/game/decorations";

const PROFILE_KEY = "ke-english.player-profile.v1";
const AVATARS = ["🧑🏻‍🚀", "🧑🏽‍🌾", "👩🏻‍🚀", "🧒🏻", "🧑🏻‍🔬", "🧝🏻‍♀️"];

type PlayerProfile = { name: string; avatar: string };
const DEFAULT_PROFILE: PlayerProfile = { name: "小小探险家", avatar: "🧑🏻‍🚀" };

let cachedProfileRaw: string | null | undefined;
let cachedPlayerProfile: PlayerProfile = DEFAULT_PROFILE;
let profileStorageWriteFailed = false;

function parsePlayerProfile(raw: string | null): PlayerProfile {
  if (!raw) return DEFAULT_PROFILE;
  try {
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    return {
      name: typeof parsed.name === "string" && parsed.name.trim() ? parsed.name.slice(0, 14) : DEFAULT_PROFILE.name,
      avatar: AVATARS.includes(parsed.avatar ?? "") ? parsed.avatar! : DEFAULT_PROFILE.avatar,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function getPlayerProfileSnapshot(): PlayerProfile {
  if (profileStorageWriteFailed) return cachedPlayerProfile;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (raw !== cachedProfileRaw) {
      cachedProfileRaw = raw;
      cachedPlayerProfile = parsePlayerProfile(raw);
    }
  } catch {
    // Keep the last in-memory profile if browser storage is unavailable.
  }
  return cachedPlayerProfile;
}

function getServerPlayerProfileSnapshot(): PlayerProfile {
  return DEFAULT_PROFILE;
}

function subscribePlayerProfile(callback: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === PROFILE_KEY || event.key === null) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("ke-english-player-profile", callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("ke-english-player-profile", callback);
  };
}

function savePlayerProfile(profile: PlayerProfile): boolean {
  const raw = JSON.stringify(profile);
  let persisted = true;
  try {
    window.localStorage.setItem(PROFILE_KEY, raw);
    profileStorageWriteFailed = false;
  } catch {
    persisted = false;
    profileStorageWriteFailed = true;
  }
  cachedProfileRaw = raw;
  cachedPlayerProfile = profile;
  window.dispatchEvent(new Event("ke-english-player-profile"));
  return persisted;
}

export function WorldHub() {
  const progress = useSyncExternalStore(subscribeProgress, getProgressSnapshot, getServerProgressSnapshot);
  const mastery = useMemo(() => projectVocabularyMastery(progress.learningEvents), [progress.learningEvents]);
  const profile = useSyncExternalStore(subscribePlayerProfile, getPlayerProfileSnapshot, getServerPlayerProfileSnapshot);
  const equippedDecorationId = useSyncExternalStore(subscribeEquippedDecoration, getEquippedDecorationSnapshot, getServerEquippedDecorationSnapshot);
  const ownedDecorationIds = getOwnedDecorationIds(progress);
  const [draftName, setDraftName] = useState(DEFAULT_PROFILE.name);
  const [draftAvatar, setDraftAvatar] = useState(DEFAULT_PROFILE.avatar);
  const [profileNotice, setProfileNotice] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);
  const [notice, setNotice] = useState("");

  const dinoWords = mastery.filter((word) => word.vocabularyId.startsWith("dino_")).length;
  const blockWords = mastery.filter((word) => word.vocabularyId.startsWith("block_") || word.vocabularyId.startsWith("shape_")).length;
  const parrotWords = mastery.filter((word) => word.vocabularyId.startsWith("parrot_")).length;
  const marketMissions = progress.walletTransactions.filter((item) => item.type === "activity_reward" && item.referenceId.startsWith("market-order:")).length;
  const campaignSteps = [
    { id: "market", icon: "🧺", title: "准备水果节采购篮", href: "/fruit-shop", done: marketMissions > 0 },
    { id: "dino", icon: "🦕", title: "寻找庆典伙伴的补给", href: "/dino-valley", done: progress.walletTransactions.some((item) => item.type === "activity_reward" && item.referenceId.includes(":dino:")) },
    { id: "blocks", icon: "🧱", title: "搭建庆典舞台", href: "/block-workshop", done: progress.walletTransactions.some((item) => item.type === "activity_reward" && item.referenceId.includes(":block:")) },
    { id: "parrot", icon: "💌", title: "寄出庆典邀请函", href: "/parrot-post", done: progress.walletTransactions.some((item) => item.type === "activity_reward" && item.referenceId.includes(":parrot:")) },
  ];
  const campaignDone = campaignSteps.filter((step) => step.done).length;
  const quests = [
    { id: "orders", icon: "🧺", title: "水果店小帮手", detail: "完成 3 笔顾客订单", current: Math.min(progress.completedOrders, 3), total: 3 },
    { id: "dino", icon: "🦕", title: "恐龙山谷小帮手", detail: "认识 3 个恐龙山谷单词", current: Math.min(dinoWords, 3), total: 3 },
    { id: "blocks", icon: "🧱", title: "方块工坊建造师", detail: "认识 4 个颜色与形状单词", current: Math.min(blockWords, 4), total: 4 },
    { id: "parrot", icon: "💌", title: "鹦鹉邮局送信员", detail: "认识 4 个问候与礼貌表达", current: Math.min(parrotWords, 4), total: 4 },
    { id: "words", icon: "📖", title: "单词收集家", detail: "探索 5 个英语单词", current: Math.min(mastery.length, 5), total: 5 },
    { id: "friend", icon: "🐾", title: "结交新伙伴", detail: "领养 1 位冒险伙伴", current: Math.min(progress.ownedPetIds.length, 1), total: 1 },
  ];
  const completedQuests = quests.filter((quest) => quest.current >= quest.total).length;

  function saveProfile() {
    const next = {
      name: draftName.trim().slice(0, 14) || DEFAULT_PROFILE.name,
      avatar: AVATARS.includes(draftAvatar) ? draftAvatar : DEFAULT_PROFILE.avatar,
    };
    const persisted = savePlayerProfile(next);
    setDraftName(next.name);
    setProfileNotice(persisted ? "角色资料已保存！" : "当前浏览器无法保存资料，本次游玩仍可继续。");
    setEditingProfile(false);
  }

  return (
    <main className="world-shell">
      <header className="world-topbar">
        <Link className="world-brand" href="/" aria-label="柯背单词世界首页">
          <span className="world-brand-mark">柯</span>
          <span>柯背单词</span>
        </Link>
        <div className="world-wallet">
          <span>🪙 {progress.coins} 金币</span>
          <span>📚 {progress.completedOrders} 单</span>
        </div>
      </header>

      <section className="world-hero">
        <div className="world-hero-copy">
          <p className="world-kicker">开启你的冒险</p>
          <h1>欢迎来到<span>奇趣英语岛</span>！</h1>
          <p>听一听、找一找、交朋友。每一次探索，都是英语成长的一小步。</p>
          <div className="world-hero-actions">
            <Link className="world-primary-cta" href="/adventure">进入 3D 冒险世界 <span>→</span></Link>
            <a className="world-secondary-cta" href="#adventure-map">看看冒险地图</a>
          </div>
        </div>
        <div className="world-hero-art" aria-hidden="true">
          <span className="world-sun">☀️</span>
          <span className="world-cloud cloud-one">☁️</span>
          <span className="world-cloud cloud-two">☁️</span>
          <span className="world-island">🏝️</span>
          <span className="world-hero-parrot">🦜</span>
        </div>
      </section>

      <section className="world-player-panel" aria-label="我的角色">
        <div className="world-player-avatar" aria-hidden="true">{profile.avatar}</div>
        <div className="world-player-info">
          <p className="world-section-kicker">我的冒险角色</p>
          <h2>{profile.name}</h2>
          <p>这是你的专属小小世界，慢慢探索，不用着急。</p>
          {profileNotice && <span className="world-inline-notice" role="status">{profileNotice}</span>}
        </div>
        <button className="world-edit-button" onClick={() => { if (!editingProfile) { setDraftName(profile.name); setDraftAvatar(profile.avatar); } setEditingProfile((value) => !value); setProfileNotice(""); }}>
          {editingProfile ? "收起" : "装扮角色"}
        </button>
        {editingProfile && (
          <div className="world-profile-editor">
            <label htmlFor="player-name">给角色起个名字</label>
            <input id="player-name" maxLength={14} value={draftName} onChange={(event) => setDraftName(event.target.value)} />
            <span className="world-editor-label">选择一个形象</span>
            <div className="world-avatar-picker" role="group" aria-label="选择角色形象">
              {AVATARS.map((avatar) => (
                <button key={avatar} type="button" className={draftAvatar === avatar ? "avatar-choice selected" : "avatar-choice"} aria-pressed={draftAvatar === avatar} onClick={() => setDraftAvatar(avatar)}>{avatar}</button>
              ))}
            </div>
            <button className="world-save-profile" onClick={saveProfile}>保存角色</button>
          </div>
        )}
      </section>

      <section className="world-map-section" id="adventure-map">
        <div className="world-section-heading">
          <div><p className="world-section-kicker">探索奇趣英语岛</p><h2>冒险地图</h2></div>
          <span>岛上还有很多新朋友等你认识</span>
        </div>
        <div className="world-map-board">
          <div className="map-decoration map-tree tree-a">🌳</div>
          <div className="map-decoration map-tree tree-b">🌴</div>
          <div className="map-decoration map-flower flower-a">🌼</div>
          <div className="map-decoration map-flower flower-b">🌷</div>
          <div className="map-path" aria-hidden="true"></div>
          <article className="map-location fruit-town">
            <div className="location-art">🍎</div>
            <div className="location-copy"><span className="location-status open">现在开放</span><h3>水果镇</h3><p>听懂顾客点单，经营自己的水果店。</p><Link href="/fruit-shop">进入水果镇 <span>→</span></Link></div>
          </article>
          <article className="map-location dino-valley">
            <div className="location-art">🦕</div>
            <div className="location-copy"><span className="location-status open">现在开放</span><h3>恐龙山谷</h3><p>帮助小恐龙寻找物品，认识史前世界。</p><Link href="/dino-valley">进入恐龙山谷 <span>→</span></Link></div>
          </article>
          <article className="map-location block-workshop">
            <div className="location-art">🧱</div>
            <div className="location-copy"><span className="location-status open">现在开放</span><h3>方块工坊</h3><p>听懂颜色与形状指令，搭建积木作品。</p><Link href="/block-workshop">进入方块工坊 <span>→</span></Link></div>
          </article>
          <article className="map-location parrot-post">
            <div className="location-art">🦜</div>
            <div className="location-copy"><span className="location-status open">现在开放</span><h3>鹦鹉邮局</h3><p>听懂问候与简单对话，传递快乐邮件。</p><Link href="/parrot-post">进入鹦鹉邮局 <span>→</span></Link></div>
          </article>
        </div>
      </section>

      <section className="world-campaign-section" aria-label="水果节主线冒险">
        <div className="world-section-heading"><div><p className="world-section-kicker">四个地点，一起完成大冒险</p><h2>主线故事：奇趣水果节</h2></div><span>{campaignDone} / {campaignSteps.length} 个准备任务</span></div>
        <p className="world-campaign-intro">岛上的水果节就要开始了！需要你走访四个地点，准备食物、帮助恐龙朋友、搭建舞台，再把邀请函送到每位伙伴手中。</p>
        <div className="world-campaign-grid">{campaignSteps.map((step) => <Link className={step.done ? "world-campaign-step done" : "world-campaign-step"} href={step.href} key={step.id}><span>{step.icon}</span><strong>{step.title}</strong><small>{step.done ? "已完成 ✓" : "前往完成 →"}</small></Link>)}</div>
      </section>

      <section className="world-quest-section">
        <div className="world-section-heading">
          <div><p className="world-section-kicker">一步一步，探索更大的世界</p><h2>我的冒险任务</h2></div>
          <span>{completedQuests} / {quests.length} 项已完成</span>
        </div>
        <div className="world-quest-grid">
          {quests.map((quest) => (
            <article className="world-quest-card" key={quest.id}>
              <span className="quest-icon">{quest.icon}</span>
              <div className="quest-copy"><h3>{quest.title}</h3><p>{quest.detail}</p><div className="quest-progress"><span style={{ width: `${(quest.current / quest.total) * 100}%` }} /></div><small>{quest.current} / {quest.total}</small></div>
              {quest.current >= quest.total && <span className="quest-check">✓</span>}
            </article>
          ))}
        </div>
        <p className="world-kind-note">完成任务会记录你的成长。这里没有倒计时，也不会因为答错而失去任何东西。</p>
      </section>

      <section className="world-collection-section" id="companions">
        <div className="world-section-heading">
          <div><p className="world-section-kicker">和伙伴一起成长</p><h2>伙伴收藏册</h2></div>
          <span>已认识 {progress.ownedPetIds.length} / {COMPANIONS.length} 位伙伴</span>
        </div>
        <div className="world-companion-grid">
          {COMPANIONS.map((companion) => {
            const owned = progress.ownedPetIds.includes(companion.id);
            return (
              <article className={owned ? "world-companion-card owned" : "world-companion-card"} key={companion.id}>
                <span className="world-companion-art" aria-hidden="true">{companion.emoji}</span>
                <div><h3>{companion.name} <small>{companion.species}</small></h3><p>{companion.description}</p></div>
                <button disabled={owned || progress.coins < companion.price} onClick={() => {
                  const result = purchasePet(getProgressSnapshot(), companion.id, companion.price);
                  if (result.status === "purchased") { saveProgress(result.progress); setNotice(`太好啦！${companion.name} 加入了你的冒险队伍！`); }
                }}>{owned ? "已成为伙伴" : progress.coins < companion.price ? `还差 ${companion.price} 金币` : `领养 · ${companion.price} 金币`}</button>
              </article>
            );
          })}
        </div>
        {notice && <p className="world-inline-notice" role="status">{notice}</p>}
      </section>

      <section className="world-collection-section" id="decorations">
        <div className="world-section-heading">
          <div><p className="world-section-kicker">经营成果，装点小小世界</p><h2>市集装饰收藏册</h2></div>
          <span>已收集 {ownedDecorationIds.length} / {MARKET_DECORATIONS.length} 件</span>
        </div>
        <p className="world-decoration-intro">完成水果镇的完整营业班次，就能把特别装饰带回岛上。选择一件喜欢的装饰作为当前展示。</p>
        <div className="world-decoration-grid">
          {MARKET_DECORATIONS.map((decoration) => {
            const owned = ownedDecorationIds.includes(decoration.id);
            const equipped = equippedDecorationId === decoration.id;
            return (
              <article className={owned ? "world-decoration-card owned" : "world-decoration-card"} key={decoration.id}>
                <span className="world-decoration-art" aria-hidden="true">{decoration.emoji}</span>
                <div><h3>{decoration.name}</h3><p>{owned ? "已加入收藏册" : decoration.description}</p></div>
                <button type="button" disabled={!owned || equipped} aria-pressed={equipped} onClick={() => {
                  if (equipDecoration(getProgressSnapshot(), decoration.id)) setNotice("已装备：" + decoration.name);
                }}>{!owned ? "完成营业班次解锁" : equipped ? "正在展示" : "装备装饰"}</button>
              </article>
            );
          })}
        </div>
        {equippedDecorationId && <p className="world-inline-notice" role="status">当前展示：{MARKET_DECORATIONS.find((item) => item.id === equippedDecorationId)?.name}</p>}
      </section>

      <section className="world-learning-card">
        <div className="learning-card-icon">📚</div>
        <div><p className="world-section-kicker">我的英语成长旅程</p><h2>我的英语成长</h2><p>已经探索 <strong>{mastery.length}</strong> 个单词，还有 <strong>{mastery.filter((word) => word.score < 60).length}</strong> 个单词正在成长中。</p></div>
        <Link href="/parents">家长查看学习报告 →</Link>
      </section>

      <footer className="world-footer"><span>奇趣英语岛 · 每一次尝试都值得鼓励 💚</span><Link href="/parents">家长中心</Link></footer>
    </main>
  );
}
