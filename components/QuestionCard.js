"use client";

import { useEffect, useState } from "react";

const SECONDS_PER_QUESTION = 15;

export default function QuestionCard({ question, index, total, score, onAnswer, onNext }) {
  const [selected, setSelected] = useState(null); // index of chosen option, or -1 if time ran out
  const [timeLeft, setTimeLeft] = useState(SECONDS_PER_QUESTION);
  const answered = selected !== null;

  // Count down until the player answers. Time is measured from a fixed
  // start so the timer stays accurate even if the browser delays ticks.
  useEffect(() => {
    if (answered) return;
    const start = Date.now();
    const id = setInterval(() => {
      const left = SECONDS_PER_QUESTION - (Date.now() - start) / 1000;
      if (left <= 0) {
        setTimeLeft(0);
        setSelected(-1); // time's up: counts as wrong
      } else {
        setTimeLeft(left);
      }
    }, 100);
    return () => clearInterval(id);
  }, [answered]);

  function choose(i) {
    if (answered) return;
    setSelected(i);
    onAnswer(question.options[i].isCorrect);
  }

  function optionClass(option, i) {
    if (!answered) return "answer";
    if (option.isCorrect) return "answer correct";
    if (i === selected) return "answer wrong";
    return "answer";
  }

  const isLast = index === total - 1;

  return (
    <section className="screen">
      <header className="quiz-header">
        <span>
          Question {index + 1} / {total}
        </span>
        <span>Score: {score}</span>
      </header>

      <div className="progress">
        <div className="progress-bar" style={{ width: `${(index / total) * 100}%` }} />
      </div>
      <div className="timer">
        <div
          className="timer-bar"
          style={{ width: `${Math.max(timeLeft / SECONDS_PER_QUESTION, 0) * 100}%` }}
        />
      </div>

      <p className="category">{question.category}</p>
      <h2>{question.question}</h2>

      <div className="answers">
        {question.options.map((option, i) => (
          <button
            key={option.text}
            className={optionClass(option, i)}
            disabled={answered}
            onClick={() => choose(i)}
          >
            {option.text}
          </button>
        ))}
      </div>

      {answered && (
        <>
          {selected === -1 && <p className="timeout">⏰ Time&apos;s up!</p>}
          <button className="btn primary" onClick={onNext}>
            {isLast ? "See results" : "Next"}
          </button>
        </>
      )}
    </section>
  );
}
