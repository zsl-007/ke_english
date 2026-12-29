"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { PARROT_MESSAGES } from "@/content/parrot";
import { chooseParrotReply, parrotChoices, parrotHint } from "@/game/parrot";
import { buildReviewQueue, projectVocabularyMastery } from "@/game/mastery";
import { getProgressSnapshot, getServerProgressSnapshot, recordAttempt, saveProgress, subscribeProgress } from "@/game/progress";

const REWARD = 3;

export function ParrotPost() {
  const progress = useSyncExternalStore(subscribeProgress, getProgressSnapshot, getServerProgressSnapshot);
  const mastery = useMemo(() => projectVocabularyMastery(progress.learningEvents), [progress.learningEvents]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [message, setMessage] = useState("Pip 收到一封新邮件啦！听听留言，帮忙选出合适的回信。");
  const [showCaption, setShowCaption] = useState(false);
  const sessionId = useRef<string | null>(null);
  const runIndex = useRef(0);
  const target = PARROT_MESSAGES[roundIndex % PARROT_MESSAGES.length];
  const choices = useMemo(() => parrotChoices(target, PARROT_MESSAGES, roundIndex), [target, roundIndex]);

  function speakMessage() {
    if (!("speechSynthesis" in window)) {
      setMessage("当前设备暂不支持语音播放，可以显示英文留言。");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(target.prompt);
    utterance.lang = "en-US";
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  }

  function selectReply(selectedId: string) {
    if (completed) return;
    sessionId.current ??= window.crypto.randomUUID();
    const correct = chooseParrotReply(PARROT_MESSAGES, target.id, selectedId) === "correct";
    const nextAttempts = attempts + 1;
    const orderId = `${sessionId.current}:parrot:${target.id}:${runIndex.current}`;
    const event = {
      id: `${orderId}:attempt:${nextAttempts}`,
      orderId,
      vocabularyId: target.vocabularyId,
      selectedVocabularyId: PARROT_MESSAGES.find((item) => item.id === selectedId)?.vocabularyId ?? selectedId,
      correct,
      attemptNumber: nextAttempts,
      hintLevel,
      createdAt: new Date().toISOString(),
    };
    saveProgress(recordAttempt(getProgressSnapshot(), event, REWARD, "activity_reward"));
    setAttempts(nextAttempts);
    if (correct) {
      setCompleted(true);
      setMessage(`回信送达！${target.phrase} 获得 ${REWARD} 枚金币！`);
    } else {
      const nextHint = Math.min(2, hintLevel + 1);
      setHintLevel(nextHint);
      setMessage(parrotHint(target, nextHint));
    }
  }

  function nextMessage() {
    runIndex.current += 1;
    const review = buildReviewQueue(projectVocabularyMastery(getProgressSnapshot().learningEvents), new Date());
    const due = review.map((item) => PARROT_MESSAGES.findIndex((entry) => entry.vocabularyId === item.vocabularyId)).find((index) => index >= 0);
    setRoundIndex(due ?? (roundIndex + 1) % PARROT_MESSAGES.length);
    setAttempts(0);
    setHintLevel(0);
    setCompleted(false);
    setShowCaption(false);
    setMessage("Pip 又收到一封新邮件啦！");
  }

  return (
    <main className="game-shell dino-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="返回奇趣英语岛"><span className="brand-mark">柯</span><span>奇趣英语岛</span></Link>
        <Link className="map-return-link" href="/" aria-label="顶部返回冒险地图">← 冒险地图</Link>
        <div className="topbar-right"><span className="coin-pill" aria-label={`${progress.coins} 枚金币`}>🪙 {progress.coins}</span><span className="level-pill">🦜 鹦鹉邮局</span></div>
      </header>
      <section className="welcome-row">
        <div><p className="eyebrow">第四站 · 和 Pip 传递友好问候</p><h1>鹦鹉邮局 <span>✉️</span></h1><p className="subtitle">听懂朋友的小情境，挑选合适的英语回信，让每一封邮件都充满友善！</p></div>
        <div className="parrot" aria-hidden="true">🦜</div>
      </section>
      <section className="learning-strip" aria-label="学习进度"><span>📖 已探索单词： <strong>{mastery.length}</strong></span><span>💌 帮 Pip 送出友好回信</span></section>
      <section className="dino-scene" aria-label="鹦鹉邮局回信游戏">
        <div className="dino-landscape" aria-hidden="true"><span>📮</span><span>💌</span><span>🦜</span><span>🌈</span><span>✉️</span></div>
        <div className="dino-request">
          <div className="dino-friend" aria-hidden="true">🦜</div>
          <div className="speech-card"><div className="speech-heading"><span>Pip 的邮件留言</span><span>✦</span></div><p className="order-sentence">{target.situation}</p><p id="parrot-request-caption" className="order-sentence" hidden={!showCaption}>“{target.prompt}”</p><div className="speech-actions"><button className="listen-button" onClick={speakMessage}>🔊 听英语留言</button><button className="caption-button" aria-pressed={showCaption} aria-controls="parrot-request-caption" onClick={() => setShowCaption((value) => !value)}>{showCaption ? "隐藏题目" : "显示题目"}</button></div></div>
        </div>
        <div className="dino-choices" role="group" aria-label="选择合适的英语回信">
          {choices.map((item) => <button className="dino-choice" key={item.id} onClick={() => selectReply(item.id)} disabled={completed} aria-label={item.phrase}><span aria-hidden="true">💌</span><strong>{item.phrase}</strong></button>)}
        </div>
        <div className="dino-feedback" role="status" aria-live="polite" aria-atomic="true"><span>{completed ? "🎉" : "💚"}</span><p>{message}</p>{completed && <button className="next-button" onClick={nextMessage}>下一封邮件 →</button>}</div>
      </section>
      <footer className="game-footer"><Link href="/">← 返回冒险地图</Link><span>选错也没关系，Pip 会陪你慢慢想。💚</span><Link href="/parents">家长中心</Link></footer>
    </main>
  );
}
