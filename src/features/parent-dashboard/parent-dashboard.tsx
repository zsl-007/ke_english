"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { COMPANIONS } from "@/content/companions";
import { FRUITS } from "@/content/fruits";
import { buildReviewQueue, projectVocabularyMastery } from "@/game/mastery";
import { EMPTY_PROGRESS, getProgressSnapshot, getServerProgressSnapshot, saveProgress, subscribeProgress } from "@/game/progress";
import { useSyncExternalStore } from "react";

export function ParentDashboard() {
  const progress = useSyncExternalStore(subscribeProgress, getProgressSnapshot, getServerProgressSnapshot);
  const [answer, setAnswer] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [notice, setNotice] = useState("");
  const mastery = useMemo(() => projectVocabularyMastery(progress.learningEvents), [progress.learningEvents]);
  const reviewCount = useMemo(() => buildReviewQueue(mastery, new Date()).length, [mastery]);
  const correct = progress.learningEvents.filter((event) => event.correct).length;
  const accuracy = progress.learningEvents.length ? Math.round((correct / progress.learningEvents.length) * 100) : 0;
  const knownWords = mastery.filter((word) => word.score >= 80).length;

  function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (answer.trim() === "7") {
      setUnlocked(true);
      setNotice("");
    } else {
      setNotice("That answer wasn't quite right. Please try again.");
    }
  }

  function exportData() {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: "Ke English",
      storage: "This browser only; not cloud-synced.",
      progress,
      vocabularyMastery: mastery,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `ke-english-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setNotice("Your progress file has been prepared.");
  }

  function clearData() {
    const confirmed = window.confirm("Clear all Ke English progress saved in this browser? This cannot be undone. Export a backup first if you want to keep it.");
    if (!confirmed) return;
    saveProgress({ ...EMPTY_PROGRESS, learningEvents: [], walletTransactions: [], ownedPetIds: [] });
    setNotice("This browser's learning record has been cleared.");
  }

  if (!unlocked) {
    return (
      <main className="parent-shell">
        <Link className="parent-back" href="/">← Back to the fruit shop</Link>
        <section className="parent-panel parent-gate">
          <p className="eyebrow">GROWN-UPS ONLY</p>
          <h1>Parent area</h1>
          <p>A quick check helps prevent little hands from opening this area by accident.</p>
          <form onSubmit={unlock}>
            <label htmlFor="parent-answer">What is 3 + 4?</label>
            <input id="parent-answer" inputMode="numeric" autoComplete="off" value={answer} onChange={(event) => setAnswer(event.target.value)} />
            <button className="parent-primary" type="submit">Continue</button>
          </form>
          <p className="parent-note">This is a child-safety speed bump, not a secure password or account login.</p>
          {notice && <p role="alert" className="parent-notice">{notice}</p>}
        </section>
      </main>
    );
  }

  return (
    <main className="parent-shell">
      <Link className="parent-back" href="/">← Back to the fruit shop</Link>
      <header className="parent-header">
        <p className="eyebrow">KE ENGLISH · FAMILY VIEW</p>
        <h1>Learning at a glance</h1>
        <p>Encouraging progress, one little step at a time.</p>
      </header>
      <section className="parent-stats" aria-label="Learning summary">
        <article className="parent-stat"><span>Orders completed</span><strong>{progress.completedOrders}</strong></article>
        <article className="parent-stat"><span>Coins available</span><strong>{progress.coins}</strong></article>
        <article className="parent-stat"><span>Words explored</span><strong>{mastery.length}</strong></article>
        <article className="parent-stat"><span>Words growing</span><strong>{mastery.filter((word) => word.score < 60).length}</strong></article>
        <article className="parent-stat"><span>Words feeling familiar</span><strong>{knownWords}</strong></article>
        <article className="parent-stat"><span>Practice accuracy</span><strong>{accuracy}%</strong></article>
      </section>
      <section className="parent-panel">
        <h2>Vocabulary journey</h2>
        {mastery.length === 0 ? <p>No practice recorded yet. A few fruit-shop orders will start the learning journey.</p> : (
          <ul className="mastery-list">
            {mastery.map((item) => {
              const fruit = FRUITS.find((entry) => entry.id === item.vocabularyId);
              return <li key={item.vocabularyId}><span>{fruit?.emoji ?? "📘"} {fruit?.name ?? item.vocabularyId}</span><span>{item.score}% · {item.evidenceCount} practice {item.evidenceCount === 1 ? "event" : "events"}</span></li>;
            })}
          </ul>
        )}
        <p className="parent-note">{reviewCount} word{reviewCount === 1 ? "" : "s"} currently due for review. Mastery is estimated from practice evidence, not a one-time quiz.</p>
      </section>
      <section className="parent-panel">
        <h2>Little companions</h2>
        <p>{progress.ownedPetIds.length ? COMPANIONS.filter((pet) => progress.ownedPetIds.includes(pet.id)).map((pet) => `${pet.emoji} ${pet.name}`).join(" · ") : "No companions adopted yet."}</p>
      </section>
      <section className="parent-panel parent-data">
        <h2>Family data controls</h2>
        <p>Progress is stored in this browser on this device. It is not uploaded or synchronized to the cloud.</p>
        <div className="parent-actions">
          <button className="parent-primary" type="button" onClick={exportData}>Export progress (JSON)</button>
          <button className="parent-danger" type="button" onClick={clearData}>Clear this browser's progress</button>
        </div>
        {notice && <p className="parent-notice" role="status">{notice}</p>}
      </section>
    </main>
  );
}
