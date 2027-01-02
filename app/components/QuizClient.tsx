"use client";

import { useState } from "react";
import Link from "next/link";
import { quizQuestions } from "@/lib/verses";

/** Static 5-question Bible quiz drawn from lib/verses (no invented texts). */
export default function QuizClient() {
  const [answers, setAnswers] = useState<(number | null)[]>(
    () => quizQuestions.map(() => null),
  );
  const answered = answers.filter((a) => a !== null).length;
  const score = answers.filter((a, i) => a === quizQuestions[i].answerIndex).length;
  const finished = answered === quizQuestions.length;

  const pick = (q: number, option: number) =>
    setAnswers((prev) => prev.map((a, i) => (i === q ? option : a)));

  return (
    <div>
      <p className="churchIntro" aria-live="polite">
        {finished
          ? `You scored ${score} / ${quizQuestions.length}. 你答對了 ${score} / ${quizQuestions.length} 題。`
          : `Question ${Math.min(answered + 1, quizQuestions.length)} of ${quizQuestions.length} · 第 ${Math.min(answered + 1, quizQuestions.length)} 題，共 ${quizQuestions.length} 題`}
      </p>
      <div className="quizProgress" role="progressbar" aria-label="Quiz progress"
        aria-valuemin={0} aria-valuemax={quizQuestions.length} aria-valuenow={answered}>
        <span style={{ width: `${(answered / quizQuestions.length) * 100}%` }} />
      </div>
      <div className="quizList">
        {quizQuestions.map((q, qi) => {
          const chosen = answers[qi];
          return (
            <article key={qi} className="card wide">
              <p className="meta">Question {qi + 1} · 第 {qi + 1} 題</p>
              <h3>{q.question}</h3>
              <p lang="zh-Hant">{q.questionZh}</p>
              <div className="quizOptions" role="group" aria-label={`Options for question ${qi + 1}`}>
                {q.options.map((option, oi) => {
                  const isChosen = chosen === oi;
                  const isAnswer = oi === q.answerIndex;
                  const cls = chosen === null
                    ? ""
                    : isAnswer
                      ? " correct"
                      : isChosen
                        ? " wrong"
                        : "";
                  return (
                    <button
                      key={oi}
                      type="button"
                      className={`quizOption${cls}`}
                      aria-pressed={isChosen}
                      onClick={() => pick(qi, oi)}
                    >
                      {option}
                      {chosen !== null && isAnswer ? " ✓" : ""}
                      {chosen !== null && isChosen && !isAnswer ? " ✗" : ""}
                    </button>
                  );
                })}
              </div>
              {chosen !== null && (
                <p className="draftNote" role="status">
                  {chosen === q.answerIndex ? "Correct! 答對了。" : "Not quite. 再想想。"} {q.explanation}
                </p>
              )}
            </article>
          );
        })}
      </div>
      {finished && (
        <div className="heroActions">
          <button
            type="button"
            className="btn"
            onClick={() => setAnswers(quizQuestions.map(() => null))}
          >
            Try again 再試一次
          </button>
          <Link className="btn btnOutline" href="/today">Verse of the Day 每日經文 →</Link>
        </div>
      )}
    </div>
  );
}
