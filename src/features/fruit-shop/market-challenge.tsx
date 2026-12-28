"use client";

import { useMemo, useRef, useState } from "react";
import { FRUITS } from "@/content/fruits";
import { MARKET_CHALLENGES } from "@/content/market-challenges";
import { adjustMarketQuantity, getMarketCartTotal, isMarketCartCorrect, marketCartQuantitiesCorrect, marketItemIsCorrect, type MarketCart } from "@/game/market-challenge";
import { getProgressSnapshot, recordAttempt, saveProgress } from "@/game/progress";

const REWARD = 5;

export function MarketChallenge() {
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
  const cartTotal = getMarketCartTotal(challenge, cart);
  const remainingBudget = challenge.budget - cartTotal;
  const quantitiesCorrect = marketCartQuantitiesCorrect(challenge, cart);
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
    const overBudget = cartTotal > challenge.budget;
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
    setFeedback(overBudget && quantitiesCorrect
      ? nextHint === 1
        ? `数量都正确！不过购物篮花了 ${cartTotal} 金币，超过 ${challenge.budget} 金币预算。试着换一种更省钱的搭配。`
        : `小提示：${challenge.hint} 还需要减少花费，预算是 ${challenge.budget} 金币。`
      : nextHint === 1
        ? "采购单还差一点！再听一次，特别留意 two、three 这样的数量词。"
        : `小提示：${challenge.hint} 记得同时检查总花费，不能超过 ${challenge.budget} 金币。`);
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
        <div><p className="eyebrow">进阶玩法 · 多步骤任务</p><h2>水果节采购行动 <span>🧺</span></h2><p>不只找出一种水果：听懂整张采购单，规划水果数量，还要在预算内完成装篮。</p></div>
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
              <span className="market-stock-color">{fruit.color}</span><span className="market-stock-price">🪙 {challenge.unitPrices[fruit.id]} / 件</span>
              <div className="market-quantity-control">
                <button aria-label={`减少 ${fruit.name}`} disabled={completed || (cart[fruit.id] ?? 0) === 0} onClick={() => setCart((value) => adjustMarketQuantity(value, fruit.id, -1))}>−</button>
                <output aria-label={`${fruit.name} 数量`}>{cart[fruit.id] ?? 0}</output>
                <button aria-label={`增加 ${fruit.name}`} disabled={completed || (cart[fruit.id] ?? 0) === 5} onClick={() => setCart((value) => adjustMarketQuantity(value, fruit.id, 1))}>+</button>
              </div>
            </article>
          ))}
        </div>
        <div className="market-basket-summary"><span>🧺 购物篮 · {options.reduce((total, fruit) => total + (cart[fruit.id] ?? 0), 0)} 件水果</span><strong>预算 {challenge.budget} 金币</strong></div>
        <div className={remainingBudget < 0 ? "market-budget-panel over-budget" : "market-budget-panel"} aria-live="polite"><span>预计花费 <strong>{cartTotal}</strong> 金币</span><span>{remainingBudget >= 0 ? `还可使用 ${remainingBudget} 金币` : `超出预算 ${Math.abs(remainingBudget)} 金币`}</span></div>
        <div className="market-challenge-feedback" role="status" aria-live="polite" aria-atomic="true"><span>{completed ? "🏆" : "🧭"}</span><p>{feedback}</p></div>
        <div className="market-challenge-actions">
          {completed
            ? <button className="next-button" onClick={nextChallenge}>下一项采购任务 →</button>
            : <button className="market-check-button" onClick={checkCart}>核对采购单</button>}
        </div>
      </div>
      <p className="market-challenge-note">挑战重点：听力理解、数量信息与预算规划。每种水果都有单价；数量正确还不够，购物篮总价也必须在预算内。不限时，答错不扣金币。</p>
    </section>
  );
}
