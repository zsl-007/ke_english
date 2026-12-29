"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { FRUITS } from "@/content/fruits";
import { MARKET_CHALLENGES } from "@/content/market-challenges";
import { adjustMarketQuantity, getMarketCartTotal, getMarketExpectedTotal, getMarketChangeChoices, getMarketChangeDue, isMarketCartCorrect, marketChangeIsCorrect, marketItemIsCorrect, type MarketCart } from "@/game/market-challenge";
import { awardActivityReward, getProgressSnapshot, getServerProgressSnapshot, recordAttempt, saveProgress, subscribeProgress } from "@/game/progress";
import { getCompletedMarketOrderIds, getMarketShiftByChallenge, getMarketShiftProgress, MARKET_SHIFTS } from "@/game/market-shift";

const REWARD = 5;

export function MarketChallenge() {
  const [selectedChallengeIndex, setSelectedChallengeIndex] = useState<number | null>(null);
  const [cart, setCart] = useState<MarketCart>({});
  const [selectedChange, setSelectedChange] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [showCaption, setShowCaption] = useState(false);
  const [feedback, setFeedback] = useState("先听完整采购单，再把正确的水果和数量放进篮子。");
  const progress = useSyncExternalStore(subscribeProgress, getProgressSnapshot, getServerProgressSnapshot);
  const completedOrderIds = getCompletedMarketOrderIds(progress);
  const firstIncompleteIndex = MARKET_CHALLENGES.findIndex((item) => !completedOrderIds.has(item.id));
  const challengeIndex = selectedChallengeIndex ?? (firstIncompleteIndex < 0 ? MARKET_CHALLENGES.length - 1 : firstIncompleteIndex);
  const sessionId = useRef<string | null>(null);
  const challenge = MARKET_CHALLENGES[challengeIndex];
  const currentShift = getMarketShiftByChallenge(challenge.id) ?? MARKET_SHIFTS[0];
  const shiftProgress = getMarketShiftProgress(currentShift, new Set(completedOrderIds));
  const cartTotal = getMarketCartTotal(challenge, cart);
  const remainingBudget = challenge.budget - cartTotal;
  const changeChoices = getMarketChangeChoices(challenge);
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
    const basketCorrect = isMarketCartCorrect(challenge, cart);
    const changeCorrect = marketChangeIsCorrect(challenge, selectedChange);
    const correct = basketCorrect && changeCorrect;
    const overBudget = cartTotal > challenge.budget;
    const orderId = `market-order:${challenge.id}`;
    const now = new Date().toISOString();
    let nextProgress = getProgressSnapshot();

    for (const item of challenge.items) {
      const itemCorrect = marketItemIsCorrect(challenge, item.fruitId, cart[item.fruitId] ?? 0);
      nextProgress = recordAttempt(nextProgress, {
        id: `${sessionId.current}:${orderId}:line:${item.fruitId}:attempt:${nextAttempts}`,
        orderId,
        vocabularyId: item.fruitId,
        selectedVocabularyId: `${item.fruitId}:quantity:${cart[item.fruitId] ?? 0}`,
        correct: itemCorrect,
        attemptNumber: nextAttempts,
        hintLevel,
        createdAt: now,
      }, REWARD, "activity_reward", correct);
    }

    if (correct) {
      const nextCompletedIds = getCompletedMarketOrderIds(nextProgress);
      nextCompletedIds.add(challenge.id);
      const completedInShift = getMarketShiftProgress(currentShift, nextCompletedIds);
      let shiftBonusAwarded = false;
      if (completedInShift.isComplete) {
        const before = nextProgress.walletTransactions.length;
        nextProgress = awardActivityReward(nextProgress, currentShift.bonusCoins, `market-shift:${currentShift.id}`);
        shiftBonusAwarded = nextProgress.walletTransactions.length > before;
      }
      saveProgress(nextProgress);
      setAttempts(nextAttempts);
      setCompleted(true);
      setFeedback(shiftBonusAwarded
        ? `收银成功！获得 ${REWARD} 枚金币；${currentShift.title}全部完成，再获得 ${currentShift.bonusCoins} 枚金币并解锁装饰！`
        : `收银成功！采购单和找零都正确，获得 ${REWARD} 枚金币！`);
      return;
    }
    saveProgress(nextProgress);
    setAttempts(nextAttempts);
    const nextHint = Math.min(2, hintLevel + 1);
    setHintLevel(nextHint);
    setFeedback(overBudget
      ? nextHint === 1
        ? `采购单还差一点！购物篮花了 ${cartTotal} 金币，超过 ${challenge.budget} 金币预算。减少一些水果数量再试试。`
        : `小提示：${challenge.hint} 还需要减少花费，预算是 ${challenge.budget} 金币。`
      : basketCorrect && !changeCorrect
        ? nextHint === 1
          ? `购物篮准备正确！顾客付了 ${challenge.cashTendered} 金币，再算算应该找回多少。`
          : `小提示：找零 = 付款金额 - 商品总价。商品总价是 ${getMarketExpectedTotal(challenge)} 金币。`
        : nextHint === 1
          ? "采购单还差一点！再听一次，特别留意 two、three 这样的数量词。"
          : `小提示：${challenge.hint} 记得同时检查总花费，不能超过 ${challenge.budget} 金币。`);
  }

  function nextChallenge() {
    setSelectedChallengeIndex((index) => ((index ?? challengeIndex) + 1) % MARKET_CHALLENGES.length);
    setCart({});
    setSelectedChange(null);
    setAttempts(0);
    setHintLevel(0);
    setCompleted(false);
    setShowCaption(false);
    setFeedback("新任务开始！听听这次要为哪场活动准备水果。");
  }

  return (
    <section className="market-challenge" aria-label="水果镇进阶采购挑战">
      <div className="market-challenge-heading">
        <div><p className="eyebrow">进阶玩法 · 多步骤任务</p><h2>水果节采购行动 <span>🧺</span></h2><p>听懂采购单、规划预算，再帮顾客准确找零，完成一笔完整交易。</p></div>
        <div className="market-challenge-progress"><strong>{challengeIndex + 1}/{MARKET_CHALLENGES.length}</strong><span>章节任务</span></div>
      </div>
      <div className="market-mission-card">
        <div className="market-mission-top"><span>{challenge.chapter}</span><span>🪙 完成奖励 {REWARD}</span></div>
        <div className="market-shift-progress" aria-label={`${currentShift.title}进度`}><strong>{currentShift.title}</strong><span>{currentShift.description}</span><span>今日订单 {shiftProgress.completedCount}/{shiftProgress.totalOrders} · 完成营业日额外奖励 {currentShift.bonusCoins} 金币与专属装饰</span></div>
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
        <div className="market-cashier-panel">
          <div><strong>🪙 收银台</strong><span>顾客付了 {challenge.cashTendered} 金币，请选择应该找回的金额。</span></div>
          <div className="market-change-choices" role="group" aria-label="选择找零金额">
            {changeChoices.map((amount) => <button key={amount} type="button" className={selectedChange === amount ? "market-change-choice selected" : "market-change-choice"} aria-pressed={selectedChange === amount} disabled={completed} onClick={() => setSelectedChange(amount)}>找零 {amount} 金币</button>)}
          </div>
        </div>
        <div className="market-challenge-feedback" role="status" aria-live="polite" aria-atomic="true"><span>{completed ? "🏆" : "🧭"}</span><p>{feedback}</p></div>
        <div className="market-challenge-actions">
          {completed
            ? <button className="next-button" onClick={nextChallenge}>下一项采购任务 →</button>
            : <button className="market-check-button" onClick={checkCart}>核对订单与找零</button>}
        </div>
      </div>
      <p className="market-challenge-note">挑战重点：英语听力、数量信息、预算规划与简单减法。不限时，答错不扣金币；每位顾客的订单进度会保存在本机，完成整天营业可领取一次性金币和装饰奖励。</p>
    </section>
  );
}
