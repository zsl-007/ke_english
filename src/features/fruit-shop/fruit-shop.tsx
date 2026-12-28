"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { CUSTOMER_ORDERS, FRUITS } from "@/content/fruits";
import { COMPANIONS } from "@/content/companions";
import { resolveSelection, type Order } from "@/game/order";
import { getProgressSnapshot, getServerProgressSnapshot, purchasePet, recordAttempt, saveProgress, subscribeProgress } from "@/game/progress";
import { buildReviewQueue, projectVocabularyMastery } from "@/game/mastery";

const REWARD = 3;

export function FruitShop() {
  const [orderIndex, setOrderIndex] = useState(0);
  const progress = useSyncExternalStore(subscribeProgress, getProgressSnapshot, getServerProgressSnapshot);
  const coins = progress.coins;
  const mastery = useMemo(() => projectVocabularyMastery(progress.learningEvents), [progress.learningEvents]);
  const practicedWords = mastery.length;
  const growingWords = mastery.filter((item) => item.score < 60).length;
  const [message, setMessage] = useState("Listen to your customer, then choose the fruit!");
  const sessionId = useRef<string | null>(null);
  const orderRunIndex = useRef(0);
  const [showCaption, setShowCaption] = useState(true);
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
      setMessage("Audio is not available here. You can use the order sentence below.");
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
          ? "Nice try! Let's listen once more. You can do it!"
          : `Let's look for ${target.name}. Here's a little hint: ${target.emoji}`,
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
    setMessage(`Wonderful! ${target.name} delivered. You earned ${result.reward} coins!`);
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
    setMessage("A new customer is here. What would they like?");
  }

  return (
    <main className="game-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Ke English home">
          <span className="brand-mark">K</span>
          <span>Ke English</span>
        </Link>
        <div className="topbar-right">
          <span className="level-pill">🌱 Little Shopkeeper</span>
          <span className="coin-pill" aria-label={`${coins} coins`}>🪙 {coins}</span>
          <span className="level-pill" aria-label={`${progress.completedOrders} completed orders`}>📚 {progress.completedOrders}</span>
        </div>
      </header>

      <section className="welcome-row">
        <div>
          <p className="eyebrow">YOUR LITTLE ADVENTURE</p>
          <h1>Sunny Fruit Shop <span>☀️</span></h1>
          <p className="subtitle">A little English, a lot of happy moments.</p>
        </div>
        <div className="parrot" aria-hidden="true">🦜</div>
      </section>

      <section className="learning-strip" aria-label="Learning progress" aria-live="polite">
        <span>📖 Words explored: <strong>{practicedWords}</strong></span>
        <span>🌱 Growing: <strong>{growingWords}</strong></span>
      </section>

      <section className="shop-scene" aria-label="Fruit shop game">
        <div className="shop-awning"><span>FRESH & HAPPY</span><strong>FRUIT SHOP</strong><span>OPEN</span></div>
        <div className="scene-content">
          <div className="customer-area">
            <div className="customer-avatar" aria-hidden="true">🧑🏻‍🌾</div>
            <div className="speech-card">
              <div className="speech-heading"><span>YOUR CUSTOMER</span><span className="sparkle">✦</span></div>
              <p id="customer-order-caption" className="order-sentence" hidden={!showCaption}>“{current.sentence}”</p>
              <div className="speech-actions">
                <button className="listen-button" onClick={speakOrder}>🔊 Listen to order</button>
                <button className="caption-button" aria-pressed={showCaption} aria-controls="customer-order-caption" onClick={() => setShowCaption((value) => !value)}>
                  {showCaption ? "Hide words" : "Show words"}
                </button>
              </div>
            </div>
          </div>

          <div className="shelf-area">
            <div className="shelf-label">PICK THE RIGHT FRUIT</div>
            <div className="fruit-grid" role="group" aria-label="Choose a fruit">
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
            </div>
            <div className="wood-shelf" />
          </div>
        </div>
        <div className="scene-footer"><span>🌼 Fresh from the garden</span><span>🐾 Your shop, your adventure</span></div>
      </section>

      <section className="companion-corner" aria-label="Companion garden">
        <div className="companion-heading">
          <div><p className="eyebrow">FRIENDS FOR YOUR ADVENTURE</p><h2>Companion Garden</h2></div>
          <span>Choose a little helper with your coins</span>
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
                      setMessage(`${companion.name} is now your friend. Welcome to the garden!`);
                    }
                  }}
                >{owned ? "✓ Your friend" : coins < companion.price ? `Need ${companion.price} coins` : `Adopt · ${companion.price} coins`}</button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="feedback-row" role="status" aria-live="polite" aria-atomic="true">
        <div className="feedback-icon">{order.status === "completed" ? "🎉" : "💛"}</div>
        <p>{message}</p>
        {order.status === "completed" && <button className="next-button" onClick={nextOrder}>Next customer →</button>}
      </section>

      <footer className="game-footer">
        <span>Made for curious little minds</span>
        <span>No rush. Mistakes are part of learning. 💚</span>
        <Link href="/parents">Parent area</Link>
      </footer>
    </main>
  );
}
