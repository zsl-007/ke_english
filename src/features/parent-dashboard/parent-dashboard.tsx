"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { COMPANIONS } from "@/content/companions";
import { FRUITS } from "@/content/fruits";
import { DINO_SUPPLIES } from "@/content/dino";
import { BLOCK_COLORS, BLOCK_SHAPES } from "@/content/blocks";
import { PARROT_MESSAGES } from "@/content/parrot";

const PROFILE_KEY = "ke-english.player-profile.v1";
import { projectVocabularyMastery } from "@/game/mastery";
import { EMPTY_PROGRESS, getProgressSnapshot, getServerProgressSnapshot, saveProgress, subscribeProgress } from "@/game/progress";
import { useSyncExternalStore } from "react";
import { clearEquippedDecoration, getEquippedDecorationSnapshot, getOwnedDecorationIds, getServerEquippedDecorationSnapshot, MARKET_DECORATIONS, subscribeEquippedDecoration } from "@/game/decorations";

export function ParentDashboard() {
  const progress = useSyncExternalStore(subscribeProgress, getProgressSnapshot, getServerProgressSnapshot);
  const equippedDecorationId = useSyncExternalStore(subscribeEquippedDecoration, getEquippedDecorationSnapshot, getServerEquippedDecorationSnapshot);
  const ownedDecorationIds = getOwnedDecorationIds(progress);
  const [answer, setAnswer] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [notice, setNotice] = useState("");
  const mastery = useMemo(() => projectVocabularyMastery(progress.learningEvents), [progress.learningEvents]);
  const correct = progress.learningEvents.filter((event) => event.correct).length;
  const accuracy = progress.learningEvents.length ? Math.round((correct / progress.learningEvents.length) * 100) : 0;
  const knownWords = mastery.filter((word) => word.score >= 80).length;

  function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (answer.trim() === "7") {
      setUnlocked(true);
      setNotice("");
    } else {
      setNotice("答案不太对哦，请再试一次。");
    }
  }

  function exportData() {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: "Ke English",
      storage: "This browser only; not cloud-synced.",
      progress,
      vocabularyMastery: mastery,
      decorationCollection: { ownedDecorationIds, equippedDecorationId },
      playerProfile: (() => { try { return JSON.parse(window.localStorage.getItem(PROFILE_KEY) ?? "null"); } catch { return null; } })(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `ke-english-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
    setNotice("学习记录文件已准备好。");
  }

  function clearData() {
    const confirmed = window.confirm("确定清除此浏览器中保存的全部学习记录吗？此操作无法撤销。如需保留，请先导出备份。");
    if (!confirmed) return;
    saveProgress({ ...EMPTY_PROGRESS, learningEvents: [], walletTransactions: [], ownedPetIds: [] });
    clearEquippedDecoration();
    try { window.localStorage.removeItem(PROFILE_KEY); } catch { /* Continue clearing the learning ledger. */ }
    window.dispatchEvent(new Event("ke-english-player-profile"));
    setNotice("此浏览器中的学习记录和角色资料已清除。");
  }

  if (!unlocked) {
    return (
      <main className="parent-shell">
        <Link className="parent-back" href="/fruit-shop">← 返回水果商店</Link>
        <section className="parent-panel parent-gate">
          <p className="eyebrow">家长专属</p>
          <h1>家长中心</h1>
          <p>完成一个简单算术题，避免孩子误入家长中心。</p>
          <form onSubmit={unlock}>
            <label htmlFor="parent-answer">3 + 4 等于多少？</label>
            <input id="parent-answer" inputMode="numeric" autoComplete="off" value={answer} onChange={(event) => setAnswer(event.target.value)} />
            <button className="parent-primary" type="submit">进入家长中心</button>
          </form>
          <p className="parent-note">此算术题仅用于防止孩子误触，并非安全密码或账号登录。</p>
          {notice && <p role="alert" className="parent-notice">{notice}</p>}
        </section>
      </main>
    );
  }

  return (
    <main className="parent-shell">
      <Link className="parent-back" href="/fruit-shop">← 返回水果商店</Link>
      <header className="parent-header">
        <p className="eyebrow">柯背单词 · 家庭视图</p>
        <h1>学习情况一览</h1>
        <p>记录每一点进步，见证孩子慢慢成长。</p>
      </header>
      <section className="parent-stats" aria-label="学习概览">
        <article className="parent-stat"><span>完成订单</span><strong>{progress.completedOrders}</strong></article>
        <article className="parent-stat"><span>当前金币</span><strong>{progress.coins}</strong></article>
        <article className="parent-stat"><span>练习单词</span><strong>{mastery.length}</strong></article>
        <article className="parent-stat"><span>成长中的单词</span><strong>{mastery.filter((word) => word.score < 60).length}</strong></article>
        <article className="parent-stat"><span>已熟悉的单词</span><strong>{knownWords}</strong></article>
        <article className="parent-stat"><span>练习正确率</span><strong>{accuracy}%</strong></article>
      </section>
      <section className="parent-panel">
        <h2>单词成长记录</h2>
        {mastery.length === 0 ? <p>还没有练习记录。完成几笔水果订单，就能开启单词学习之旅。</p> : (
          <ul className="mastery-list">
            {mastery.map((item) => {
              const word = FRUITS.find((entry) => entry.id === item.vocabularyId) ?? DINO_SUPPLIES.find((entry) => entry.id === item.vocabularyId) ?? BLOCK_COLORS.find((entry) => entry.id === item.vocabularyId) ?? BLOCK_SHAPES.find((entry) => entry.id === item.vocabularyId) ?? PARROT_MESSAGES.find((entry) => entry.vocabularyId === item.vocabularyId);
              const wordName = word && "phrase" in word ? word.phrase : word?.name;
              return <li key={item.vocabularyId}><span>{word && "emoji" in word ? word.emoji : word ? "💌" : "📘"} {wordName ?? item.vocabularyId}</span><span>{item.score}% · {item.attempts} 次练习</span></li>;
            })}
          </ul>
        )}
        <p className="parent-note">系统会根据练习情况安排温和复习。单词掌握程度由多次练习综合估算，而不是一次答题决定。</p>
      </section>
      <section className="parent-panel">
        <h2>已领养的伙伴</h2>
        <p>{progress.ownedPetIds.length ? COMPANIONS.filter((pet) => progress.ownedPetIds.includes(pet.id)).map((pet) => `${pet.emoji} ${pet.name}`).join(" · ") : "还没有领养伙伴。"}</p>
      </section>
      <section className="parent-panel">
        <h2>市集装饰收藏</h2>
        <p>{ownedDecorationIds.length ? MARKET_DECORATIONS.filter((item) => ownedDecorationIds.includes(item.id)).map((item) => item.emoji + " " + item.name).join(" · ") : "还没有解锁市集装饰。"}</p>
        <p className="parent-note">当前装备：{MARKET_DECORATIONS.find((item) => item.id === equippedDecorationId)?.name ?? "尚未装备"}</p>
      </section>
      <section className="parent-panel parent-data">
        <h2>家庭数据管理</h2>
        <p>学习记录保存在这台设备的当前浏览器中，不会上传或同步到云端。</p>
        <div className="parent-actions">
          <button className="parent-primary" type="button" onClick={exportData}>导出学习记录（JSON）</button>
          <button className="parent-danger" type="button" onClick={clearData}>清除此浏览器的学习记录</button>
        </div>
        {notice && <p className="parent-notice" role="status">{notice}</p>}
      </section>
    </main>
  );
}
