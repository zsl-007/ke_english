"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { FRUITS } from "@/content/fruits";
import { MARKET_CHALLENGES } from "@/content/market-challenges";
import { adjustMarketQuantity, isMarketCartCorrect, marketItemIsCorrect, type MarketCart } from "@/game/market-challenge";
import { getProgressSnapshot, getServerProgressSnapshot, recordAttempt, saveProgress, subscribeProgress } from "@/game/progress";

const REWARD = 5;

export function MarketChallenge() {
  const progress = useSyncExternalStore(subscribeProgress, getProgressSnapshot, getServerProgressSnapshot);
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [cart, setCart] = useState<MarketCart>({});
  const [attempts, setAttempts] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [showCaption, setShowCaption] = useState(false);
  const [feedback, setFeedback] = useState("先听完整采购单，再把正确的水果和数量放进篮子。");
  const sessionId = useRef<string | null>(null);
  const runIndex = useRef(0);
  const challenge = MARKET_CHALLENGES[challengeIndex];
  const options = useMemo(() => challenge.choices.map((id) => FRUITS.find((fruit) => fruit.id === id)!).filter(Boolean), [challenge]);

  function speakOrder() {
    if (!("speechSynthesis" in window)) {
      setFeedback("当前设备暂不支持语音播放，可以显示英文采购单。");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(challenge.sentence);
    utterance.lang = "en-US";
    utterance.rate = 0.86;
    window.speechSynthesis.speak(utterance);
  }

  function checkCart() {
    if (completed) return;
    sessionId.current ??= window.crypto.randomUUID();
    const nextAttempts = attempts + 1;
    const correct = isMarketCartCorrect(challenge, cart);
    const orderId = `${sessionId.current}:market:${challenge.id}:${runIndex.current}`;
    const now = new Date().toISOString();
    let nextProgress = getProgressSnapshot();

    for (const item of challenge.items) {
      const itemCorrect = marketItemIsCorrect(challenge, item.fruitId, cart[item.fruitId] ?? 0);
      nextProgress = recordAttempt(nextProgress, {
        id: `${orderId}:line:${item.fruitId}:attempt:${nextAttempts}`,
        orderId,
        vocabularyId: item.fruitId,
        selectedVocabularyId: `${item.fruitId}:quantity:${cart[item.fruitId] ?? 0}`,
        correct: itemCorrect,
        attemptNumber: nextAttempts,
        hintLevel,
        createdAt: now,
      }, REWARD, "activity_reward", correct);
    }

    saveProgress(nextProgress);
    setAttempts(nextAttempts);
    if (correct) {
      setCompleted(true);
      setFeedback(`采购单完成！两项货物和数量都正确，获得 ${REWARD} 枚金币！`);
      return;
    }
    const nextHint = Math.min(2, hintLevel + 1);
    setHintLevel(nextHint);
    setFeedback(nextHint === 1
      ? "采购单还差一点！再听一次，特别留意 two、three 这样的数量词。"
      : `小提示：${challenge.hint}`);
  }

  function nextChallenge() {
    runIndex.current += 1;
    setChallengeIndex((index) => (index + 1) % MARKET_CHALLENGES.length);
    setCart({});
    setAttempts(0);
    setHintLevel(0);
    setCompleted(false);
    setShowCaption(false);
    setFeedback("新任务开始！听听这次要为哪场活动准备水果。");
  }

  return (
    <section className="market-challenge" aria-label="水果镇进阶采购挑战">
      <div className="market-challenge-heading">
        <div><p className="eyebrow">进阶玩法 · 多步骤任务</p><h2>水果节采购行动 <span>🧺</span></h2><p>不只找出一种水果：听懂整张采购单，记住每种水果的数量，再完成装篮任务。</p></div>
        <div className="market-challenge-progress"><strong>{challengeIndex + 1}/{MARKET_CHALLENGES.length}</strong><span>章节任务</span></div>
      </div>
      <div className="market-mission-card">
        <div className="market-mission-top"><span>{challenge.chapter}</span><span>🪙 完成奖励 {REWARD}</span></div>
        <p className="market-scene-copy">{challenge.scene}</p>
        <div className="market-order-actions">
          <button className="listen-button" onClick={speakOrder}>🔊 听采购单</button>
          <button className="caption-button" aria-pressed={showCaption} aria-controls="market-order-caption" onClick={() => setShowCaption((value) => !value)}>{showCaption ? "隐藏英文" : "显示英文"}</button>
        </div>
        <p id="market-order-caption" className="market-order-caption" hidden={!showCaption}>“{challenge.sentence}”</p>
        <div className="market-stock-grid" role="group" aria-label="选择水果和采购数量">
          {options.map((fruit) => (
            <article className="market-stock-card" key={fruit.id}>
              <span className="market-stock-emoji" aria-hidden="true">{fruit.emoji}</span>
              <strong>{fruit.name}</strong>
              <span className="market-stock-color">{fruit.color}</span>
              <div className="market-quantity-control">
                <button aria-label={`减少 ${fruit.name}`} disabled={completed || (cart[fruit.id] ?? 0) === 0} onClick={() => setCart((value) => adjustMarketQuantity(value, fruit.id, -1))}>−</button>
                <output aria-label={`${fruit.name} 数量`}>{cart[fruit.id] ?? 0}</output>
                <button aria-label={`增加 ${fruit.name}`} disabled={completed || (cart[fruit.id] ?? 0) === 5} onClick={() => setCart((value) => adjustMarketQuantity(value, fruit.id, 1))}>+</button>
              </div>
            </article>
          ))}
        </div>
        <div className="market-basket-summary"><span>🧺 购物篮</span><strong>{options.reduce((total, fruit) => total + (cart[fruit.id] ?? 0), 0)} 件水果</strong></div>
        <div className="market-challenge-feedback" role="status" aria-live="polite" aria-atomic="true"><span>{completed ? "🏆" : "🧭"}</span><p>{feedback}</p></div>
        <div className="market-challenge-actions">
          {completed
            ? <button className="next-button" onClick={nextChallenge}>下一项采购任务 →</button>
            : <button className="market-check-button" onClick={checkCart}>核对采购单</button>}
        </div>
      </div>
      <p className="market-challenge-note">挑战重点：听力理解、数字信息、颜色与名词组合。可以反复挑战，不限时，也不会因答错扣金币。</p>
    </section>
  );
}
