"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { DINO_REQUESTS, DINO_SUPPLIES } from "@/content/dino";
import { chooseDinoSupply, dinoHint } from "@/game/dino";
import { buildReviewQueue, projectVocabularyMastery } from "@/game/mastery";
import { getProgressSnapshot, getServerProgressSnapshot, recordAttempt, saveProgress, subscribeProgress } from "@/game/progress";

const REWARD = 3;

export function DinoValley() {
  const progress = useSyncExternalStore(subscribeProgress, getProgressSnapshot, getServerProgressSnapshot);
  const mastery = useMemo(() => projectVocabularyMastery(progress.learningEvents), [progress.learningEvents]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [message, setMessage] = useState("听听恐龙朋友的请求，帮它找到需要的东西吧！");
  const [showCaption, setShowCaption] = useState(false);
  const sessionId = useRef<string | null>(null);
  const runIndex = useRef(0);
  const request = DINO_REQUESTS[roundIndex % DINO_REQUESTS.length];
  const target = DINO_SUPPLIES.find((item) => item.id === request.supplyId)!;
  const choices = useMemo(() => {
    const others = DINO_SUPPLIES.filter((item) => item.id !== target.id);
    const start = (roundIndex * 2) % others.length;
    return [target, ...Array.from({ length: 3 }, (_, i) => others[(start + i) % others.length])].sort((a, b) => a.name.localeCompare(b.name));
  }, [roundIndex, target]);

  function speakRequest() {
    if (!("speechSynthesis" in window)) {
      setMessage("当前设备暂不支持语音播放，可以显示英文请求。");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(request.sentence);
    utterance.lang = "en-US";
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  }

  function selectSupply(selectedId: string) {
    if (completed) return;
    sessionId.current ??= window.crypto.randomUUID();
    const correct = chooseDinoSupply(DINO_SUPPLIES, target.id, selectedId) === "correct";
    const nextAttempts = attempts + 1;
    const eventOrderId = `${sessionId.current}:dino:${request.id}:${runIndex.current}`;
    const now = new Date().toISOString();
    const event = {
      id: `${eventOrderId}:attempt:${nextAttempts}`,
      orderId: eventOrderId,
      vocabularyId: target.id,
      selectedVocabularyId: selectedId,
      correct,
      attemptNumber: nextAttempts,
      hintLevel,
      createdAt: now,
    };
    saveProgress(recordAttempt(getProgressSnapshot(), event, REWARD, "activity_reward"));
    setAttempts(nextAttempts);
    if (correct) {
      setCompleted(true);
      setMessage(`太棒了！找到了 ${target.name}，获得 ${REWARD} 枚金币！`);
    } else {
      const nextHint = Math.min(2, hintLevel + 1);
      setHintLevel(nextHint);
      setMessage(dinoHint(target, nextHint));
    }
  }

  function nextRound() {
    runIndex.current += 1;
    const review = buildReviewQueue(projectVocabularyMastery(getProgressSnapshot().learningEvents), new Date());
    const due = review.map((item) => DINO_REQUESTS.findIndex((entry) => entry.supplyId === item.vocabularyId)).find((index) => index >= 0);
    setRoundIndex(due ?? (roundIndex + 1) % DINO_REQUESTS.length);
    setAttempts(0);
    setHintLevel(0);
    setCompleted(false);
    setMessage("新的恐龙朋友来求助啦！");
  }

  return (
    <main className="game-shell dino-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="返回奇趣英语岛"><span className="brand-mark">柯</span><span>奇趣英语岛</span></Link>
        <Link className="map-return-link" href="/" aria-label="顶部返回冒险地图">← 冒险地图</Link>
        <div className="topbar-right"><span className="coin-pill" aria-label={`${progress.coins} 枚金币`}>🪙 {progress.coins}</span><span className="level-pill">🦕 恐龙山谷</span></div>
      </header>
      <section className="welcome-row">
        <div><p className="eyebrow">第二站 · 发现史前小伙伴</p><h1>恐龙山谷 <span>🌿</span></h1><p className="subtitle">帮助小恐龙寻找物品，听懂英语请求，收集探险线索！</p></div>
        <div className="parrot" aria-hidden="true">🦕</div>
      </section>
      <section className="learning-strip" aria-label="学习进度"><span>📖 已探索单词： <strong>{mastery.length}</strong></span><span>🌱 恐龙朋友需要帮助 <strong>{DINO_REQUESTS.length}</strong> 次</span></section>
      <section className="dino-scene" aria-label="恐龙山谷寻物游戏">
        <div className="dino-landscape" aria-hidden="true"><span>🌋</span><span>🌴</span><span>🦖</span><span>🌳</span><span>☁️</span></div>
        <div className="dino-request">
          <div className="dino-friend" aria-hidden="true">🦕</div>
          <div className="speech-card"><div className="speech-heading"><span>恐龙朋友的请求</span><span>✦</span></div><p id="dino-request-caption" className="order-sentence" hidden={!showCaption}>“{request.sentence}”</p><div className="speech-actions"><button className="listen-button" onClick={speakRequest}>🔊 听英语请求</button><button className="caption-button" aria-pressed={showCaption} aria-controls="dino-request-caption" onClick={() => setShowCaption((value) => !value)}>{showCaption ? "隐藏题目" : "显示题目"}</button></div></div>
        </div>
        <div className="dino-choices" role="group" aria-label="选择恐龙需要的物品">
          {choices.map((item) => <button className="dino-choice" key={item.id} onClick={() => selectSupply(item.id)} disabled={completed} aria-label={item.name}><span>{item.emoji}</span><strong>{item.name}</strong></button>)}
        </div>
        <div className="dino-feedback" role="status" aria-live="polite" aria-atomic="true"><span>{completed ? "🎉" : "💚"}</span><p>{message}</p>{completed && <button className="next-button" onClick={nextRound}>下一位恐龙朋友 →</button>}</div>
      </section>
      <footer className="game-footer"><Link href="/">← 返回冒险地图</Link><span>答错也没关系，恐龙朋友会耐心等你。💚</span><Link href="/parents">家长中心</Link></footer>
    </main>
  );
}
