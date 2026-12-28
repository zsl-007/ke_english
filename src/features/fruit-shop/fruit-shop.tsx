"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { CUSTOMER_ORDERS, FRUITS } from "@/content/fruits";
import { COMPANIONS } from "@/content/companions";
import { resolveSelection, type Order } from "@/game/order";
import { getProgressSnapshot, getServerProgressSnapshot, purchasePet, recordAttempt, saveProgress, subscribeProgress } from "@/game/progress";
import { buildReviewQueue, projectVocabularyMastery } from "@/game/mastery";
import { MarketChallenge } from "@/features/fruit-shop/market-challenge";

const REWARD = 3;

export function FruitShop() {
  const [orderIndex, setOrderIndex] = useState(0);
  const progress = useSyncExternalStore(subscribeProgress, getProgressSnapshot, getServerProgressSnapshot);
  const coins = progress.coins;
  const mastery = useMemo(() => projectVocabularyMastery(progress.learningEvents), [progress.learningEvents]);
  const practicedWords = mastery.length;
  const growingWords = mastery.filter((item) => item.score < 60).length;
  const [message, setMessage] = useState("听听顾客的需求，选出正确的水果吧！");
  const sessionId = useRef<string | null>(null);
  const orderRunIndex = useRef(0);
  const [showCaption, setShowCaption] = useState(false);
  const [order, setOrder] = useState<Order>(() => ({
    id: CUSTOMER_ORDERS[0].id,
    targetFruitId: CUSTOMER_ORDERS[0].fruitId,
    status: "awaiting_selection",
    attempts: 0,
    hintLevel: 0,
  }));
  const current = CUSTOMER_ORDERS[orderIndex % CUSTOMER_ORDERS.length];
  const target = useMemo(
    () => FRUITS.find((fruit) => fruit.id === current.fruitId)!,
    [current.fruitId],
  );
  const choices = useMemo(() => {
    const pool = FRUITS.filter((fruit) => fruit.id !== target.id);
    const start = (orderIndex * 3) % pool.length;
    const distractors = Array.from({ length: 3 }, (_, offset) => pool[(start + offset) % pool.length]);
    return [target, ...distractors].sort((a, b) => a.name.localeCompare(b.name));
  }, [orderIndex, target]);

  function speakOrder() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setMessage("当前设备暂不支持语音播放，可以查看下面的英文点单。");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(current.sentence);
    utterance.lang = "en-US";
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  }

  function chooseFruit(fruitId: string) {
    const result = resolveSelection(order, fruitId, REWARD);
    if (result.type !== "ignored") sessionId.current ??= window.crypto.randomUUID();
    const eventOrderId = `${sessionId.current}:${order.id}:${orderRunIndex.current}`;
    if (result.type === "ignored") return;
    if (result.type === "incorrect") {
      setOrder(result.order);
      saveProgress(recordAttempt(getProgressSnapshot(), {
        id: `${eventOrderId}:attempt:${result.order.attempts}`,
        orderId: eventOrderId,
        vocabularyId: target.id,
        selectedVocabularyId: fruitId,
        correct: false,
        attemptNumber: result.order.attempts,
        hintLevel: result.order.hintLevel,
        createdAt: new Date().toISOString(),
      }, REWARD));
      setMessage(
        result.order.hintLevel === 1
          ? "再试一次吧！我们可以再听一遍。"
          : `找找 ${target.name}，给你一个小提示：${target.emoji}`,
      );
      return;
    }
    setOrder(result.order);
    saveProgress(recordAttempt(getProgressSnapshot(), {
      id: `${eventOrderId}:attempt:${order.attempts + 1}`,
      orderId: eventOrderId,
      vocabularyId: target.id,
      selectedVocabularyId: fruitId,
      correct: true,
      attemptNumber: order.attempts + 1,
      hintLevel: order.hintLevel,
      createdAt: new Date().toISOString(),
    }, result.reward));
    setMessage(`太棒了！${target.name} 送达成功，获得 ${result.reward} 枚金币！`);
  }

  function nextOrder() {
    orderRunIndex.current += 1;
    const reviewQueue = buildReviewQueue(projectVocabularyMastery(getProgressSnapshot().learningEvents), new Date());
    const dueIndex = reviewQueue
      .map((item) => CUSTOMER_ORDERS.findIndex((candidate) => candidate.fruitId === item.vocabularyId))
      .find((index) => index >= 0);
    const nextIndex = dueIndex ?? (orderIndex + 1) % CUSTOMER_ORDERS.length;
    const next = CUSTOMER_ORDERS[nextIndex];
    setOrderIndex(nextIndex);
    setOrder({
      id: next.id,
      targetFruitId: next.fruitId,
      status: "awaiting_selection",
      attempts: 0,
      hintLevel: 0,
    });
    setMessage("新顾客来啦！听听这次想要什么水果。");
  }

  return (
    <main className="game-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="柯背单词首页">
          <span className="brand-mark">K</span>
          <span>柯背单词</span>
        </Link>
        <Link className="map-return-link" href="/" aria-label="顶部返回冒险地图">← 冒险地图</Link>
        <div className="topbar-right">
          <span className="level-pill">🌱 小小店长</span>
          <span className="coin-pill" aria-label={`${coins} 枚金币`}>🪙 {coins}</span>
          <span className="level-pill" aria-label={`已完成 ${progress.completedOrders} 单`}>📚 {progress.completedOrders}</span>
        </div>
      </header>

      <section className="welcome-row">
        <div>
          <p className="eyebrow">开启水果店冒险</p>
          <h1>阳光水果店 <span>☀️</span></h1>
          <p className="subtitle">在游戏中轻松学英语，收获快乐每一天。</p>
        </div>
        <div className="parrot" aria-hidden="true">🦜</div>
      </section>

      <section className="learning-strip" aria-label="学习进度" aria-live="polite">
        <span>📖 已练习单词： <strong>{practicedWords}</strong></span>
        <span>🌱 成长中的单词 <strong>{growingWords}</strong></span>
      </section>

      <section className="shop-scene" aria-label="水果商店游戏">
        <div className="shop-awning"><span>新鲜又快乐</span><strong>水果商店</strong><span>营业中</span></div>
        <div className="scene-content">
          <div className="customer-area">
            <div className="customer-avatar" aria-hidden="true">🧑🏻‍🌾</div>
            <div className="speech-card">
              <div className="speech-heading"><span>顾客点单</span><span className="sparkle">✦</span></div>
              <p id="customer-order-caption" className="order-sentence" hidden={!showCaption}>“{current.sentence}”</p>
              <div className="speech-actions">
                <button className="listen-button" onClick={speakOrder}>🔊 听英文点单</button>
                <button className="caption-button" aria-pressed={showCaption} aria-controls="customer-order-caption" onClick={() => setShowCaption((value) => !value)}>
                  {showCaption ? "隐藏题目" : "显示题目"}
                </button>
              </div>
            </div>
          </div>

          <div className="shelf-area">
            <div className="shelf-label">选出顾客想要的水果</div>
            <div className="fruit-grid" role="group" aria-label="选择正确的水果">
              {choices.map((fruit) => (
                <button
                  className="fruit-card"
                  key={fruit.id}
                  onClick={() => chooseFruit(fruit.id)}
                  disabled={order.status === "completed"}
                  aria-label={fruit.name}
                >
                  <span className="fruit-emoji">{fruit.emoji}</span>
                  <span className="fruit-name">{fruit.name}</span>
                </button>
              ))}
              {order.status === "completed" && <button className="next-button next-customer-card" onClick={nextOrder}>下一位顾客 →</button>}
            </div>
            <div className="wood-shelf" />
          </div>
        </div>
        <div className="scene-footer"><span>🌼 新鲜水果来自花园</span><span>🐾 你的商店，你的冒险</span></div>
      </section>

      <MarketChallenge />

      <section className="companion-corner" aria-label="伙伴花园">
        <div className="companion-heading">
          <div><p className="eyebrow">冒险小伙伴</p><h2>我的伙伴</h2></div>
          <span>用金币领养喜欢的小伙伴</span>
        </div>
        <div className="companion-grid">
          {COMPANIONS.map((companion) => {
            const owned = progress.ownedPetIds.includes(companion.id);
            return (
              <article className="companion-card" key={companion.id}>
                <div className="companion-avatar" aria-hidden="true">{companion.emoji}</div>
                <div className="companion-copy"><h3>{companion.name} <span>{companion.species}</span></h3><p>{companion.description}</p></div>
                <button
                  className={owned ? "companion-button owned" : "companion-button"}
                  disabled={owned || coins < companion.price}
                  onClick={() => {
                    const result = purchasePet(getProgressSnapshot(), companion.id, companion.price);
                    if (result.status === "purchased") {
                      saveProgress(result.progress);
                      setMessage(`${companion.name} 已经成为你的伙伴啦！欢迎来到伙伴花园！`);
                    }
                  }}
                >{owned ? "✓ 已领养" : coins < companion.price ? `还差 ${companion.price} 枚金币` : `领养 · ${companion.price} 枚金币`}</button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="feedback-row" role="status" aria-live="polite" aria-atomic="true">
        <div className="feedback-icon">{order.status === "completed" ? "🎉" : "💛"}</div>
        <p>{message}</p>
      </section>

      <footer className="game-footer">
        <Link href="/" aria-label="返回冒险地图">← 返回冒险地图</Link>
        <span>为好奇的小小探索家而做</span>
        <span>慢慢来，错误也是学习的一部分。💚</span>
        <Link href="/parents">家长中心</Link>
      </footer>
    </main>
  );
}
