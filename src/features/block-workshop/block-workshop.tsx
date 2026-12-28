"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { BLOCK_BUILDS, BLOCK_COLORS, BLOCK_SHAPES } from "@/content/blocks";
import { buildChoices, buildHint, isCorrectBuild } from "@/game/block";
import { buildReviewQueue, projectVocabularyMastery } from "@/game/mastery";
import { getProgressSnapshot, getServerProgressSnapshot, recordAttempt, saveProgress, subscribeProgress } from "@/game/progress";

const REWARD = 3;

export function BlockWorkshop() {
  const progress = useSyncExternalStore(subscribeProgress, getProgressSnapshot, getServerProgressSnapshot);
  const mastery = useMemo(() => projectVocabularyMastery(progress.learningEvents), [progress.learningEvents]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [message, setMessage] = useState("听听工坊老师的英语指令，选出正确的积木作品吧！");
  const [showCaption, setShowCaption] = useState(false);
  const sessionId = useRef<string | null>(null);
  const runIndex = useRef(0);
  const target = BLOCK_BUILDS[roundIndex % BLOCK_BUILDS.length];
  const color = BLOCK_COLORS.find((item) => item.id === target.colorId)!;
  const shape = BLOCK_SHAPES.find((item) => item.id === target.shapeId)!;
  const choices = useMemo(() => buildChoices(target, BLOCK_BUILDS), [target]);

  function speakRequest() {
    if (!("speechSynthesis" in window)) {
      setMessage("当前设备暂不支持语音播放，可以显示英文搭建指令。");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(target.sentence);
    utterance.lang = "en-US";
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  }

  function selectBuild(choice: typeof target) {
    if (completed) return;
    sessionId.current ??= window.crypto.randomUUID();
    const colorCorrect = choice.colorId === target.colorId;
    const shapeCorrect = choice.shapeId === target.shapeId;
    const correct = isCorrectBuild(target, choice);
    const nextAttempts = attempts + 1;
    const orderId = `${sessionId.current}:block:${target.id}:${runIndex.current}`;
    const now = new Date().toISOString();
    const colorEvent = {
      id: `${orderId}:color:attempt:${nextAttempts}`, orderId,
      vocabularyId: color.id, selectedVocabularyId: choice.colorId,
      correct: colorCorrect, attemptNumber: nextAttempts, hintLevel, createdAt: now,
    };
    const shapeEvent = {
      id: `${orderId}:shape:attempt:${nextAttempts}`, orderId,
      vocabularyId: shape.id, selectedVocabularyId: choice.shapeId,
      correct: shapeCorrect, attemptNumber: nextAttempts, hintLevel, createdAt: now,
    };
    let next = recordAttempt(getProgressSnapshot(), colorEvent, 0, "activity_reward");
    next = recordAttempt(next, shapeEvent, REWARD, "activity_reward", correct);
    saveProgress(next);
    setAttempts(nextAttempts);
    if (correct) {
      setCompleted(true);
      setMessage(`搭建成功！${color.name} ${shape.name}，获得 ${REWARD} 枚金币！`);
    } else {
      const nextHint = Math.min(2, hintLevel + 1);
      setHintLevel(nextHint);
      setMessage(buildHint(color, shape, nextHint));
    }
  }

  function nextRound() {
    runIndex.current += 1;
    const review = buildReviewQueue(projectVocabularyMastery(getProgressSnapshot().learningEvents), new Date());
    const due = review.map((item) => BLOCK_BUILDS.findIndex((entry) => entry.colorId === item.vocabularyId || entry.shapeId === item.vocabularyId)).find((index) => index >= 0);
    setRoundIndex(due !== undefined && due >= 0 ? due : (roundIndex + 1) % BLOCK_BUILDS.length);
    setAttempts(0);
    setHintLevel(0);
    setCompleted(false);
    setMessage("新的搭建任务来啦！");
  }

  return (
    <main className="game-shell dino-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="返回奇趣英语岛"><span className="brand-mark">柯</span><span>奇趣英语岛</span></Link>
        <Link className="map-return-link" href="/" aria-label="顶部返回冒险地图">← 冒险地图</Link>
        <div className="topbar-right"><span className="coin-pill" aria-label={`${progress.coins} 枚金币`}>🪙 {progress.coins}</span><span className="level-pill">🧱 方块工坊</span></div>
      </header>
      <section className="welcome-row">
        <div><p className="eyebrow">第三站 · 创造你的积木作品</p><h1>方块工坊 <span>🧱</span></h1><p className="subtitle">听懂颜色和形状指令，找到正确积木，完成一件小作品！</p></div>
        <div className="parrot" aria-hidden="true">🧑‍🔧</div>
      </section>
      <section className="learning-strip" aria-label="学习进度"><span>📖 已探索单词： <strong>{mastery.length}</strong></span><span>🎨 颜色与形状，一起学会</span></section>
      <section className="dino-scene" aria-label="方块搭建游戏">
        <div className="dino-landscape" aria-hidden="true"><span>🧱</span><span>🟦</span><span>🔺</span><span>⭐</span><span>🟩</span></div>
        <div className="dino-request">
          <div className="dino-friend" aria-hidden="true">🧑‍🔧</div>
          <div className="speech-card"><div className="speech-heading"><span>工坊老师的搭建指令</span><span>✦</span></div><p id="block-request-caption" className="order-sentence" hidden={!showCaption}>“{target.sentence}”</p><div className="speech-actions"><button className="listen-button" onClick={speakRequest}>🔊 听英语指令</button><button className="caption-button" aria-pressed={showCaption} aria-controls="block-request-caption" onClick={() => setShowCaption((value) => !value)}>{showCaption ? "隐藏题目" : "显示题目"}</button></div></div>
        </div>
        <div className="dino-choices" role="group" aria-label="选择颜色和形状积木">
          {choices.map((item) => {
            const itemColor = BLOCK_COLORS.find((entry) => entry.id === item.colorId)!;
            const itemShape = BLOCK_SHAPES.find((entry) => entry.id === item.shapeId)!;
            return <button className="dino-choice" key={item.id} onClick={() => selectBuild(item)} disabled={completed} aria-label={`${itemColor.name} ${itemShape.name}`}><span aria-hidden="true" style={{ display: "block", width: 48, height: 48, margin: "0 auto", backgroundColor: itemColor.hex, borderRadius: itemShape.radius, clipPath: itemShape.clipPath }} /><strong>{itemColor.name} {itemShape.name}</strong></button>;
          })}
        </div>
        <div className="dino-feedback" role="status" aria-live="polite" aria-atomic="true"><span>{completed ? "🎉" : "💚"}</span><p>{message}</p>{completed && <button className="next-button" onClick={nextRound}>下一件作品 →</button>}</div>
      </section>
      <footer className="game-footer"><Link href="/">← 返回冒险地图</Link><span>搭错了也没关系，积木可以重新搭。💚</span><Link href="/parents">家长中心</Link></footer>
    </main>
  );
}
